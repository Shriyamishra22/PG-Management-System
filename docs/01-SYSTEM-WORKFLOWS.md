# System Workflows & Flowcharts

This document defines the complete production workflows for the **PG Management System** across all three entry points:
1. **Super Admin Web Portal**
2. **Admin React App (Mobile-First / PWA)**
3. **PG Slug Public Form**

---

## 1. Master End-to-End System Flowchart

```mermaid
flowchart TD
    Start(["System Start"]) --> SA_Login["Super Admin Logs In (Web Portal)"]
    SA_Login --> SA_Setup["Configure Master Room Types & Facilities + Subscription Plans"]
    SA_Setup --> SA_CreateAdmin["Super Admin Creates Admin (Name, Mobile, Email, Password, Initial Plan)"]

    SA_CreateAdmin --> Admin_Login["Admin Logs In (Mobile Number + Password)"]
    Admin_Login --> Check_Status{"Account Active & Subscription Valid?"}
    Check_Status -- "Blocked by Super Admin" --> Blocked_Screen["Show Account Blocked Screen"]
    Check_Status -- "Subscription Expired" --> Expired_Screen["Show Subscription Expired & Renewal Prompt"]
    Check_Status -- "Valid" --> Admin_Home["Admin Dashboard"]

    Admin_Home --> Add_PG["Add PG Property (Name, Address -> Auto Unique Slug)"]
    Add_PG --> Add_Rooms["Add Rooms (Count, Room Type, Facilities, Base Rent, Capacity)"]
    Add_Rooms --> Share_URL["Copy/Share PG Public Form URL (/apply/:pgSlug)"]

    Share_URL --> Student_Opens["Student Opens Public Form URL (No Login Needed)"]
    Student_Opens --> Submit_KYC["Student Submits Name, Mobile, Father Name/Mobile, Aadhaar Front & Back"]
    Submit_KYC --> Notify_Admin["Save as PENDING + Trigger Real-Time Notification to Admin"]

    Notify_Admin --> Admin_Review["Admin Opens Notification & Reviews KYC Docs"]
    Admin_Review --> Assign_Room["Assign Room + Select Room Only / Room With Food + Set Monthly Rent"]
    Assign_Room --> Init_Billing["Billing Cycle Starts on Assignment Date"]
    Init_Billing --> Record_Pay["Record Initial Payment (Full or Partial)"]

    Record_Pay --> Pay_Check{"Full Rent Paid?"}
    Pay_Check -- "Yes" --> Cycle_Active["Mark Invoice PAID; Schedule Next Month Cycle"]
    Pay_Check -- "No (Partial / Unpaid)" --> Set_NextDate["Set Next Payment Date & Remaining Balance"]

    Set_NextDate --> Cron_Job["Daily Cron Scheduler Checks Due Dates"]
    Cycle_Active --> Cron_Job
    Cron_Job --> Due_Soon{"Month Ending / Due Date Approaching?"}
    Due_Soon -- "Yes (Pre-Due / Due / Overdue)" --> Send_Reminder["Trigger Rent Reminder Notification to Admin"]
    Send_Reminder --> Collect_Pay["Admin Records Remaining Payment"]
    Collect_Pay --> Pay_Check
```

---

## 2. Super Admin Workflow (Website Only)

The **Super Admin** controls the SaaS platform via a browser-based React Web Portal.

### 2.1 Super Admin Capabilities
1. **Authentication**:
   - Secure login using Super Admin Email/Username + Password (with JWT + HTTP-only Refresh Token).
2. **Subscription Plan Management**:
   - Create flexible subscription plans:
     - `FREE_TRIAL` (e.g., 7 days / 14 days)
     - `WEEKLY` (7 days)
     - `MONTHLY` (30 days)
     - `YEARLY` (365 days)
     - `DAY_WISE` / `CUSTOM` (arbitrary `durationInDays`, price, max PGs allowed, max rooms allowed)
   - Activate / deactivate plans.
3. **Admin (PG Owner) Lifecycle Control**:
   - **Create Admin**: Enter Full Name, **Mobile Number** (unique login identifier), Email Address, Password (hashed via `bcrypt`), optional initial PG/address info, and assign an initial Subscription Plan.
   - **Validity Tracking**: System sets `subscriptionStartDate` and `subscriptionEndDate` (`startDate + durationInDays`).
   - **Block / Unblock Admin**: Super Admin can toggle `isBlocked` at any time. Blocked Admins are immediately denied API access (middleware rejects token with `403 ACCOUNT_BLOCKED`).
   - **Renew / Upgrade Plan**: Extend validity or switch plans upon payment confirmation.
4. **Global Master Configuration**:
   - **Room Types**: Create/manage standard types (e.g., *Single Room*, *Double Sharing*, *Triple Sharing*, *Dormitory*).
   - **Facilities**: Create/manage amenities (e.g., *AC*, *Cooler*, *Geyser*, *Wi-Fi*, *Attached Washroom*, *Cupboard*, *RO Water*).

### 2.2 Super Admin Subscription & Control Flow

