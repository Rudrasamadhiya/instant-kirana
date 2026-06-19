# Instant Kirana — As-Built Realtime & Wait-State Architecture

This is the **as-built** companion to `Blinkit-Instant-UX-Architecture.md` (which is
conceptual). Every "instant UX" technique below is mapped to the actual file in this
repo that implements it, so you can verify, extend, or debug it directly.

Last verified: 2026-06-13.

---

## Wait-state → where it's removed (quick map)

| Visible wait | Technique | Implemented in |
|---|---|---|
| Status updates | WebSocket push | `customer-app/src/api/socket.ts`, `kirana-app/src/api/socket.ts` |
| Lost connection | Reconnect + REST polling fallback | `socket.ts` (both) + `customer-app/src/screens/Tracking.tsx` |
| Data fetch | Redis (server) + in-memory predictive cache (client) | `product-service/.../products.service.ts`, `customer-app/src/api/prefetch.ts` |
| First paint | CDN images + edge-cached SDUI config | `*/src/ui/Img.tsx`, `customer-app/src/sdui/useConfig.ts` |
| Navigation | Predictive prefetch | `customer-app/src/api/prefetch.ts` → `screens/Home.tsx` → `screens/StoreDetail.tsx` |
| Cold start | Device-local SWR cache | `customer-app/src/api/prefetch.ts` (Home), `kirana-app/src/screens/Inventory.tsx` |
| Screen draw | Skeleton loaders | `*/src/ui/Skeleton.tsx`, `Shimmer.tsx`; used in Home/Search/Inventory |
| Action confirm | Optimistic UI | `customer-app/src/store.ts` (`addToCart`/`setQty`) |
| Bad release | Feature flags + gradual rollout | `customer-app/src/sdui/config.ts`, `useConfig.ts` |

---

## 1. Realtime order/delivery updates

**Primary channel — WebSocket push.** A single shared socket per app.

- `customer-app/src/api/socket.ts` — connects on `transports: ['websocket']` with
  `reconnection: true`, `reconnectionAttempts: Infinity`, `reconnectionDelay 1s`,
  `reconnectionDelayMax 8s`, `randomizationFactor 0.5` (jitter). `subscribe(role, id)`
  re-emits the room subscription on every reconnect and is **idempotent** (removes the
  previous handler so repeated calls never stack listeners).
- `kirana-app/src/api/socket.ts` — same resilience profile (`Infinity` attempts,
  `delayMax 10s`, jitter, `timeout 10s`); joins room `store:<storeId>` via handshake query.

**Fallback — REST polling when the socket is down.** In
`customer-app/src/screens/Tracking.tsx`:

- `order:updated` push → refetch the order.
- While `!socket.connected`: poll every **5s** (fast catch-up).
- Always: a light **30s** safety-net sync.
- On `connect`: refetch once to catch anything missed offline.

Net effect: updates are instant when the socket is healthy, and never stall for more
than a few seconds when it isn't.

---

## 2. Instant data — server + client caching

**Server (Redis / Upstash)** — `product-service/src/products/products.service.ts`:

- `findAll(storeId)` — store inventory cached 1800s; invalidated on any
  create/update/stock/toggle/delete.
- `searchProducts()` — whole-response cache keyed by `search:<q>:<geo-1km-bucket>`,
  TTL **90s**; store metadata cached 60s; product lookup and store lookup run in
  `Promise.all` (parallel, was sequential).
- Search correctness/speed: escaped regex (no ReDoS/injection), indexed `$text`
  search first with weighted relevance, substring-regex only as fallback, and a
  field **projection** so the wire payload carries only what the Search screen renders.
- Indexes (`product.schema.ts`): weighted text index
  (`name 10×, brand 5×, nameHindi 5×, category 1×`) + compound `{ inStock, name }`.
- Edge: `products.controller.ts` sets `Cache-Control: public, s-maxage=60,
  stale-while-revalidate=120` so Vercel's edge serves repeat queries without invoking
  the function.

**Client (predictive in-memory cache)** — `customer-app/src/api/prefetch.ts`:

- `warm(key, fetcher)` — TTL 60s in-memory cache with in-flight de-duplication.
- `prefetchStore(id)` warms store + products + offers; `prefetchTopStores(list, 3)`
  is called from Home once the store list arrives, warming the most likely next taps.
- `StoreDetail` calls `peek()` first → if warm, the page renders with **zero wait**,
  then revalidates in the background.

