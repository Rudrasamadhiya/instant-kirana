# Instant Kirana — 4 React Native apps + shared backend

This folder has **5** projects that work together:

```
backend/          Node + Express + Socket.io (in-memory, no DB)
customer-app/     Expo React Native — customer
kirana-app/       Expo React Native — shop owner
delivery-app/     Expo React Native — delivery partner
admin-app/        Expo React Native — operations console
```

(`web/` is the older browser preview build — ignore it for the mobile flow.)

---

## 1. Start the backend (do this first)

```
cd backend
npm install
npm start
```

You should see:
```
Instant Kirana backend listening on http://0.0.0.0:4000
Demo OTP for all logins: 1234
```

Keep this terminal running.

---

## 2. Point the apps at the backend

Each app has `src/api/config.ts` with `API_URL`. Choose the right value:

| Where you run the app                  | API_URL                          |
|----------------------------------------|----------------------------------|
| Android emulator (Android Studio)      | `http://10.0.2.2:4000`           |
| iOS simulator (Mac only)               | `http://localhost:4000`          |
| Real phone via Expo Go                 | `http://<your-PC-LAN-IP>:4000`   |

Find your LAN IP on Windows with `ipconfig` (IPv4 Address under your Wi-Fi adapter, e.g. `192.168.1.7`). Phone and PC must be on the **same Wi-Fi**.

---

## 3. Run each app

All 4 apps target **Expo SDK 54** (matching the current Expo Go on the Play/App Store).

> **If you ran `npm install` previously on an older SDK**, blow away the cache first inside each app folder:
> ```powershell
> Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
> ```
> (or in cmd: `rmdir /s /q node_modules & del package-lock.json`)

Open **four separate terminals**:

```
cd customer-app && npm install --legacy-peer-deps && npx expo start
cd kirana-app   && npm install --legacy-peer-deps && npx expo start --port 8082
cd delivery-app && npm install --legacy-peer-deps && npx expo start --port 8083
cd admin-app    && npm install --legacy-peer-deps && npx expo start --port 8084
```

`--legacy-peer-deps` skips npm 7+'s strict peer-dep check, which conflicts with React 19 / RN 0.81's optional peers on `@types/react`. Safe — it's the standard install flag for Expo SDK 54 projects right now.

Press **a** to open on an Android emulator, or scan the QR code with the **Expo Go** app on your phone (Play Store / App Store).

Login on every app uses OTP **1234**. Preset logins are shown on each Login screen — just tap a chip.

---

## 4. Try the full end-to-end flow

This is the journey you asked for — works across real devices because the backend syncs everything in real time:

1. **Customer app**
   - Login (use your number + OTP 1234)
   - Open *Sharma Kirana Bhandar* → add a few items → Cart → Checkout → Place order
   - You land on the **Track order** screen

2. **Kirana app** (different device / emulator)
   - You'll get a popup alert: *"🔔 New order"* (with vibration)
   - Open the order → tap **Accept** → tap **Mark ready for pickup**

3. **Delivery app** (third device)
   - Go online — the packed order appears in **Available pickups**
   - Tap **Accept** → arrives at "Pick up from store" screen
   - Tap **📞 Call store** to test contact (real `tel:` link)
   - Tap **Mark picked up** → now on "Deliver to customer" screen

4. **Back on customer app**
   - Tracking page now shows the delivery partner's name, vehicle, rating + **call & SMS** buttons (like Blinkit/Zomato)
   - The big **4-digit OTP** appears for you to share with the rider on arrival

5. **Delivery app**
   - Enter that OTP → **Confirm delivery** → status flips to Delivered on every screen instantly

6. **Admin app**
   - All of this streams live to the Ops console (stats, partner status, store status)

---

## What's wired up

- **Auth** — phone + OTP (demo accepts only **1234**) for all 4 roles
- **Catalogue** — 3 stores, 12 products each, served from backend
- **Cart** — persisted across app restarts via AsyncStorage
- **Order placement** — REST `POST /orders`
- **Real-time push** — Socket.io rooms: customer / store / partners / admin
- **Order lifecycle** — placed → accepted → packed → picked → delivered
- **Delivery partner assignment** — partner self-accepts a packed order
- **Customer contact card** — name, vehicle, rating, 📞 call, 💬 SMS, OTP for handover (Blinkit/Zomato pattern, opens native dialer/SMS via `Linking`)
- **Force-cancel & store/partner toggles** — via admin
- **No external services required** — everything runs locally, in-memory

When you're ready to harden this: swap the Express app for the NestJS backend in `02-TECH-STACK.md`, add PostgreSQL + Mongo + Redis, plug MSG91/Razorpay/FCM into the same endpoints — the apps don't need to change.

---

## Common gotchas

- **App can't reach backend** → wrong `API_URL`. On Android emulator it must be `10.0.2.2`, not `localhost`. On a real phone, your PC's LAN IP. Make sure Windows Firewall allows port 4000 (or briefly disable it to test).
- **OTP doesn't work** → only **1234** is accepted in demo mode.
- **Kirana login lands in the wrong shop** → the backend matches by `phone`. Use one of the preset chips to pick the store you want.
- **"Network Error"** in the customer app → backend isn't running, or PC's firewall blocked port 4000.
