const $ = id => document.getElementById(id);
const api = async (url, opt) => { const r = await fetch(url, opt); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Error'); return j; };
const post = (url, data) => api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) });
const rs = p => '₹' + (p / 100).toFixed(2).replace(/\.00$/, '');
const STATUS = { awaiting_payment: 'Payment Baki Hai', verification_pending: 'Payment Check Ho Raha Hai', paid: 'Paid — Queue Me Hai', in_editing: 'Editing Chal Rahi Hai', delivered: 'Delivered', revision: 'Revision Chal Raha Hai' };
let me = { loggedIn: false }, curOrder = null;

function tplCard(x) {
  const row = (k, v) => v ? `<p><b>${k}:</b> ${esc(v)}</p>` : '';
  return `<div class="tpl">${esc(x.name)}<small>${esc(x.desc || '')}</small>
  <small class="tplmeta">${esc(x.category || '')} · ${esc(x.duration || '')} · ${esc(x.size || '')}</small>
  <details><summary>Puri Detail Dekho</summary><div class="tdetail">
  ${row('Best For', x.bestFor)}${row('Visual Style', x.visual)}${row('Animation', x.technique)}
  ${row('Font', x.font)}${row('Voice', (x.voice || '') + (x.voiceSpeed ? ' (' + x.voiceSpeed + ' speed)' : ''))}
  ${row('Captions', x.captions)}${row('Music', x.music)}${row('Hook Line', x.hook)}${row('Tumhe Kya Dena Hai', x.needs)}
  <p class="note">Rate: ₹10 per 30 sec · 2 revision FREE (10 min tak) · Bina payment video nahi banta</p>
  </div></details></div>`;
}

async function init() {
  const t = await api('/api/templates');
  $('tplGrid').innerHTML = t.templates.map(tplCard).join('');
  const h = document.querySelector('#templates h2'); if (h) h.textContent = t.templates.length + ' Template Styles';
  $('o_template').innerHTML = '<option>Bata ke Banwao (Custom)</option>' + t.templates.map(x => `<option>${esc(x.name)}</option>`).join('');
  me = await api('/api/auth/me'); renderNav();
  if (me.loggedIn && !me.admin) { $('order').classList.remove('hidden'); $('myorders').classList.remove('hidden'); loadOrders(); }
  if (me.admin) openAdmin();
}
function renderNav() { $('navAuth').innerHTML = me.loggedIn ? `<button onclick="doLogout()">Logout ${me.name ? '(' + me.name + ')' : ''}</button>` : `<button onclick="go('auth')">Signup / Login</button>`; }
function go(id) { $(id).scrollIntoView({ behavior: 'smooth' }); if (id === 'admin') openAdmin(); }
function authTab(w) { $('tabSignup').classList.toggle('on', w === 'signup'); $('tabLogin').classList.toggle('on', w === 'login'); $('signupForm').classList.toggle('hidden', w !== 'signup'); $('loginForm').classList.toggle('hidden', w !== 'login'); }

$('calcRange').addEventListener('input', async e => { const sec = +e.target.value; $('calcLabel').textContent = sec < 60 ? sec + ' sec' : Math.floor(sec / 60) + ' min ' + (sec % 60 ? (sec % 60) + ' sec' : ''); const r = await api('/api/price?sec=' + sec); $('calcPrice').textContent = rs(r.paise); });
const FONT_CSS = { 'Bold Modern':'800 system-ui','Hindi Devanagari':'700 system-ui','Handwritten':'italic 600 cursive','Gaming Bold':'900 system-ui','Minimal Clean':'400 system-ui','Cinematic':'600 Georgia,serif','Rounded Friendly':'700 system-ui','Outline / Stroke':'800 system-ui' };
$('o_font').addEventListener('change', e => { $('fontPreview').style.font = FONT_CSS[e.target.value] || ''; $('o_tc').dispatchEvent(new Event('input')); });
$('o_tc').addEventListener('input', e => { $('fontPreview').style.color = e.target.value; });
$('o_bc').addEventListener('input', e => { $('fontPreview').style.background = e.target.value; });

async function doSignup() { try { await post('/api/auth/signup', { name: $('su_name').value, email: $('su_email').value, mobile: $('su_mobile').value, password: $('su_pass').value }); location.reload(); } catch (e) { $('authMsg').textContent = e.message; } }
async function doLogin() { try { await post('/api/auth/login', { login: $('li_login').value, password: $('li_pass').value }); location.reload(); } catch (e) { $('authMsg').textContent = e.message; } }
async function doLogout() { await post('/api/auth/logout'); location.reload(); }