```mermaid
flowchart LR
    SA["Super Admin"] --> M1["Manage Masters (Room Types & Facilities)"]
    SA --> M2["Create Subscription Plans (Trial / Weekly / Monthly / Yearly / Custom)"]
    SA --> M3["Create Admin Account (Mobile + Password + Plan)"]
    M3 --> Active["Admin Active Until subscriptionEndDate"]
    Active --> ExpiryCheck{"Daily Expiry Check"}
    ExpiryCheck -- "Current Date > End Date" --> AutoExpire["Status = EXPIRED (Access Locked)"]
    AutoExpire --> Renew["Payment Received -> Super Admin / Gateway Renews Plan"]
    Renew --> Active
    SA --> BlockToggle["Block / Unblock Admin"]
    BlockToggle -- "Block" --> Locked["Status = BLOCKED (Immediate API Lock)"]
```

---

## 3. Admin Workflow (React App / Panel)

The **Admin** is a PG Owner who manages one or multiple PGs, rooms, onboarding requests, and rent collections.

### 3.1 Login & Subscription Guard
1. Admin opens the React App and logs in with **Mobile Number + Password** (strictly mobile number, not email).
2. Backend validates:
   - Credentials match (`bcrypt.compare`).
   - `admin.isBlocked === false` (otherwise return `403: Account blocked by Super Admin`).
   - `admin.subscriptionEndDate >= now` (otherwise return `402: Subscription expired, please renew`).
3. Every protected Admin API route runs `verifyAdminJWT` -> `checkAdminActive` -> `checkSubscriptionValid` middleware.

### 3.2 Profile & Subscription Page
- **Profile Tab**: View/edit name, email, contact details, change password.
- **Subscription Tab**: Shows active plan name, start date, expiry date, days remaining, and past subscription/payment history. Includes a "Renew / Upgrade Plan" flow when nearing expiry or expired.

### 3.3 Multi-PG & Room Setup ("Add Your Rental House")
An Admin can own multiple PG properties across different locations (e.g., *Sector N PG*, *Sector C PG*).

1. **Create PG Property**:
   - Inputs: PG Name (e.g., `Sector C PG`), Full Address, City/Area, Contact Phone.
   - System generates a unique URL-safe **Slug** (e.g., `sector-c-pg` — handles collision by appending short suffix if needed).
   - Generates shareable **Public Form URL**: `https://<app-domain>/apply/sector-c-pg` (plus downloadable QR code).
