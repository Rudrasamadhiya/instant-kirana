# Instant Kirana — Folder Structure and All Screens
> Complete file-by-file breakdown for all 4 apps

---

## 1. Customer App — Full Structure

```
instantkirana-customer/
├── src/
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── SplashScreen.tsx          # Logo animation, check token
│   │   │   ├── OnboardingScreen.tsx      # 3 intro slides, language select
│   │   │   ├── LoginScreen.tsx           # Phone number entry + Send OTP
│   │   │   └── OtpScreen.tsx             # 6-digit OTP verify
│   │   │
│   │   ├── home/
│   │   │   ├── HomeScreen.tsx            # Store list, categories, banners
│   │   │   ├── SearchScreen.tsx          # Search products across stores
│   │   │   └── StoreDetailScreen.tsx     # Products inside one store
│   │   │
│   │   ├── product/
│   │   │   └── ProductDetailScreen.tsx   # Product image, price, add to cart
│   │   │
│   │   ├── cart/
│   │   │   ├── CartScreen.tsx            # Cart items, totals, coupon
│   │   │   └── CheckoutScreen.tsx        # Address + payment + place order
│   │   │
│   │   ├── order/
│   │   │   ├── OrderPlacedScreen.tsx     # Success screen after order
│   │   │   ├── TrackingScreen.tsx        # Live map + status stepper
│   │   │   ├── OrderHistoryScreen.tsx    # Past orders list
│   │   │   ├── OrderDetailScreen.tsx     # Single order detail + invoice
│   │   │   └── RateOrderScreen.tsx       # Star rating after delivery
│   │   │
│   │   └── profile/
│   │       ├── ProfileScreen.tsx         # Name, phone, language toggle
│   │       ├── AddressScreen.tsx         # Saved addresses list
│   │       ├── AddAddressScreen.tsx      # Add new address with map
│   │       └── SupportScreen.tsx         # Help, chat, call support
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx                # Primary, secondary, outline buttons
│   │   │   ├── Input.tsx                 # Text input with label + error
│   │   │   ├── OtpInput.tsx              # 6-box OTP input component
│   │   │   ├── Loader.tsx                # Spinner, skeleton loaders
│   │   │   ├── EmptyState.tsx            # Empty list illustrations
│   │   │   ├── ErrorBoundary.tsx         # Catch render errors
│   │   │   ├── Badge.tsx                 # Offer, new, popular badges
│   │   │   └── BottomSheet.tsx           # Reusable bottom sheet modal
│   │   │
│   │   ├── home/
│   │   │   ├── StoreCard.tsx             # Store list item card
│   │   │   ├── CategoryPill.tsx          # Horizontal scrolling category chips
│   │   │   ├── BannerCarousel.tsx        # Auto-scrolling offer banners
│   │   │   └── ProductCard.tsx           # Product grid card with add button
│   │   │
│   │   ├── cart/
│   │   │   ├── CartItem.tsx              # Single cart item with qty controls
│   │   │   └── PriceSummary.tsx          # Subtotal, delivery fee, total block
│   │   │
│   │   └── tracking/
│   │       ├── LiveMap.tsx               # Google Map with animated pins
│   │       └── StatusStepper.tsx         # Order status timeline steps
│   │
│   ├── store/
│   │   ├── authStore.ts                  # User, token, login/logout
│   │   ├── cartStore.ts                  # Cart items, totals, storeId
│   │   └── locationStore.ts             # GPS coords, selected address
│   │
│   ├── services/
│   │   ├── api.ts                        # Axios instance + interceptors
│   │   ├── storage.ts                    # MMKV wrapper functions
│   │   ├── socket.ts                     # Socket.io connect/disconnect
│   │   └── notifications.ts             # FCM setup + permission request
│   │
│   ├── hooks/
│   │   ├── useLocation.ts               # Get GPS, watch position
│   │   ├── useAuth.ts                   # Auth actions wrapper
│   │   ├── useCart.ts                   # Cart actions wrapper
│   │   └── useSocket.ts                 # Socket event listener hook
│   │
│   ├── navigation/
│   │   ├── RootNavigator.tsx            # Auth vs Main stack
│   │   ├── TabNavigator.tsx             # Bottom 5 tabs
│   │   └── types.ts                     # Navigation param types
│   │
│   ├── i18n/
│   │   ├── index.ts                     # t() function + setLanguage()
│   │   ├── en.ts                        # English strings
│   │   └── hi.ts                        # Hindi strings
│   │
│   ├── constants/
│   │   ├── colors.ts                    # Brand colour palette
│   │   ├── config.ts                    # API URLs, keys, settings
│   │   └── categories.ts               # Grocery category list
│   │
│   ├── types/
│   │   └── index.ts                     # User, Store, Product, Order, etc.
│   │
│   └── utils/
│       ├── formatPrice.ts               # ₹ formatting with commas
│       ├── formatDate.ts                # dayjs date formatting
│       ├── distanceCalc.ts             # km between two coordinates
│       └── validation.ts               # Phone, OTP input validation
│
├── assets/
│   ├── images/
│   │   ├── logo.png
│   │   ├── onboarding1.png
│   │   ├── onboarding2.png
│   │   └── onboarding3.png
│   └── sounds/                          # (not used in customer app)
│
├── App.tsx                              # Root component
├── app.json                             # Expo config
├── babel.config.js                      # NativeWind plugin
├── tailwind.config.js                   # Tailwind colours
├── tsconfig.json                        # TypeScript config
└── package.json
```

