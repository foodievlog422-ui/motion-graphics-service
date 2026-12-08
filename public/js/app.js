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
  if (me.loggedIn && !me.admin) { $('auth').classList.add('hidden'); $('profile').classList.remove('hidden'); renderProfile(); $('order').classList.remove('hidden'); $('myorders').classList.remove('hidden'); loadOrders(); }
}
function renderNav() { $('navAuth').innerHTML = me.loggedIn ? `<button onclick="doLogout()">Logout ${me.name ? '(' + me.name + ')' : ''}</button>` : `<button onclick="go('auth')">Login / Account Banayein</button>`; }
function renderProfile() { $('profileInfo').innerHTML = 'Login number: <b>' + esc(me.mobile || '') + '</b>' + (me.name ? ' · Naam: <b>' + esc(me.name) + '</b>' : ' · Naam abhi nahi joda hai'); if (me.name) $('pf_name').value = me.name; }
function go(id) { $(id).scrollIntoView({ behavior: 'smooth' }); }

$('calcRange').addEventListener('input', async e => { const sec = +e.target.value; $('calcLabel').textContent = sec < 60 ? sec + ' sec' : Math.floor(sec / 60) + ' min ' + (sec % 60 ? (sec % 60) + ' sec' : ''); const r = await api('/api/price?sec=' + sec); $('calcPrice').textContent = rs(r.paise); });
const FONT_CSS = { 'Bold Modern':'800 system-ui','Hindi Devanagari':'700 system-ui','Handwritten':'italic 600 cursive','Gaming Bold':'900 system-ui','Minimal Clean':'400 system-ui','Cinematic':'600 Georgia,serif','Rounded Friendly':'700 system-ui','Outline / Stroke':'800 system-ui' };
$('o_font').addEventListener('change', e => { $('fontPreview').style.font = FONT_CSS[e.target.value] || ''; $('o_tc').dispatchEvent(new Event('input')); });
$('o_tc').addEventListener('input', e => { $('fontPreview').style.color = e.target.value; });
$('o_bc').addEventListener('input', e => { $('fontPreview').style.background = e.target.value; });

async function doMobileAuth() { try { const r = await post('/api/auth/mobile', { mobile: $('ma_mobile').value, password: $('ma_pass').value }); $('authMsg').textContent = r.created ? '✓ Naya account ban gaya, login ho gaye!' : '✓ Login ho gaya!'; setTimeout(() => location.reload(), 500); } catch (e) { $('authMsg').textContent = e.message; } }
async function saveName() { try { const r = await post('/api/auth/name', { name: $('pf_name').value }); me.name = r.name; renderNav(); renderProfile(); $('profileMsg').textContent = '✓ Naam save ho gaya'; } catch (e) { $('profileMsg').textContent = e.message; } }
async function doLogout() { await post('/api/auth/logout'); location.reload(); }

