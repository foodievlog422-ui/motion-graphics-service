// Storage: Postgres (schema `mgservice`) when DATABASE_URL is set, else a
// DEV-ONLY in-memory store with the identical async interface.
// On Vercel, set DATABASE_URL (free Neon/Supabase Postgres) for durable data;
// without it the in-memory store resets whenever the function cold-starts.
const crypto = require('crypto');

const uid = (p) => p + '_' + crypto.randomBytes(6).toString('hex');
const now = () => new Date().toISOString();

class MemoryStore {
  constructor() { this.users = new Map(); this.orders = new Map(); this.messages = []; this.sessions = new Map(); this.settings = new Map(); this.kind = 'memory-dev'; }
  async init() {}
  async createUser(u) { this.users.set(u.id, u); return u; }
  async updateUser(id, patch) { const u = this.users.get(id); if (!u) return null; Object.assign(u, patch); return u; }
  async userByLogin(login) { for (const u of this.users.values()) if (u.email === login || u.mobile === login) return u; return null; }
  async userById(id) { return this.users.get(id) || null; }
  async createOrder(o) { this.orders.set(o.id, o); return o; }
  async orderById(id) { return this.orders.get(id) || null; }
  async ordersByUser(uid_) { return [...this.orders.values()].filter(o => o.user_id === uid_).sort((a,b)=>b.created_at.localeCompare(a.created_at)); }
  async allOrders() { return [...this.orders.values()].sort((a,b)=>b.created_at.localeCompare(a.created_at)); }
  async updateOrder(id, patch) { const o = this.orders.get(id); if (!o) return null; Object.assign(o, patch); return o; }
  async reservedSuffixes(base) { return [...this.orders.values()].filter(o => o.base_paise === base && ['awaiting_payment','verification_pending'].includes(o.status)).map(o => o.suffix); }
  async addMessage(m) { this.messages.push(m); return m; }
  async messagesByOrder(oid) { return this.messages.filter(m => m.order_id === oid).sort((a,b)=>a.created_at.localeCompare(b.created_at)); }
  async setSession(token, data) { this.sessions.set(token, data); }
  async getSession(token) { return this.sessions.get(token) || null; }
  async delSession(token) { this.sessions.delete(token); }
  async getSetting(k) { return this.settings.get(k) || null; }
  async setSetting(k, v) { this.settings.set(k, v); }
}

class PgStore {
  constructor(url) { const { Pool } = require('pg'); this.pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false } }); this.kind = 'postgres'; }
  async init() {
    const q = (s, p) => this.pool.query(s, p);
    await q(`CREATE SCHEMA IF NOT EXISTS mgservice`);
    await q(`CREATE TABLE IF NOT EXISTS mgservice.users (id text PRIMARY KEY, name text, email text UNIQUE, mobile text UNIQUE, pass_hash text, salt text, created_at timestamptz DEFAULT now())`);
    await q(`CREATE TABLE IF NOT EXISTS mgservice.orders (id text PRIMARY KEY, user_id text, data jsonb, created_at timestamptz DEFAULT now())`);
    await q(`CREATE TABLE IF NOT EXISTS mgservice.messages (id text PRIMARY KEY, order_id text, data jsonb, created_at timestamptz DEFAULT now())`);
    await q(`CREATE TABLE IF NOT EXISTS mgservice.sessions (token text PRIMARY KEY, data jsonb, created_at timestamptz DEFAULT now())`);
    await q(`CREATE TABLE IF NOT EXISTS mgservice.settings (k text PRIMARY KEY, v text)`);
    await q(`GRANT ALL ON ALL TABLES IN SCHEMA mgservice TO service_role`).catch(()=>{});
  }
  async createUser(u) { await this.pool.query(`INSERT INTO mgservice.users (id,name,email,mobile,pass_hash,salt) VALUES ($1,$2,$3,$4,$5,$6)`, [u.id,u.name,u.email,u.mobile,u.pass_hash,u.salt]); return u; }
  async updateUser(id, patch) { if (patch.name !== undefined) await this.pool.query(`UPDATE mgservice.users SET name=$2 WHERE id=$1`, [id, patch.name]); return this.userById(id); }
  async userByLogin(login) { const r = await this.pool.query(`SELECT * FROM mgservice.users WHERE email=$1 OR mobile=$1`, [login]); return r.rows[0] || null; }
  async userById(id) { const r = await this.pool.query(`SELECT * FROM mgservice.users WHERE id=$1`, [id]); return r.rows[0] || null; }
  async createOrder(o) { await this.pool.query(`INSERT INTO mgservice.orders (id,user_id,data) VALUES ($1,$2,$3)`, [o.id, o.user_id, JSON.stringify(o)]); return o; }
  async orderById(id) { const r = await this.pool.query(`SELECT data FROM mgservice.orders WHERE id=$1`, [id]); return r.rows[0] ? r.rows[0].data : null; }
  async ordersByUser(uid_) { const r = await this.pool.query(`SELECT data FROM mgservice.orders WHERE user_id=$1 ORDER BY created_at DESC`, [uid_]); return r.rows.map(x=>x.data); }
  async allOrders() { const r = await this.pool.query(`SELECT data FROM mgservice.orders ORDER BY created_at DESC`); return r.rows.map(x=>x.data); }
  async updateOrder(id, patch) { const o = await this.orderById(id); if (!o) return null; Object.assign(o, patch); await this.pool.query(`UPDATE mgservice.orders SET data=$2 WHERE id=$1`, [id, JSON.stringify(o)]); return o; }
  async reservedSuffixes(base) { const r = await this.pool.query(`SELECT data FROM mgservice.orders WHERE data->>'status' IN ('awaiting_payment','verification_pending') AND (data->>'base_paise')::int=$1`, [base]); return r.rows.map(x=>x.data.suffix); }
  async addMessage(m) { await this.pool.query(`INSERT INTO mgservice.messages (id,order_id,data) VALUES ($1,$2,$3)`, [m.id, m.order_id, JSON.stringify(m)]); return m; }
  async messagesByOrder(oid) { const r = await this.pool.query(`SELECT data FROM mgservice.messages WHERE order_id=$1 ORDER BY created_at ASC`, [oid]); return r.rows.map(x=>x.data); }
  async setSession(token, data) { await this.pool.query(`INSERT INTO mgservice.sessions (token,data) VALUES ($1,$2) ON CONFLICT (token) DO UPDATE SET data=$2`, [token, JSON.stringify(data)]); }
  async getSession(token) { const r = await this.pool.query(`SELECT data FROM mgservice.sessions WHERE token=$1`, [token]); return r.rows[0] ? r.rows[0].data : null; }
  async delSession(token) { await this.pool.query(`DELETE FROM mgservice.sessions WHERE token=$1`, [token]); }
  async getSetting(k) { const r = await this.pool.query(`SELECT v FROM mgservice.settings WHERE k=$1`, [k]); return r.rows[0] ? r.rows[0].v : null; }
  async setSetting(k, v) { await this.pool.query(`INSERT INTO mgservice.settings (k,v) VALUES ($1,$2) ON CONFLICT (k) DO UPDATE SET v=$2`, [k, v]); }
}

async function makeStore() {
  const url = process.env.DATABASE_URL;
  const s = url ? new PgStore(url) : new MemoryStore();
  await s.init();
  return s;
}
module.exports = { makeStore, uid, now };