---

## 2. Kirana Owner App — Full Structure

```
instantkirana-kirana/
├── src/
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── SplashScreen.tsx
│   │   │   ├── LoginScreen.tsx           # Phone + OTP
│   │   │   └── OtpScreen.tsx
│   │   │
│   │   ├── setup/
│   │   │   ├── StoreSetupScreen.tsx      # Multi-step store onboarding
│   │   │   ├── StoreDetailsStep.tsx      # Name, photo, owner name
│   │   │   ├── AddressStep.tsx           # Address + map pin
│   │   │   ├── HoursStep.tsx             # Opening / closing time
│   │   │   ├── BankDetailsStep.tsx       # Bank account / UPI
│   │   │   └── PendingApprovalScreen.tsx # Waiting for admin approval
│   │   │
│   │   ├── dashboard/
│   │   │   └── DashboardScreen.tsx       # Open/close toggle + stats
│   │   │
│   │   ├── orders/
│   │   │   ├── IncomingOrderScreen.tsx   # Full-screen alert + accept/reject
│   │   │   ├── ActiveOrdersScreen.tsx    # Orders being packed
│   │   │   ├── OrderPackingScreen.tsx    # Checklist while packing
│   │   │   └── OrderHistoryScreen.tsx   # Past orders list
│   │   │
│   │   ├── products/
│   │   │   ├── ProductsScreen.tsx        # All products list
│   │   │   ├── AddProductScreen.tsx      # Add new product form
│   │   │   ├── EditProductScreen.tsx     # Edit existing product
│   │   │   └── LowStockScreen.tsx        # Items below threshold
│   │   │
│   │   └── earnings/
│   │       ├── EarningsScreen.tsx        # Today, week, month earnings
│   │       └── PayoutHistoryScreen.tsx   # Weekly payout records
│   │
│   ├── components/
│   │   ├── OrderAlertModal.tsx           # Full-screen incoming order popup
│   │   ├── OrderCard.tsx                 # Order list item
│   │   ├── ProductItem.tsx               # Product list item with stock toggle
│   │   ├── StoreToggle.tsx               # Big open/closed switch
│   │   ├── PackingChecklist.tsx          # Item checklist during packing
│   │   └── EarningsCard.tsx             # Earnings summary card
│   │
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── orderStore.ts                 # Active orders, order status
│   │   └── storeStore.ts                # Store details, open/closed status
│   │
│   ├── services/
│   │   ├── api.ts
│   │   ├── storage.ts
│   │   ├── socket.ts
│   │   └── sound.ts                     # expo-av alert sound player
│   │
│   ├── hooks/
│   │   ├── useOrders.ts                 # Order fetch and real-time updates
│   │   └── useStoreStatus.ts           # Open/close with optimistic UI
│   │
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   └── TabNavigator.tsx             # Orders | Products | Earnings | Profile
│   │
│   ├── i18n/
│   │   ├── index.ts
│   │   ├── en.ts
│   │   └── hi.ts                        # Hindi is default + primary
│   │
│   ├── constants/
│   │   ├── colors.ts
│   │   └── config.ts
│   │
│   └── types/
│       └── index.ts
│
├── assets/
│   └── sounds/
│       └── order-alert.mp3              # Loud distinctive order alert
│
├── App.tsx
├── app.json
└── package.json
```

---

## 3. Delivery Partner App — Full Structure

