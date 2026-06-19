# Instant Kirana — Complete Tech Stack
> Every technology choice explained with reasoning

---

## Philosophy

1. **TypeScript everywhere** — catch bugs before they reach users
2. **React Native for all mobile apps** — one team, three apps
3. **Start monolith, scale to microservices** — do not over-engineer Day 1
4. **Right database for right job** — not one DB for everything
5. **Tier 2/3 first performance** — every decision must work on 3G and mid-range Android phones

---

## Mobile Apps Stack (Customer + Kirana + Delivery)

### Core Framework

| Technology | Choice | Version | Reason |
|-----------|--------|---------|--------|
| Framework | React Native | 0.74+ | One codebase, Android + iOS |
| Toolchain | Expo (bare workflow) | SDK 55 | Fast setup, OTA updates, native access |
| Language | TypeScript | 5.x | Type safety, fewer bugs, better IDE support |
| Node version | Node.js | 18 LTS | Stable, LTS support |

### Why React Native over Flutter

React Native is chosen over Flutter because the Indian developer ecosystem has far more JavaScript/TypeScript talent than Dart. Razorpay, PhonePe, MSG91, and most Indian SDKs have first-class React Native support. Hiring is easier and cheaper in Tier 2 cities with React Native.

### Navigation

```
@react-navigation/native          — core navigation library
@react-navigation/native-stack    — screen-to-screen navigation
@react-navigation/bottom-tabs     — bottom tab bar (Home, Search, Cart, Orders, Profile)
react-native-screens              — native screen performance
react-native-safe-area-context    — handles notches and status bars
```

### State Management

```
zustand    — lightweight global state (auth, cart, location)
```

Zustand is chosen over Redux because it requires 80% less boilerplate code, has no providers or reducers, and is perfectly adequate for an app of this scale. Redux is only needed when you have a 50+ person engineering team.

### UI and Styling

```
nativewind          — Tailwind CSS for React Native (utility classes)
tailwindcss@3.3.2   — CSS framework (NativeWind peer dependency)
@expo/vector-icons  — icon library (Ionicons, MaterialIcons)
```

Custom brand colours:
```
Primary Green   #16a34a   — main brand colour, buttons, active states
Secondary Orange #f97316  — accent, badges, offers
Dark            #1a1a1a   — text
Gray            #6b7280   — secondary text
Light Gray      #f3f4f6   — backgrounds, cards
```

### Local Storage

```
react-native-mmkv    — ultra-fast key-value storage
```

MMKV is 10x faster than AsyncStorage. It is used to store the JWT token, user profile, cart state, and language preference locally on the device. Built by the WhatsApp team at Meta.

### Network and Real-time

```
axios              — HTTP client for all API calls (with interceptors)
socket.io-client   — real-time order status updates and live GPS tracking
```

### Maps and Location

```
expo-location          — GPS coordinates, background location (delivery app)
react-native-maps      — map display with store pins and delivery tracking
```

### Images

```
expo-image    — fast image loading with caching and blurhash placeholders
```

Note: react-native-fast-image does not support React 19. expo-image is the replacement — it is faster, actively maintained, and has better caching.

### Notifications

```
expo-notifications    — push notification handling (foreground + background)
expo-device           — detect physical device vs emulator
firebase/app          — Firebase project connection
```

### Payments

```
react-native-razorpay    — Razorpay checkout (UPI, cards, netbanking, COD)
```

### Crash Reporting and Analytics

```
@sentry/react-native    — crash logs with stack traces
```

Mixpanel is added in Phase 2 for user behaviour analytics.

### Utilities

```
dayjs              — lightweight date formatting (2KB vs moment.js 67KB)
react-native-otp-textinput   — OTP input boxes for login screen
```

---

## Backend Stack

### Core Framework

| Technology | Choice | Version | Reason |
|-----------|--------|---------|--------|
| Runtime | Node.js | 18 LTS | JavaScript ecosystem, huge npm library |
| Framework | NestJS | 10.x | Structured, modular, TypeScript-native |
| Language | TypeScript | 5.x | Same as frontend — consistent codebase |
| API style | REST | — | Simpler than GraphQL for mobile apps |

