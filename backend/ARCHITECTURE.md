# Instant Kirana — Backend Architecture

## Overview

Production-grade microservices backend for a hyperlocal grocery delivery platform. Each service owns its data, communicates async via Kafka, and scales independently.

---

## Service Map

```
Client Apps (React Native)
         │
         ▼
   ┌─────────────┐     Rate limiting · JWT auth · Health aggregation
   │ API Gateway │ :3000
   └──────┬──────┘
          │ HTTP proxy (http-proxy-middleware)
          ├──────────────────────────────────────────────────────┐
          │                                                      │
   ┌──────┴──────────────────────────────────────────────────┐  │
   │                   Microservices                          │  │
   │                                                          │  │
   │  auth-service      :3001   PostgreSQL + Redis            │  │
   │  user-service      :3002   PostgreSQL                    │  │
   │  store-service     :3003   MongoDB + Redis Geo + ES      │  │
   │  order-service     :3004   PostgreSQL + Redis cache      │  │
   │  inventory-service :3005   MongoDB + Elasticsearch       │  │
   │  payment-service   :3006   PostgreSQL + Razorpay         │  │
   │  delivery-service  :3007   PostgreSQL + Redis Geo + WS   │  │
   │  notification-svc  :3008   Redis + FCM + Twilio          │  │
   │  analytics-service :3009   ClickHouse                    │  │
   └──────────────────────────────────────────────────────────┘  │
                                                                  │
          Kafka (async events — nothing blocks)  ◄────────────────┘
```

---

## Database Strategy

| Data | Database | Why |
|------|----------|-----|
| Users, Orders, Payments, Deliveries | **PostgreSQL** | ACID, relational, reliable |
| Store Catalogue, Products | **MongoDB** | Flexible schema, varied product types |
| Sessions, Cart, OTPs, Rate limits | **Redis** | In-memory, microsecond reads |
| Product & Store Search | **Elasticsearch** | Fuzzy search, instant results |
| Delivery partner locations | **Redis Geo** | `GEOSEARCH` within radius, live tracking |
| Analytics events | **ClickHouse** | Billions of rows, sub-second aggregation |
| Images, banners, logos | **MinIO (S3-compatible)** | Cheap, CDN-ready |

### Scaling rules
- **PostgreSQL** → Read replicas from Day 1. PgBouncer for connection pooling (already wired). Partition `orders` by `created_at` at scale.
- **Redis** → Separate logical databases: `db0` sessions/OTP, `db1` cache, `db2` geo. Redis Cluster at HA threshold.
- **MongoDB** → Shard by `storeId` at scale; each store's data stays local.
- **ClickHouse** → MergeTree partitioned by month + materialized views for pre-aggregation (already in schema).

---

## Kafka Event Flow

When a customer places an order, these events fire **in parallel, nothing blocking**:

```
order-service   → ORDER_PLACED →┬→ store-service        (increment order count)
                                 ├→ inventory-service    (decrement stock)
                                 ├→ notification-service (push to customer + SMS)
                                 └→ analytics-service    (log event to ClickHouse)

kirana-app marks ready →  ORDER_PACKED →┬→ delivery-service (find nearest rider, assign)
                                         └→ notification-service (push to customer)

delivery confirms →  ORDER_DELIVERED →┬→ order-service (mark delivered)
                                       ├→ payment-service (trigger payout split)
                                       └→ analytics-service (delivery metric)
```

### All Kafka topics

| Topic | Producer | Consumers |
|-------|----------|-----------|
| `order.placed` | order-service | store, inventory, notification, analytics |
| `order.accepted` | order-service | notification, analytics |
| `order.packed` | order-service | delivery-service, notification |
| `order.picked` | delivery-service | order-service, notification |
| `order.delivered` | delivery-service | order-service, payment, notification, analytics |
| `order.cancelled` | order-service | inventory (restore stock), payment (refund), notification |
| `payment.success` | payment-service | order-service |
| `payment.failed` | payment-service | order-service (cancel), notification |
| `delivery.assigned` | delivery-service | order-service, notification |
| `delivery.location` | delivery-service | analytics |
| `inventory.low_stock` | inventory-service | notification (alert owner) |
| `store.status_changed` | store-service | (broadcast via WS) |

---

## Real-time Communication

**delivery-service** runs **Socket.IO** alongside HTTP:
- Delivery partners send `location` events every 5s → stored in Redis Geo + pushed to Kafka
- Customer apps subscribe to `order:delivered` events per order room
- Admin dashboard gets store status changes in real time

---

## Getting Started

### Prerequisites
- Docker + Docker Compose
- Node.js ≥ 20
- pnpm ≥ 9

### Run everything locally

```bash
# 1. Clone and enter backend
cd "instant kirana/backend"

# 2. Copy env
cp .env.example .env
# Edit .env with your Twilio, Razorpay, FCM keys

# 3. Start all infrastructure (DBs + Kafka)
docker compose up -d postgres redis mongodb elasticsearch kafka zookeeper clickhouse minio

# 4. Install all dependencies (monorepo)
pnpm install

# 5. Build shared packages first
pnpm --filter=@kirana/common build
pnpm --filter=@kirana/kafka-client build

# 6. Start all services in dev mode
pnpm -r dev

# 7. API Gateway is on http://localhost:3000
# Kafka UI on http://localhost:8080
# MinIO console on http://localhost:9001
```

### Docker: run the whole stack

```bash
docker compose up -d
```

---

## Service Dockerfiles

Each service has an identical pattern:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm i -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
CMD ["node", "dist/index.js"]
```

---

## Inter-service Communication

| Pattern | Protocol | Used for |
|---------|----------|---------|
| Client → Backend | REST/JSON over HTTP | All mobile app calls |
| Service → Service (sync) | HTTP via API Gateway (internal DNS) | Auth checks, user lookups |
| Service → Service (async) | **Kafka** | Order lifecycle, notifications, analytics |
| Real-time client updates | **Socket.IO** | Delivery tracking, order status push |
| Caching layer | **Redis** | Orders, store data (TTL-based) |

> **Why not gRPC yet?** HTTP + JSON is simpler to debug and works fine at <10K orders/day. Switch to gRPC (with proto definitions) when latency between services becomes measurable. The architecture supports it without structural changes.

---

## Security Checklist

- [x] JWT short-lived access tokens (15 min) + refresh tokens (30 days)
- [x] Refresh tokens stored in Redis — revocable instantly
- [x] OTPs expire in 5 minutes via Redis TTL
- [x] Razorpay signature HMAC verified before marking payment as paid
- [x] PgBouncer limits DB connections (no connection exhaustion)
- [x] Rate limiting at API Gateway (300 req/min/IP)
- [x] Helmet.js security headers on all services
- [ ] TODO: mTLS between services in production (use Istio/Linkerd)
- [ ] TODO: Secrets via AWS Secrets Manager / Vault (not env files)
- [ ] TODO: WAF in front of API Gateway (AWS WAF / Cloudflare)
