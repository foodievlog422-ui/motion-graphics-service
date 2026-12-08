// Motion Graphics Video Service — plain Node HTTP server + /api/*
// Payment method (same as the EXN tournament app / CodeSikho, NO API key):
//  - every order gets an exact unique-paise amount (base + 1..99 paise suffix)
//  - customer pays that exact amount to the owner's FamPay UPI via QR / UPI
//    intent. The payee UPI lives ONLY in server config + the QR/upi payload;
//    it is never rendered as visible text anywhere.
//  - customer taps "I have paid" -> verification_pending. Work starts ONLY
//    after the owner/admin marks the order Paid (receipt matched on the
//    existing FamPay/Gmail alert rail: ~5 min window, rescue up to 3 hours,
//    each receipt usable once — enforced by the admin when marking paid).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const QRCode = require('qrcode');
const { makeStore, uid, now } = require('./src/store');

const PAYEE_UPI = process.env.PAYEE_UPI || '9365989016@fam'; // server-only, never sent as text
const RECEIPT_GMAIL = process.env.RECEIPT_GMAIL || 'annantrao0@gmail.com'; // admin-only info
const PAYEE_NAME = process.env.PAYEE_NAME || 'Motion Graphics Service';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(24).toString('hex');
const PORT = process.env.PORT || 3100;

const TEMPLATES = require('./src/templates');
const TEMPLATE_NAMES = TEMPLATES.map(t => t.name);

// Rs 10 per 30 seconds, pro-rata per second.
const pricePaise = (sec) => Math.round(sec * 1000 / 30);

// Delivery ETA (seconds), order se calculate hota hai:
// base 4 min + har 30 sec video length par 1 min (30 sec video = ~5 min),
// +2 min customer ki apni voice, +2 min "Muse likh de" script,
// +3 min heavy templates (story / collage / isometric type).
const HEAVY_TEMPLATES = ['Story Scene Animation', 'Andheri Kahani — Horror Long Story', 'Haveli Ka Saaya — Animated Horror Kahani', 'Rakshak vs Darr — VS Horror Story', 'Paper Collage Explainer (Vox Style)', 'Isometric Diagram Explainer', 'One-Take Kahani Video', 'What-If Animated Kahani Reel (Aap Wale Style)', 'Stick Figure Horror Kahani (Raat Wala Style)'];
function etaSecondsFor(o) {
  let s = 240 + Math.round((o.durationSec || 30) / 30) * 60;
  if (o.voice === "Customer's Own Voice") s += 120;
  if (o.scriptOption === 'muse') s += 120;
  if (HEAVY_TEMPLATES.includes(o.template)) s += 180;
  return s;
}
const revisionPaise = (sec) => Math.round(sec * 400 / 30); // Rs 4 per 30 sec

let storeP = null;
const getStore = () => (storeP ||= makeStore());

