# Instant Kirana — Complete Workflows
> Every user journey, every screen flow, every API call documented

---

## 1. Customer App Workflow

### 1.1 First Time User Flow

```
App opens → Splash Screen (2 sec)
        ↓
Onboarding slides (3 screens, swipeable)
  - Slide 1: "Order from your local kirana"
  - Slide 2: "Delivery in 30–60 minutes"
  - Slide 3: "Pay by UPI or Cash"
        ↓
Language Selection Screen
  - Hindi (default, pre-selected)
  - English
        ↓
Login Screen
  - Enter 10-digit phone number
  - Tap "Send OTP"
        ↓
OTP Screen
  - 6-digit OTP input
  - 60 second timer → Resend OTP
  - Tap "Verify"
        ↓
[API: POST /auth/send-otp → POST /auth/verify-otp → JWT returned]
        ↓
Name Entry Screen (first time only)
  - Enter name
  - Tap Continue
        ↓
Location Permission Screen
  - "Allow location to find stores near you"
  - Allow → GPS coordinates captured
  - Deny → Manual city/area selection
        ↓
Home Screen
```

### 1.2 Returning User Flow

```
App opens → Splash (0.5 sec)
        ↓
[Check MMKV for access_token]
        ↓
Token exists → validate with API
Token invalid → Login Screen
        ↓
Home Screen (if valid)
```

### 1.3 Browse and Order Flow

```
Home Screen
  ├── Search bar at top
  ├── Category pills (Vegetables, Dairy, Snacks, Beverages, Household...)
  ├── Banner carousel (offers, new stores)
  └── Nearby stores list (sorted by distance)
        ↓
User taps a store → Store Detail Screen
  ├── Store info (name, rating, distance, delivery time, min order)
  ├── Category tabs (Vegetables | Dairy | Snacks | All)
  └── Product grid
        ↓
User taps a product → Product Detail Screen
  ├── Product image
  ├── Name, Hindi name
  ├── Price vs MRP (show discount %)
  ├── Weight / unit (500g, 1kg, 1L)
  ├── Quantity selector (– 1 +)
  └── Add to Cart button
        ↓
[Cart icon shows badge with item count]
        ↓
User taps Cart tab → Cart Screen
  ├── Store name at top
  ├── List of cart items with quantity controls
  ├── Remove item option
  ├── Subtotal
  ├── Delivery fee
  ├── Total amount
  ├── Coupon code input
  └── Proceed to Checkout button
        ↓
Checkout Screen
  ├── Delivery address (saved or new)
  ├── Payment method selection
  │   ├── UPI (Razorpay)
  │   ├── Cash on Delivery
  │   └── Card / Netbanking
  ├── Order summary
  └── Place Order button
        ↓
[API: POST /orders/create]
        ↓
Payment (if UPI/card) → Razorpay sheet opens → Payment done
        ↓
Order Placed Screen
  ├── Success animation (green checkmark)
  ├── Order ID
  ├── Estimated delivery time
  └── Track Order button
```

### 1.4 Live Order Tracking Flow

```
Track Order button pressed
        ↓
Tracking Screen opens
  ├── Live map (Google Maps)
  │   ├── Customer location pin
  │   ├── Kirana store pin
  │   └── Delivery boy pin (moves in real-time)
  ├── Status stepper:
  │   ├── ✅ Order Placed
  │   ├── ⏳ Order Accepted by Store
  │   ├── ⏳ Being Packed
  │   ├── ⏳ Picked Up by Delivery Partner
  │   └── ⏳ Delivered
  ├── Estimated time remaining
  └── Call delivery boy button
        ↓
[Socket.io events received:]
  order:accepted  → step 2 green
  order:packed    → step 3 green
  order:picked    → step 4 green, delivery pin appears on map
  delivery:location → delivery pin moves on map every 5 seconds
  order:delivered → step 5 green, confetti animation
        ↓
Order Delivered Screen
  ├── "Your order has been delivered!" 
  ├── Rate this order (1–5 stars)
  ├── Rate delivery partner (1–5 stars)
  └── Reorder button
```

### 1.5 Order History Flow

```
Orders tab → Order History Screen
  ├── Ongoing orders (if any) at top
  └── Past orders list
        ↓
Tap any order → Order Detail Screen
  ├── Order ID, date, time
  ├── Items ordered with quantities
  ├── Total paid
  ├── Payment method
  ├── Delivery address
  ├── Download Invoice (PDF)
  └── Reorder button (adds all items to cart)
```

