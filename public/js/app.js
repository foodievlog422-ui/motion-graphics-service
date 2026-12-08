const $ = id => document.getElementById(id);
const api = async (url, opt) => { const r = await fetch(url, opt); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Error'); return j; };
const post = (url, data) => api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) });
const rs = p => '₹' + (p / 100).toFixed(2).replace(/\.00$/, '');
const STATUS = { awaiting_payment: 'Payment Baki Hai', verification_pending: 'Payment Check Ho Raha Hai', paid: 'Paid — Queue Me Hai', in_editing: 'Editing Chal Rahi Hai', delivered: 'Delivered', revision: 'Revision Chal Raha Hai' };
let me = { loggedIn: false }, curOrder = null;

const TPL_DESC = { 'Kinetic Typography':'Bolte hue bade words','Icon + Infographic':'Icons se samjhaya gaya','Prize / Offer Animation':'Offer aur prize dhamaka','Countdown / Urgency':'Timer wala pressure style','VS / Comparison':'Do cheezon ki takkar','Shape / Geometric':'Clean shapes aur morph','Explainer / Promo':'Product/service samjhao','Card Swipe / Carousel':'Cards slide hote hue','Stats / Leaderboard':'Numbers aur ranking','News / Breaking Style':'Breaking news look','Story Scene Animation':'Scene wali kahani','Photo Animation (Ken Burns)':'Photo pe zoom-pan movement','Whiteboard / Doodle':'Haath se draw hota look','Quote / Shayari / Lyric':'Lines ek-ek karke','Logo Reveal / Intro-Outro':'Logo ka intro sting','Map / Location':'Pin aur route animation' };

async function init() {
  const t = await api('/api/templates');
  $('tplGrid').innerHTML = t.templates.map(x => `<div class="tpl">${x}<small>${TPL_DESC[x] || ''}</small></div>`).join('');
  $('o_template').innerHTML = '<option>Bata ke Banwao (Custom)</option>' + t.templates.map(x => `<option>${x}</option>`).join('');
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
    $('orderMsg').textContent = ''; loadOrders(); openOrder(r.order.id);
  } catch (e) { $('orderMsg').textContent = e.message; }
}
async function loadOrders() { const r = await api('/api/orders'); $('orderList').innerHTML = r.orders.map(o => `<div class="order-card" onclick="openOrder('${o.id}')"><b>${o.template}</b> · ${o.durationSec} sec <span class="badge ${o.paid_at ? 'paid' : ''}">${STATUS[o.status] || o.status}</span><br><small>${new Date(o.created_at).toLocaleString('en-IN')} · Amount: ${rs(o.amount_paise)}</small></div>`).join('') || '<p class="note">Abhi koi order nahi.</p>'; }

async function openOrder(id) {
  const r = await api('/api/orders/' + id); curOrder = r.order; const o = curOrder;
  $('myorders').classList.add('hidden'); $('detail').classList.remove('hidden'); go('detail');
  $('d_title').textContent = o.template + ' — ' + o.durationSec + ' sec';
  $('d_body').innerHTML = `<span class="badge ${o.paid_at ? 'paid' : 'bad'}">${STATUS[o.status] || o.status}</span>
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
async function loadAdmin() {
  const r = await api('/api/admin/orders');
  $('adminNote').textContent = 'Payment verify: customer ke exact unique-paise amount ko FamPay/Gmail receipt alert (' + r.receiptGmail + ') se match karo — payment ~5 min me dikhta hai, 3 ghante tak rescue window, ek receipt sirf ek order par. Match ho tabhi Mark Paid dabao.';
  $('adminOrders').innerHTML = r.orders.map(o => `<div class="admin-order"><b>${o.template}</b> · ${o.durationSec} sec · <b>${rs(o.amount_paise)}</b> (base ${rs(o.base_paise)} + ${o.suffix}p)<br>Status: <b>${STATUS[o.status] || o.status}</b>${o.paid_at ? ' · Paid ' + new Date(o.paid_at).toLocaleString('en-IN') : ''}<br><i>${esc(o.describe)}</i><br><small>Font: ${o.font} · Voice: ${o.voice}/${o.voiceSpeed} · ${o.language} · Cap: ${o.captions} · Music: ${o.music} · ${o.size} · Script: ${o.scriptOption} · Pace: ${o.pace} · Revisions: ${o.revisions_used || 0}${o.revision_due_paise ? ' · Revision due: ' + rs(o.revision_due_paise) + ' (' + (o.revision_status || '') + ')' : ''}</small><br>
  ${o.status === 'verification_pending' ? `<button onclick="adminAct('${o.id}','mark_paid')">✓ Mark Paid (Receipt Matched)</button>` : ''}
  ${o.revision_due_paise && o.revision_status === 'verification_pending' ? `<button onclick="adminAct('${o.id}','mark_paid')">✓ Mark Revision Paid</button>` : ''}
  ${o.paid_at ? `<button onclick="adminStatus('${o.id}','in_editing')">In Editing</button><button onclick="adminDeliver('${o.id}')">Deliver Karo</button><button onclick="adminStatus('${o.id}','revision')">Revision</button>` : '<span class="badge bad">Bina payment — kaam shuru mat karo</span>'}
  </div>`).join('') || '<p class="note">Abhi koi order nahi aaya.</p>';
}
async function adminAct(id, action) { try { await post('/api/admin/orders/' + id, { action }); loadAdmin(); } catch (e) { alert(e.message); } }
async function adminStatus(id, status) { try { await post('/api/admin/orders/' + id, { action: 'status', status }); loadAdmin(); } catch (e) { alert(e.message); } }
async function adminDeliver(id) { const url = prompt('Video ka download/drive link paste karo:'); if (!url) return; try { await post('/api/admin/orders/' + id, { action: 'status', status: 'delivered', delivery_url: url }); loadAdmin(); } catch (e) { alert(e.message); } }
init();
