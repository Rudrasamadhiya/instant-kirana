# Instant Kirana — Code Review

Reviewed: backend microservices (`instant-kirana-backend`), the older Express backend (`backend`), the four React Native apps (`customer-app`, `kirana-app`, `delivery-app`, `admin-app`), and the Next.js `web` portal.

Bottom line: the **web portal works** as a self-contained demo, but the **mobile apps and the live microservice backend do not actually work together** — the order flow is broken by field/contract mismatches, and the store side can never see its orders because of a missing JWT claim. There are also a few real security issues. Details and fixes below, ordered by severity.

---

## Critical — breaks core functionality

### 1. Store apps can never load or manage orders (missing `storeId` in JWT)
`auth-service` issues a token with only `{ sub, phone, role }`:

```
auth.service.ts:106  const payload = { sub: owner.id, phone: owner.phone, role: 'store_owner' };
```

But `order-service` reads `req.user.storeId` everywhere:

```
orders.controller.ts:14  return this.ordersService.getOrders(req.user.storeId, ...)
                  :38  ...accept(id, req.user.storeId)
                  :48  ...reject(id, req.user.storeId, reason)
                  :54  ...markPacked(id, req.user.storeId)
```

`req.user.storeId` is always `undefined`, so:
- the kirana Dashboard (`/orders?status=...`) and History always return empty,
- accept / reject / mark-packed all 404 (`getOrderForStore(id, undefined)` finds nothing).

**Fix options:** include `storeId` in the JWT after the owner's store is created (re-issue the token from `/stores`), or have `order-service` resolve the store from `req.user.sub`. The kirana app already fetches `/stores/me` after login and knows its `storeId` client-side — the server just never receives it.

### 2. Order creation will fail / lose data (contract mismatch between customer app and order-service)
`customer-app/src/screens/Checkout.tsx` sends:

```
{ customerId, customerName, customerPhone, customerArea, storeId,
  items: [{ productId, name, qty, price, unit }], payment }
```

But `order-service` expects different field names and the entities have different columns:

| Customer app sends | Backend expects | Result |
|---|---|---|
| `payment` | `data.paymentMethod` | payment method dropped |
| (nothing) | `data.totalAmount` (non-null `decimal`) | **insert fails / NaN** |
| `customerName/Phone/Area` | no such columns on `Order` | silently dropped — store can't see who ordered |
| (nothing) | `data.deliveryAddress` | address null |
| item `qty` | `OrderItem.quantity` (non-null) | **insert fails** — `{ ...i }` copies `qty`, never `quantity` |

`totalAmount` and `quantity` are NOT NULL, so order placement will error at the DB layer; even if it didn't, the store would receive an order with no customer name, phone, address, total, or payment method.

**Fix:** align the payload and the DTO/entity — send `totalAmount`, map `qty → quantity`, `payment → paymentMethod`, add `customerName/phone/area` (or a `deliveryAddress` object) to the `Order` entity, and validate with a real DTO instead of `createOrder(data: any)`.

### 3. Two divergent backends in one project
`backend/` (Express + Kafka + Postgres/Mongo) and `instant-kirana-backend/` (NestJS microservices on Vercel/Railway) are two different implementations of the same system. The apps point only at the NestJS services (see each app's `api/config.ts`). The Express backend appears to be **dead code** and its auth even logs OTPs and has Twilio commented out. Keeping both invites confusion and accidental deployment. Recommend deleting or clearly archiving `backend/`.

---

## Security

### 4. Default JWT secret fallback across every service
Every NestJS service registers `JwtModule` with `secret: process.env.JWT_SECRET || 'secret'`. If `JWT_SECRET` is ever unset in any one service, that service signs/verifies with the literal string `'secret'` — anyone can forge tokens. The stateless OTP also derives from this same secret (`OTP_SECRET || JWT_SECRET || 'change-me-in-env'`), so a weak/default secret makes OTPs **predictable** (OTP = HMAC(secret, `phone:window`)). **Fix:** fail startup if `JWT_SECRET` is missing; never ship a fallback; use a separate strong `OTP_SECRET`.

### 5. OTP printed to logs
`otp.service.ts` logs the expected and candidate OTP on every verify (`[verifyOtp] ... expected=...`) and on send. The Express backend does the same. Remove OTP values from logs before production.

### 6. CORS open to all origins
Every service calls `app.enableCors({ origin: '*' })` in `main.ts`. Lock this to your known app/web origins, especially since auth tokens are involved.

### 7. Firebase Admin service-account key sitting in the workspace
`instant-kirana-app-firebase-adminsdk-fbsvc-9cb84ac789.json` contains a real `private_key`. It's not tracked in the `instant-kirana-backend` git repo (good), but it's on disk in a OneDrive-synced folder. Treat it as compromised if it has ever been shared/synced, rotate the key, and keep it only in environment variables / a secret manager. (The Firebase Web `apiKey` and `google-services.json` are fine to be public — those are not secrets.)

### 8. Several internal/webhook endpoints are unauthenticated
`order-service` exposes `POST /orders` (create), `POST /orders/auto-reject`, and `PATCH /orders/:id/items/:itemId/unavailable` with no guard; `notification-service` has several `@Post` routes marked "internal only" but with no auth; `media-service` `DELETE /media/:key` has no guard while the rest of the controller does. These are reachable directly because apps hit the Vercel services without the nginx/api-gateway in front. Add at least a shared internal secret/HMAC (e.g. verify the QStash signature on webhook routes) and guard the delete route.

---

## Minor / cleanup

- Frontend `Order`/`Product` types (e.g. `customer-app/src/api/client.ts`: `subtotal`, `deliveryFee`, `total`, `otp`, `placedAt`) don't match the backend entities (`totalAmount`, `createdAt`, no `otp` column). The delivery app expects a 4-digit delivery OTP that the `Order` entity doesn't store. Reconcile the data model.
- `KiranaApp.jsx`, `backend/data.js`, and `kirana_store_app_microservices.html` look like scratch/prototype files — remove if unused.
- `web` is a localStorage-backed mock with seed data (`web/lib/mockData.ts`) and no backend calls. It runs fine standalone, but it is **not** wired to the real services, so "it works" there does not validate the backend.

---

## UI

The runnable UI is the `web` Next.js portal (already built in `.next`); it renders all four role portals from mock data and behaves correctly on its own. The React Native screens are well structured (shared `ui/` components, theming, skeletons, fade-ins) and look production-quality at the component level, but their **screens depend on the broken backend contracts above**, so end-to-end flows (place order → store sees it → accept → deliver) will not complete until issues #1 and #2 are fixed. I did not run the RN apps on a device/emulator; the assessment is from reading the code.

---

## Suggested priority

1. Fix #1 (storeId in token) and #2 (order payload/entity contract) — without these the product's main flow doesn't work.
2. Fix #4–#6 (secrets, OTP logging, CORS) before any public deployment.
3. Decide on a single backend (#3) and remove the other.
4. Rotate/secure the Firebase admin key (#7) and guard internal routes (#8).