---

## 2. Kirana Owner App Workflow

### 2.1 First Time Setup Flow

```
App opens → Splash
        ↓
Login Screen
  - Enter 10-digit phone number
  - Send OTP → Verify OTP
        ↓
[First time: Store Setup Wizard]

Step 1 — Store Details
  - Shop name
  - Owner name
  - Shop photo (camera or gallery)
        ↓
Step 2 — Address
  - Full address
  - PIN code
  - Map pin (drag to exact location)
        ↓
Step 3 — Working Hours
  - Opening time (default 8:00 AM)
  - Closing time (default 10:00 PM)
  - Days open (all days default selected)
        ↓
Step 4 — Bank Details (for payouts)
  - Account holder name
  - Account number
  - IFSC code
  OR
  - UPI ID
        ↓
Step 5 — Review and Submit
  [Admin reviews and approves within 24 hours]
        ↓
Pending Approval Screen
  - "Your store is under review"
  - SMS sent when approved
        ↓
[Once approved by admin]
        ↓
Main Dashboard
```

### 2.2 Daily Operations Flow

```
Shop owner opens app in morning
        ↓
Dashboard Screen
  ├── Store Open / Closed toggle (BIG, centre of screen)
  ├── Today's stats: Orders | Earnings | Pending
  └── Active orders count badge
        ↓
Owner taps toggle → Store is OPEN
[API: PATCH /stores/:id/status { isOpen: true }]
[Socket: joins store room for incoming orders]
```

### 2.3 Incoming Order Flow (Most Critical)

```
New order arrives
        ↓
[Socket event: order:new received]
        ↓
LOUD alert sound plays (even if phone on silent — use AudioSession)
        ↓
Full-screen Order Alert Screen appears
  ├── ORDER RECEIVED (big text)
  ├── Customer name
  ├── Items list with quantities
  ├── Total order value
  ├── Special instructions (if any)
  ├── 2-minute countdown timer
  ├── ACCEPT button (green, full width)
  └── REJECT button (red, smaller)
        ↓
If timer expires → auto-rejected, customer notified
        ↓
Owner taps ACCEPT
[API: PATCH /orders/:id/accept]
[Socket: emit order:accepted → customer app updates]
        ↓
Active Order Screen
  ├── Order items list (checklist style)
  ├── Owner ticks each item as packed
  ├── READY FOR PICKUP button
  └── If item unavailable → tap to mark unavailable
        ↓
Owner taps READY FOR PICKUP
[API: PATCH /orders/:id/packed]
[Socket: emit order:packed]
[System: notify nearest available delivery partner]
        ↓
Waiting for Pickup Screen
  ├── Delivery partner name and photo
  ├── Delivery partner phone number (tap to call)
  ├── ETA of delivery partner to store
  └── Order details summary
        ↓
Delivery partner arrives, picks up order
[API: PATCH /orders/:id/picked (triggered by delivery app)]
        ↓
Order dispatched — back to dashboard
```

### 2.4 Product Management Flow

```
Products tab → My Products Screen
  ├── Search bar
  ├── Category filter
  └── Product list (name, price, stock status)
        ↓
Add Product button → Add Product Screen
  ├── Product name (Hindi + English)
  ├── Category dropdown
  ├── Price (selling price)
  ├── MRP (maximum retail price)
  ├── Unit (500g / 1kg / 1L / piece / dozen)
  ├── Stock quantity
  ├── Product photo (camera or gallery)
  └── Barcode scan (optional — auto-fill name)
        ↓
Save → Product live on customer app instantly

Edit product → tap any product → same form pre-filled
Mark out of stock → toggle on product card
```

### 2.5 Earnings and Payout Flow

```
Earnings tab → Earnings Screen
  ├── Today's earnings
  ├── This week's earnings
  ├── This month's earnings
  ├── Pending payout amount
  ├── Payout history (weekly)
  └── Bank account details
        ↓
Payouts happen every Monday automatically
[Razorpay Route transfers to store bank account]
SMS notification sent when payout is done
```

---

## 3. Delivery Partner App Workflow

### 3.1 Onboarding Flow