```
instantkirana-delivery/
├── src/
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── SplashScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   └── OtpScreen.tsx
│   │   │
│   │   ├── kyc/
│   │   │   ├── KycSetupScreen.tsx        # Multi-step KYC wizard
│   │   │   ├── PersonalDetailsStep.tsx   # Name, DOB, photo
│   │   │   ├── DocumentsStep.tsx         # Aadhaar + licence upload
│   │   │   ├── VehicleStep.tsx           # Vehicle type + number
│   │   │   ├── PaymentStep.tsx           # UPI ID for earnings
│   │   │   └── PendingKycScreen.tsx      # Awaiting admin approval
│   │   │
│   │   ├── dashboard/
│   │   │   └── DashboardScreen.tsx       # Go online toggle + stats
│   │   │
│   │   ├── delivery/
│   │   │   ├── OrderAlertScreen.tsx      # Incoming assignment accept/decline
│   │   │   ├── NavigateStoreScreen.tsx   # Maps + directions to kirana
│   │   │   ├── CollectOrderScreen.tsx    # Confirm pickup checklist
│   │   │   ├── NavigateCustomerScreen.tsx # Maps + directions to customer
│   │   │   ├── DeliveryOtpScreen.tsx     # Enter customer OTP
│   │   │   ├── CashCollectionScreen.tsx  # COD amount confirmation
│   │   │   └── DeliveryCompleteScreen.tsx # Earnings for this delivery
│   │   │
│   │   └── earnings/
│   │       ├── EarningsScreen.tsx
│   │       └── DeliveryHistoryScreen.tsx
│   │
│   ├── components/
│   │   ├── OrderAlertModal.tsx
│   │   ├── MapNavigator.tsx             # Embedded Google Maps with route
│   │   ├── OtpEntry.tsx                 # 4-digit OTP boxes
│   │   └── StatusCard.tsx               # Delivery status card
│   │
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── deliveryStore.ts             # Active order, status, earnings
│   │   └── locationStore.ts            # Current GPS, isOnline
│   │
│   ├── services/
│   │   ├── api.ts
│   │   ├── storage.ts
│   │   ├── socket.ts
│   │   ├── sound.ts
│   │   └── backgroundLocation.ts       # expo-location background task
│   │
│   ├── hooks/
│   │   ├── useDelivery.ts
│   │   └── useBackgroundLocation.ts    # Start/stop GPS background tracking
│   │
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   └── TabNavigator.tsx            # Home | History | Earnings | Profile
│   │
│   ├── i18n/
│   │   ├── index.ts
│   │   ├── en.ts
│   │   └── hi.ts
│   │
│   ├── constants/
│   │   ├── colors.ts
│   │   └── config.ts
│   │
│   └── types/
│       └── index.ts
│
├── App.tsx
└── package.json
```

---

## 4. Backend API — Full Structure

