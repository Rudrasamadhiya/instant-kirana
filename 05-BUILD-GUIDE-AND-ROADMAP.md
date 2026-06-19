# Instant Kirana — Build Guide, DevOps and Roadmap
> From zero to launch — every command, every step

---

## Local Development Setup (Windows)

### Prerequisites to install

```
1. Node.js v18 LTS         https://nodejs.org
2. Git                     https://git-scm.com
3. VS Code                 https://code.visualstudio.com
4. Docker Desktop          https://www.docker.com/products/docker-desktop
5. Android Studio          https://developer.android.com/studio
6. Expo Go (phone app)     Play Store → "Expo Go"
```

### VS Code Extensions to install

```
ESLint
Prettier
React Native Tools
TypeScript and JavaScript Language Features
Tailwind CSS IntelliSense
GitLens
Thunder Client (API testing)
```

---

## Project Initialisation Commands

### Step 1 — Create all 4 projects

```cmd
D:
cd D:\Projects

REM Customer App
npx create-expo-app@latest instantkirana-customer --template blank-typescript

REM Kirana Owner App
npx create-expo-app@latest instantkirana-kirana --template blank-typescript

REM Delivery Partner App
npx create-expo-app@latest instantkirana-delivery --template blank-typescript

REM Backend API
npm install -g @nestjs/cli
nest new instantkirana-backend

REM Admin Dashboard
npx create-next-app@latest instantkirana-admin --typescript --tailwind --app --no-src-dir
```

### Step 2 — Customer App dependencies

```cmd
cd D:\Projects\instantkirana-customer

npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npm install zustand axios socket.io-client dayjs
npx expo install expo-image expo-location expo-notifications expo-device
npx expo install react-native-maps
npm install react-native-mmkv
npm install nativewind
npm install --save-dev tailwindcss@3.3.2
npm install react-native-otp-textinput
npm install @sentry/react-native
```

### Step 3 — Kirana App dependencies

```cmd
cd D:\Projects\instantkirana-kirana

npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npm install zustand axios socket.io-client dayjs
npx expo install expo-av expo-image expo-notifications expo-device
npm install react-native-mmkv
npm install nativewind
npm install --save-dev tailwindcss@3.3.2
npm install @sentry/react-native
```

### Step 4 — Delivery App dependencies

```cmd
cd D:\Projects\instantkirana-delivery

npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npm install zustand axios socket.io-client dayjs
npx expo install expo-av expo-image expo-location expo-notifications expo-device
npx expo install react-native-maps
npm install react-native-mmkv
npm install nativewind
npm install --save-dev tailwindcss@3.3.2
npm install @sentry/react-native
```

### Step 5 — Backend dependencies

```cmd
cd D:\Projects\instantkirana-backend

npm install @nestjs/typeorm typeorm pg
npm install @nestjs/mongoose mongoose
npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
npm install @nestjs/config class-validator class-transformer
npm install ioredis @nestjs/cache-manager cache-manager
npm install bull @nestjs/bull
npm install socket.io @nestjs/websockets @nestjs/platform-socket.io
npm install axios helmet compression
npm install firebase-admin
npm install @aws-sdk/client-s3
npm install @sentry/node

npm install --save-dev @types/pg @types/passport-jwt @types/bcrypt @types/bull
```

### Step 6 — Admin Dashboard dependencies

```cmd
cd D:\Projects\instantkirana-admin

npm install @tanstack/react-query @tanstack/react-table
npm install recharts
npm install zustand axios
npm install @googlemaps/js-api-loader
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card table badge dialog
```

---

## Docker Setup (Local Database)

Create this file at `D:\Projects\instantkirana-backend\docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgis/postgis:16-3.4
    container_name: ik_postgres
    environment:
      POSTGRES_DB: instantkirana
      POSTGRES_USER: ikuser
      POSTGRES_PASSWORD: ikpassword123
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  mongodb:
    image: mongo:7.0
    container_name: ik_mongo
    environment:
      MONGO_INITDB_DATABASE: instantkirana_catalogue
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  redis:
    image: redis:7.2-alpine
    container_name: ik_redis
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  mongo_data:
  redis_data:
```

Start all databases:
```cmd
cd D:\Projects\instantkirana-backend
docker-compose up -d
```

Stop databases:
```cmd
docker-compose down
```

---

## Backend Environment Variables

Create `D:\Projects\instantkirana-backend\.env`:

