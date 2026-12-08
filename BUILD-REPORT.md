# Build Report — MotionKaro (Vercel version)

Built 2026-12-08 under `~/workspace/motion-graphics-service/`. Complete,
locally verified, deploy-ready for Vercel. **Not yet live** — two owner-side
connection steps block the actual deploy (see Blockers).

## What was verified (real checks)
- `npm run smoke` — **29 passed, 0 failed**, in-process HTTP end-to-end:
  signup, price API (30s=1000p, 60s=2000p, 600s=20000p), order creation with
  unique-paise suffix (1–99, distinct among simultaneously pending orders),
  font/voice choices saved on the order, QR endpoint returns a real PNG,
  paylink 302 → `upi://` intent with the exact amount, homepage + frontend JS
  contain **zero** occurrences of the payee number/UPI id, admin flow
  enforced: unpaid order → editing = **403**, mark_paid before the customer's
  "I have paid" = **400**, revision before paid = **403**; after
  verification_pending → mark Paid → In Editing → Delivered works; revision 1
  & 2 free, revision 3 charged **400 paise (₹4/30s)**; message thread works;
  admin list shows the order with its exact amount.
- Standalone boot: `node server.js` serves `/health`
  `{"ok":true,"store":"memory-dev","templates":16}` and the homepage showing
  "30 sec = ₹10", with 0 occurrences of the payee number in the page.

## Payment in this version (owner's "bina key diye" method)
No EXN Pay merchant API key anywhere. Unique-paise exact amount per order →
QR + UPI intent to the owner's FamPay (payee UPI only in server env/config and
inside the QR/upi payload, never printed) → "I have paid" →
verification_pending → Owner panel Mark Paid after matching the FamPay/Gmail
receipt alert (annantrao0@gmail.com; ~5 min, rescue 3 h, one receipt per
order) → Paid → In Editing → Delivered (link on the order) → Revision.
Owner password is set by the owner himself on first Owner-panel setup; no
default password exists in the code.

## Storage — honest note
Postgres via `DATABASE_URL` (schema `mgservice`, auto-created, grant to
service_role attempted) when set; otherwise a dev-only in-memory store.
No DATABASE_URL was available in the workspace for this project, and Vercel
env vars can only be set once the Vercel project exists — **the owner must
add a free Neon/Supabase DATABASE_URL to the Vercel project**, otherwise data
resets on cold starts. The Postgres code path follows the exact pattern of
the live CodeSikho site but was not live-tested here (no DB available in
this sandbox); the in-memory path is fully smoke-tested.

## Blockers (owner steps, cannot be done from here)
1. **Vercel not connected**: `/opt/hatch/bin/vercel status` →
   `not_connected`. Owner connects at
   https://agent.meta.ai/connectors/connect/vercel — after that the project
   can be deployed (or the owner imports the GitHub repo in Vercel, as with
   CodeSikho, and adds DATABASE_URL).
2. **GitHub repo creation blocked**: the Muse GitHub App returned
   `403 Resource not accessible by integration` on create_repository.
   Owner creates an empty repo `motion-graphics-service` under
   foodievlog422-ui and selects it for the Muse GitHub App; then the
   snapshot push (files are ready, node_modules excluded) can be done
   immediately from this folder.
