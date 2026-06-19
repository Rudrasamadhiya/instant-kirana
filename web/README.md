# Instant Kirana — Web

Marketing site + four functional portals (Customer, Kirana, Delivery, Admin) in one Next.js 14 app.

## Run
```
npm install
npm run dev
# http://localhost:3000
```

## Routes
- `/`          — Marketing landing
- `/customer`  — Customer storefront, cart, checkout, live order tracking
- `/kirana`    — Store dashboard, incoming orders, products, earnings
- `/delivery`  — Partner dashboard, active pickup/dropoff with OTP, earnings
- `/admin`     — Ops overview with live feed, stores, orders, delivery, payments

Demo logins are available at `/<portal>/login` — no real auth, state is persisted in `localStorage`.

## Notes
- Data and order lifecycle are simulated in `lib/store.ts` (zustand). Once an order is placed the tracking page auto-progresses every 6s for demo purposes.
- Product/store images use `picsum.photos`. Product names map to typical Indian kirana SKUs.
- API surface mirrors the spec in `../03-WORKFLOWS.md` and `../04-FOLDER-STRUCTURE-AND-SCREENS.md`. When you wire a real backend (NestJS as planned in `02-TECH-STACK.md`), replace the zustand actions with `axios` calls.
