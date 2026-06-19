# 🛒 Instant Kirana — Hyperlocal Quick-Commerce Platform

> Quick commerce for the *other* India. A Blinkit-style 10–45 minute grocery delivery platform built for Tier-2/3 cities that Blinkit, Zepto, and Instamart don't reach — by turning existing neighbourhood kirana shops into micro-fulfilment centres.

<p align="left">
  <img alt="React Native" src="https://img.shields.io/badge/React_Native-0.81-61DAFB?logo=react&logoColor=white">
  <img alt="Expo" src="https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white">
  <img alt="NestJS" src="https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-TypeORM-4169E1?logo=postgresql&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white">
  <img alt="Redis" src="https://img.shields.io/badge/Redis-Upstash-DC382D?logo=redis&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white">
</p>

**Status:** Pre-launch MVP — fully built, not yet deployed to production.
**Author:** Rudra Samadhiya · [LinkedIn](https://www.linkedin.com/in/rudra-samadhiya) · [Portfolio](https://profile-steel-nine.vercel.app)

<!-- Once deployed, add: 🔗 **Live demo:** https://... | 📺 **Demo video:** https://... -->

---

## The Problem

India has 12M+ kirana stores, the backbone of local retail — but they have no digital presence and are losing customers to big quick-commerce players. Meanwhile, Blinkit / Zepto / Instamart only operate in metros, leaving hundreds of Tier-2/3 cities (Bhopal, Jabalpur, Indore, Gwalior, Raipur, Nagpur…) with **no quick-commerce option at all**.

**Instant Kirana fills that gap** — no expensive dark stores, just the local shops customers already trust, brought online with a Hindi-first, low-data experience that works on mid-range Android phones and 3G.

---

## What's in this repo

A full, end-to-end system: **4 client apps + a microservices backend.**

| App | Users | Platform | Folder |
|-----|-------|----------|--------|
| **Customer App** | Shoppers ordering groceries | React Native (Android/iOS) | [`customer-app/`](./customer-app) |
| **Kirana Owner App** | Shop owners managing orders & inventory | React Native (Android) | [`kirana-app/`](./kirana-app) |
| **Delivery Partner App** | Riders fulfilling deliveries | React Native (Android) | [`delivery-app/`](./delivery-app) |
| **Admin Dashboard** | Operations team | Web | [`admin-app/`](./admin-app) |
| **Backend** | 7 NestJS microservices | Node.js / NestJS | [`instant-kirana-backend/`](./instant-kirana-backend) |

---

## Architecture

```mermaid
flowchart TB
    subgraph Clients
        C[Customer App<br/>React Native]
        K[Kirana Owner App<br/>React Native]
        D[Delivery App<br/>React Native]
        A[Admin Dashboard<br/>Web]
    end

    GW[API Gateway / Nginx]

    subgraph Services[NestJS Microservices]
        AUTH[auth-service]
        STORE[store-service]
        PROD[product-service]
        ORDER[order-service]
        EARN[earnings-service]
        MEDIA[media-service]
        NOTIF[notification-service]
    end

    subgraph Data
        PG[(PostgreSQL<br/>TypeORM)]
        MG[(MongoDB<br/>catalog/search)]
        RD[(Redis<br/>cache)]
    end

    WS{{Socket.IO<br/>realtime}}
    PAY{{Razorpay}}

    C & K & D & A --> GW --> Services
    Services --> PG & MG & RD
    C <-->|live order/delivery status| WS
    K <-->|new orders| WS
    D <-->|live GPS| WS
    ORDER --> WS
    EARN --> PAY
```

**Backend services:** `auth` · `store` · `product` · `order` · `earnings` · `media` · `notification` — each an independent NestJS app, orchestrated with **Docker Compose** (Postgres, Redis, MongoDB, plus Elasticsearch / Kafka / ClickHouse / MinIO for scale-out).

---

## Tech Stack

**Mobile (all 3 apps)** — React Native · Expo · TypeScript · React Navigation · **Zustand** (state) · **NativeWind** (Tailwind for RN) · **MMKV** (fast local storage) · Axios · **Socket.IO client**

**Backend** — **NestJS** (TypeScript) · **TypeORM + PostgreSQL** · **MongoDB** (catalog & search) · **Redis / Upstash** (cache) · **JWT + Passport** auth · **Razorpay** payments · Docker / Docker Compose · Nginx

**Web** — Admin dashboard (browser) + customer web build

---

## ⚡ Engineering Highlights

This project is built around one obsession: **removing every visible wait** on slow networks. Highlights:

- **Real-time everything.** Order status and live delivery GPS pushed over **Socket.IO** with an infinite-retry reconnect profile (jittered backoff, idempotent room subscriptions) and a **5s REST-polling fallback** + 30s safety sync — so status never stalls when the socket drops on 3G.
- **Multi-layer caching.** Redis server cache (store inventory 30 min, search 90s) → Vercel **edge cache** with `stale-while-revalidate` → **WebP image CDN** (server-side resize, q72) → client-side **predictive prefetch** that warms the most likely next screens. Store pages render with *zero wait* when warm.
- **Optimistic UI.** Cart add / quantity changes mutate local Zustand state synchronously and persist in the background — instant feedback, no round-trip. (Order *placement* intentionally waits on the server — correctness beats speed for payments.)
- **Server-Driven UI (SDUI).** The whole above-the-fold home layout (banners, categories, promos) is server-configured and edge-cached; the app paints the last-cached config instantly, then swaps in fresh layout — and **feature flags** enable gradual rollout.
- **Fast, safe search.** Weighted MongoDB `$text` index (name 10× / brand 5× / Hindi 5×), **ReDoS-safe** escaped regex fallback, and field projection so the wire payload carries only what the screen renders.
- **Cold-start resilience.** Device-local stale-while-revalidate cache means the last store list / inventory renders instantly, even offline.

---

## Getting Started

> Requires Node ≥ 20, pnpm ≥ 9, Docker, and the Expo CLI.

```bash
# 1. Backend — spin up infra + all services
cd instant-kirana-backend
docker compose up -d postgres redis mongodb
pnpm install
pnpm -r dev            # runs all NestJS microservices

# 2. Customer app (repeat for kirana-app / delivery-app)
cd ../customer-app
npm install
npx expo start         # scan the QR with Expo Go

# 3. Admin dashboard
cd ../admin-app
npm install && npm run dev
```

Add a `.env` in each service/app (see `.env.example` where present) for database URLs, JWT secret, and the Razorpay test keys.

---

## 📸 Screenshots

<!-- TODO: drop real screenshots/GIFs into a /screenshots folder and embed them here.
     Recruiters look at these first. Suggested: customer home, store + cart,
     live order tracking, kirana order screen, delivery map, admin dashboard. -->

| Customer — Home | Live Order Tracking | Kirana — Orders | Admin Dashboard |
|---|---|---|---|
| _add screenshot_ | _add screenshot_ | _add screenshot_ | _add screenshot_ |

---

## Roadmap

- [ ] Deploy backend (Railway/Render) + managed DBs (Neon · MongoDB Atlas · Upstash)
- [ ] Ship customer **web build** to Vercel for a public live demo
- [ ] Launch Bhopal pilot — onboard first kirana stores
- [ ] Delivery-partner live GPS in production
- [ ] Hindi localisation pass across all apps

---

## License

MIT — see [`LICENSE`](./LICENSE).

---

<sub>Built solo by **Rudra Samadhiya**, B.Tech CSE (Data Science), IIIT Bhopal. Designing and building production-grade, distributed systems end to end.</sub>
