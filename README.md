# MotionKaro — Motion Graphics Video Service

Paid motion-graphics video editing service. Customers sign up, pick from 16
template styles or simply describe the video in their own words ("Bata ke
Banwao"), choose font / voice / language / captions / colours / music / size,
and pay by length. Editing requests land in the Owner panel.

## Pricing (final)
- **Rs 10 per 30 seconds**, pro-rata: 30s ₹10 · 1 min ₹20 · 1:30 ₹30 ·
  2 min ₹40 · 3 min ₹60 · 5 min ₹100 · 10 min ₹200
- **2 revisions FREE** per video under 10 min; extra revisions **₹4 per 30 sec**.

## Payment — no API key (same method as the EXN tournament app)
- Every order gets an **exact unique-paise amount** (base + a collision-free
  1–99 paise suffix) that identifies the order 1:1.
- Customer pays that exact amount to the owner's FamPay UPI via an in-app
  **QR + UPI Pay button**. The payee UPI ID exists only in server config
  (`PAYEE_UPI` env) and inside the QR / `upi://` payload — it is **never
  printed as text** anywhere in the UI or API responses.
- Customer taps **"I have paid"** → order becomes *Payment Verification
  Pending*. **No video work starts until the owner marks the order Paid**
  after matching the exact amount on the FamPay/Gmail receipt-alert rail
  (`RECEIPT_GMAIL`, ~5 min window, rescue up to 3 hours, each receipt once).
- Owner panel (password set by the owner himself on first setup — no default
  password ships in the code): Paid → In Editing → Delivered (video link on
  the order) → Revision. Unpaid orders are server-blocked from editing/delivery.

## Run / deploy
```bash
npm install
npm start            # http://localhost:3100 (dev in-memory store)
npm run smoke        # 29-check end-to-end smoke test
```
Vercel: `vercel.json` routes everything through `api/index.js`.
Set env vars on the host:
- `DATABASE_URL` — Postgres (Neon/Supabase free tier) for durable storage.
  Without it a clearly-labelled dev-only in-memory store is used (data resets
  on cold start — do not run a real business on it).
- `PAYEE_UPI`, `RECEIPT_GMAIL`, `SESSION_SECRET` (optional overrides).

Tables are auto-created in schema `mgservice` on first boot — no manual SQL.
