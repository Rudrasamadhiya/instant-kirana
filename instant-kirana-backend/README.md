# Instant Kirana — Backend Microservices

7 NestJS services. **No credit card needed.**

| Service | Deploy on | Why |
|---------|-----------|-----|
| auth-service | Vercel | Serverless, free |
| store-service | Vercel | Serverless, free |
| product-service | Vercel | Serverless, free |
| **order-service** | **Railway** | Needs Socket.io (always-on) |
| notification-service | Vercel | Serverless, free |
| earnings-service | Vercel | Serverless, free |
| media-service | Vercel | Serverless, free |

---

## Step 1 — Sign up (no card)

- **Vercel** → [vercel.com](https://vercel.com) → Continue with GitHub
- **Railway** → [railway.app](https://railway.app) → Login with GitHub

---

## Step 2 — Push code to GitHub

```bash
cd instant-kirana-backend
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/instant-kirana-backend.git
git push -u origin main
```

---

## Step 3 — Deploy 6 services on Vercel

Repeat for: `auth-service` → `store-service` → `product-service` → `notification-service` → `earnings-service` → `media-service`

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repo
3. Set **Root Directory** to the service folder (e.g. `auth-service`)
4. Click **Environment Variables** → add all vars from that service's `.env.example`
5. Click **Deploy**

> Save each URL Vercel gives you (e.g. `https://auth-service-xxx.vercel.app`) — needed in Step 4.

---

## Step 4 — Deploy order-service on Railway

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
2. Select your repo → set **Root Directory** to `order-service`
3. Railway auto-detects the Dockerfile and builds it
4. Go to **Variables** tab → add all vars from `order-service/.env.example`
5. Fill in the inter-service URLs using the Vercel URLs from Step 3:
   ```
   NOTIFICATION_SERVICE_URL = https://your-notification-service.vercel.app
   EARNINGS_SERVICE_URL     = https://your-earnings-service.vercel.app
   ```
6. **Settings** → **Networking** → **Generate Domain** to get your Railway URL

---

## Step 5 — Set up QStash CRON (Monday payouts)

1. Go to [console.upstash.com](https://console.upstash.com) → **QStash** → **Schedules**
2. Create schedule:
   - URL: `https://your-earnings-service.vercel.app/earnings/trigger-payout`
   - Schedule: `0 10 * * MON`
   - Method: `POST`

---

## Environment variables reference

### auth-service `.env`
```
DATABASE_URL=postgresql://...@ep-xxx.neon.tech/neondb?sslmode=require
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_TTL=2592000
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxx
MSG91_AUTH_KEY=xxx
MSG91_SENDER_ID=KIRANA
MSG91_TEMPLATE_ID=xxx
```

### store-service `.env`
```
DATABASE_URL=...
JWT_SECRET=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

### product-service `.env`
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/instantkirana
JWT_SECRET=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

### order-service `.env`
```
DATABASE_URL=...
JWT_SECRET=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
QSTASH_TOKEN=...
QSTASH_CURRENT_SIGNING_KEY=...
QSTASH_NEXT_SIGNING_KEY=...
ORDER_SERVICE_URL=https://your-order-service.up.railway.app
NOTIFICATION_SERVICE_URL=https://your-notification-service.vercel.app
EARNINGS_SERVICE_URL=https://your-earnings-service.vercel.app
PORT=3004
```

### notification-service `.env`
```
DATABASE_URL=...
JWT_SECRET=...
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
MSG91_AUTH_KEY=...
MSG91_SENDER_ID=KIRANA
```

### earnings-service `.env`
```
DATABASE_URL=...
JWT_SECRET=...
RAZORPAY_KEY_ID=rzp_live_xxx
RAZORPAY_KEY_SECRET=...
NOTIFICATION_SERVICE_URL=https://your-notification-service.vercel.app
COMMISSION_RATE=0.15
```

### media-service `.env`
```
JWT_SECRET=...
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=instant-kirana-media
CDN_BASE_URL=https://cdn.instantkirana.in
```

---

## Free services (no card)

| Service | Link | Free tier |
|---------|------|-----------|
| Vercel | [vercel.com](https://vercel.com) | Hobby — unlimited |
| Railway | [railway.app](https://railway.app) | $5 credit/month with GitHub |
| Neon | [neon.tech](https://neon.tech) | 0.5 GB PostgreSQL |
| MongoDB Atlas | [mongodb.com/atlas](https://mongodb.com/atlas) | 512 MB |
| Upstash | [upstash.com](https://upstash.com) | Redis + QStash |
| Firebase | [console.firebase.google.com](https://console.firebase.google.com) | FCM free |
| MSG91 | [msg91.com](https://msg91.com) | Pay-per-SMS |
| Razorpay | [razorpay.com](https://razorpay.com) | 2% per payout |
| AWS S3 | [aws.amazon.com/s3](https://aws.amazon.com/s3) | 5 GB free (1 year) |

---

## Local development

```bash
cd auth-service
cp .env.example .env   # fill in your keys
npm install
npm run start:dev
```
"# instant-kirana-backend" 
