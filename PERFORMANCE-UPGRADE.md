# Performance Upgrade — June 12, 2026

Fast search, fast tab switching, fast loading, fast image fetching — across the
customer app, the kirana (owner) app, and the product-service backend.

---

## 1. Backend — product-service

### `src/products/product.schema.ts`
- **New text index** on `name / nameHindi / brand / category` (weighted: name 10×,
  brand 5×) — global search now uses an index instead of a full collection scan.
- **New compound index** `{ inStock: 1, name: 1 }` for the regex fallback path.
- Indexes are created automatically by Mongoose (`autoIndex`) on next deploy.
  For a large existing collection, build manually to avoid a blocking foreground
  build: `db.products.createIndex({ name: "text", nameHindi: "text", brand: "text", category: "text" })`.

### `src/products/products.service.ts` — `searchProducts()`
| Before | After |
|---|---|
| Unescaped `new RegExp(q)` — ReDoS / injection risk | Input escaped; `$text` index search first, escaped-regex fallback for partial words |
| Full documents fetched | Projection: only the 11 fields the Search screen renders |
| Products → then stores (sequential) | `Promise.all` — both in parallel |
| No result caching | Whole response cached in Upstash Redis, key = `search:{q}:{geo-1km-bucket}`, TTL 90 s |

### `src/products/products.controller.ts`
- `GET /products/search` now sends `Cache-Control: public, s-maxage=60,
  stale-while-revalidate=120` → Vercel edge serves repeat queries without
  invoking the function at all.

**Expected effect:** cold search drops from ~600–1200 ms to ~150–300 ms;
repeat/popular queries to ~20–50 ms (edge/Redis hit).

---

## 2. Image pipeline — both apps

New `src/ui/Img.tsx` (customer-app + kirana-app), zero native dependencies:

- Every remote image is rewritten through the **wsrv.nl image CDN**:
  resized server-side to the rendered width, re-encoded as **WebP (q72)**,
  served from a global edge cache with long-lived `Cache-Control` → the OS
  HTTP cache makes repeat views instant.
- A 150 px product card no longer downloads a 2 MB original — typically
  **10–30× less image data**.
- Automatic fallback to the original URL if the CDN errors; grey placeholder
  when there is no URL.
- `thumb(url, w)` exported for manual use (e.g. prefetching).

Wired into: Home (store banners 640 w), Search + StoreDetail (product cards
320 w), Cart (thumbs 160 w), Inventory (160 w), AddProduct (catalog groups,
suggested images).

*Optional next step:* `npx expo install expo-image` and swap the inner
`<Image>` in `Img.tsx` for expo-image to add disk caching + blurhash. The
component is the single place to change.

---

## 3. Fast tab switching — both apps

`Tabs.Navigator` (customer `App.tsx`, kirana `App.tsx`):

- `lazy: false` — all tabs mount once at startup, so the **first** tap on any
  tab is instant (no mount-on-demand jank).
- `freezeOnBlur: true` — inactive tabs are frozen by react-native-screens and
  cost **zero re-renders** while hidden (cart updates, socket events etc. no
  longer re-render background tabs).

---

## 4. Fast search — customer app `Search.tsx`

- **Request cancellation**: `AbortController` aborts the in-flight request on
  every new keystroke (was: all responses raced each other).
- **Stale-response guard**: sequence counter drops out-of-order responses —
  fixes the bug where slow old results overwrote newer ones.
- **In-memory LRU cache** (30 queries): retyping or backspacing to a previous
  query renders instantly with no network and no debounce wait.
- **GPS resolved once per session** and warmed on screen open (was: permission
  check + position read on every keystroke).
- Debounce tightened 350 ms → **250 ms**; cached queries skip it entirely.
- **Recent searches persisted** to AsyncStorage.
- FlatList tuning: `initialNumToRender 6`, `windowSize 7`,
  `removeClippedSubviews`, `keyboardShouldPersistTaps`.

## 5. Fast loading — list tuning

- Home store list and Inventory list: `initialNumToRender`,
  `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews` — fewer
  offscreen renders, smoother scroll on low-end Android.

---

## Files changed

```
instant-kirana-backend/product-service/src/products/product.schema.ts
instant-kirana-backend/product-service/src/products/products.service.ts
instant-kirana-backend/product-service/src/products/products.controller.ts
customer-app/src/ui/Img.tsx                (new)
customer-app/App.tsx
customer-app/src/screens/Home.tsx
customer-app/src/screens/Search.tsx
customer-app/src/screens/Cart.tsx
customer-app/src/screens/StoreDetail.tsx
kirana-app/src/ui/Img.tsx                  (new)
kirana-app/App.tsx
kirana-app/src/screens/Inventory.tsx
kirana-app/src/screens/AddProduct.tsx
```

## How to test

1. **Backend**: redeploy product-service on Vercel. Then
   `curl "https://<product-service>/products/search?q=milk"` twice — second
   call should return in <100 ms (check `x-vercel-cache: HIT`).
2. **Apps**: `npx expo start` in each app folder. Verify: typing in Search
   shows no flicker from stale results; tab taps are instant; product images
   load visibly faster (URLs now go through `wsrv.nl`).

## Notes / trade-offs

- Search results can be up to 90 s stale (Redis TTL) + 60 s (edge TTL) after a
  shop edits stock — acceptable for discovery; the store page itself always
  reads fresh inventory.
- wsrv.nl is a free public image proxy. If it ever becomes a constraint,
  swap `thumb()` to Cloudflare Images / imgix — one function, one file.
- No destructive schema changes; new indexes only.
