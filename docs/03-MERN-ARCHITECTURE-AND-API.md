# Production MERN Architecture & REST API Specification

This document outlines the production-ready **MERN Stack** architecture, folder structure, security controls, background schedulers, and REST API contract.

---

## 1. Production Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Database** | MongoDB Atlas + Mongoose ODM | Multi-tenant document store with atomic transactions (`session.withTransaction`) for room bed updates & invoices |
| **Backend API** | Node.js (v20 LTS) + Express.js | REST API, RBAC & subscription-guard middleware, rate limiting, validation (`zod` / `joi`) |
| **Real-Time** | Socket.io | Instant push notifications to Admin when a student submits a PG slug public form |
| **Background Jobs** | `node-cron` (or BullMQ + Redis) | Daily rent due reminders (`T-5`, `T-3`, `T-2`, `T-1`, `T=0`, Overdue), monthly cycle generation, subscription expiry checks |
| **File Storage** | AWS S3 (Private Bucket) or Cloudinary (Authenticated) | Secure storage for Aadhaar Front/Back photos served via short-lived signed URLs |
| **Super Admin Web** | React 18 + Vite + Tailwind CSS + React Router | Browser-based Super Admin dashboard |
| **Admin App & Public Form** | React 18 + Vite + PWA (or React Native sharing the same REST API) | Mobile-first Admin management app + public `/apply/:slug` tenant KYC form |

> **Note on React vs React Native**: Because all business logic, auth, and billing live inside the Express REST API, you can build the Admin frontend as a **React PWA** (installable on Android/iOS) or **React Native** app using the exact same endpoints, while keeping the **Super Admin Portal** and **Public Slug Form** in **React Web**.

---

## 2. Recommended Monorepo Folder Structure

```text
PG-Management-System/
├── backend/
│   ├── src/
│   │   ├── config/          # db.js, env.js, storage.js, socket.js
│   │   ├── models/          # Mongoose schemas (Admin, PGProperty, Room, Tenant, RentInvoice, etc.)
│   │   ├── middlewares/     # auth.middleware.js, subscriptionGuard.js, upload.middleware.js, errorHandler.js
│   │   ├── controllers/     # superAdmin/, admin/, public/
│   │   ├── routes/          # superAdmin.routes.js, admin.routes.js, public.routes.js
│   │   ├── services/        # billingService.js, notificationService.js, slugService.js
│   │   ├── jobs/            # rentReminder.cron.js, subscriptionExpiry.cron.js, cycleGenerator.cron.js
│   │   └── app.js
│   └── server.js
├── super-admin-web/         # React Web Portal (Super Admin only)
│   └── src/
│       ├── pages/           # Login, Dashboard, Admins, Subscriptions, RoomMasters
│       ├── services/        # Axios client + Super Admin API hooks
│       └── components/
└── admin-app/               # React App (Admin Panel + Public Slug Form)
    └── src/
        ├── pages/
        │   ├── public/      # PublicFormPage (/apply/:slug) - No Auth
        │   └── admin/       # MobileLogin, Dashboard, PGs, Rooms, Applications, Tenants, Billing, Notifications, Profile, Subscription
        ├── context/         # AuthContext, SocketContext
        └── services/
```

---

## 3. Security & Middleware Pipeline

Every request passes through layered security checks:

```mermaid
flowchart LR
    Req["Incoming Request"] --> RateLimit["Rate Limiter & Helmet"]
    RateLimit --> RouteType{"Route Scope?"}
    RouteType -- "/api/public/*" --> ValidateSlug["Validate PG Slug + Upload Limits"]
    RouteType -- "/api/super-admin/*" --> VerifySA["Verify SuperAdmin JWT"]
    RouteType -- "/api/admin/*" --> VerifyAdmin["Verify Admin JWT"]
    VerifyAdmin --> CheckBlocked{"isBlocked === true?"}
    CheckBlocked -- "Yes" --> Err403["403 ACCOUNT_BLOCKED"]
    CheckBlocked -- "No" --> CheckSub{"subscriptionEndDate >= Now?"}
    CheckSub -- "No" --> Err402["402 SUBSCRIPTION_EXPIRED"]
    CheckSub -- "Yes" --> ScopeTenant["Enforce req.adminId Isolation"]
```

### Key Production Safeguards
1. **Strict Tenant Data Isolation**: Every Admin query includes `{ adminId: req.admin._id }`. An Admin can never view or modify another Admin's PGs, rooms, or tenants.
2. **Aadhaar Privacy**: Aadhaar front/back images are never stored in `public/` static folders. Store private object keys in MongoDB and generate **short-lived signed URLs** only for the owning Admin.
3. **Atomic Room Bed Updates**: Use MongoDB transactions (`mongoose.startSession()`) when assigning or vacating a tenant so `Room.occupiedBeds` can never exceed `Room.capacity` under concurrent requests.
4. **Subscription Lock**: Even if an Admin already holds a valid JWT, `subscriptionGuard` checks `isBlocked` and `subscriptionEndDate` on every request (cached in Redis or fast indexed lookup).

---

## 4. Complete REST API Specification