### Why NestJS over Express

NestJS gives you a proper MVC structure with modules, controllers, services, guards, and interceptors out of the box. A raw Express app becomes a spaghetti mess as it grows. NestJS enforces structure from Day 1 and scales cleanly to microservices.

### Authentication

```
@nestjs/jwt           — JWT token generation and verification
@nestjs/passport      — authentication strategy management
passport-jwt          — JWT strategy
bcrypt                — password hashing (for admin accounts)
class-validator       — request body validation
class-transformer     — DTO transformation
```

OTP flow: Customer enters phone number → backend calls MSG91 API → MSG91 sends SMS with 6-digit OTP → customer enters OTP → backend verifies → JWT issued.

### Real-time

```
@nestjs/websockets    — WebSocket module for NestJS
socket.io             — real-time events server
```

Events used:
- `order:new` — new order arrives at kirana app
- `order:accepted` — kirana accepted, notify customer
- `order:packed` — ready for pickup, notify delivery
- `delivery:location` — delivery boy GPS coordinates (every 5 seconds)
- `order:delivered` — order complete, notify customer

### Databases

#### PostgreSQL (Primary Database)
```
@nestjs/typeorm    — TypeORM integration
typeorm            — ORM for PostgreSQL
pg                 — PostgreSQL Node.js driver
```

Used for: Users, stores, orders, payments, addresses, delivery partners. All relational, transactional data.

```
Tables:
users              — customer profiles
stores             — kirana store details
store_products     — products with prices per store
orders             — order records
order_items        — individual items in each order
addresses          — saved delivery addresses
delivery_partners  — delivery boy profiles
payments           — payment records
payouts            — store and delivery payouts
```

#### MongoDB (Product Catalogue)
```
@nestjs/mongoose    — Mongoose integration for NestJS
mongoose            — MongoDB ODM
```

Used for: Product master catalogue. Products have flexible attributes — a biscuit has different fields than a vegetable. MongoDB's schema-less design handles this well.

#### Redis (Cache and Sessions)
```
ioredis             — Redis client for Node.js
@nestjs/cache-manager — NestJS cache module
cache-manager-ioredis — Redis adapter for cache manager
bull                — Redis-backed job queues
@nestjs/bull        — Bull integration for NestJS
```

Used for:
- OTP storage (expire in 10 minutes)
- JWT refresh tokens
- Cart sessions
- API response caching (store lists, product catalogues)
- Job queues (send notifications, process payouts)
- Real-time driver location (Redis Geo)

#### PostGIS (Geospatial Queries)
PostGIS is an extension for PostgreSQL that adds geospatial functions. Used to find all stores within 3km of a customer's location in a single SQL query.

```sql
SELECT * FROM stores
WHERE ST_DWithin(
  location::geography,
  ST_MakePoint(:lng, :lat)::geography,
  3000  -- 3km in metres
)
AND is_open = true
ORDER BY ST_Distance(location::geography, ST_MakePoint(:lng, :lat)::geography);
```

### External Services

| Service | Provider | Purpose |
|---------|----------|---------|
| SMS and OTP | MSG91 | Send OTP to customers, order alerts |
| WhatsApp notifications | Gupshup | Order updates via WhatsApp |
| Payments | Razorpay | UPI, cards, netbanking checkout |
| Payouts | Razorpay Route | Pay kiranas and delivery boys |
| Push notifications | Firebase Admin SDK | Android and iOS push alerts |
| Maps and geocoding | Google Maps Platform | Store matching, navigation |
| Email | AWS SES | Receipts, admin alerts |
| File storage | AWS S3 | Product images, store photos |
| CDN | AWS CloudFront | Fast image delivery to all cities |

### Security

```
helmet              — HTTP security headers
express-rate-limit  — rate limiting (prevent OTP spam)
cors                — CORS configuration
compression         — Gzip response compression
```

---

## Admin Dashboard Stack