```env
# App
NODE_ENV=development
PORT=3000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=instantkirana
DB_USER=ikuser
DB_PASS=ikpassword123

# MongoDB
MONGO_URI=mongodb://localhost:27017/instantkirana_catalogue

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-token-secret-change-this
JWT_REFRESH_EXPIRES_IN=30d

# MSG91 (OTP SMS)
MSG91_AUTH_KEY=your_msg91_auth_key
MSG91_TEMPLATE_ID=your_otp_template_id
MSG91_SENDER_ID=IKRANA

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret

# Firebase (FCM Push Notifications)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY=your-firebase-private-key
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com

# Google Maps
GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=ap-south-1
AWS_S3_BUCKET=instantkirana-media

# Sentry
SENTRY_DSN=your_sentry_dsn

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3001
```

---

## Running the Apps

### Run backend
```cmd
cd D:\Projects\instantkirana-backend
npm run start:dev
```
Backend runs at: `http://localhost:3000`
Swagger docs at: `http://localhost:3000/api/docs`

### Run customer app
```cmd
cd D:\Projects\instantkirana-customer
npx expo start
```
Press `a` for Android emulator or scan QR with Expo Go

### Run kirana app
```cmd
cd D:\Projects\instantkirana-kirana
npx expo start --port 8082
```

### Run delivery app
```cmd
cd D:\Projects\instantkirana-delivery
npx expo start --port 8083
```

### Run admin dashboard
```cmd
cd D:\Projects\instantkirana-admin
npm run dev
```
Admin panel at: `http://localhost:3001`

---

## Git Setup and Workflow

### Initialise repos

```cmd
cd D:\Projects\instantkirana-customer
git init
git add .
git commit -m "Initial project setup"

REM Create repo on GitHub, then:
git remote add origin https://github.com/yourusername/instantkirana-customer.git
git push -u origin main
```

Do the same for all 4 projects.

### Branch naming convention

```
main          — production only
develop       — development integration
feature/xxx   — new features (feature/home-screen)
fix/xxx       — bug fixes (fix/otp-timer)
hotfix/xxx    — urgent production fixes
```

### Commit message format

```
feat: add home screen with nearby stores
fix: otp timer not resetting on resend
chore: update expo sdk to 55
docs: update api endpoint documentation
refactor: extract StoreCard to component
```

---

## Phase-Wise Build Plan

### Phase 1 — MVP (Month 1 to 3)
**Goal: First real order in Bhopal**

Week 1–2: Backend foundation
- NestJS project setup
- PostgreSQL + PostGIS + Redis + MongoDB connected
- Auth module (OTP login with MSG91)
- Users module

Week 3–4: Core backend APIs
- Stores module with geo queries
- Products module (MongoDB)
- Orders module (create + status updates)
- Socket.io gateway

Month 2 Week 1–2: Customer App
- Splash, onboarding, login, OTP screens
- Home screen with nearby stores
- Store detail and product browsing
- Cart and checkout
- Razorpay payment

Month 2 Week 3–4: Kirana App
- Login and store setup wizard
- Dashboard with open/close toggle
- Incoming order alert (sound + full screen)
- Accept/reject + packing checklist

Month 3: Polish and launch
- Notifications (FCM + SMS)
- Basic order tracking
- Bug fixing
- Onboard 20 kirana stores manually in Bhopal
- Internal testing with real orders

**Milestone: 50 orders in first week**

### Phase 2 — Full Launch (Month 4 to 5)
**Goal: 500 orders per day in Bhopal**

- Delivery partner app (GPS tracking, OTP delivery)
- Live order tracking map for customers
- Admin dashboard (basic)
- Hindi language implementation
- Referral system ("Refer a friend, get ₹50")
- Delivery partner onboarding (50 partners)
- Scale kirana stores to 100 in Bhopal

**Milestone: 500 orders/day, 100 stores, 50 delivery partners**

### Phase 3 — Optimise and Expand (Month 6 to 8)
**Goal: 3 cities, 2000 orders per day**

- Full analytics (Mixpanel + Metabase)
- Loyalty points for customers
- Surge pricing during peak hours
- Barcode scanner for kirana product adding
- Low stock alerts for kiranas
- Launch Indore and Jabalpur
- Investor pitch deck with real traction data

**Milestone: Series seed fundraising, 3 cities live**

### Phase 4 — Scale (Month 9 to 12)
**Goal: 10 cities, 10,000 orders per day**

- Microservices architecture migration
- Kafka event streaming
- Separate Redis clusters per service
- Multi-city admin with city-level dashboards
- Automated kirana supply chain pilot
- ML-based delivery time prediction
- Performance optimisation for 100k concurrent users

**Milestone: Series A pitch, 10 cities, proven unit economics**

### Phase 5 — Dominance (Year 2+)
**Goal: 50 cities, market leader in Tier 2/3**