---

## 3. First paint — CDN images + edge config

- **Images** — `customer-app/src/ui/Img.tsx` and `kirana-app/src/ui/Img.tsx`. Every
  remote image is rewritten through the **wsrv.nl** image CDN: resized server-side to
  the exact render width, re-encoded **WebP q72**, served from a global edge cache with
  long-lived `Cache-Control`. Falls back to the original URL if the proxy errors; grey
  placeholder when there's no URL. Wired into Home banners, Search/StoreDetail product
  cards, Cart thumbs, and kirana Inventory/AddProduct.
- **SDUI config** — `customer-app/src/sdui/useConfig.ts`. The whole above-the-fold
  layout (banners, categories, announcements, countdowns, promo grids, webviews) is
  server-driven. Boot paints the **last-cached** config from AsyncStorage instantly,
  then a background `/app-config` fetch (5s timeout) swaps in the fresh layout. Never
  blocks on the network; never breaks if the endpoint is missing.

---

## 4. Cold start — device-local stale-while-revalidate

- **Customer Home** — `prefetch.ts` `loadLocal()/saveLocal()` + `Home.tsx`: last known
  store list renders instantly (even offline), network result replaces it silently.
- **Kirana Inventory** — `kirana-app/src/screens/Inventory.tsx`: on mount, reads
  `cache:inv:<storeId>` and paints the last shelf immediately; `load()` revalidates and
  re-writes the cache. (Added in this pass — previously the owner saw a skeleton on
  every cold start.)

---

## 5. Perceived speed — skeletons & optimistic UI

- **Skeletons** — `Shimmer.tsx` / `Skeleton.tsx`. Home renders `StoreSkeleton` until
  `loaded`; Inventory renders 6 `ProductSkeleton` rows; lists are tuned
  (`initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews`,
  `keyboardShouldPersistTaps`).
- **Optimistic UI** — `customer-app/src/store.ts`. `addToCart`/`setQty` mutate local
  Zustand state synchronously and persist in the background, so the cart badge and
  quantity steppers update instantly with no server round-trip. (Order *placement*
  intentionally waits on the server — for payments, correctness beats perceived speed.)
- **Fast tab switching** — both `App.tsx`: `Tabs.Navigator` uses `lazy: false` (mount
  all tabs once → no first-tap lag) + `freezeOnBlur: true` (inactive tabs cost zero
  re-renders).
- **Fast search** — `customer-app/src/screens/Search.tsx`: `AbortController` cancels the
  previous keystroke's request, a sequence counter drops out-of-order responses, a 30-
  entry in-memory LRU makes retypes instant, GPS is resolved once per session, and
  recent searches persist to AsyncStorage.

---

## 6. Control layer — feature flags with gradual rollout

`customer-app/src/sdui/config.ts` + `useConfig.ts`:

- `FeatureValue = boolean | { rollout: number }`.
  - `true`/`false` → hard kill-switch (instant rollback from the server config).
  - `{ rollout: 0..100 }` → gradual rollout to N% of devices.
- Each device gets a stable bucket in `[0,100)` persisted in AsyncStorage
  (`ik-rollout-bucket`), so a device keeps the same variant across launches.
- `evalFeature()` resolves a value for this device; `useFeature(key)` is the reactive
  hook (re-renders when the server flips a flag); `flag(key)` is the non-reactive read.
- Consumed by `Home.tsx` (`voiceSearch`) and `sdui/Sections.tsx`
  (`banners`, `categories`). Server payload example:
  `{"features":{"banners":{"rollout":25},"voiceSearch":true}}`.

Because flags ride on the edge-cached SDUI config, flipping one is a config edit — no
app-store release, and it reaches clients on their next refresh.

---

## Verification

- TypeScript: from each app folder run `npx tsc --noEmit` (customer-app, kirana-app),
  and `npm run build` in `instant-kirana-backend/product-service`.
- Search cache: `curl "<product-service>/products/search?q=milk"` twice — the second
  call should return in <100 ms with `x-vercel-cache: HIT`.
- Realtime: place an order, toggle airplane mode mid-track — updates should resume via
  polling within ~5s and snap back to push on reconnect.

> Note: a full `tsc` could not be run inside the assistant sandbox because the
> OneDrive-synced project is virtualized there (source files appear as truncated
> placeholders). Run the commands above on the local machine to confirm.