```
instantkirana-backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts       # POST /auth/send-otp, /auth/verify-otp
│   │   │   ├── auth.service.ts          # OTP logic, JWT issue
│   │   │   ├── auth.guard.ts            # JWT auth guard
│   │   │   └── dto/
│   │   │       ├── send-otp.dto.ts
│   │   │       └── verify-otp.dto.ts
│   │   │
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts      # GET/PATCH /users/profile
│   │   │   ├── users.service.ts
│   │   │   ├── user.entity.ts           # TypeORM entity
│   │   │   └── dto/
│   │   │       └── update-user.dto.ts
│   │   │
│   │   ├── stores/
│   │   │   ├── stores.module.ts
│   │   │   ├── stores.controller.ts     # GET /stores/nearby, POST /stores
│   │   │   ├── stores.service.ts        # Geo queries, store CRUD
│   │   │   ├── store.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-store.dto.ts
│   │   │       └── nearby-stores.dto.ts
│   │   │
│   │   ├── products/
│   │   │   ├── products.module.ts
│   │   │   ├── products.controller.ts   # GET /products, POST /products
│   │   │   ├── products.service.ts
│   │   │   ├── product.schema.ts        # Mongoose schema (MongoDB)
│   │   │   └── dto/
│   │   │       └── create-product.dto.ts
│   │   │
│   │   ├── orders/
│   │   │   ├── orders.module.ts
│   │   │   ├── orders.controller.ts     # POST /orders, PATCH /orders/:id/*
│   │   │   ├── orders.service.ts        # Full order lifecycle
│   │   │   ├── order.entity.ts
│   │   │   ├── order-item.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-order.dto.ts
│   │   │       └── update-order.dto.ts
│   │   │
│   │   ├── payments/
│   │   │   ├── payments.module.ts
│   │   │   ├── payments.controller.ts   # POST /payments/create-order, /webhook
│   │   │   ├── payments.service.ts      # Razorpay integration
│   │   │   └── payment.entity.ts
│   │   │
│   │   ├── delivery/
│   │   │   ├── delivery.module.ts
│   │   │   ├── delivery.controller.ts   # PATCH /delivery/status, location
│   │   │   ├── delivery.service.ts      # Partner assignment, GPS
│   │   │   └── delivery-partner.entity.ts
│   │   │
│   │   ├── notifications/
│   │   │   ├── notifications.module.ts
│   │   │   ├── notifications.service.ts # FCM push + MSG91 SMS
│   │   │   └── notifications.processor.ts # Bull queue processor
│   │   │
│   │   ├── geo/
│   │   │   ├── geo.module.ts
│   │   │   └── geo.service.ts           # PostGIS store matching queries
│   │   │
│   │   └── payouts/
│   │       ├── payouts.module.ts
│   │       ├── payouts.service.ts       # Razorpay Route payouts
│   │       └── payout.entity.ts
│   │
│   ├── gateways/
│   │   └── events.gateway.ts           # Socket.io gateway — all real-time events
│   │
│   ├── common/
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── interceptors/
│   │   │   └── transform.interceptor.ts # Standardise API response format
│   │   └── pipes/
│   │       └── validation.pipe.ts
│   │
│   ├── database/
│   │   ├── entities/                   # All TypeORM entities exported
│   │   └── migrations/                 # Database migration files
│   │
│   ├── config/
│   │   ├── database.config.ts          # PostgreSQL connection
│   │   ├── redis.config.ts             # Redis connection
│   │   ├── mongo.config.ts             # MongoDB connection
│   │   └── jwt.config.ts               # JWT secret and expiry
│   │
│   ├── app.module.ts                   # Root NestJS module
│   └── main.ts                         # Bootstrap + Swagger + CORS
│
├── docker-compose.yml                  # PostgreSQL + MongoDB + Redis locally
├── .env                                # Environment variables
├── .env.example                        # Template for .env
├── Dockerfile                          # Production Docker image
├── tsconfig.json
└── package.json
```

---

## 5. Admin Dashboard — Full Structure