async function doOrder() {
  if (!me.loggedIn) { $('orderMsg').textContent = 'Pehle signup/login karo'; go('auth'); return; }
  if (!$('o_describe').value.trim()) { $('orderMsg').textContent = 'Pehle batao kis tarah ka video banwana hai'; return; }
  try {
    const r = await post('/api/orders', { template: $('o_template').value, describe: $('o_describe').value, reference: $('o_reference').value, durationSec: $('o_duration').value, font: $('o_font').value, voice: $('o_voice').value, voiceSpeed: $('o_speed').value, language: $('o_lang').value, size: $('o_size').value, captions: $('o_cap').value, music: $('o_music').value, textColour: $('o_tc').value, bgColour: $('o_bc').value, scriptOption: $('o_script').value, pace: $('o_pace').value });
    $('orderMsg').textContent = '✓ Request mil gayi hai! Tumhari Order ID: ' + r.order.id; loadOrders(); openOrder(r.order.id);
  } catch (e) { $('orderMsg').textContent = e.message; }
}
async function loadOrders() { const r = await api('/api/orders'); $('orderList').innerHTML = r.orders.map(o => `<div class="order-card" onclick="openOrder('${o.id}')"><b>${o.template}</b> · ${o.durationSec} sec <span class="badge ${o.paid_at ? 'paid' : ''}">${STATUS[o.status] || o.status}</span><br><small>${new Date(o.created_at).toLocaleString('en-IN')} · Amount: ${rs(o.amount_paise)}</small></div>`).join('') || '<p class="note">Abhi koi order nahi.</p>'; }