// Indian mobile normalise: sirf digits, 91-prefix / 0-prefix hatao, last 10 digits.
function normalizeMobile(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
function sign(t) { return crypto.createHmac('sha256', SESSION_SECRET).update(t).digest('hex').slice(0, 32); }
function cookies(req) { const o = {}; (req.headers.cookie || '').split(';').forEach(c => { const [k, ...v] = c.trim().split('='); if (k) o[k] = v.join('='); }); return o; }
async function session(req) {
  const raw = cookies(req).mg_session; if (!raw) return null;
  const [token, sig] = raw.split('.'); if (!token || sign(token) !== sig) return null;
  return (await getStore()).getSession(token);
}
function body(req) { return new Promise((res, rej) => { let d = ''; req.on('data', c => { d += c; if (d.length > 2e6) rej(new Error('too big')); }); req.on('end', () => { try { res(d ? JSON.parse(d) : {}); } catch { rej(new Error('bad json')); } }); }); }
function send(res, code, obj, type) { const b = type ? obj : JSON.stringify(obj); res.writeHead(code, { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-store' }); res.end(b); }
async function setSess(res, data) { const t = crypto.randomBytes(24).toString('hex'); await (await getStore()).setSession(t, data); res.setHeader('Set-Cookie', `mg_session=${t}.${sign(t)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=2592000`); }

function upiPayload(order, amountPaise) {
  const am = (amountPaise / 100).toFixed(2);
  return `upi://pay?pa=${PAYEE_UPI}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${am}&cu=INR&tn=${encodeURIComponent('MG-' + order.id.slice(-6))}`;
}
async function uniqueAmount(store, base) {
  const used = new Set(await store.reservedSuffixes(base));
  for (let s = 1; s <= 99; s++) if (!used.has(s)) return { suffix: s, amount: base + s };
  throw new Error('no free paise suffix right now, try again shortly');
}
const publicOrder = (o) => { const { ...rest } = o; return rest; }; // orders never contain the UPI id

async function handler(req, res) {
  const store = await getStore();
  const u = new URL(req.url, 'http://x');
  const p = u.pathname;
  try {
    if (p === '/health') return send(res, 200, { ok: true, store: store.kind, templates: TEMPLATES.length });
    if (p === '/api/templates') return send(res, 200, { templates: TEMPLATES });
    if (p === '/api/price') { const sec = Math.max(10, Math.min(600, parseInt(u.searchParams.get('sec') || '30', 10))); return send(res, 200, { sec, paise: pricePaise(sec), rupees: pricePaise(sec) / 100 }); }

    if (p === '/api/auth/signup' && req.method === 'POST') {
      const b = await body(req);
      if (!b.name || !(b.email || b.mobile) || !b.password || String(b.password).length < 6) return send(res, 400, { error: 'Name, email/mobile aur kam se kam 6 character ka password chahiye' });
      const login = String(b.email || b.mobile).toLowerCase().trim();
      if (await store.userByLogin(login) || (b.mobile && await store.userByLogin(String(b.mobile)))) return send(res, 409, { error: 'Ye email/mobile pehle se registered hai, login karo' });
      const salt = crypto.randomBytes(8).toString('hex');
      const user = { id: uid('usr'), name: String(b.name).slice(0, 60), email: b.email ? login : null, mobile: b.mobile ? String(b.mobile) : null, pass_hash: hashPw(String(b.password), salt), salt, created_at: now() };
      await store.createUser(user); await setSess(res, { uid: user.id, role: 'user' });
      return send(res, 200, { ok: true, name: user.name });
    }
    if (p === '/api/auth/login' && req.method === 'POST') {
      const b = await body(req); const user = await store.userByLogin(String(b.login || '').toLowerCase().trim());
      if (!user || hashPw(String(b.password || ''), user.salt) !== user.pass_hash) return send(res, 401, { error: 'Login ya password galat hai' });
      await setSess(res, { uid: user.id, role: 'user' }); return send(res, 200, { ok: true, name: user.name });
    }
    // ---- Unified mobile auth (owner's locked pattern, tuition site jaisa):
    // EK form, sirf Mobile Number + Password, EK button.
    // Naya number -> account apne aap banta hai + turant login.
    // Purana number + sahi password -> login. Galat password -> saaf error, koi duplicate account nahi.
    if (p === '/api/auth/mobile' && req.method === 'POST') {
      const b = await body(req);
      const mobile = normalizeMobile(b.mobile);
      if (!mobile) return send(res, 400, { error: 'Sahi 10-digit ka Indian mobile number dalo' });
      if (!b.password || String(b.password).length < 6) return send(res, 400, { error: 'Password kam se kam 6 character ka rakho' });
      const existing = await store.userByLogin(mobile);
      if (existing) {
        if (hashPw(String(b.password), existing.salt) !== existing.pass_hash) return send(res, 401, { error: 'Password galat hai — isi number se pehle hi account bana hai, sahi password dalo. Naya account nahi banega.' });
        await setSess(res, { uid: existing.id, role: 'user' });
        return send(res, 200, { ok: true, created: false, name: existing.name || '' });
      }
      const salt = crypto.randomBytes(8).toString('hex');
      const user = { id: uid('usr'), name: '', email: null, mobile, pass_hash: hashPw(String(b.password), salt), salt, created_at: now() };
      await store.createUser(user); await setSess(res, { uid: user.id, role: 'user' });
      return send(res, 200, { ok: true, created: true, name: '' });
    }
    // Optional naam — signup par NAHI manga jata, login ke baad account area se jod sakte ho.
    if (p === '/api/auth/name' && req.method === 'POST') {
      const s = await session(req); if (!s || !s.uid) return send(res, 401, { error: 'Login chahiye' });
      const b = await body(req); const name = String(b.name || '').trim().slice(0, 60);
      if (!name) return send(res, 400, { error: 'Naam khaali hai' });
      await store.updateUser(s.uid, { name });
      return send(res, 200, { ok: true, name });
    }
    if (p === '/api/auth/logout' && req.method === 'POST') { const s = await session(req); if (s) await store.delSession((cookies(req).mg_session || '').split('.')[0]); res.setHeader('Set-Cookie', 'mg_session=; HttpOnly; Path=/; Max-Age=0'); return send(res, 200, { ok: true }); }
    if (p === '/api/auth/me') { const s = await session(req); if (!s) return send(res, 200, { loggedIn: false }); if (s.role === 'admin') return send(res, 200, { loggedIn: true, admin: true }); const user = await store.userById(s.uid); return send(res, 200, { loggedIn: true, name: user ? (user.name || '') : '', mobile: user ? (user.mobile || '') : '' }); }

    // ---- Admin setup/login: password is set by the OWNER himself on first setup.
    if (p === '/api/admin/status') return send(res, 200, { setupNeeded: !(await store.getSetting('admin_hash')) });
    if (p === '/api/admin/setup' && req.method === 'POST') {
      if (await store.getSetting('admin_hash')) return send(res, 409, { error: 'Admin password pehle se set hai' });
      const b = await body(req); if (!b.password || String(b.password).length < 8) return send(res, 400, { error: 'Kam se kam 8 character ka password rakho' });
      const salt = crypto.randomBytes(8).toString('hex'); await store.setSetting('admin_salt', salt); await store.setSetting('admin_hash', hashPw(String(b.password), salt));
      await setSess(res, { role: 'admin' }); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/login' && req.method === 'POST') {
      const b = await body(req); const salt = await store.getSetting('admin_salt'); const hash = await store.getSetting('admin_hash');
      if (!salt || !hash || hashPw(String(b.password || ''), salt) !== hash) return send(res, 401, { error: 'Admin password galat hai' });
      await setSess(res, { role: 'admin' }); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/orders') { const s = await session(req); if (!s || s.role !== 'admin') return send(res, 403, { error: 'Admin login chahiye' }); return send(res, 200, { orders: await store.allOrders(), receiptGmail: RECEIPT_GMAIL }); }

    // ---- Orders
    if (p === '/api/orders' && req.method === 'POST') {
      const s = await session(req); if (!s || !s.uid) return send(res, 401, { error: 'Pehle signup/login karo' });
      const b = await body(req);
      const sec = Math.max(10, Math.min(600, parseInt(b.durationSec, 10) || 30));
      const base = pricePaise(sec);
      const { suffix, amount } = await uniqueAmount(store, base);
      const order = {
        id: uid('ord'), user_id: s.uid, status: 'awaiting_payment',
        template: TEMPLATE_NAMES.includes(b.template) ? b.template : 'Bata ke Banwao (Custom)',
        describe: String(b.describe || '').slice(0, 4000), reference: String(b.reference || '').slice(0, 500),
        font: String(b.font || 'Bold Modern'), voice: String(b.voice || 'Hindi Male Calm'), voiceSpeed: String(b.voiceSpeed || 'Normal'),
        language: String(b.language || 'Hindi'), captions: String(b.captions || 'Bold burned-in'),
        textColour: String(b.textColour || '#111111'), bgColour: String(b.bgColour || '#FFF7E8'),
        music: String(b.music || 'Energetic'), size: ['9:16','16:9','1:1'].includes(b.size) ? b.size : '9:16',
        scriptOption: String(b.scriptOption || 'own'), pace: String(b.pace || 'Normal'),
        durationSec: sec, base_paise: base, suffix, amount_paise: amount,
        revisions_used: 0, revision_due_paise: 0, delivery_url: '', created_at: now(), paid_at: '', delivery_eta: ''
      };
      order.eta_seconds = etaSecondsFor(order);
      await store.createOrder(order);
      if (order.describe) await store.addMessage({ id: uid('msg'), order_id: order.id, from: 'user', text: order.describe, created_at: now() });
      return send(res, 200, { ok: true, order: publicOrder(order) });
    }
    if (p === '/api/orders' && req.method === 'GET') { const s = await session(req); if (!s || !s.uid) return send(res, 401, { error: 'Login chahiye' }); return send(res, 200, { orders: await store.ordersByUser(s.uid) }); }

    const mOrder = p.match(/^\/api\/orders\/([\w-]+)(\/(qr|paylink|paid|message|revision-pay))?$/);
    if (mOrder) {
      const order = await store.orderById(mOrder[1]); if (!order) return send(res, 404, { error: 'Order nahi mila' });
      const s = await session(req); const isAdmin = s && s.role === 'admin'; const isOwner = s && s.uid === order.user_id;
      if (!isAdmin && !isOwner) return send(res, 403, { error: 'Access nahi hai' });
      const sub = mOrder[3];
      if (!sub && req.method === 'GET') return send(res, 200, { order: publicOrder(order), messages: await store.messagesByOrder(order.id) });
      if (sub === 'qr') { const amt = u.searchParams.get('type') === 'revision' ? order.revision_due_paise : order.amount_paise; if (!amt) return send(res, 400, { error: 'Amount due nahi hai' }); const png = await QRCode.toBuffer(upiPayload(order, amt), { width: 360, margin: 1 }); return send(res, 200, png, 'image/png'); }
      if (sub === 'paylink') { const amt = u.searchParams.get('type') === 'revision' ? order.revision_due_paise : order.amount_paise; res.writeHead(302, { Location: upiPayload(order, amt) }); return res.end(); }
      if (sub === 'paid' && req.method === 'POST') {
        if (order.status === 'awaiting_payment') await store.updateOrder(order.id, { status: 'verification_pending' });
        else if (order.revision_due_paise) await store.updateOrder(order.id, { revision_status: 'verification_pending' });
        return send(res, 200, { ok: true });
      }
      if (sub === 'message' && req.method === 'POST') { const b = await body(req); if (!b.text) return send(res, 400, { error: 'Message khaali hai' }); const msg = { id: uid('msg'), order_id: order.id, from: isAdmin ? 'admin' : 'user', text: String(b.text).slice(0, 2000), created_at: now() }; await store.addMessage(msg); return send(res, 200, { ok: true, message: msg }); }
    }

    // Revision request: 2 free (video < 10 min), then Rs 4 / 30 sec charge.
    const mRev = p.match(/^\/api\/orders\/([\w-]+)\/revision$/);
    if (mRev && req.method === 'POST') {
      const order = await store.orderById(mRev[1]); if (!order) return send(res, 404, { error: 'Order nahi mila' });
      const s = await session(req); if (!s || s.uid !== order.user_id) return send(res, 403, { error: 'Access nahi hai' });
      if (!order.paid_at) return send(res, 403, { error: 'Payment confirm hue bina revision/editing shuru nahi hota' });
      const b = await body(req);
      const used = order.revisions_used || 0; const free = order.durationSec < 600 ? 2 : 0;
      await store.addMessage({ id: uid('msg'), order_id: order.id, from: 'user', text: 'REVISION: ' + String(b.text || 'changes chahiye').slice(0, 1900), created_at: now() });
      if (used < free) { await store.updateOrder(order.id, { revisions_used: used + 1, status: 'revision' }); return send(res, 200, { ok: true, free: true, remaining: free - used - 1 }); }
      const due = revisionPaise(order.durationSec);
      await store.updateOrder(order.id, { revision_due_paise: due, revision_status: 'awaiting_payment', pending_revision: true });
      return send(res, 200, { ok: true, free: false, due_paise: due });
    }

    // ---- Admin actions on an order
    const mAdmin = p.match(/^\/api\/admin\/orders\/([\w-]+)$/);
    if (mAdmin && req.method === 'POST') {
      const s = await session(req); if (!s || s.role !== 'admin') return send(res, 403, { error: 'Admin login chahiye' });
      const order = await store.orderById(mAdmin[1]); if (!order) return send(res, 404, { error: 'Order nahi mila' });
      const b = await body(req); const action = b.action;
      if (action === 'mark_paid') {
        if (order.revision_due_paise && order.revision_status === 'verification_pending') { await store.updateOrder(order.id, { revision_due_paise: 0, revision_status: '', revisions_used: (order.revisions_used || 0) + 1, status: 'revision' }); return send(res, 200, { ok: true, revisionPaid: true }); }
        if (order.status !== 'verification_pending') return send(res, 400, { error: 'Order verification_pending me nahi hai — pehle customer "I have paid" dabaye, aur receipt Gmail/FamPay alert se match karo (5 min window, 3 ghante tak rescue, ek receipt ek hi baar)' });
        const etaSec = order.eta_seconds || etaSecondsFor(order);
        await store.updateOrder(order.id, { status: 'paid', paid_at: now(), eta_seconds: etaSec, delivery_eta: new Date(Date.now() + etaSec * 1000).toISOString() }); return send(res, 200, { ok: true });
      }
      if (action === 'status') {
        const next = b.status;
        const flow = ['paid', 'in_editing', 'delivered', 'revision'];
        if (!flow.includes(next)) return send(res, 400, { error: 'Galat status' });
        if (!order.paid_at) return send(res, 403, { error: 'Bina payment ke editing/delivery nahi ho sakta' });
        const patch = { status: next }; if (next === 'delivered') { if (!b.delivery_url) return send(res, 400, { error: 'Delivery link chahiye' }); patch.delivery_url = String(b.delivery_url).slice(0, 1000); }
        await store.updateOrder(order.id, patch); return send(res, 200, { ok: true });
      }
      return send(res, 400, { error: 'Unknown action' });
    }

    if (p.startsWith('/api/')) return send(res, 404, { error: 'Not found' });

    // Static
    const pub = path.join(__dirname, 'public');
    // Hidden owner route — UI me kahin link nahi hai, sirf direct URL se khulta hai.
    if (p === '/owner') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(fs.readFileSync(path.join(pub, 'owner.html'))); }
    let file = p === '/' ? path.join(pub, 'index.html') : path.join(pub, p);
    if (!file.startsWith(pub) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(pub, 'index.html');
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    return res.end(fs.readFileSync(file));
  } catch (e) { return send(res, 500, { error: String(e.message || e) }); }
}

if (require.main === module) { const srv = http.createServer(handler); srv.listen(PORT, () => console.log('MG Service on', PORT)); }
module.exports = handler;
