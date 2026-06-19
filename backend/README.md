# Instant Kirana — backend

Tiny Express + Socket.io server. In-memory data (no DB). Single demo OTP: **1234**.

## Run

```
npm install
npm start
# http://localhost:4000
```

The 4 mobile apps point at this server. On a phone use your computer's LAN IP (e.g. `http://192.168.1.7:4000`); on Android emulator use `http://10.0.2.2:4000`; on iOS sim use `http://localhost:4000`. Edit each app's `src/api/config.ts`.

## Endpoints (summary)

```
POST /auth/otp/send                 { phone }
POST /auth/otp/verify               { phone, otp, role, name? }   → { token, user }

GET  /stores
GET  /stores/:id
GET  /stores/:id/products
POST /stores/:id/status             { isOpen }                    (kirana)

GET  /partners
POST /partners/:id/online           { online }                    (delivery)
POST /partners/:id/location         { lat, lng }                  (delivery, repeated)

POST /orders                        { customerId, customerName, customerPhone,
                                      customerArea, storeId, items, payment }
GET  /orders?customerId|storeId|partnerId|status|role
GET  /orders/:id
POST /orders/:id/accept             (kirana)
POST /orders/:id/reject             (kirana)
POST /orders/:id/packed             (kirana)
POST /orders/:id/assign             { partnerId }                 (delivery accepts)
POST /orders/:id/picked             (delivery)
POST /orders/:id/deliver            { otp }                       (delivery, customer OTP)

GET  /admin/overview
```

## Socket events

```
client→server  subscribe { role, id }

server→client  order:new            (to store, to admin, when placed)
               order:updated        (to customer, store, partner on every status change)
               delivery:available   (to partners pool when status=packed & unassigned)
               delivery:location    (to customer while partner is en route)
               store:updated, partner:updated  (to admin)
```