const STEPS = ['Request Mili', 'Payment Confirm', 'Script / Voice', 'Animation Ban Raha Hai', 'Final Check', 'Delivered'];
function stepsDone(o) {
  if (o.status === 'delivered') return 6;
  if (o.status === 'in_editing') { const rem = o.delivery_eta ? Date.parse(o.delivery_eta) - Date.now() : 1; const tot = (o.eta_seconds || 300) * 1000; return rem / tot < 0.25 ? 4 : 3; }
  if (o.status === 'revision') return 3;
  if (o.paid_at) return 2;
  return 1;
}
function etaBox(o) {
  const done = stepsDone(o);
  const steps = STEPS.map((s, i) => `<span class="step ${i < done ? 'done' : i === done ? 'now' : ''}">${i < done ? '✓ ' : ''}${s}</span>`).join('<span class="steparr">→</span>');
  return `<div class="etabox"><div class="steps">${steps}</div>
  <div class="eta-timer" id="etaTimer">--:--</div>
  <div class="pbar"><div class="pfill" id="etaBar"></div></div>
  <p class="note">Andaz se delivery time — kaam chal raha hai, ye ghadi har second chalti hai.</p></div>`;
}
function startEtaTimer() {
  clearInterval(window._etaInt);
  const tick = () => {
    const o = curOrder; if (!o || !o.delivery_eta) return;
    const el = document.getElementById('etaTimer'); if (!el) { clearInterval(window._etaInt); return; }
    const rem = Date.parse(o.delivery_eta) - Date.now();
    if (rem <= 0) el.textContent = 'Bas kuch hi der me mil jayega';
    else { const s = Math.ceil(rem / 1000); el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
    const bar = document.getElementById('etaBar');
    if (bar) { const tot = (o.eta_seconds || 300) * 1000; bar.style.width = (o.status === 'delivered' ? 100 : Math.min(96, Math.max(4, Math.round((1 - rem / tot) * 100)))) + '%'; }
  };
  tick(); window._etaInt = setInterval(tick, 1000);
}

async function openOrder(id) {
  const r = await api('/api/orders/' + id); curOrder = r.order; const o = curOrder;
  $('myorders').classList.add('hidden'); $('detail').classList.remove('hidden'); go('detail');
  $('d_title').textContent = o.template + ' — ' + o.durationSec + ' sec';
  const etaMin = Math.max(1, Math.round((o.eta_seconds || 300) / 60));
  $('d_body').innerHTML = `<span class="badge ${o.paid_at ? 'paid' : 'bad'}">${STATUS[o.status] || o.status}</span>
  ${!o.paid_at ? `<p class="badge paid">✓ Request mil gayi hai — Order ID: <b>${o.id}</b></p><p class="note">Payment ke baad lagbhag <b>${etaMin} minute</b> me delivery ki koshish rahegi (countdown payment confirm hote hi shuru hoga).</p>` : ''}
  ${o.paid_at && o.status !== 'delivered' ? etaBox(o) : ''}
  ${o.status === 'delivered' ? '<p class="badge paid">✓ Delivered — video neeche link par ready hai</p>' : ''}
  <p><b>Tumne bataya:</b> ${esc(o.describe)}</p>
  <p><small>Font: ${o.font} · Voice: ${o.voice} (${o.voiceSpeed}) · ${o.language} · Captions: ${o.captions} · Music: ${o.music} · Size: ${o.size} · Script: ${o.scriptOption === 'muse' ? 'Muse likhega' : 'Apna script'} · Pace: ${o.pace}${o.reference ? ' · Reference: ' + esc(o.reference) : ''}</small></p>
  ${o.delivery_url ? `<p><b>Video ready hai:</b> <a href="${esc(o.delivery_url)}" target="_blank">Download / Dekho</a></p>` : ''}`;
  const pay = $('d_pay');
  if (!o.paid_at) {
    pay.innerHTML = `<h3>Payment — exact amount pay karo</h3><p>Pay karna hai: <b>${rs(o.amount_paise)}</b> (base ${rs(o.base_paise)} + ${o.suffix} paise tumhari pehchan ke liye). Isi exact amount se tumhara payment match hoga.</p>
    <img class="qr" src="/api/orders/${o.id}/qr" alt="UPI QR">
    <a class="paybtn" href="/api/orders/${o.id}/paylink">UPI App Se Pay Karo — ${rs(o.amount_paise)}</a>
    ${o.status === 'verification_pending' ? '<p class="badge">Payment check ho raha hai — confirm hote hi editing shuru hogi.</p>' : `<button class="cta" onclick="markPaid()">I Have Paid — Maine Pay Kar Diya</button>`}
    <p class="note">Bina payment confirm hue video nahi banta.</p>`;
  } else if (o.revision_due_paise) {
    pay.innerHTML = `<h3>Extra Revision Payment</h3><p>2 free revision khatam. Is revision ke liye: <b>${rs(o.revision_due_paise)}</b></p><img class="qr" src="/api/orders/${o.id}/qr?type=revision" alt="UPI QR"><a class="paybtn" href="/api/orders/${o.id}/paylink?type=revision">UPI App Se Pay Karo — ${rs(o.revision_due_paise)}</a>${o.revision_status === 'verification_pending' ? '<p class="badge">Check ho raha hai.</p>' : `<button class="cta" onclick="markPaid()">I Have Paid</button>`}`;
  } else pay.innerHTML = '<p class="badge paid">Payment Confirm ✓ — kaam queue me hai</p>';
  $('d_msgs').innerHTML = r.messages.map(m => `<div class="m ${m.from}">${esc(m.text)}<small>${m.from === 'admin' ? 'Team' : 'Tum'} · ${new Date(m.created_at).toLocaleString('en-IN')}</small></div>`).join('');
  if (o.paid_at && o.delivery_eta && o.status !== 'delivered') startEtaTimer(); else clearInterval(window._etaInt);
  $('d_rev').innerHTML = o.paid_at ? `<h3>Revision Mango</h3><p class="note">Use hue: ${o.revisions_used || 0} · 10 min tak ke video par pehle 2 free, uske baad ₹4 per 30 sec.</p><textarea id="rev_text" rows="2" placeholder="Kya change karna hai..."></textarea><button class="cta small" onclick="doRevision()">Revision Bhejo</button><p id="revMsg" class="msg"></p>` : '';
}
function esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }
function backToOrders() { $('detail').classList.add('hidden'); $('myorders').classList.remove('hidden'); loadOrders(); }
async function markPaid() { await post('/api/orders/' + curOrder.id + '/paid'); openOrder(curOrder.id); }
async function sendMsg() { if (!$('d_msgtext').value.trim()) return; await post('/api/orders/' + curOrder.id + '/message', { text: $('d_msgtext').value }); $('d_msgtext').value = ''; openOrder(curOrder.id); }
async function doRevision() { try { const r = await post('/api/orders/' + curOrder.id + '/revision', { text: $('rev_text').value }); $('revMsg').textContent = r.free ? 'Revision lag gaya (free). Remaining free: ' + r.remaining : 'Free revision khatam — pehle ' + rs(r.due_paise) + ' pay karo, upar payment section me.'; openOrder(curOrder.id); } catch (e) { $('revMsg').textContent = e.message; } }