2. **Add Rooms to PG**:
   - Admin can add rooms individually or in bulk (e.g., "Add 5 rooms").
   - For each room:
     - **Room Number / Label** (e.g., `101`, `102`, `G-01`)
     - **Room Type** (chosen from Super Admin's `MasterRoomType` list: Single, Double, etc.)
     - **Facilities** (multi-select from Super Admin's `MasterFacility` list: AC, Cooler, Geyser, etc.)
     - **Total Beds / Capacity** (e.g., `1` for Single, `2` for Double)
     - **Default Monthly Rent** (e.g., `5000` for Room Only, optional `foodAddonPrice` e.g., `2500`).

```mermaid
flowchart TD
    A_Dash["Admin Dashboard"] --> AddPG["Add PG Property"]
    AddPG --> GenSlug["Generate Unique Slug (e.g. sector-c-pg)"]
    GenSlug --> PubLink["Public Form URL Ready (/apply/sector-c-pg)"]
    AddPG --> ConfigRooms["Add Rooms to PG"]
    ConfigRooms --> RoomDetails["Select Room Type + Facilities + Capacity + Base Rent"]
    RoomDetails --> Ready["PG & Rooms Live for Onboarding"]
```

---

## 4. Public Form & Tenant Onboarding Workflow (No Tenant Login Panel)

There is **no separate User/Student login panel**. Instead, each PG exposes a dedicated **Public Form** via its slug.

### 4.1 Student Submission Flow
1. Admin shares the PG's slug link (`/apply/sector-c-pg`) via WhatsApp / QR code at the PG reception.
2. Prospective student opens the link in any mobile/desktop browser.
3. Public page loads PG basic info (PG Name & Address) using `GET /api/public/pg/:slug`.
4. Student fills in mandatory KYC details:
   - **Student Full Name**
   - **Student Mobile Number**
   - **Father's Name**
   - **Father's Mobile Number**
   - **Aadhaar Card Front Photo** (image upload)
   - **Aadhaar Card Back Photo** (image upload)
5. Student submits the form -> `POST /api/public/pg/:slug/apply`:
   - Uploads Aadhaar front & back images securely to cloud storage (S3/Cloudinary) with restricted access.
   - Creates a `Tenant` record with `status: "PENDING"` linked to `pgId` and `adminId`.
   - Creates a `Notification` document for that `adminId` and pushes a **real-time WebSocket (`Socket.io`) alert**:
     > *"New form submitted on Sector C PG (`sector-c-pg`) by [Student Name]."*

### 4.2 Admin Review & Room Assignment Flow
1. Admin sees the notification badge / alert and opens the **Pending Applications** list for that PG.
2. Admin inspects Student Name, Mobile, Father's Details, and Aadhaar Front/Back photos.
3. Admin clicks **Approve & Assign Room**:
   - **Select Room**: Only rooms in that PG with `occupiedBeds < capacity` are selectable.
   - **Select Package**: `ROOM_ONLY` or `ROOM_WITH_FOOD`.
   - **Confirm Agreed Monthly Rent** (auto-prefilled from room/food defaults, editable by Admin, e.g., ₹5,000).
   - **Assignment / Billing Start Date**: Defaults to today (when room is assigned). This exact day of the month anchors the monthly billing cycle!
4. Admin records the **Initial Payment**:
   - **Amount Paid Now**: e.g., ₹5,000 (full), ₹2,000 (partial), or ₹0 (unpaid).
   - If `paidAmount < totalAmount`: Admin **must set `nextPaymentDate`** (e.g., 4th of next month / specific date) for the remaining balance.
5. System executes an atomic transaction:
   - Updates `Tenant` (`status: "ACTIVE"`, `roomId`, `packageType`, `monthlyRent`, `billingStartDate`).
   - Increments `Room.occupiedBeds` by `1` (updates `isAvailable` if full).
   - Creates the first `RentInvoice` for the billing period (`billingStartDate` to `+1 month`) with `totalAmount`, `paidAmount`, `dueAmount`, `nextPaymentDate`, and `status` (`PAID` / `PARTIAL` / `UNPAID`).
   - Logs a `PaymentTransaction` if `paidAmount > 0`.

```mermaid
sequenceDiagram
    actor Student
    participant PublicForm as Public Form (/apply/:slug)
    participant API as Express Backend + Socket.io
    actor Admin as Admin App

    Student->>PublicForm: Fill Name, Mobile, Father Details, Upload Aadhaar Front & Back
    PublicForm->>API: POST /api/public/pg/:slug/apply
    API->>API: Save Tenant (status=PENDING) + Save Notification
    API-->>Admin: Real-time Alert ("New application on Sector C PG")
    Admin->>API: Review KYC & Approve + Assign Room + Food Option + Initial Payment
    API->>API: Atomic Update: Tenant=ACTIVE, Room.occupiedBeds+1, Create Invoice & Payment
    API-->>Admin: Onboarding Complete & Billing Cycle Started
```

---

## 5. Billing Cycle, Partial Payments & Automated Reminder Workflow

### 5.1 Monthly Cycle Calculation
- Suppose Student A is assigned a room on **15th March**.
- Billing Cycle 1 runs from **15th March to 14th April**.
- Next cycle invoice auto-generates on the cycle anniversary (or at `billingDayOfMonth`).
- If Student A agreed on **₹5,000/month** and paid **₹2,000** on joining, **₹3,000** remains due, and Admin sets `nextPaymentDate = 4th April`.

### 5.2 Automated Notification Schedule (Daily Cron Job)
A scheduled backend job (`node-cron`) runs daily (e.g., at `09:00 AM IST`) across all `UNPAID` and `PARTIAL` invoices of active Admins:

| Trigger Condition | Notification Type | Example Message to Admin |
| :--- | :--- | :--- |
| **5 Days Before Due / Cycle End** (`T - 5`) | `RENT_UPCOMING` | *"Rent reminder in 5 days: [Student] (Room 101, Sector C PG) owes ₹3,000 by 04 Apr."* |
| **3 Days Before Due Date** (`T - 3`) | `RENT_UPCOMING` | *"Rent due in 3 days: [Student] (Room 101) — ₹3,000 pending."* |
| **2 Days Before Due Date** (`T - 2`) | `RENT_URGENT` | *"Rent due in 2 days: [Student] (Room 101) — ₹3,000 pending."* |
| **1 Day Before Due Date** (`T - 1`) | `RENT_URGENT` | *"Rent due tomorrow: [Student] (Room 101) — ₹3,000 pending."* |
| **On Due Date** (`T = 0`) | `RENT_DUE_TODAY` | *"Rent due TODAY for [Student] (Room 101, Sector C PG) — ₹3,000."* |
| **Past Due Date** (`T > 0`) | `RENT_OVERDUE` | *"OVERDUE by X days: [Student] (Room 101) — ₹3,000 unpaid."* |
| **Admin Subscription Expiring** (`T - 5`, `T - 1`, `T = 0`) | `SUBSCRIPTION_ALERT` | *"Your PG software subscription expires in X days. Renew to avoid lock."* |

> **Duplicate Prevention**: Each `Notification` logs `invoiceId` + `triggerKey` (e.g., `INV_123_T-3`) so the daily cron never sends duplicate alerts for the same milestone on the same day.

### 5.3 Tenant Exit / Vacating Workflow
- When a student leaves the PG, Admin marks Tenant as `VACATED` (settling any final dues).
- System automatically decrements `Room.occupiedBeds` by `1`, frees the bed for future assignments, and stops future rent invoice generation while preserving historical payment and KYC records for audit.