async function doOrder() {
  if (!me.loggedIn) { $('orderMsg').textContent = 'Pehle signup/login karo'; go('auth'); return; }
  if (!$('o_describe').value.trim()) { $('orderMsg').textContent = 'Pehle batao kis tarah ka video banwana hai'; return; }
  try {
    const r = await post('/api/orders', { template: $('o_template').value, describe: $('o_describe').value, reference: $('o_reference').value, durationSec: $('o_duration').value, font: $('o_font').value, voice: $('o_voice').value, voiceSpeed: $('o_speed').value, language: $('o_lang').value, size: $('o_size').value, captions: $('o_cap').value, music: $('o_music').value, textColour: $('o_tc').value, bgColour: $('o_bc').value, scriptOption: $('o_script').value, pace: $('o_pace').value });
    $('orderMsg').textContent = '✓ Request mil gayi hai! Tumhari Order ID: ' + r.order.id + ' — ab Deposit page par payment karo.'; loadOrders(); openDeposit(r.order.id);
  } catch (e) { $('orderMsg').textContent = e.message; }
}
async function loadOrders() { const r = await api('/api/orders'); $('orderList').innerHTML = r.orders.map(o => `<div class="order-card" onclick="openOrder('${o.id}')"><b>${o.template}</b> · ${o.durationSec} sec <span class="badge ${o.paid_at ? 'paid' : ''}">${STATUS[o.status] || o.status}</span><br><small>${new Date(o.created_at).toLocaleString('en-IN')} · Amount: ${rs(o.amount_paise)}</small>${!o.paid_at ? `<button class="cta small depbtn" onclick="event.stopPropagation();openDeposit('${o.id}')">Deposit / Pay Karo — ${rs(o.amount_paise)}</button>` : ''}</div>`).join('') || '<p class="note">Abhi koi order nahi.</p>'; }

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
    pay.innerHTML = `<h3>Payment Baki Hai</h3><p>Pay karna hai: <b>${rs(o.amount_paise)}</b> — Deposit page par QR, exact amount aur Pay button sab ready hai.</p>
    <button class="cta" onclick="openDeposit('${o.id}')">Deposit / Pay Karo — ${rs(o.amount_paise)}</button>
    ${o.status === 'verification_pending' ? '<p class="badge">Payment check ho raha hai — confirm hote hi editing shuru hogi.</p>' : ''}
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

// ---- Deposit page: order bante hi customer seedha yaha aata hai.
// Bada exact unique-paise amount + copy button + isi page par QR + Pay button
// + fast-match window countdown + "Maine Pay Kar Diya". Payee UPI kahin text me nahi.
let depOrder = null;
async function openDeposit(id) {
  const r = await api('/api/orders/' + id); depOrder = r.order; curOrder = depOrder; const o = depOrder;
  $('detail').classList.add('hidden'); $('deposit').classList.remove('hidden'); go('deposit');
  renderDeposit();
  clearInterval(window._depInt); clearInterval(window._depPoll);
  window._depInt = setInterval(depTick, 1000);
  if (o.status === 'verification_pending' && !o.paid_at) startDepPolling();
  if (o.paid_at && o.delivery_eta && o.status !== 'delivered') startEtaTimer();
}
function closeDeposit() { $('deposit').classList.add('hidden'); $('myorders').classList.remove('hidden'); clearInterval(window._depInt); clearInterval(window._depPoll); loadOrders(); go('myorders'); }
function renderDeposit() {
  const o = depOrder; if (!o) return;
  const winEnd = Date.parse(o.created_at) + 30 * 60 * 1000;
  $('dep_body').innerHTML = `
  <p><b>${esc(o.template)}</b> · ${o.durationSec} sec · Order ID: <b>${o.id}</b><br>
  <small>Price: ${rs(o.base_paise)} (₹10 per 30 sec) · Font: ${esc(o.font)} · Voice: ${esc(o.voice)}</small></p>
  <span class="badge ${o.paid_at ? 'paid' : 'bad'}">${STATUS[o.status] || o.status}</span>
  ${o.paid_at ? `<p class="badge paid">✓ Payment Confirm Ho Gaya!</p>` + (o.status !== 'delivered' ? etaBox(o) : '<p class="badge paid">✓ Delivered — video order page par ready hai</p>')
  : `<p class="note">Deposit ke liye ye <b>exact amount</b> pay karo — ek bhi paisa alag hua to payment match nahi hoga:</p>
  <div class="bigamt" id="depAmount">${rs(o.amount_paise)}</div>
  <button class="cta small" onclick="copyAmount()">Amount Copy Karo</button>
  <img class="qr" src="/api/orders/${o.id}/qr" alt="UPI QR">
  <a class="paybtn" href="/api/orders/${o.id}/paylink">UPI App Se Pay Karo — ${rs(o.amount_paise)}</a>
  <div class="etabox"><div class="eta-timer" id="depWindow">30:00</div>
  <p class="note" id="depWindowNote">Fast-match window: isi time me pay karoge to payment jaldi confirm hoga. Der se pay kiya to bhi ghabrao mat — receipt 3 ghante tak check ho sakta hai.</p></div>
  ${o.status === 'verification_pending' ? '<p class="badge">Payment check ho raha hai — ye page khud refresh hokar confirm batayega, page band mat karo.</p>' : `<button class="cta" onclick="markPaidDeposit()">Maine Pay Kar Diya</button>`}
  <p class="note">Pay karne ke baad upar wala button dabao. Bina payment confirm hue video nahi banta — confirm hote hi yahi page par delivery countdown shuru ho jayega.</p>`}`;
  depTick();
}
function depTick() {
  const el = document.getElementById('depWindow'); if (!el || !depOrder) return;
  const rem = Date.parse(depOrder.created_at) + 30 * 60 * 1000 - Date.now();
  if (rem <= 0) { el.textContent = '00:00'; const n = document.getElementById('depWindowNote'); if (n) n.textContent = 'Fast-match window khatam — agar pay kar diya hai to "Maine Pay Kar Diya" dabao, receipt 3 ghante tak check ho sakta hai.'; return; }
  const s = Math.ceil(rem / 1000); el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
async function copyAmount() {
  const t = document.getElementById('depAmount').textContent.trim();
  try { await navigator.clipboard.writeText(t.replace('₹', '')); alert('Amount copy ho gaya: ' + t); }
  catch { const ta = document.createElement('textarea'); ta.value = t.replace('₹', ''); document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); alert('Amount copy ho gaya: ' + t); }
}
async function markPaidDeposit() { await post('/api/orders/' + depOrder.id + '/paid'); const r = await api('/api/orders/' + depOrder.id); depOrder = r.order; curOrder = depOrder; renderDeposit(); startDepPolling(); }
function startDepPolling() {
  clearInterval(window._depPoll);
  window._depPoll = setInterval(async () => {
    if (!depOrder) { clearInterval(window._depPoll); return; }
    try { const r = await api('/api/orders/' + depOrder.id); const o = r.order;
      if (o.paid_at) { depOrder = o; curOrder = o; clearInterval(window._depPoll); renderDeposit(); if (o.delivery_eta && o.status !== 'delivered') startEtaTimer(); }
      else if (o.status !== depOrder.status) { depOrder = o; renderDeposit(); }
    } catch {}
  }, 5000);
}
async function sendMsg() { if (!$('d_msgtext').value.trim()) return; await post('/api/orders/' + curOrder.id + '/message', { text: $('d_msgtext').value }); $('d_msgtext').value = ''; openOrder(curOrder.id); }
async function doRevision() { try { const r = await post('/api/orders/' + curOrder.id + '/revision', { text: $('rev_text').value }); $('revMsg').textContent = r.free ? 'Revision lag gaya (free). Remaining free: ' + r.remaining : 'Free revision khatam — pehle ' + rs(r.due_paise) + ' pay karo, upar payment section me.'; openOrder(curOrder.id); } catch (e) { $('revMsg').textContent = e.message; } }

init();
