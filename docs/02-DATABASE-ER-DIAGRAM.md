# Database Design & ER Diagram (MongoDB / Mongoose)

This document defines the production MongoDB schema architecture, relationships, validation rules, and indexing strategy for the **PG Management System**.

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    SUPER_ADMIN ||--o{ SUBSCRIPTION_PLAN : creates
    SUPER_ADMIN ||--o{ ADMIN : creates_and_controls
    SUPER_ADMIN ||--o{ MASTER_ROOM_TYPE : defines
    SUPER_ADMIN ||--o{ MASTER_FACILITY : defines

    SUBSCRIPTION_PLAN ||--o{ ADMIN_SUBSCRIPTION : assigned_via
    ADMIN ||--o{ ADMIN_SUBSCRIPTION : has_history

    ADMIN ||--o{ PG_PROPERTY : owns
    ADMIN ||--o{ NOTIFICATION : receives

    PG_PROPERTY ||--o{ ROOM : contains
    PG_PROPERTY ||--o{ TENANT : receives_via_slug

    MASTER_ROOM_TYPE ||--o{ ROOM : categorizes
    MASTER_FACILITY }o--o{ ROOM : equips

    ROOM ||--o{ TENANT : houses
    TENANT ||--o{ RENT_INVOICE : billed_with
    RENT_INVOICE ||--o{ PAYMENT_TRANSACTION : settled_by
    RENT_INVOICE ||--o{ NOTIFICATION : triggers


    SUPER_ADMIN {
        ObjectId _id PK
        String name
        String email UK
        String passwordHash
        Boolean isActive
        Date createdAt
    }
    SUBSCRIPTION_PLAN {
        ObjectId _id PK
        String name
        String planType
        Number durationInDays
        Number price
        Number maxPGs
        Number maxRooms
        Boolean isActive
        ObjectId createdBy FK
    }
    ADMIN {
        ObjectId _id PK
        String name
        String mobileNumber UK
        String email UK
        String passwordHash
        Boolean isBlocked
        ObjectId currentPlanId FK
        Date subscriptionStartDate
        Date subscriptionEndDate
        String subscriptionStatus
        ObjectId createdBy FK
        Date createdAt
    }

    ADMIN_SUBSCRIPTION {
        ObjectId _id PK
        ObjectId adminId FK
        ObjectId planId FK
        Date startDate
        Date endDate
        Number amountPaid
        String paymentReference
        String status
        Date createdAt
    }
    MASTER_ROOM_TYPE {
        ObjectId _id PK
        String name UK
        Number defaultCapacity
        Boolean isActive
    }
    MASTER_FACILITY {
        ObjectId _id PK
        String name UK
        String icon
        Boolean isActive
    }
    PG_PROPERTY {
        ObjectId _id PK
        ObjectId adminId FK
        String name
        String slug UK
        String address
        String city
        String contactPhone
        Boolean isActive
        Date createdAt
    }


    ROOM {
        ObjectId _id PK
        ObjectId pgId FK
        ObjectId adminId FK
        String roomNumber
        ObjectId roomTypeId FK
        Array facilityIds FK
        Number capacity
        Number occupiedBeds
        Number baseRent
        Number foodAddonRent
        Boolean isActive
    }

    TENANT {
        ObjectId _id PK
        ObjectId adminId FK
        ObjectId pgId FK
        ObjectId roomId FK
        String fullName
        String mobileNumber
        String fatherName
        String fatherMobileNumber
        String aadhaarFrontUrl
        String aadhaarBackUrl
        String packageType
        Number monthlyRent
        Date billingStartDate
        Number billingDayOfMonth
        String status
        Date vacatedAt
        Date createdAt
    }

    RENT_INVOICE {
        ObjectId _id PK
        ObjectId adminId FK
        ObjectId pgId FK
        ObjectId tenantId FK
        Date cycleStartDate
        Date cycleEndDate
        Number totalAmount
        Number paidAmount
        Number dueAmount
        Date nextPaymentDate
        String status
        Date createdAt
    }

    PAYMENT_TRANSACTION {
        ObjectId _id PK
        ObjectId invoiceId FK
        ObjectId tenantId FK
        ObjectId adminId FK
        Number amount
        String paymentMode
        String referenceNo
        String notes
        Date paidAt
    }

    NOTIFICATION {
        ObjectId _id PK
        ObjectId adminId FK
        ObjectId pgId FK
        ObjectId tenantId FK
        ObjectId invoiceId FK
        String type
        String title
        String message
        String triggerKey UK
        Boolean isRead
        Date createdAt
    }
```

---

## 2. Detailed Collection Schemas (Mongoose Specifications)

### 2.1 `SuperAdmin` (`super_admins`)
Controls the SaaS platform via the Web Portal.
- `_id`: `ObjectId` (PK)
- `name`: `String` (required, trimmed)
- `email`: `String` (required, unique, lowercase)
- `passwordHash`: `String` (required, bcrypt hash, `select: false`)
- `isActive`: `Boolean` (default: `true`)
- `lastLoginAt`: `Date`
- `timestamps`: `true`

---

### 2.2 `SubscriptionPlan` (`subscription_plans`)
Plans created by Super Admin to govern Admin software validity.
- `_id`: `ObjectId` (PK)
- `name`: `String` (required, e.g., `"7-Day Free Trial"`, `"Monthly Standard"`, `"Yearly Pro"`)
- `planType`: `Enum` (`"FREE_TRIAL"`, `"WEEKLY"`, `"MONTHLY"`, `"YEARLY"`, `"DAY_WISE"`, `"CUSTOM"`)
- `durationInDays`: `Number` (required, min `1`)
- `price`: `Number` (required, min `0` — `0` for Free Trial)
- `maxPGs`: `Number` (default: `null` -> unlimited if null)
- `maxRooms`: `Number` (default: `null` -> unlimited if null)
- `description`: `String`
- `isActive`: `Boolean` (default: `true`)
- `createdBy`: `ObjectId` -> ref `SuperAdmin`
- `timestamps`: `true`

---

### 2.3 `Admin` (`admins`)
PG Owners created by Super Admin. **Log in exclusively via `mobileNumber` + `password`.**
- `_id`: `ObjectId` (PK)
- `name`: `String` (required)
- `mobileNumber`: `String` (required, unique, indexed — 10-digit/E.164 validated)
- `email`: `String` (required, unique, lowercase)
- `passwordHash`: `String` (required, `select: false`)
- `isBlocked`: `Boolean` (default: `false` — controlled by Super Admin)
- `blockReason`: `String` (optional)
- `currentPlanId`: `ObjectId` -> ref `SubscriptionPlan`
- `subscriptionStartDate`: `Date` (required)
- `subscriptionEndDate`: `Date` (required, indexed for expiry cron)
- `subscriptionStatus`: `Enum` (`"ACTIVE"`, `"EXPIRED"`)
- `createdBy`: `ObjectId` -> ref `SuperAdmin`
- `timestamps`: `true`

**Indexes**:
- `{ mobileNumber: 1 }` (unique)
- `{ email: 1 }` (unique)
- `{ subscriptionEndDate: 1, subscriptionStatus: 1 }`

---

### 2.4 `AdminSubscription` (`admin_subscriptions`)
Immutable audit log of all plans assigned/renewed for each Admin.
- `_id`: `ObjectId` (PK)
- `adminId`: `ObjectId` -> ref `Admin` (required, indexed)
- `planId`: `ObjectId` -> ref `SubscriptionPlan` (required)
- `planSnapshot`: `{ name, planType, durationInDays, price }` (preserves plan terms at time of purchase)
- `startDate`: `Date` (required)
- `endDate`: `Date` (required)
- `amountPaid`: `Number` (required)
- `paymentReference`: `String` (optional manual/Razorpay ID)
- `status`: `Enum` (`"ACTIVE"`, `"EXPIRED"`, `"SUPERSEDED"`)
- `assignedBy`: `ObjectId` -> ref `SuperAdmin`
- `timestamps`: `true`

---

### 2.5 `MasterRoomType` (`master_room_types`) & `MasterFacility` (`master_facilities`)
Global configurations defined by Super Admin so Admins pick standardized values.

**`MasterRoomType`**:
- `name`: `String` (required, unique — e.g., `"Single Room"`, `"Double Sharing"`, `"Triple Sharing"`)
- `defaultCapacity`: `Number` (required, min `1`)
- `isActive`: `Boolean` (default: `true`)

**`MasterFacility`**:
- `name`: `String` (required, unique — e.g., `"AC"`, `"Cooler"`, `"Geyser"`, `"WiFi"`, `"Attached Bath"`)
- `icon`: `String` (optional icon key for React UI)
- `isActive`: `Boolean` (default: `true`)

---

### 2.6 `PGProperty` (`pg_properties`)
Represents each physical PG owned by an Admin (e.g., *Sector N PG*, *Sector C PG*).
- `_id`: `ObjectId` (PK)
- `adminId`: `ObjectId` -> ref `Admin` (required, indexed)
- `name`: `String` (required, e.g., `"Sector C PG"`)
- `slug`: `String` (required, unique, lowercase, URL-safe regex `^[a-z0-9-]+$`)
- `address`: `String` (required)
- `city`: `String`
- `contactPhone`: `String`
- `isActive`: `Boolean` (default: `true`)
- `timestamps`: `true`

**Indexes**:
- `{ slug: 1 }` (unique — fast lookup for public form `/apply/:slug`)
- `{ adminId: 1, isActive: 1 }`

---

### 2.7 `Room` (`rooms`)
Individual rooms inside a PG property.
- `_id`: `ObjectId` (PK)
- `pgId`: `ObjectId` -> ref `PGProperty` (required, indexed)
- `adminId`: `ObjectId` -> ref `Admin` (required, indexed)
- `roomNumber`: `String` (required — e.g., `"101"`, `"A-2"`)
- `roomTypeId`: `ObjectId` -> ref `MasterRoomType` (required)
- `facilityIds`: `[ObjectId]` -> ref `MasterFacility`
- `capacity`: `Number` (required, min `1`)
- `occupiedBeds`: `Number` (default: `0`, min `0`)
- `baseRent`: `Number` (required, min `0` — Room Only monthly price)
- `foodAddonRent`: `Number` (default: `0`, min `0` — Extra charge for Food)
- `isActive`: `Boolean` (default: `true`)
- `timestamps`: `true`

**Indexes**:
- `{ pgId: 1, roomNumber: 1 }` (unique compound index — no duplicate room numbers in same PG)

---

### 2.8 `Tenant` (`tenants`)
Created initially by a student via the Public Slug Form (`status: "PENDING"`), then assigned a room by Admin (`status: "ACTIVE"`).
- `_id`: `ObjectId` (PK)
- `adminId`: `ObjectId` -> ref `Admin` (required, indexed)
- `pgId`: `ObjectId` -> ref `PGProperty` (required, indexed)
- `roomId`: `ObjectId` -> ref `Room` (`null` while `PENDING`)
- `fullName`: `String` (required)
- `mobileNumber`: `String` (required)
- `fatherName`: `String` (required)
- `fatherMobileNumber`: `String` (required)
- `aadhaarFrontUrl`: `String` (required — cloud storage key/URL)
- `aadhaarBackUrl`: `String` (required — cloud storage key/URL)
- `packageType`: `Enum` (`"ROOM_ONLY"`, `"ROOM_WITH_FOOD"`, `null` while `PENDING`)
- `monthlyRent`: `Number` (`0` while `PENDING`, set upon room assignment)
- `billingStartDate`: `Date` (set to exact date of room assignment)
- `billingDayOfMonth`: `Number` (`1`–`31`, extracted from `billingStartDate`)
- `status`: `Enum` (`"PENDING"`, `"ACTIVE"`, `"REJECTED"`, `"VACATED"`)
- `vacatedAt`: `Date`
- `timestamps`: `true`

**Indexes**:
- `{ adminId: 1, pgId: 1, status: 1 }`
- `{ roomId: 1, status: 1 }`

---

### 2.9 `RentInvoice` (`rent_invoices`)
Tracks each monthly billing cycle and partial/full payment balance.
- `_id`: `ObjectId` (PK)
- `adminId`: `ObjectId` -> ref `Admin` (required, indexed)
- `pgId`: `ObjectId` -> ref `PGProperty` (required)
- `tenantId`: `ObjectId` -> ref `Tenant` (required, indexed)
- `cycleStartDate`: `Date` (required)
- `cycleEndDate`: `Date` (required)
- `totalAmount`: `Number` (required, min `0`)
- `paidAmount`: `Number` (default: `0`, min `0`)
- `dueAmount`: `Number` (required, computed `totalAmount - paidAmount`)
- `nextPaymentDate`: `Date` (required whenever `dueAmount > 0` — drives automated reminders)
- `status`: `Enum` (`"UNPAID"`, `"PARTIAL"`, `"PAID"`)
- `timestamps`: `true`

**Indexes**:
- `{ status: 1, nextPaymentDate: 1 }` (used by daily rent reminder cron job)
- `{ tenantId: 1, cycleStartDate: -1 }`

---

### 2.10 `PaymentTransaction` (`payment_transactions`)
Ledger of every installment or full rent payment recorded by Admin.
- `_id`: `ObjectId` (PK)
- `invoiceId`: `ObjectId` -> ref `RentInvoice` (required, indexed)
- `tenantId`: `ObjectId` -> ref `Tenant` (required)
- `adminId`: `ObjectId` -> ref `Admin` (required)
- `amount`: `Number` (required, min `1`)
- `paymentMode`: `Enum` (`"CASH"`, `"UPI"`, `"BANK_TRANSFER"`, `"OTHER"`)
- `referenceNo`: `String` (optional UPI/Txn ID)
- `notes`: `String`
- `paidAt`: `Date` (default: `Date.now`)

---

### 2.11 `Notification` (`notifications`)
Stores both real-time slug form submission alerts and scheduled rent/subscription reminders.
- `_id`: `ObjectId` (PK)
- `adminId`: `ObjectId` -> ref `Admin` (required, indexed)
- `pgId`: `ObjectId` -> ref `PGProperty` (optional)
- `tenantId`: `ObjectId` -> ref `Tenant` (optional)
- `invoiceId`: `ObjectId` -> ref `RentInvoice` (optional)
- `type`: `Enum` (`"NEW_FORM_SUBMISSION"`, `"RENT_UPCOMING"`, `"RENT_URGENT"`, `"RENT_DUE_TODAY"`, `"RENT_OVERDUE"`, `"SUBSCRIPTION_ALERT"`)
- `title`: `String` (required)
- `message`: `String` (required)
- `triggerKey`: `String` (sparse unique index — prevents duplicate cron alerts per milestone, e.g., `INV_<id>_T-3`)
- `isRead`: `Boolean` (default: `false`)
- `timestamps`: `true`

**Indexes**:
- `{ adminId: 1, isRead: 1, createdAt: -1 }`
- `{ triggerKey: 1 }` (unique, sparse)