- Kirana micro-loans (fintech vertical)
- Direct supply chain (buy from distributors at wholesale)
- B2B app for kiranas to restock inventory
- Private label products (Instant Kirana brand)
- 50+ cities across MP, CG, UP, Rajasthan, Maharashtra
- Series A → Series B

---

## AWS Production Deployment

### Services used

```
ECS Fargate      — run Docker containers (backend)
RDS PostgreSQL   — managed database with daily backups
ElastiCache      — managed Redis cluster
ECR              — Docker image registry
ALB              — load balancer
CloudFront       — CDN for images and static assets
S3               — media storage
Route 53         — DNS management
ACM              — free SSL certificates
Secrets Manager  — store env variables securely
```

### Deployment pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml

name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ap-south-1

      - name: Login to ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1

      - name: Build and push Docker image
        run: |
          docker build -t instantkirana-backend .
          docker tag instantkirana-backend:latest ${{ steps.login-ecr.outputs.registry }}/instantkirana-backend:latest
          docker push ${{ steps.login-ecr.outputs.registry }}/instantkirana-backend:latest

      - name: Deploy to ECS
        run: |
          aws ecs update-service \
            --cluster instantkirana-prod \
            --service backend-service \
            --force-new-deployment
```

### Production Dockerfile

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

---

## Third Party Accounts to Create

| Service | Purpose | Link | Cost |
|---------|---------|------|------|
| Razorpay | Payments | razorpay.com | Free + 2% per transaction |
| MSG91 | SMS OTP | msg91.com | ₹0.18 per SMS |
| Firebase | Push notifications | console.firebase.google.com | Free |
| Google Cloud | Maps API | console.cloud.google.com | Free tier then pay-per-use |
| AWS | Cloud hosting | aws.amazon.com | Pay as you go |
| Sentry | Error tracking | sentry.io | Free tier |
| MongoDB Atlas | Managed MongoDB | cloud.mongodb.com | Free tier |
| GitHub | Code hosting | github.com | Free |
| Better Uptime | Monitoring | betteruptime.com | Free tier |

---

## App Store Submission Checklist

### Google Play Store (Android)
```
[ ] Create Google Play Developer account ($25 one-time)
[ ] Build release APK: eas build --platform android
[ ] App icon (512x512 PNG)
[ ] Feature graphic (1024x500 PNG)
[ ] Screenshots (min 2, phone + tablet)
[ ] App description in Hindi and English
[ ] Privacy policy URL
[ ] Set content rating
[ ] Submit for review (3–7 days)
```

### Apple App Store (iOS)
```
[ ] Apple Developer account ($99/year)
[ ] Build iOS: eas build --platform ios
[ ] App icon (1024x1024 PNG, no transparency)
[ ] Screenshots for all device sizes
[ ] App Store description
[ ] Privacy policy URL
[ ] Set age rating
[ ] Submit for review (1–3 days)
```

---

## Performance Checklist Before Launch

```
[ ] App size under 15MB (check with: expo export)
[ ] All API responses under 200ms (test with Thunder Client)
[ ] Images served via CloudFront CDN
[ ] App tested on budget Android phone (Redmi, Realme)
[ ] App tested on slow 3G network (enable in Android Developer Options)
[ ] Hindi strings present for all screens
[ ] Crash reporting (Sentry) working
[ ] Push notifications working on real device
[ ] Razorpay test payments working
[ ] OTP SMS delivery working (test MSG91)
[ ] Socket.io order flow tested end-to-end
[ ] App does not crash when internet disconnects
[ ] Background GPS working on delivery app
```

---

## Key Contacts and Resources

| Resource | URL |
|---------|-----|
| Expo Documentation | docs.expo.dev |
| NestJS Documentation | docs.nestjs.com |
| React Navigation | reactnavigation.org |
| Razorpay Docs | razorpay.com/docs |
| MSG91 Docs | docs.msg91.com |
| Firebase FCM | firebase.google.com/docs/cloud-messaging |
| Google Maps React Native | github.com/react-native-maps/react-native-maps |
| AWS ECS Guide | docs.aws.amazon.com/ecs |
| PostGIS Docs | postgis.net/docs |
| NativeWind Docs | nativewind.dev |

---

## Daily Development Checklist

```
Morning:
[ ] Pull latest code: git pull origin develop
[ ] Start Docker: docker-compose up -d
[ ] Start backend: npm run start:dev
[ ] Start app: npx expo start

Before committing:
[ ] TypeScript errors: npx tsc --noEmit
[ ] Test on Android emulator
[ ] Test edge cases (no internet, empty states)
[ ] Commit with proper message format

Weekly:
[ ] Update packages: npm outdated
[ ] Review Sentry error reports
[ ] Test complete order flow end-to-end
[ ] Backup .env files securely
```