```
instantkirana-admin/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx                # Admin login page
│   │
│   └── (dashboard)/
│       ├── layout.tsx                  # Sidebar + top nav layout
│       ├── page.tsx                    # Overview dashboard (live stats + map)
│       ├── stores/
│       │   ├── page.tsx                # All stores list
│       │   ├── pending/page.tsx        # Pending approvals
│       │   └── [id]/page.tsx           # Individual store detail
│       │
│       ├── orders/
│       │   ├── page.tsx                # All orders with filters
│       │   └── [id]/page.tsx           # Individual order detail
│       │
│       ├── delivery/
│       │   ├── page.tsx                # All delivery partners
│       │   ├── pending-kyc/page.tsx    # KYC review queue
│       │   └── [id]/page.tsx           # Individual partner detail
│       │
│       ├── customers/
│       │   ├── page.tsx                # Customer list
│       │   └── [id]/page.tsx           # Customer profile + order history
│       │
│       ├── payments/
│       │   ├── page.tsx                # Payment overview
│       │   ├── payouts/page.tsx        # Payout management
│       │   └── transactions/page.tsx   # All transactions
│       │
│       ├── support/
│       │   └── page.tsx                # Support tickets
│       │
│       └── config/
│           └── page.tsx                # App config, delivery radius, fees
│
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx                 # Left navigation
│   │   ├── TopNav.tsx                  # Top bar with city selector
│   │   └── StatsStrip.tsx             # Live stats row
│   │
│   ├── charts/
│   │   ├── OrdersChart.tsx             # Hourly/daily orders line chart
│   │   ├── RevenueChart.tsx            # GMV bar chart
│   │   └── CityChart.tsx               # Per-city breakdown
│   │
│   ├── maps/
│   │   └── LiveOrderMap.tsx            # Google Maps with live orders
│   │
│   ├── tables/
│   │   ├── StoresTable.tsx
│   │   ├── OrdersTable.tsx
│   │   └── DeliveryTable.tsx
│   │
│   └── ui/                             # shadcn/ui components
│
├── lib/
│   ├── api.ts                          # Axios instance for admin
│   ├── auth.ts                         # Admin auth helpers
│   └── utils.ts                        # cn() and other utilities
│
├── store/
│   └── adminStore.ts                   # Selected city, filters state
│
├── types/
│   └── index.ts
│
├── .env.local
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## Complete API Endpoints Reference

### Auth
```
POST   /api/auth/send-otp              # Send OTP to phone number
POST   /api/auth/verify-otp            # Verify OTP, get JWT
POST   /api/auth/refresh               # Refresh access token
POST   /api/auth/logout                # Invalidate refresh token
```

### Users
```
GET    /api/users/profile              # Get current user
PATCH  /api/users/profile              # Update name, profile
GET    /api/users/addresses            # Get saved addresses
POST   /api/users/addresses            # Add new address
PATCH  /api/users/addresses/:id        # Update address
DELETE /api/users/addresses/:id        # Delete address
```

### Stores
```
GET    /api/stores/nearby              # Get stores within radius (lat, lng required)
GET    /api/stores/:id                 # Single store detail
POST   /api/stores                     # Create store (kirana registration)
PATCH  /api/stores/:id                 # Update store details
PATCH  /api/stores/:id/status          # Toggle open/closed
GET    /api/stores/:id/products        # Products in a store
```

### Products
```
GET    /api/products/search            # Search products by name
GET    /api/products/:id               # Single product detail
POST   /api/products                   # Add product to store
PATCH  /api/products/:id               # Update product
PATCH  /api/products/:id/stock         # Update stock quantity
DELETE /api/products/:id               # Remove product
```

### Orders
```
POST   /api/orders                     # Place new order
GET    /api/orders                     # Customer's order history
GET    /api/orders/:id                 # Single order detail
PATCH  /api/orders/:id/accept          # Kirana accepts order
PATCH  /api/orders/:id/reject          # Kirana rejects order
PATCH  /api/orders/:id/packed          # Kirana marks order packed
PATCH  /api/orders/:id/picked          # Delivery partner picks up
POST   /api/orders/:id/deliver         # Delivery with OTP verification
POST   /api/orders/:id/cancel          # Customer cancels
POST   /api/orders/:id/rate            # Customer rates order
```

### Payments
```
POST   /api/payments/create-order      # Create Razorpay order
POST   /api/payments/webhook           # Razorpay payment webhook
GET    /api/payments/:orderId          # Payment status
```

### Delivery Partners
```
POST   /api/delivery-partners          # Register as delivery partner
PATCH  /api/delivery-partners/status   # Toggle online/offline
PATCH  /api/delivery-partners/location # Update GPS coordinates
GET    /api/delivery-partners/earnings # Earnings summary
GET    /api/delivery-partners/history  # Delivery history
```

### Admin Only
```
GET    /api/admin/overview             # Live stats for dashboard
GET    /api/admin/stores/pending       # Stores awaiting approval
PATCH  /api/admin/stores/:id/approve   # Approve store
PATCH  /api/admin/stores/:id/suspend   # Suspend store
GET    /api/admin/delivery/pending-kyc # KYC pending list
PATCH  /api/admin/delivery/:id/approve # Approve delivery partner KYC
POST   /api/admin/payouts/trigger      # Manually trigger payouts
```

---

## Database Schema (PostgreSQL Tables)

```sql
-- users
id, phone, name, email, profile_pic, language, created_at

-- stores
id, owner_id (FK users), name, phone, address, city, pincode,
lat, lng, location (GEOGRAPHY), is_open, is_approved, is_suspended,
rating, total_orders, bank_account, upi_id, created_at

-- store_products
id, store_id (FK), name, name_hindi, category, price, mrp,
unit, image_url, barcode, in_stock, stock_quantity, created_at

-- orders
id, customer_id (FK users), store_id (FK stores),
delivery_partner_id (FK), status, total_amount, delivery_fee,
payment_method, payment_status, razorpay_order_id,
delivery_address_id, delivery_otp, created_at, delivered_at

-- order_items
id, order_id (FK), product_id, name, price, quantity, unit

-- addresses
id, user_id (FK), label, line1, line2, city, pincode, lat, lng

-- delivery_partners
id, user_id (FK), name, phone, profile_pic, aadhaar_url,
licence_url, vehicle_type, vehicle_number, upi_id, is_kyc_approved,
is_online, last_lat, last_lng, rating, total_deliveries

-- payments
id, order_id (FK), razorpay_order_id, razorpay_payment_id,
amount, method, status, created_at

-- payouts
id, recipient_type (store/delivery), recipient_id, amount,
period_from, period_to, razorpay_payout_id, status, created_at
```
