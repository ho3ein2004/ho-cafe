"use strict";
const fs = require("fs");
const path = require("path");

// هشدار «آزمایشی» node:sqlite فقط یک اطلاع است؛ برای خوانایی خروجی حذف می‌شود.
const originalEmitWarning = process.emitWarning;
process.emitWarning = function (warning, ...args) {
  if (/SQLite/i.test(String(warning && warning.message ? warning.message : warning))) return;
  return originalEmitWarning.call(process, warning, ...args);
};

function openRaw(file) {
  try {
    const Better = require("better-sqlite3");
    return { raw: new Better(file), driver: "better-sqlite3" };
  } catch (firstError) {
    try {
      const { DatabaseSync } = require("node:sqlite");
      return { raw: new DatabaseSync(file), driver: "node:sqlite" };
    } catch (secondError) {
      const error = new Error(
        "هیچ درایور SQLite در دسترس نیست. دستور «npm install» را اجرا کنید؛ " +
          "اگر نصب better-sqlite3 روی سیستم شما ممکن نیست، Node.js نسخه ۲۲٫۱۳ یا بالاتر نصب کنید."
      );
      error.cause = firstError;
      throw error;
    }
  }
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  art         TEXT NOT NULL DEFAULT 'cup',
  accent      TEXT NOT NULL DEFAULT '#c6a15b',
  image       TEXT,
  position    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  price        INTEGER NOT NULL CHECK (price >= 0),
  category_id  TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  stock        INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  description  TEXT NOT NULL DEFAULT '',
  active       INTEGER NOT NULL DEFAULT 1,
  discount     INTEGER NOT NULL DEFAULT 0,
  popular      INTEGER NOT NULL DEFAULT 0,
  featured     INTEGER NOT NULL DEFAULT 0,
  is_new       INTEGER NOT NULL DEFAULT 0,
  visual_index INTEGER NOT NULL DEFAULT 0,
  image        TEXT,
  position     INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_position ON products(position);

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  phone         TEXT NOT NULL UNIQUE,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  kind       TEXT NOT NULL CHECK (kind IN ('user', 'admin')),
  subject_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS orders (
  id             TEXT PRIMARY KEY,
  user_id        TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_name  TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  subtotal       INTEGER NOT NULL,
  discount       INTEGER NOT NULL DEFAULT 0,
  total          INTEGER NOT NULL,
  status         TEXT NOT NULL,
  created_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);

CREATE TABLE IF NOT EXISTS order_items (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT,
  name       TEXT NOT NULL,
  price      INTEGER NOT NULL,
  qty        INTEGER NOT NULL CHECK (qty > 0)
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS messages (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT NOT NULL DEFAULT '',
  body       TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;

function openDatabase(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const { raw, driver } = openRaw(file);
  raw.exec("PRAGMA foreign_keys = ON;");
  raw.exec("PRAGMA busy_timeout = 5000;");
  raw.exec(SCHEMA);

  const cache = new Map();
  const stmt = (sql) => {
    let s = cache.get(sql);
    if (!s) {
      s = raw.prepare(sql);
      cache.set(sql, s);
    }
    return s;
  };

  return {
    driver,
    file,
    exec: (sql) => raw.exec(sql),
    get: (sql, ...params) => stmt(sql).get(...params),
    all: (sql, ...params) => stmt(sql).all(...params),
    run: (sql, ...params) => stmt(sql).run(...params),
    // تراکنش همزمان (synchronous): داخل fn نباید await استفاده شود.
    tx(fn) {
      raw.exec("BEGIN IMMEDIATE");
      try {
        const result = fn();
        raw.exec("COMMIT");
        return result;
      } catch (error) {
        try {
          raw.exec("ROLLBACK");
        } catch (ignored) {
          /* تراکنش پیش‌تر بسته شده است */
        }
        throw error;
      }
    },
    close: () => raw.close(),
  };
}

module.exports = { openDatabase };
