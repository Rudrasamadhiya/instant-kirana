# What's New — Shops, Verification, Location & Delivery Team

This update fixes why shops never appeared in the customer app and adds the full
onboarding → verification → live-shop → delivery-team flow you asked for.

## Why shops weren't appearing (fixed)

Every new shop is saved as `pending_approval`, and customers only see `approved`
shops — but nothing in the system could approve a shop. Now the **admin app has a
Verify tab**: it shows each waiting shop with all its photos, address, GPS pin
(opens in Google Maps), GST/FSSAI, and Approve / Reject buttons. The moment you
approve, the shop appears to customers and the owner's dashboard unlocks.

## The new shop owner journey (kirana app)

1. **Login** with phone + OTP.
2. **No shop yet?** → taken straight to the 5-step registration (name, owner,
   category → GPS location + address → photos → documents → review).
3. **After submitting** → a "Waiting for verification" screen that shows
   everything they submitted with a live spinner. It checks automatically every
   15 seconds — the second the admin approves, they land on the normal dashboard.
   If rejected, the reason is shown with a "Fix details & resubmit" button.
4. **Older shops missing location or photos** see a yellow "Complete your shop
   profile" banner on the dashboard that opens the new **Edit Shop** screen
   (GPS re-detect, photos, timings, min order, UPI — everything editable).

## Nearby shops by real location (customer app)

The Home screen now asks for location permission (falls back gracefully if
denied), shows your actual area name in the header, and the backend sorts
approved shops by real distance (within 8 km) using their GPS pins — with a
distance-based delivery ETA instead of the fake one.

## Delivery team + auto-assignment

- Kirana app → Dashboard → **Delivery Team**: add your own delivery boys by
  name + phone (vehicle type optional), remove them anytime, see who's on duty.
- The delivery boy logs into the **Delivery app with that same phone number**
  (OTP). New "ask your shop owner to add you" message if not registered.
- **When the shop accepts an order, it's auto-assigned to the first free
  on-duty delivery boy** (least-recently-used among free ones). No searching.
  If nobody was free at accept time, it retries at "packed", and the owner can
  also assign manually (`PATCH /orders/:id/assign`).
- Delivery flow: store packs → partner picks up → customer gives the **4-digit
  OTP** (shown on their tracking screen) → delivered. COD is marked paid and
  the earning is recorded to the earnings service automatically.

## Bug fixes from the earlier review (all done)

- **Orders now reach the shop dashboard** — `storeId` is included in the JWT
  (and the order service falls back to a DB lookup for old tokens).
- **Order placement works** — field mismatches fixed (`qty→quantity`,
  `payment→paymentMethod`), the total is computed **server-side** (no price
  tampering), customer name/phone/address are stored, and placing an order now
  requires the customer to be logged in (real OTP login in the customer app —
  the old fake "demo 1234" login is gone).
- Auto-reject webhook is protected with a shared secret; OTPs are no longer
  printed in server logs; item-unavailable and order-detail routes now check
  ownership.

## ⚠️ Action needed from you

1. **Redeploy the backend services** (auth, store, order on Vercel/Railway).
   The database tables update themselves (`synchronize: true`).
2. **Set new environment variables**:
   - store-service: `ADMIN_KEY` — any long random string; this is what you type
     into the admin app to log in.
   - order-service: `INTERNAL_WEBHOOK_SECRET` — any long random string.
   - auth-service: consider `JWT_EXPIRES_IN=30d` for now — the customer and
     delivery apps don't auto-refresh tokens yet, so 15m logins are annoying.
3. **Customer app**: run `npx expo install expo-location` in `customer-app/`
   (new dependency for GPS).
4. **SECURITY — rotate these, they are committed to git in `.env.example`:**
   the Neon database password, Upstash Redis token, QStash tokens, and the
   Firebase admin key file in the project root. Anyone with repo access can
   read/write your entire database right now. Put real values only in
   Vercel/Railway env settings, never in the repo.

## New API endpoints (reference)

- `GET /stores?lat=&lng=` — nearby approved shops, distance-sorted
- `GET /stores/admin/pending|all`, `PATCH /stores/admin/:id/approve|reject` (x-admin-key)
- `GET|POST /stores/me/delivery-boys`, `DELETE /stores/me/delivery-boys/:id` (owner)
- `GET /stores/delivery-boys/me`, `PATCH /stores/delivery-boys/me/online` (delivery boy)
- `GET /orders/delivery/active|history`, `PATCH /orders/:id/picked|delivered` (delivery boy)
- `PATCH /orders/:id/assign` (owner, manual re-assign)
- `POST /auth/verify-otp` now accepts `role: customer | store_owner | delivery_boy`