| Technology | Choice | Reason |
|-----------|--------|--------|
| Framework | Next.js 14 | React-based, App Router, SSR |
| Language | TypeScript | Consistent with rest of codebase |
| UI components | shadcn/ui | Beautiful, accessible, customisable |
| Styling | Tailwind CSS | Fast development |
| Charts | Recharts | React-native charts library |
| Tables | TanStack Table v8 | Powerful, headless data tables |
| Data fetching | TanStack Query | Caching, background refresh |
| State | Zustand | Consistent with mobile apps |
| Maps | Google Maps JS API | Live order and driver map |
| Auth | JWT + role-based | Super Admin, City Admin, Support |

---

## Infrastructure and DevOps

### Cloud Provider: AWS Mumbai (ap-south-1)

All infrastructure runs in AWS Mumbai region — closest to Indian users, lowest latency.

### Compute

```
Docker              — containerise all services
AWS ECS + Fargate   — run containers without managing servers
AWS ECR             — store Docker images
AWS ALB             — load balancer, distributes traffic
```

### Databases (Managed)

```
AWS RDS PostgreSQL   — managed PostgreSQL, automatic backups
Redis via Elasticache — managed Redis cluster
MongoDB Atlas        — managed MongoDB (free tier to start)
```

### Storage and CDN

```
AWS S3               — store all images and files
AWS CloudFront       — CDN, serves images fast across India
```

### CI/CD Pipeline

```
GitHub               — source code hosting
GitHub Actions       — automated testing and deployment
Docker               — build images
AWS ECR              — push images
AWS ECS              — deploy containers (zero downtime rolling update)
```

### Monitoring

```
Grafana + Prometheus    — server metrics, dashboards
ELK Stack               — log aggregation and search
Sentry                  — error tracking (mobile + backend)
Better Uptime           — uptime monitoring, SMS alerts
```

### Local Development Setup

```
Docker Desktop          — run PostgreSQL, MongoDB, Redis locally
docker-compose          — spin up entire local stack with one command
```

---

## Performance Targets (Tier 2/3 Network Conditions)

| Metric | Target |
|--------|--------|
| App download size | Under 15MB |
| API response time | Under 200ms |
| Home screen load | Under 2 seconds on 3G |
| Image load | Under 1 second (CloudFront CDN) |
| App cold start | Under 3 seconds |
| Socket reconnect | Under 2 seconds |

---

## Tech Stack by App Summary

### Customer App
React Native + Expo + TypeScript + Zustand + NativeWind + Axios + Socket.io + expo-location + react-native-maps + expo-image + expo-notifications + react-native-mmkv + react-native-razorpay + Sentry

### Kirana Owner App
React Native + Expo + TypeScript + Zustand + NativeWind + Axios + Socket.io + expo-av (sound alerts) + react-native-mmkv + Sentry

### Delivery Partner App
React Native + Expo + TypeScript + Zustand + NativeWind + Axios + Socket.io + expo-location (background) + react-native-maps + react-native-mmkv + Sentry

### Backend API
Node.js + NestJS + TypeScript + TypeORM + PostgreSQL + PostGIS + MongoDB + Mongoose + Redis + Bull + Socket.io + Razorpay + Firebase Admin + MSG91 + AWS SDK + Sentry

### Admin Dashboard
Next.js 14 + TypeScript + shadcn/ui + Tailwind CSS + TanStack Query + TanStack Table + Recharts + Zustand + Google Maps JS API

---

## Package Versions (Pinned for SDK 55)

```json
{
  "expo": "~55.0.0",
  "react": "19.2.0",
  "react-native": "0.79.2",
  "@react-navigation/native": "^6.1.18",
  "@react-navigation/native-stack": "^6.11.0",
  "@react-navigation/bottom-tabs": "^6.6.1",
  "zustand": "^4.5.4",
  "axios": "^1.7.2",
  "socket.io-client": "^4.7.5",
  "react-native-mmkv": "^3.0.2",
  "expo-image": "~2.0.1",
  "expo-location": "~17.0.1",
  "react-native-maps": "1.18.0",
  "expo-notifications": "~0.29.0",
  "nativewind": "^4.0.1",
  "tailwindcss": "3.3.2",
  "dayjs": "^1.11.11",
  "@sentry/react-native": "^5.22.0"
}
```
