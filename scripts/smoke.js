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

  let r = await json('u', 'GET', '/health'); ok('health', r.body.ok && r.body.templates === 16);
  r = await json('u', 'GET', '/api/price?sec=30'); ok('price 30s = 1000 paise', r.body.paise === 1000);
  r = await json('u', 'GET', '/api/price?sec=60'); ok('price 60s = 2000 paise', r.body.paise === 2000);
  r = await json('u', 'GET', '/api/price?sec=600'); ok('price 600s = 20000 paise', r.body.paise === 20000);

  r = await json('u', 'POST', '/api/auth/signup', { name: 'Test User', email: 'test@example.com', password: 'testpass1' });
  ok('signup', r.body.ok === true);

  r = await json('u', 'POST', '/api/orders', { template: 'Kinetic Typography', describe: 'Mere shop ke liye reel banao', durationSec: 30, font: 'Hindi Devanagari', voice: 'Hindi Female Warm' });
  ok('order created', r.body.ok && r.body.order);
  const o = r.body.order;
  ok('unique paise suffix 1..99', o.suffix >= 1 && o.suffix <= 99 && o.amount_paise === 1000 + o.suffix);
  ok('order has no UPI id anywhere', !JSON.stringify(o).includes('9365989016') && !JSON.stringify(o).includes('@fam'));
  ok('font/voice saved', o.font === 'Hindi Devanagari' && o.voice === 'Hindi Female Warm');

  const home = await (await fetch(base + '/')).text();
  ok('homepage text has NO UPI number/id', !home.includes('9365989016') && !home.includes('@fam'));
  const appjs = await (await fetch(base + '/js/app.js')).text();
  ok('frontend JS has NO UPI number/id', !appjs.includes('9365989016') && !appjs.includes('@fam'));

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

  console.log(`\n${pass} passed, ${fail} failed`);
  srv.close(); process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
