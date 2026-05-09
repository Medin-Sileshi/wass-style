# Wass-Style Barbershop — Product Requirements Document

**Project:** Wass-Style Multi-Branch Barbershop Platform  
**Location:** Addis Ababa, Ethiopia  
**Branches:** 4  
**Version:** 1.1  
**Status:** Draft  
**Infrastructure:** Cloudflare-native (Pages + Workers + D1 + R2)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [User Roles](#2-user-roles)
3. [Functional Requirements](#3-functional-requirements)
   - 3.1 Public Website
   - 3.2 Branch Pages
   - 3.3 Reservation System
   - 3.4 Telegram Bot Integration
   - 3.5 Employee Portal
   - 3.6 Super Admin Dashboard
4. [Non-Functional Requirements](#4-non-functional-requirements)
5. [Data Models (Overview)](#5-data-models-overview)
6. [Infrastructure & Deployment (Cloudflare)](#6-infrastructure--deployment-cloudflare)
7. [Out of Scope (v1.0)](#7-out-of-scope-v10)

---

## 1. Project Overview

Wass-Style is a multi-branch barbershop based in Addis Ababa. This platform serves three distinct audiences:

- **Customers** who want to find the nearest branch, explore the team, and make reservations.
- **Employees (Barbers)** who want to manage their public profile and showcase their work.
- **Super Admin** who manages all branch content, staff, and platform configuration.

The platform is a web application with a customer-facing public site, an employee self-service portal, and a super admin dashboard — all driven from the same database so content changes reflect on the public site in real time.

The entire platform shall be hosted on **Cloudflare's infrastructure** using the following native services:

| Layer | Cloudflare Service |
|---|---|
| Frontend & Routing | **Cloudflare Pages** (static assets + server-side rendering via Pages Functions) |
| Backend API | **Cloudflare Workers** (serverless API handlers, runs at the edge) |
| Database | **Cloudflare D1** (SQLite-compatible SQL database, edge-native) |
| File Storage | **Cloudflare R2** (S3-compatible object storage for all images) |
| Secrets & Config | **Cloudflare Workers Secrets** (for Telegram bot token and admin credentials) |
| CDN & HTTPS | **Cloudflare CDN** (automatic, included with all services above) |

This stack requires no external hosting provider, no third-party database service, and no separate file storage subscription. Everything runs within a single Cloudflare account.

---

## 2. User Roles

| Role | Description | Access Level |
|---|---|---|
| **Customer** | General public visiting the website | Public pages only, no login required |
| **Employee** | An active barber assigned to a branch | Employee portal (own profile only) |
| **Super Admin** | Platform owner / manager | Full access to all branches, employees, and settings |

---

## 3. Functional Requirements

### 3.1 Public Website

#### FR-01 — Illustrated Branch Map (Homepage)

- The homepage shall display a **custom illustrated SVG map** of Addis Ababa showing the locations of all 4 Wass-Style branches.
- The 4 branches shall be connected by a **drawn path** suggesting a convenient route between them.
- The map shall be static and illustrative — it is not a live map and does not require a maps API.
- On page load, the connecting path shall animate (draw itself) for visual effect.
- Each branch marker on the map shall be **tappable / clickable**, navigating the user to that branch's page.

#### FR-02 — Closest Branch Detection

- The website shall request the user's location using the **browser's Geolocation API**.
- If the user grants permission, the system shall calculate the straight-line distance from the user's coordinates to each of the 4 branch coordinates.
- The **nearest branch** shall be visually highlighted on the map (e.g. pulsing marker, distinct color).
- A callout or banner shall appear indicating: *"The closest branch to you is [Branch Name]."*
- If the user denies location permission, the map shall display normally with no branch highlighted and no error message shown.

#### FR-03 — Language Support

- The website shall support both **English and Amharic** via a language toggle.
- All customer-facing text (branch names, service listings, team bios, navigation) shall be available in both languages.
- The selected language shall persist for the session.

#### FR-04 — General Navigation

- The site shall include a top navigation bar with links to: Home (Map), Branches, About, and Contact.
- On mobile, navigation shall collapse into a hamburger menu.

---

### 3.2 Branch Pages

#### FR-05 — Branch Listing

- There shall be a **Branches** page listing all 4 branches with their name, neighborhood, and a cover photo.
- Each branch card shall link to a dedicated branch detail page.

#### FR-06 — Branch Detail Page

- Each branch shall have its own dedicated page displaying:
  - Branch name and address
  - Operating hours
  - Contact number (click-to-call on mobile)
  - A **WhatsApp booking button** linking to the branch's WhatsApp number
  - An **interior photo gallery** (uploaded by the super admin)
  - An **exterior photo** of the branch
  - The **team section** listing all active employees assigned to that branch
  - A **services and pricing list** for that branch

#### FR-07 — Branch Photo Gallery

- The interior and exterior photos shown on a branch page shall be **managed entirely by the super admin** via the admin dashboard.
- Adding or removing a photo in the dashboard shall reflect on the public branch page immediately.
- The gallery shall support a lightbox view (click to expand photo).

---

### 3.3 Reservation System

#### FR-08 — Reservation Form

- Each branch page shall include a **"Book an Appointment"** section.
- The reservation form shall collect:
  - Customer full name
  - Customer phone number
  - Preferred date and time
  - Service selection (dropdown from that branch's service list)
  - Preferred barber (dropdown from that branch's active employee list; optional)
  - A short notes field (optional)
- The form shall validate all required fields before submission.
- On successful submission, the customer shall see a confirmation message on screen.
- The system shall store the reservation in the database linked to the selected branch.

#### FR-09 — Reservation Management (Admin)

- The super admin shall be able to view all reservations across all branches from the admin dashboard.
- Reservations shall be filterable by branch, date, and status (Pending / Confirmed / Cancelled).
- The admin shall be able to update the status of any reservation.

---

### 3.4 Telegram Bot Integration

#### FR-10 — Barber Notification via Telegram

- The platform shall integrate with a **Telegram Bot** to send reservation notifications directly to barbers.
- When a customer submits a reservation form, the system shall automatically send a Telegram message to the assigned barber (if a preferred barber was selected) or to the **branch group chat** (if no specific barber was selected).
- The Telegram notification message shall include:
  - Customer name
  - Customer phone number
  - Requested date and time
  - Selected service
  - Branch name
  - Any notes left by the customer

#### FR-11 — Telegram Configuration (Admin)

- The super admin shall be able to set a **Telegram Chat ID** per branch from the admin dashboard (this is the branch group chat ID).
- Each employee profile shall have an optional **personal Telegram Chat ID** field so individual barbers can receive direct notifications for reservations made specifically for them.
- Notifications shall be sent via the Telegram Bot API using `sendMessage` to the appropriate Chat ID at the time of reservation submission.

#### FR-12 — Notification Failure Handling

- If a Telegram notification fails to send (e.g. invalid Chat ID, API timeout), the reservation shall still be saved to the database successfully.
- The system shall log the failed notification attempt and flag the reservation in the admin dashboard so staff can follow up manually.

---

### 3.5 Employee Portal

#### FR-13 — Employee Login

- Active employees shall be able to log in at `/portal` using their email and password.
- Credentials shall be created by the super admin when setting up the employee profile.
- On first login, the employee shall be prompted to set a new password.
- Deactivated employee accounts shall be blocked from logging in with a clear message.

#### FR-14 — Employee Profile Management

- Once logged in, an employee shall be able to:
  - Update their **display name** and **bio** (short description)
  - Upload or replace their **profile headshot**
  - List their **specialties** (e.g. fades, beard trims, traditional cuts) from a set of tags
  - Add their **personal Telegram Chat ID** to receive direct reservation notifications

#### FR-15 — Portfolio Upload

- Employees shall be able to upload **photos of their work** (haircuts, beard styles, etc.) to their personal portfolio.
- Each photo upload shall support an optional **caption**.
- Employees shall be able to **delete** their own portfolio photos.
- The portfolio shall be visible on the employee's public profile card on the branch page.
- Portfolio photos shall be stored in **Cloudflare R2** object storage. The database stores the R2 object key and a public URL; binary data is never stored in D1.

#### FR-16 — Employee Public Profile

- Each active employee shall have a **public-facing profile card** visible on their assigned branch page.
- The profile card shall display:
  - Headshot
  - Name and title (e.g. "Senior Barber")
  - Specialty tags
  - Short bio
  - Portfolio photo gallery (scrollable)
  - A "Book with [Name]" button that pre-selects this barber in the branch reservation form

---

### 3.6 Super Admin Dashboard

#### FR-17 — Branch Management

- The super admin shall be able to:
  - View all 4 branches in a management table
  - Edit branch details: name, address, GPS coordinates, phone number, WhatsApp number, Telegram Chat ID, and operating hours
  - Upload, replace, or delete **interior and exterior photos** for each branch
  - Enable or disable online reservations per branch

#### FR-18 — Employee Management

- The super admin shall be able to:
  - **Create** a new employee profile (name, email, role/title, assigned branch)
  - **Assign** an employee to any branch
  - **Re-assign** an employee to a different branch at any time
  - **Deactivate** an employee account (blocks login, hides from public site, preserves data)
  - **Reactivate** a previously deactivated employee
  - View all employees across all branches with their current status (Active / Inactive) and assigned branch

#### FR-19 — Service Management

- The super admin shall be able to manage the services and pricing list per branch:
  - Add a new service (name, price, estimated duration)
  - Edit an existing service
  - Delete a service
  - Services are per-branch (a service can differ in price between branches)

#### FR-20 — Content Reflects in Real Time

- All content changes made in the super admin dashboard (photos, employee status, services, branch info) shall be reflected on the public-facing website **immediately** without requiring a rebuild or deployment.

#### FR-21 — Admin Authentication

- The super admin dashboard shall be protected behind login.
- Only accounts with the `super_admin` role shall be able to access the dashboard.
- Attempting to access admin routes without authentication shall redirect to the login page.

---

## 4. Non-Functional Requirements

### 4.1 Performance

| ID | Requirement |
|---|---|
| NFR-01 | Public pages shall achieve a **Largest Contentful Paint (LCP) under 3 seconds** on a standard 4G connection. |
| NFR-02 | Images served to customers shall be **automatically compressed and transformed** via Cloudflare's Image Resizing (served from R2 via a Worker) to deliver appropriately sized WebP images per device. |
| NFR-03 | The branch map SVG shall be **inlined** in the HTML to avoid an extra network request on the homepage. |
| NFR-04 | The Telegram notification API call shall be executed **asynchronously** and shall not block or delay the reservation confirmation response to the customer. |

### 4.2 Security

| ID | Requirement |
|---|---|
| NFR-05 | All user authentication (admin and employee) shall use **secure, hashed passwords**. Plain-text passwords shall never be stored. |
| NFR-06 | All admin and employee portal routes shall be **server-side protected** — access control shall not rely solely on client-side redirects. |
| NFR-07 | Employee accounts shall only be able to read and write **their own data**. An employee shall not be able to access or modify another employee's portfolio or profile via the API. |
| NFR-08 | File uploads shall be **validated for file type and size** before being accepted. Only image formats (JPEG, PNG, WebP) shall be accepted for photos. Maximum file size per upload: 10MB. |
| NFR-09 | The Telegram Bot token shall be stored as a **Cloudflare Workers Secret** and shall never be exposed in client-side code, Pages Functions responses, or version control. |
| NFR-10 | All data transmission between the browser and server shall be over **HTTPS**. |

### 4.3 Usability

| ID | Requirement |
|---|---|
| NFR-11 | The public website shall be **fully responsive** and usable on mobile phones (minimum 320px viewport width). |
| NFR-12 | The branch map shall render correctly on both **desktop and mobile**, scaling appropriately. |
| NFR-13 | The employee portal shall be usable on mobile so barbers can **upload portfolio photos directly from their phone camera**. |
| NFR-14 | All interactive elements (buttons, form fields, map markers) shall have a **minimum tap target size of 44x44px** on mobile. |
| NFR-15 | Form validation errors shall be displayed **inline**, next to the relevant field, in plain language. |

### 4.4 Reliability & Availability

| ID | Requirement |
|---|---|
| NFR-16 | The platform shall inherit Cloudflare's infrastructure SLA. Cloudflare Pages and Workers target **99.9% uptime**. No additional availability configuration is required. |
| NFR-17 | Reservation data shall be persisted to the database **before** any Telegram notification is attempted, ensuring no reservation is lost due to a notification failure. |
| NFR-18 | Failed Telegram notifications shall be **logged with a timestamp and error reason** for admin review. |

### 4.5 Maintainability

| ID | Requirement |
|---|---|
| NFR-19 | The codebase shall follow a **consistent folder structure and naming convention** documented in a README. |
| NFR-20 | All environment-specific configuration (Telegram token, admin credentials, R2 bucket name) shall be managed via **Cloudflare Workers Secrets and environment variables** bound in the `wrangler.toml` configuration file, never hardcoded. |
| NFR-21 | The super admin shall be able to update **all content** (photos, services, employee status, branch info) without developer involvement. |

### 4.6 Scalability

| ID | Requirement |
|---|---|
| NFR-22 | The database schema shall support adding **additional branches** beyond the current 4 without requiring structural changes. |
| NFR-23 | **Cloudflare R2** shall be used for all image storage. R2 has no egress fees, making it cost-effective for image-heavy workloads. The bucket shall support storing up to 1,000 portfolio images within the free tier. |

### 4.7 Accessibility

| ID | Requirement |
|---|---|
| NFR-24 | All images shall include descriptive **alt text**. |
| NFR-25 | The website shall meet **WCAG 2.1 Level AA** contrast requirements for text. |
| NFR-26 | The reservation form shall be navigable and submittable via **keyboard only**. |

---

## 5. Data Models (Overview)

All tables are stored in **Cloudflare D1** (SQLite-compatible). D1 uses standard SQL — no JSON column types, no arrays. Fields that require lists (e.g. specialties, days open) are stored as comma-separated text or in a related junction table.

All binary image data is stored in **Cloudflare R2**. The database stores only the R2 object key and the public-facing URL for each asset.

```sql
-- Branches
CREATE TABLE branches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_en TEXT NOT NULL,
  name_am TEXT NOT NULL,
  address_en TEXT,
  address_am TEXT,
  latitude REAL,
  longitude REAL,
  phone TEXT,
  whatsapp_number TEXT,
  telegram_chat_id TEXT,
  hours_open TEXT,
  hours_close TEXT,
  days_open TEXT,              -- comma-separated: "Mon,Tue,Wed,Thu,Fri,Sat"
  reservations_enabled INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Branch Photos (stored in R2, URL saved here)
CREATE TABLE branch_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  r2_key TEXT NOT NULL,        -- R2 object key e.g. "branches/1/interior/photo1.webp"
  url TEXT NOT NULL,           -- public R2 URL
  type TEXT CHECK(type IN ('interior','exterior')) NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Employees
CREATE TABLE employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT CHECK(role IN ('super_admin','employee')) DEFAULT 'employee',
  title TEXT,
  bio_en TEXT,
  bio_am TEXT,
  headshot_r2_key TEXT,        -- R2 object key
  headshot_url TEXT,           -- public R2 URL
  branch_id INTEGER REFERENCES branches(id),
  specialties TEXT,            -- comma-separated: "Fades,Beard Trims,Hot Towel"
  telegram_chat_id TEXT,
  is_active INTEGER DEFAULT 1,
  must_reset_password INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  deactivated_at TEXT
);

-- Portfolio Items (employee work photos, stored in R2)
CREATE TABLE portfolio_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  r2_key TEXT NOT NULL,
  url TEXT NOT NULL,
  caption TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Services (per branch)
CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  name_en TEXT NOT NULL,
  name_am TEXT,
  price_etb REAL,
  duration_minutes INTEGER,
  is_active INTEGER DEFAULT 1
);

-- Reservations
CREATE TABLE reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  employee_id INTEGER REFERENCES employees(id),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  service_id INTEGER REFERENCES services(id),
  appointment_datetime TEXT NOT NULL,  -- ISO 8601 string
  notes TEXT,
  status TEXT CHECK(status IN ('pending','confirmed','cancelled')) DEFAULT 'pending',
  telegram_notified INTEGER DEFAULT 0,
  telegram_error TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Telegram Notification Log
CREATE TABLE telegram_notification_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL REFERENCES reservations(id),
  attempted_at TEXT DEFAULT (datetime('now')),
  success INTEGER NOT NULL,
  error_message TEXT,
  chat_id_used TEXT
);
```

### R2 Bucket Structure

```
wass-style-assets/
  branches/
    {branch_id}/
      interior/
      exterior/
  employees/
    {employee_id}/
      headshot/
      portfolio/
```

### D1 Binding (wrangler.toml)

```toml
name = "wass-style-worker"
compatibility_date = "2024-01-01"

[[d1_databases]]
binding = "DB"
database_name = "wass-style-db"
database_id = "<your-d1-database-id>"

[[r2_buckets]]
binding = "ASSETS"
bucket_name = "wass-style-assets"

[vars]
ENVIRONMENT = "production"

# Secrets (set via: wrangler secret put TELEGRAM_BOT_TOKEN)
# TELEGRAM_BOT_TOKEN
# ADMIN_JWT_SECRET
```

---

## 6. Infrastructure & Deployment (Cloudflare)

### 6.1 Service Map

```
┌─────────────────────────────────────────────────────────┐
│                    Cloudflare Network                    │
│                                                         │
│  ┌──────────────────┐      ┌──────────────────────────┐ │
│  │  Cloudflare Pages│      │    Cloudflare Workers    │ │
│  │  (Frontend SPA / │─────▶│    (API: /api/*)         │ │
│  │   Pages Functions│      │    Auth, Reservations,   │ │
│  │   for SSR)       │      │    Admin, Uploads,       │ │
│  └──────────────────┘      │    Telegram Webhook      │ │
│                            └────────┬─────────┬───────┘ │
│                                     │         │         │
│                          ┌──────────▼──┐  ┌───▼──────┐  │
│                          │Cloudflare D1│  │Cloudflare│  │
│                          │  (SQL DB)   │  │   R2     │  │
│                          │             │  │ (Images) │  │
│                          └─────────────┘  └──────────┘  │
└─────────────────────────────────────────────────────────┘
                               ▲
                    External: Telegram Bot API
```

### 6.2 Cloudflare Services Used

| Service | Purpose | Free Tier Limit |
|---|---|---|
| **Cloudflare Pages** | Hosts the frontend (HTML/CSS/JS). Also runs Pages Functions for SSR. | 500 builds/month, unlimited requests |
| **Cloudflare Workers** | Runs all backend API logic at the edge. Handles auth, reservations, admin operations, and Telegram notifications. | 100,000 requests/day |
| **Cloudflare D1** | SQLite SQL database. Stores all structured data (branches, employees, reservations, services). | 5 million reads/day, 100,000 writes/day, 5GB storage |
| **Cloudflare R2** | Object storage for all images (branch photos, headshots, portfolio). No egress fees. | 10GB storage, 1M Class-A ops/month |
| **Workers Secrets** | Securely stores the Telegram bot token and JWT signing secret. | Included |
| **Cloudflare CDN** | Automatic global CDN for Pages assets and R2 public bucket. | Included |

### 6.3 Recommended Frontend Framework

**Remix** or **Astro** are the recommended frameworks as both have first-class Cloudflare Pages + Workers adapters. React with Vite also works with the `@cloudflare/workers-types` bindings.

The framework must support:
- Server-side rendering or edge rendering via Pages Functions
- Access to D1 and R2 bindings via the Workers runtime context
- No Node.js-only APIs (D1/R2 use the Workers runtime, not Node.js)

### 6.4 Authentication Strategy

Since there is no Supabase Auth or equivalent, authentication is implemented directly in a Cloudflare Worker:

- Passwords shall be hashed using **bcrypt** or **PBKDF2** (available in the Workers crypto API).
- On login, the Worker validates credentials against D1 and issues a **signed JWT** using the `ADMIN_JWT_SECRET` Workers Secret.
- The JWT is stored in an **HttpOnly cookie** on the client.
- All protected API routes shall verify the JWT on each request inside the Worker before accessing D1.

### 6.5 Image Upload Flow

1. The browser requests a **presigned R2 upload URL** from a Worker endpoint.
2. The Worker generates the URL (scoped to the correct R2 path) and returns it.
3. The browser uploads the image **directly to R2** using the presigned URL — the file never passes through the Worker.
4. On upload success, the browser calls the Worker to save the R2 object key and public URL to D1.

This keeps Workers request size within limits and avoids unnecessary data proxying.

### 6.6 Deployment Pipeline

```
GitHub Repository
      │
      ▼
Cloudflare Pages CI  ──▶  Build (npm run build)
      │
      ├──▶ Deploy static assets to Cloudflare Pages
      │
      └──▶ Deploy Workers via wrangler (API routes)
                │
                ├── D1 migrations run automatically on deploy
                └── R2 bucket and Secrets pre-configured in dashboard
```

- Database migrations shall use **D1's built-in migration system** (`wrangler d1 migrations apply`).
- All migration SQL files shall be version-controlled in `/migrations`.

---

## 7. Out of Scope (v1.0)

The following features are **not included** in the initial release and may be considered for future versions:

- Online payment processing
- Customer accounts / login
- Automated SMS notifications
- Loyalty or rewards program
- Live chat or in-app messaging between customers and barbers
- Analytics dashboard (booking trends, popular services)
- Review and rating system
- Integration with Google Calendar or third-party scheduling tools
- Native mobile app (iOS / Android)
