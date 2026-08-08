# Technical Architecture & System Topography

This document contains the developer technical specification, infrastructure rules, and cloud services mapping for the AETHER.GLASS E-Commerce platform.

> [!IMPORTANT]
> **Production UI Directive**: All consumer-facing storefront pages and business admin interfaces MUST remain clean of developer technical jargon, database port numbers, framework names, or internal architecture badges. All technical specifications must be maintained exclusively in codebase configuration and this documentation file.

---

## 1. System Technology Stack

| Layer | Technology | Infrastructure Purpose |
| :--- | :--- | :--- |
| **Frontend & Framework** | Next.js App Router (v16+) | Incremental Static Regeneration (ISR) catalog pages |
| **Language & Styling** | TypeScript & Tailwind CSS | Type-safe code with Glassmorphic design utility tokens |
| **Animations** | Framer Motion | Spring physics, 3D tilt tracking, cursor spotlight follow |
| **Client Storage** | IndexedDB (`idb-keyval`) | Offline cart persistence & guest session tokens |
| **NoSQL Database** | Firebase (Firestore) | Public catalog bundling, reviews, live delivery tracking |
| **Relational Database** | Supabase (PostgreSQL) | Master stock counters, financial orders, promotional coupons |
| **Connection Pooler** | Supabase PgBouncer (Port `6543`) | Transaction pooling to prevent connection exhaustion |
| **Rate Limiting & Locks** | Upstash Redis | Sliding-window IP rate limiter & atomic `DECR` stock locks |
| **Queue Buffer** | Upstash QStash | Asynchronous webhook queue for payment bursts |
| **Master Storage** | Cloudflare R2 | Master high-res product image storage ($0 egress bandwidth) |
| **Dynamic Image CDN** | Cloudinary | On-the-fly fetch URL engine with WebP/AVIF format optimization |
| **Payment Gateway** | Razorpay API | Encrypted checkout orders & HMAC-SHA256 signature verification |

---

## 2. Data Layer Architecture & Split Rules

```
                      +-----------------------------+
                      |    Next.js App Router       |
                      +--------------+--------------+
                                     |
             +-----------------------+-----------------------+
             |                                               |
             v                                               v
+------------------------+                       +------------------------+
|   Firebase Firestore   |                       |  Supabase PostgreSQL   |
|   (NoSQL Catalog)      |                       |  (PgBouncer Port 6543)  |
+------------------------+                       +------------------------+
| - Single-doc JSON      |                       | - Master inventory     |
|   catalog bundles      |                       | - Financial ledger     |
| - Customer reviews     |                       | - Promotional coupons  |
| - Live order status    |                       | - ACID transactions    |
+------------------------+                       +------------------------+
```

### Firestore Cost Protection Strategy
- Public product catalog items are aggregated into composite single-document JSON bundles (`ProductGroupBundle`).
- Fetching 20 items consumes **1 single read operation**, protecting the 50,000 daily read quota.

### Supabase PgBouncer Strategy
- All server backend operations communicate via the Supabase PgBouncer Transaction Pooler URL (Port `6543`).
- Prevents database connection exhaustion during traffic spikes.

---

## 3. High-Concurrency & Crash Protection Pipeline

1. **Sliding-Window Rate Limiting**:
   - Upstash Redis enforces IP-based rate limiting (5 requests per 10 seconds) on sensitive API endpoints (`/api/checkout`, `/api/coupons/validate`).
2. **Atomic Stock Locking**:
   - `reserveStockRedis()` executes atomic Redis `DECR` operations during order creation to prevent stock overselling race conditions.
3. **Async Webhook Buffer**:
   - Inbound Razorpay webhooks (`/api/webhooks/razorpay`) are validated via HMAC-SHA256 and queued to Upstash QStash worker (`/api/webhooks/qstash-process`) to decouple payment bursts from database execution limits.

---

## 4. Security & API Secret Isolation Rules

- **Server-Only Guard**: All backend database, payment, and queue modules include `import 'server-only';` at the top of the file to trigger build-time errors if accidentally imported into client components.
- **Environment Variables**: Only public keys (`NEXT_PUBLIC_RAZORPAY_KEY_ID`, `NEXT_PUBLIC_FIREBASE_API_KEY`) are exposed to client bundles. Secret keys (`RAZORPAY_KEY_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `QSTASH_TOKEN`) remain isolated to server runtime.
