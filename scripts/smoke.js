// End-to-end smoke test against an in-process server (in-memory store).
process.env.PORT = '0';
const http = require('http');
const handler = require('../server.js');
let pass = 0, fail = 0;
const ok = (name, cond) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); cond ? pass++ : fail++; };

async function main() {
  const srv = http.createServer(handler);
  await new Promise(r => srv.listen(0, r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const jar = {};
  const call = async (who, method, url, data) => {
    const headers = { 'Content-Type': 'application/json' };
    if (jar[who]) headers.Cookie = jar[who];
    const res = await fetch(base + url, { method, headers, body: data ? JSON.stringify(data) : undefined, redirect: 'manual' });
    const sc = res.headers.get('set-cookie'); if (sc) jar[who] = sc.split(';')[0];
    return res;
  };
  const json = async (who, m, u, d) => { const r = await call(who, m, u, d); return { status: r.status, body: await r.json().catch(() => ({})) }; };

  let r = await json('u', 'GET', '/health'); ok('health', r.body.ok && r.body.templates === 42);
  r = await json('u', 'GET', '/api/templates');
  const tpls = r.body.templates || [];
  ok('templates api returns 42', tpls.length === 42);
  ok('template names unique', new Set(tpls.map(t => t.name)).size === 42);
  const FIELDS = ['name','category','bestFor','desc','duration','size','visual','technique','font','voice','voiceSpeed','captions','music','hook','needs'];
  ok('every template has full 13-point detail', tpls.every(t => FIELDS.every(f => typeof t[f] === 'string' && t[f].trim().length > 0)));
  ok('horror batch = 10', tpls.filter(t => t.category === 'Horror Video').length === 10);
  ok('editing service batch item = 1', tpls.filter(t => t.category === 'Editing Service').length === 1);
  const NEWNAMES = ['Andheri Kahani — Horror Long Story','60 Second Darr — Horror Shorts','Rakshak vs Darr — VS Horror Story','Cinematic Film Look Video','Bolti Caption Video (Word-Sync)','Paper Collage Explainer (Vox Style)','Isometric Diagram Explainer','One-Take Kahani Video','Lambi Video Se Shorts Pack','What-If Animated Kahani Reel (Aap Wale Style)','Stick Figure Horror Kahani (Raat Wala Style)'];
  ok('animated story template = 1 (what-if kahani)', tpls.filter(t => t.category === 'Animated Story').length === 1);
  ok('horror story template = 1 (stick figure kahani)', tpls.filter(t => t.category === 'Horror Story').length === 1);
  ok('stick figure horror template present', tpls.some(t => t.name === 'Stick Figure Horror Kahani (Raat Wala Style)'));
  ok('all sampled new templates present', NEWNAMES.every(n => tpls.some(t => t.name === n)));
  ok('no phase-2/3 items sold (no Avatar/Blender/Parallax)', !tpls.some(t => /avatar|blender|parallax/i.test(t.name)));
  ok('no copyrighted horror characters anywhere', !JSON.stringify(tpls).includes('Stree') && !JSON.stringify(tpls).includes('Valak'));
  r = await json('u', 'GET', '/api/price?sec=30'); ok('price 30s = 1000 paise', r.body.paise === 1000);
  r = await json('u', 'GET', '/api/price?sec=60'); ok('price 60s = 2000 paise', r.body.paise === 2000);
  r = await json('u', 'GET', '/api/price?sec=600'); ok('price 600s = 20000 paise', r.body.paise === 20000);

  r = await json('u', 'POST', '/api/auth/signup', { name: 'Test User', email: 'test@example.com', password: 'testpass1' });
  ok('signup', r.body.ok === true);

  // ---- Unified mobile auth: EK form, Mobile + Password, EK button (owner ka locked pattern)
  r = await json('m1', 'POST', '/api/auth/mobile', { mobile: '9812345678', password: 'mobilepass1' });
  ok('mobile auth: naya number -> account auto-created + login', r.body.ok === true && r.body.created === true);
  r = await json('m1', 'POST', '/api/auth/name', { name: 'Mobile Wala User' });
  ok('mobile auth: login ke baad naam joda', r.body.ok === true && r.body.name === 'Mobile Wala User');
  r = await json('m1', 'GET', '/api/auth/me');
  ok('mobile auth: me -> naam + mobile dikhta hai', r.body.loggedIn === true && r.body.name === 'Mobile Wala User' && r.body.mobile === '9812345678');
  r = await json('m2', 'POST', '/api/auth/mobile', { mobile: '9812345678', password: 'mobilepass1' });
  ok('mobile auth: purana number + sahi password -> login (created:false)', r.body.ok === true && r.body.created === false);
  r = await json('m2', 'POST', '/api/auth/mobile', { mobile: '919812345678', password: 'mobilepass1' });
  ok('mobile auth: 91-prefix normalise hokar wahi account login', r.body.ok === true && r.body.created === false);
  r = await json('m3', 'POST', '/api/auth/mobile', { mobile: '9812345678', password: 'galatpass1' });
  ok('mobile auth: galat password -> 401, koi login nahi', r.status === 401 && !r.body.ok);
  r = await json('m3', 'POST', '/api/auth/signup', { name: 'Duplicate', mobile: '9812345678', password: 'whatever1' });
  ok('mobile auth: galat password ke baad bhi duplicate account NAHI bana (409)', r.status === 409);
  r = await json('m3', 'POST', '/api/auth/mobile', { mobile: '12345', password: 'mobilepass1' });
  ok('mobile auth: galat number format -> 400', r.status === 400);

  r = await json('u', 'POST', '/api/orders', { template: 'Kinetic Typography', describe: 'Mere shop ke liye reel banao', durationSec: 30, font: 'Hindi Devanagari', voice: 'Hindi Female Warm' });
  ok('order created', r.body.ok && r.body.order);
  const o = r.body.order;
  ok('unique paise suffix 1..99', o.suffix >= 1 && o.suffix <= 99 && o.amount_paise === 1000 + o.suffix);
  ok('order has no UPI id anywhere', !JSON.stringify(o).includes('9365989016') && !JSON.stringify(o).includes('@fam'));
  ok('font/voice saved', o.font === 'Hindi Devanagari' && o.voice === 'Hindi Female Warm');
  ok('ETA plain 30s order = 300s (4 min base + 1 min)', o.eta_seconds === 300);
  ok('no delivery_eta before payment', !o.delivery_eta);

  const home = await (await fetch(base + '/')).text();
  ok('homepage text has NO UPI number/id', !home.includes('9365989016') && !home.includes('@fam'));
  const appjs = await (await fetch(base + '/js/app.js')).text();
  ok('frontend JS has NO UPI number/id', !appjs.includes('9365989016') && !appjs.includes('@fam'));

  // ---- Complaint fixes: single mobile form, deposit page, no public owner login
  ok('homepage: EK form — Mobile + Password + EK button', home.includes('Login / Account Banayein') && home.includes('id="ma_mobile"') && home.includes('id="ma_pass"'));
  ok('homepage: purana tabbed signup/login form GAYA', !home.includes('su_email') && !home.includes('tabSignup') && !home.includes('Signup Karo'));
  ok('homepage: Owner Login / Owner Panel ka koi public nishan NAHI', !home.includes('Owner Login') && !home.includes('Owner Panel') && !home.includes('id="admin"'));
  ok('app.js: Owner Login / Owner Panel text NAHI', !appjs.includes('Owner Login') && !appjs.includes('Owner Panel'));
  ok('homepage: dedicated Deposit section hai', home.includes('id="deposit"') && home.includes('Deposit — Payment Karo'));
  ok('app.js: deposit page ke saare elements', appjs.includes('openDeposit') && appjs.includes('Maine Pay Kar Diya') && appjs.includes('Amount Copy Karo') && appjs.includes('Deposit / Pay Karo') && appjs.includes('depWindow'));
  const ownerPage = await fetch(base + '/owner');
  const ownerHtml = await ownerPage.text();
  ok('hidden /owner route par hi panel khulta hai', ownerPage.status === 200 && ownerHtml.includes('Owner Panel') && ownerHtml.includes('/js/owner.js'));

  const qr = await call('u', 'GET', '/api/orders/' + o.id + '/qr');
  const qrBuf = Buffer.from(await qr.arrayBuffer());
  ok('QR is a PNG', qr.headers.get('content-type') === 'image/png' && qrBuf[0] === 0x89 && qrBuf[1] === 0x50);

  const pl = await call('u', 'GET', '/api/orders/' + o.id + '/paylink');
  ok('paylink redirects to upi intent with exact amount', pl.status === 302 && (pl.headers.get('location') || '').includes('am=' + (o.amount_paise / 100).toFixed(2)));

  // Admin: setup own password, try to cheat the flow
  r = await json('a', 'POST', '/api/admin/setup', { password: 'owner-own-pass-1' }); ok('admin setup', r.body.ok);
  r = await json('a', 'POST', '/api/admin/orders/' + o.id, { action: 'status', status: 'in_editing' });
  ok('unpaid order CANNOT go to editing (403)', r.status === 403);
  r = await json('a', 'POST', '/api/admin/orders/' + o.id, { action: 'mark_paid' });
  ok('mark_paid blocked before customer says paid (400)', r.status === 400);

  r = await json('u', 'POST', '/api/orders/' + o.id + '/paid'); ok('I have paid tap', r.body.ok);
  r = await json('u', 'GET', '/api/orders/' + o.id); ok('status verification_pending', r.body.order.status === 'verification_pending');
  r = await json('u', 'POST', '/api/orders/' + o.id + '/revision', { text: 'x' });
  ok('revision blocked before paid', r.status === 403);

  r = await json('a', 'POST', '/api/admin/orders/' + o.id, { action: 'mark_paid' }); ok('admin mark paid after verification_pending', r.body.ok);
  r = await json('u', 'GET', '/api/orders/' + o.id);
  const etaMs = Date.parse(r.body.order.delivery_eta) - Date.parse(r.body.order.paid_at);
  ok('delivery_eta set at mark_paid = paid_at + eta_seconds', r.body.order.delivery_eta && Math.abs(etaMs - r.body.order.eta_seconds * 1000) < 5000);
  r = await json('a', 'POST', '/api/admin/orders/' + o.id, { action: 'status', status: 'in_editing' }); ok('paid -> in_editing', r.body.ok);
  r = await json('a', 'POST', '/api/admin/orders/' + o.id, { action: 'status', status: 'delivered', delivery_url: 'https://example.com/video.mp4' }); ok('delivered with link', r.body.ok);

  r = await json('u', 'POST', '/api/orders/' + o.id + '/revision', { text: 'pehla change' }); ok('revision 1 free', r.body.free === true && r.body.remaining === 1);
  r = await json('u', 'POST', '/api/orders/' + o.id + '/revision', { text: 'dusra change' }); ok('revision 2 free', r.body.free === true && r.body.remaining === 0);
  r = await json('u', 'POST', '/api/orders/' + o.id + '/revision', { text: 'teesra change' }); ok('revision 3 charged Rs4/30s = 400 paise', r.body.free === false && r.body.due_paise === 400);

  r = await json('u', 'POST', '/api/orders/' + o.id + '/message', { text: 'aur ek note' }); ok('message thread post', r.body.ok);
  r = await json('a', 'GET', '/api/admin/orders'); ok('admin sees order + amount', r.body.orders.length === 1 && r.body.orders[0].amount_paise === o.amount_paise);

  // second order same base gets a different suffix
  r = await json('u', 'POST', '/api/orders', { describe: 'dusra order', durationSec: 30 });
  ok('second order pending too', r.body.ok);
  const o2 = r.body.order;
  r = await json('u', 'POST', '/api/orders', { describe: 'teesra order', durationSec: 30 });
  const o3 = r.body.order;
  ok('suffixes unique among simultaneously pending orders', o3.suffix !== o2.suffix && o3.amount_paise !== o2.amount_paise);

  // order with a NEW horror template must be accepted and saved as-is
  r = await json('u', 'POST', '/api/orders', { template: 'Andheri Kahani — Horror Long Story', describe: 'Meri horror kahani ka video banao', durationSec: 300, font: 'Hindi Devanagari', voice: 'Hindi Male Calm', voiceSpeed: 'Slow' });
  ok('order with new horror template accepted', r.body.ok && r.body.order && r.body.order.template === 'Andheri Kahani — Horror Long Story');
  r = await json('u', 'POST', '/api/orders', { template: 'Lambi Video Se Shorts Pack', describe: 'Podcast se shorts banao', durationSec: 60 });
  ok('order with editing-service template accepted', r.body.ok && r.body.order && r.body.order.template === 'Lambi Video Se Shorts Pack');

  // ETA complexity: 60s heavy template + own voice + Muse script
  // = 240 base + 120 length + 180 heavy + 120 voice + 120 script = 780s
  r = await json('u', 'POST', '/api/orders', { template: 'Paper Collage Explainer (Vox Style)', describe: 'complex order', durationSec: 60, voice: "Customer's Own Voice", scriptOption: 'muse' });
  ok('ETA complex 60s order = 780s', r.body.ok && r.body.order.eta_seconds === 780);
  // ETA heavy: 60s stick-figure horror (heavy list) = 240 base + 120 length + 180 heavy = 540s
  r = await json('u', 'POST', '/api/orders', { template: 'Stick Figure Horror Kahani (Raat Wala Style)', describe: 'Meri lok-katha wali horror kahani', durationSec: 60, voice: 'Hindi Male Calm', voiceSpeed: 'Slow' });
  ok('order with stick-figure horror template accepted + heavy ETA 540s', r.body.ok && r.body.order && r.body.order.template === 'Stick Figure Horror Kahani (Raat Wala Style)' && r.body.order.eta_seconds === 540);
  // ETA length scaling: 120s plain = 240 + 240 = 480s
  r = await json('u', 'POST', '/api/orders', { describe: 'lamba plain order', durationSec: 120 });
  ok('ETA plain 120s order = 480s', r.body.ok && r.body.order.eta_seconds === 480);

  console.log(`\n${pass} passed, ${fail} failed`);
  srv.close(); process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
