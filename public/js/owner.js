const $ = id => document.getElementById(id);
const api = async (url, opt) => { const r = await fetch(url, opt); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Error'); return j; };
const post = (url, data) => api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) });
const rs = p => '₹' + (p / 100).toFixed(2).replace(/\.00$/, '');
const STATUS = { awaiting_payment: 'Payment Baki Hai', verification_pending: 'Payment Check Ho Raha Hai', paid: 'Paid — Queue Me Hai', in_editing: 'Editing Chal Rahi Hai', delivered: 'Delivered', revision: 'Revision Chal Raha Hai' };
let me = { loggedIn: false };
function esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }

async function init() {
  me = await api('/api/auth/me');
  $('navAuth').innerHTML = me.admin ? '<button onclick="doLogout()">Logout</button>' : '';
  const st = await api('/api/admin/status');
  if (st.setupNeeded) { $('adminGate').innerHTML = `<p>Pehli baar Owner password set karo — ye tum khud rakhoge, kahin share mat karna.</p><input id="ad_setup" type="password" placeholder="Naya Owner password (min 8)"><button class="cta" onclick="adminSetup()">Password Set Karo</button><p id="adMsg" class="msg"></p>`; return; }
  if (me.admin) { $('adminGate').innerHTML = ''; $('adminBody').classList.remove('hidden'); loadAdmin(); }
  else $('adminGate').innerHTML = `<input id="ad_pass" type="password" placeholder="Owner password"><button class="cta" onclick="adminLogin()">Owner Login</button><p id="adMsg" class="msg"></p>`;
}
async function doLogout() { await post('/api/auth/logout'); location.reload(); }
async function adminSetup() { try { await post('/api/admin/setup', { password: $('ad_setup').value }); location.reload(); } catch (e) { $('adMsg').textContent = e.message; } }
async function adminLogin() { try { await post('/api/admin/login', { password: $('ad_pass').value }); location.reload(); } catch (e) { $('adMsg').textContent = e.message; } }
function mmss(ms) { if (ms <= 0) return 'TIME HO GAYA — bas kuch hi der'; const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function adminCard(o) {
  const isNew = Date.now() - Date.parse(o.created_at) < 10 * 60 * 1000;
  const etaLine = o.paid_at && o.delivery_eta && o.status !== 'delivered' ? `<br><b>⏳ Delivery ETA bacha: ${mmss(Date.parse(o.delivery_eta) - Date.now())}</b> (kul andaz ${Math.round((o.eta_seconds || 300) / 60)} min)` : '';
  const btns = (o.status === 'verification_pending' ? `<button onclick="adminAct('${o.id}','mark_paid')">✓ Mark Paid (Receipt Matched)</button>` : '')
    + (o.revision_due_paise && o.revision_status === 'verification_pending' ? `<button onclick="adminAct('${o.id}','mark_paid')">✓ Mark Revision Paid</button>` : '')
    + (o.paid_at ? `<button onclick="adminStatus('${o.id}','in_editing')">In Editing</button><button onclick="adminDeliver('${o.id}')">Deliver Karo</button><button onclick="adminStatus('${o.id}','revision')">Revision</button>` : '<span class="badge bad">Bina payment — kaam shuru mat karo</span>');
  return `<div class="admin-order">${isNew ? '<span class="badge bad">🆕 NEW REQUEST</span> ' : ''}<b>${esc(o.template)}</b> · ${o.durationSec} sec · <b>${rs(o.amount_paise)}</b> (base ${rs(o.base_paise)} + ${o.suffix}p)<br><small>Request time: ${new Date(o.created_at).toLocaleString('en-IN')} · Order ID: ${o.id}</small><br>Status: <b>${STATUS[o.status] || o.status}</b>${o.paid_at ? ' · Paid ' + new Date(o.paid_at).toLocaleString('en-IN') : ''}${etaLine}<br><i>${esc(o.describe)}</i><br><small>Font: ${o.font} · Voice: ${o.voice}/${o.voiceSpeed} · ${o.language} · Cap: ${o.captions} · Music: ${o.music} · ${o.size} · Script: ${o.scriptOption} · Pace: ${o.pace} · Revisions: ${o.revisions_used || 0}${o.revision_due_paise ? ' · Revision due: ' + rs(o.revision_due_paise) + ' (' + (o.revision_status || '') + ')' : ''}</small><br>${btns}</div>`;
}
async function loadAdmin() {
  const r = await api('/api/admin/orders');
  if (!window._adminInt) window._adminInt = setInterval(() => { if (!$('adminBody').classList.contains('hidden')) loadAdmin(); }, 5000);
  $('adminNote').textContent = 'Payment verify: customer ke exact unique-paise amount ko FamPay/Gmail receipt alert (' + r.receiptGmail + ') se match karo — payment ~5 min me dikhta hai, 3 ghante tak rescue window, ek receipt sirf ek order par. Match ho tabhi Mark Paid dabao. Ye list har 5 second me khud refresh hoti hai — naya order NEW REQUEST chamak ke dikhega.';
  $('adminOrders').innerHTML = r.orders.map(adminCard).join('') || '<p class="note">Abhi koi order nahi aaya.</p>';
}
async function adminAct(id, action) { try { await post('/api/admin/orders/' + id, { action }); loadAdmin(); } catch (e) { alert(e.message); } }
async function adminStatus(id, status) { try { await post('/api/admin/orders/' + id, { action: 'status', status }); loadAdmin(); } catch (e) { alert(e.message); } }
async function adminDeliver(id) { const url = prompt('Video ka download/drive link paste karo:'); if (!url) return; try { await post('/api/admin/orders/' + id, { action: 'status', status: 'delivered', delivery_url: url }); loadAdmin(); } catch (e) { alert(e.message); } }
init();