// ---- Admin
async function openAdmin() {
  $('admin').classList.remove('hidden');
  const st = await api('/api/admin/status');
  if (st.setupNeeded) { $('adminGate').innerHTML = `<p>Pehli baar Owner password set karo — ye tum khud rakhoge, kahin share mat karna.</p><input id="ad_setup" type="password" placeholder="Naya Owner password (min 8)"><button class="cta" onclick="adminSetup()">Password Set Karo</button><p id="adMsg" class="msg"></p>`; return; }
  if (me.admin) { $('adminGate').innerHTML = ''; $('adminBody').classList.remove('hidden'); loadAdmin(); }
  else $('adminGate').innerHTML = `<input id="ad_pass" type="password" placeholder="Owner password"><button class="cta" onclick="adminLogin()">Owner Login</button><p id="adMsg" class="msg"></p>`;
}
async function adminSetup() { try { await post('/api/admin/setup', { password: $('ad_setup').value }); location.reload(); } catch (e) { $('adMsg').textContent = e.message; } }
async function adminLogin() { try { await post('/api/admin/login', { password: $('ad_pass').value }); location.reload(); } catch (e) { $('adMsg').textContent = e.message; } }
function mmss(ms) { if (ms <= 0) return 'TIME HO GAYA — bas kuch hi der'; const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function adminCard(o) {
  const isNew = Date.now() - Date.parse(o.created_at) < 10 * 60 * 1000;
  const etaLine = o.paid_at && o.delivery_eta && o.status !== 'delivered' ? `<br><b>\u23F3 Delivery ETA bacha: ${mmss(Date.parse(o.delivery_eta) - Date.now())}</b> (kul andaz ${Math.round((o.eta_seconds || 300) / 60)} min)` : '';
  const btns = (o.status === 'verification_pending' ? `<button onclick="adminAct('${o.id}','mark_paid')">\u2713 Mark Paid (Receipt Matched)</button>` : '')
    + (o.revision_due_paise && o.revision_status === 'verification_pending' ? `<button onclick="adminAct('${o.id}','mark_paid')">\u2713 Mark Revision Paid</button>` : '')
    + (o.paid_at ? `<button onclick="adminStatus('${o.id}','in_editing')">In Editing</button><button onclick="adminDeliver('${o.id}')">Deliver Karo</button><button onclick="adminStatus('${o.id}','revision')">Revision</button>` : '<span class="badge bad">Bina payment \u2014 kaam shuru mat karo</span>');
  return `<div class="admin-order">${isNew ? '<span class="badge bad">\u{1F195} NEW REQUEST</span> ' : ''}<b>${esc(o.template)}</b> \u00B7 ${o.durationSec} sec \u00B7 <b>${rs(o.amount_paise)}</b> (base ${rs(o.base_paise)} + ${o.suffix}p)<br><small>Request time: ${new Date(o.created_at).toLocaleString('en-IN')} \u00B7 Order ID: ${o.id}</small><br>Status: <b>${STATUS[o.status] || o.status}</b>${o.paid_at ? ' \u00B7 Paid ' + new Date(o.paid_at).toLocaleString('en-IN') : ''}${etaLine}<br><i>${esc(o.describe)}</i><br><small>Font: ${o.font} \u00B7 Voice: ${o.voice}/${o.voiceSpeed} \u00B7 ${o.language} \u00B7 Cap: ${o.captions} \u00B7 Music: ${o.music} \u00B7 ${o.size} \u00B7 Script: ${o.scriptOption} \u00B7 Pace: ${o.pace} \u00B7 Revisions: ${o.revisions_used || 0}${o.revision_due_paise ? ' \u00B7 Revision due: ' + rs(o.revision_due_paise) + ' (' + (o.revision_status || '') + ')' : ''}</small><br>${btns}</div>`;
}
async function loadAdmin() {
  const r = await api('/api/admin/orders');
  if (!window._adminInt) window._adminInt = setInterval(() => { if (!$('adminBody').classList.contains('hidden')) loadAdmin(); }, 5000);
  $('adminNote').textContent = 'Payment verify: customer ke exact unique-paise amount ko FamPay/Gmail receipt alert (' + r.receiptGmail + ') se match karo \u2014 payment ~5 min me dikhta hai, 3 ghante tak rescue window, ek receipt sirf ek order par. Match ho tabhi Mark Paid dabao. Ye list har 5 second me khud refresh hoti hai \u2014 naya order NEW REQUEST chamak ke dikhega.';
  $('adminOrders').innerHTML = r.orders.map(adminCard).join('') || '<p class="note">Abhi koi order nahi aaya.</p>';
}
async function adminAct(id, action) { try { await post('/api/admin/orders/' + id, { action }); loadAdmin(); } catch (e) { alert(e.message); } }
async function adminStatus(id, status) { try { await post('/api/admin/orders/' + id, { action: 'status', status }); loadAdmin(); } catch (e) { alert(e.message); } }
async function adminDeliver(id) { const url = prompt('Video ka download/drive link paste karo:'); if (!url) return; try { await post('/api/admin/orders/' + id, { action: 'status', status: 'delivered', delivery_url: url }); loadAdmin(); } catch (e) { alert(e.message); } }
init();
