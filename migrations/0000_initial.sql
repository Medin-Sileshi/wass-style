-- Initial schema for Wass-Style Barbershop Platform
-- Based on the Product Requirements Document v1.1

-- Branches
CREATE TABLE IF NOT EXISTS branches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_en TEXT NOT NULL,
  name_am TEXT NOT NULL,
  address_en TEXT,
  address_am TEXT,
  latitude REAL,
  longitude REAL,
  phone_number TEXT,
  whatsapp_number TEXT,
  telegram_chat_id TEXT,
  hours_open TEXT,
  hours_close TEXT,
  days_open TEXT,              -- comma-separated: "Mon,Tue,Wed,Thu,Fri,Sat"
  reservations_enabled INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Branch Photos (stored in R2, URL saved here)
CREATE TABLE IF NOT EXISTS branch_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  r2_key TEXT NOT NULL,        -- R2 object key e.g. "branches/1/interior/photo1.webp"
  url TEXT NOT NULL,           -- public R2 URL
  type TEXT CHECK(type IN ('interior','exterior')) NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Employees
CREATE TABLE IF NOT EXISTS employees (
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
-- NOTE: Table named employee_portfolio_images to match API code
CREATE TABLE IF NOT EXISTS employee_portfolio_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  r2_key TEXT NOT NULL,
  image_url TEXT NOT NULL,
  description TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Services (per branch)
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  name_en TEXT NOT NULL,
  name_am TEXT,
  price_etb REAL,
  duration_minutes INTEGER,
  is_active INTEGER DEFAULT 1
);

-- Reservations
CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  employee_id INTEGER REFERENCES employees(id),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  service_id INTEGER REFERENCES services(id),
  appointment_datetime TEXT NOT NULL,  -- ISO 8601 string
  notes TEXT,
  status TEXT CHECK(status IN ('pending','confirmed','cancelled','completed')) DEFAULT 'pending',
  telegram_notified INTEGER DEFAULT 0,
  telegram_error TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Telegram Notification Log
CREATE TABLE IF NOT EXISTS telegram_notification_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id INTEGER NOT NULL REFERENCES reservations(id),
  attempted_at TEXT DEFAULT (datetime('now')),
  success INTEGER NOT NULL,
  error_message TEXT,
  chat_id_used TEXT
);