```
App opens → Splash
        ↓
Login with phone → OTP verify
        ↓
[First time: KYC Setup]

Step 1 — Personal Details
  - Full name
  - Date of birth
  - Profile photo
        ↓
Step 2 — Documents
  - Aadhaar card photo (front + back)
  - Driving licence photo
        ↓
Step 3 — Vehicle Details
  - Vehicle type (bicycle / bike / scooter)
  - Vehicle number
        ↓
Step 4 — Bank / UPI
  - UPI ID for daily payouts
        ↓
Submit → Pending KYC approval
[Admin reviews documents, approves within 4 hours]
        ↓
Approved → Main Dashboard
```

### 3.2 Daily Work Flow

```
Delivery partner opens app
        ↓
Dashboard Screen
  ├── GO ONLINE button (big green)
  ├── Today's deliveries count
  ├── Today's earnings
  └── Ratings
        ↓
Taps GO ONLINE
[API: PATCH /delivery-partners/:id/status { isOnline: true }]
[Background GPS starts — sends location every 5 seconds]
[Socket: joins delivery pool for this city]
```

### 3.3 Order Assignment and Delivery Flow

```
New order assigned
        ↓
[Socket event: delivery:assigned received]
        ↓
Alert sound + full screen Order Alert
  ├── Order ID
  ├── Store name and address
  ├── Customer area (not full address — privacy)
  ├── Estimated earnings for this delivery
  ├── ACCEPT button
  └── DECLINE button (penalised if too many declines)
        ↓
Delivery partner ACCEPTS
[API: PATCH /orders/:id/assign { deliveryPartnerId }]
        ↓
Navigate to Store Screen
  ├── Google Maps with turn-by-turn navigation to store
  ├── Store name, address, phone
  ├── Order items list (so he knows what to collect)
  ├── REACHED STORE button
  └── Call store button
        ↓
Delivery partner reaches store
Taps REACHED STORE
        ↓
Collect Order Screen
  ├── Verify items match order (checklist)
  ├── Confirm collection
  └── PICKED UP button
        ↓
Taps PICKED UP
[API: PATCH /orders/:id/picked]
[Socket: emit order:picked → customer app shows delivery moving]
[Customer receives push notification: "Your order is on the way!"]
        ↓
Navigate to Customer Screen
  ├── Google Maps navigation to customer address
  ├── Customer name and phone (for calling if lost)
  └── REACHED CUSTOMER button
        ↓
Delivery partner reaches customer
Taps REACHED CUSTOMER
        ↓
Delivery OTP Screen
  ├── "Ask customer for 4-digit OTP"
  ├── OTP input boxes
  └── CONFIRM DELIVERY button
        ↓
Customer gives OTP (shown on their app)
Delivery partner enters OTP
[API: POST /orders/:id/deliver { otp }]
[Backend verifies OTP → marks order delivered]
        ↓
[For COD orders: Cash collected screen
  - Amount to collect shown
  - Confirm cash received toggle]
        ↓
Delivery Complete Screen
  ├── Earnings for this delivery shown
  ├── Total today's earnings
  └── Go back to dashboard (ready for next order)
```

### 3.4 Earnings Flow

```
Earnings tab → Earnings Screen
  ├── Today's completed deliveries
  ├── Today's earnings
  ├── This week's earnings
  ├── Payout history (daily)
  └── UPI ID (edit option)
        ↓
Payouts daily at 11 PM
[Razorpay Route → UPI transfer]
```

---

## 4. Admin Dashboard Workflow

### 4.1 Overview Dashboard

```
Login (email + password, role-based)
        ↓
Overview Page
  ├── Live stats strip:
  │   ├── Orders today
  │   ├── GMV today (₹)
  │   ├── Active deliveries right now
  │   └── Stores currently open
  ├── Live city map
  │   ├── All active orders as pins
  │   ├── All delivery boys as moving dots
  │   └── Filter by city
  ├── Hourly orders chart (today vs yesterday)
  ├── Top performing stores (today)
  └── Recent order feed (live, auto-updates)
```

### 4.2 Store Management Workflow

```
Stores page
  ├── Pending approval tab
  ├── Active stores tab
  ├── Suspended stores tab
  └── Search / filter by city, area
        ↓
Pending store → Review Details
  ├── Store photos
  ├── Owner details
  ├── Location on map
  ├── Bank details
  └── APPROVE / REJECT buttons
        ↓
Approved → Store goes live
Owner gets SMS: "Your store is approved. Start accepting orders!"
        ↓
Active store → View Details
  ├── Order history
  ├── Earnings and payout history
  ├── Products list
  ├── Ratings and reviews
  ├── SUSPEND button (with reason)
  └── Edit store details
```

### 4.3 Order Management Workflow