### 4.1 Super Admin APIs (`/api/super-admin`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | Super Admin login (email + password) |
| `GET` | `/dashboard/stats` | Total Admins, active/expired/blocked counts, revenue overview |
| `POST` | `/plans` | Create subscription plan (Trial, Weekly, Monthly, Yearly, Custom/Day-wise) |
| `GET` | `/plans` | List all subscription plans |
| `PATCH` | `/plans/:id` | Update or deactivate a plan |
| `POST` | `/admins` | Create Admin (name, mobileNumber, email, password, initial planId) |
| `GET` | `/admins` | List/search Admins with subscription & block status |
| `PATCH` | `/admins/:id/block` | Block or unblock an Admin (`{ isBlocked, blockReason }`) |
| `POST` | `/admins/:id/renew` | Assign/renew subscription plan for an Admin |
| `POST` | `/masters/room-types` | Create room type (Single, Double, etc.) |
| `GET` | `/masters/room-types` | List room types |
| `POST` | `/masters/facilities` | Create facility (AC, Cooler, Geyser, etc.) |
| `GET` | `/masters/facilities` | List facilities |

---

### 4.2 Admin APIs (`/api/admin`)

> **Auth Header**: `Authorization: Bearer <admin_jwt>` (All routes except `/auth/login` enforce `checkNotBlocked` + `checkSubscriptionValid`, except `/profile` and `/subscription` which allow viewing renewal options when expired).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | Admin login via **`mobileNumber` + `password`** |
| `GET` | `/profile` | Get Admin profile & subscription summary |
| `PATCH` | `/profile` | Update profile / change password |
| `GET` | `/subscription` | Current subscription validity, days left & plan history |
| `GET` | `/masters` | Fetch active `MasterRoomType` & `MasterFacility` options |
| `POST` | `/pgs` | Create PG property (auto-generates unique `slug` & public URL) |
| `GET` | `/pgs` | List all PGs owned by logged-in Admin |
| `PATCH` | `/pgs/:pgId` | Update PG details |
| `POST` | `/pgs/:pgId/rooms` | Add one or bulk rooms (roomNumber, roomTypeId, facilityIds, capacity, baseRent, foodAddonRent) |
| `GET` | `/pgs/:pgId/rooms` | List rooms with live bed availability (`occupiedBeds / capacity`) |
| `PATCH` | `/rooms/:roomId` | Update room rent, facilities, or capacity |
| `GET` | `/applications` | List `PENDING` tenant submissions (filterable by `pgId`) |
| `GET` | `/tenants/:tenantId` | View full KYC details + signed Aadhaar front/back URLs |
| `POST` | `/tenants/:tenantId/assign` | Approve & assign room (`roomId`, `packageType`, `monthlyRent`, `paidAmount`, `paymentMode`, `nextPaymentDate`) |
| `POST` | `/tenants/:tenantId/reject` | Reject a pending application |
| `GET` | `/tenants` | List `ACTIVE` / `VACATED` tenants across PGs |
| `POST` | `/tenants/:tenantId/vacate` | Mark tenant as `VACATED` and free room bed |
| `GET` | `/invoices` | List rent invoices (`UNPAID`, `PARTIAL`, `PAID`, `OVERDUE`) |
| `POST` | `/invoices/:invoiceId/payments` | Record partial or full payment + update `nextPaymentDate` if balance remains |
| `GET` | `/notifications` | Fetch unread/read notifications (new slug forms + rent reminders) |
| `PATCH` | `/notifications/:id/read` | Mark notification as read |

---

### 4.3 Public Slug Form APIs (`/api/public`) — No Auth Required

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/pg/:slug` | Fetch public PG info (PG Name, Address) to render the form header; returns `404` if inactive/invalid |
| `POST` | `/pg/:slug/apply` | `multipart/form-data`: accepts `fullName`, `mobileNumber`, `fatherName`, `fatherMobileNumber`, `aadhaarFront` (file), `aadhaarBack` (file). Saves `PENDING` tenant + triggers Socket.io notification to Admin |

---

## 5. Automated Cron Jobs Specification

1. **Daily Rent Reminder Job (`0 9 * * *` — 09:00 AM daily)**:
   - Queries all `RentInvoice` records where `status` in `["UNPAID", "PARTIAL"]` and owning Admin is active.
   - Computes `daysUntilDue = diffInDays(nextPaymentDate, today)`:
     - `5` days left -> `RENT_UPCOMING`
     - `3`, `2`, `1` days left -> `RENT_UPCOMING` / `RENT_URGENT`
     - `0` days left -> `RENT_DUE_TODAY`
     - `< 0` days -> `RENT_OVERDUE` (e.g., triggered on D+1, D+3, D+7)
   - Inserts `Notification` using deterministic `triggerKey` (so duplicates never occur) and emits via Socket.io if Admin is online.

2. **Monthly Billing Cycle Generator (`5 0 * * *` — 00:05 AM daily)**:
   - Finds all `ACTIVE` tenants whose `cycleEndDate` equals yesterday.
   - Automatically generates the next month's `RentInvoice` starting today (`totalAmount = tenant.monthlyRent`, `dueAmount = tenant.monthlyRent`, `nextPaymentDate = cycleEndDate` or configured due date, `status = "UNPAID"`).

3. **Subscription Expiry Sync (`0 0 * * *` — Midnight daily)**:
   - Updates `Admin.subscriptionStatus = "EXPIRED"` where `subscriptionEndDate < now`.
   - Sends `SUBSCRIPTION_ALERT` notifications at `5` days and `1` day before `subscriptionEndDate`.