```
Orders page
  ├── Filter: All | Pending | Active | Delivered | Cancelled
  ├── Filter: By city | By store | By date range
  └── Search by order ID or customer phone
        ↓
Any order → Order Detail
  ├── Full order timeline (placed → accepted → packed → picked → delivered)
  ├── Customer details
  ├── Store details
  ├── Delivery partner details
  ├── Items and amounts
  ├── Payment details
  └── Actions:
      ├── FORCE CANCEL (with refund trigger)
      ├── REASSIGN DELIVERY PARTNER
      └── MANUAL STATUS UPDATE (if stuck)
```

### 4.4 Delivery Partner Management

```
Delivery page
  ├── Pending KYC tab
  ├── Active partners tab
  ├── Offline partners tab
  └── Suspended tab
        ↓
Pending KYC → Review
  ├── Aadhaar photo
  ├── Driving licence photo
  ├── Profile photo
  ├── Vehicle details
  └── APPROVE / REJECT
        ↓
Active partner → View Details
  ├── Live location on map
  ├── Today's deliveries
  ├── Ratings history
  ├── Earnings and payout history
  └── SUSPEND button
```

### 4.5 Payments and Payouts Workflow

```
Payments page
  ├── Today's collection (UPI + COD + Card breakdown)
  ├── Pending payouts to stores
  ├── Pending payouts to delivery partners
  └── Transaction history
        ↓
Weekly store payouts (every Monday, auto-triggered at 10 AM)
  ├── System calculates each store's earnings
  ├── Deducts commission
  ├── Triggers Razorpay Route payout
  └── SMS sent to store owner
        ↓
Daily delivery partner payouts (every day at 11 PM, auto-triggered)
  ├── Sum up all deliveries for the day
  ├── Trigger UPI transfer
  └── SMS notification sent
        ↓
Manual payout override (admin can trigger any time)
```

---

## 5. Complete Order Lifecycle (End to End)

```
CUSTOMER places order
        ↓
[DB: order created with status = 'pending']
[Razorpay: payment processed if UPI/card]
[Socket: emit to kirana store room]
[FCM: push notification to kirana app]
        ↓
KIRANA OWNER receives alert (sound + full screen)
        ↓
KIRANA OWNER accepts (within 2 minutes)
        ↓
[DB: order status = 'accepted']
[Socket: emit order:accepted to customer]
[FCM: push to customer "Your order is being prepared"]
        ↓
KIRANA OWNER packs items, taps Ready
        ↓
[DB: order status = 'packed']
[System: find nearest online delivery partner within 2km]
[Socket: emit delivery:assigned to delivery partner]
[FCM: push to delivery partner]
        ↓
DELIVERY PARTNER accepts and goes to store
        ↓
[DB: delivery partner assigned to order]
[Socket: start sending delivery partner GPS to customer]
        ↓
DELIVERY PARTNER picks up from store
        ↓
[DB: order status = 'picked']
[Socket: emit order:picked to customer]
[FCM: push to customer "Your order is on the way!"]
        ↓
DELIVERY PARTNER reaches customer, enters OTP
        ↓
[DB: order status = 'delivered']
[DB: calculate store payout amount]
[DB: calculate delivery partner payout amount]
[Socket: emit order:delivered to customer]
[FCM: push to customer "Order delivered!"]
[MSG91: SMS to customer with invoice link]
        ↓
CUSTOMER rates the order
        ↓
[DB: rating saved, store rating updated]
```

---

## 6. Error and Edge Case Workflows

### Kirana rejects order
```
Kirana rejects or timer expires (2 min)
        ↓
[DB: order status = 'store_rejected']
[System: find next nearest open store with same items]
→ If found: reassign automatically
→ If not found: cancel order, trigger full refund via Razorpay
[FCM: notify customer with reason]
```

### Delivery partner not found
```
No delivery partner available within 5km
        ↓
System waits 3 minutes, retries
        ↓
Still none found → notify admin dashboard (red alert)
        ↓
Admin manually calls delivery partner or reassigns
```

### Item out of stock after order accepted
```
Kirana marks item unavailable during packing
        ↓
Customer notified via push notification
Customer can:
  → Accept modified order (without that item)
  → Cancel for full refund
```

### App offline (Kirana app)
```
Kirana app loses internet connection
        ↓
MMKV stores any pending status updates locally
        ↓
App reconnects → sync all pending updates to server
        ↓
Orders that expired while offline shown in missed orders list
```
