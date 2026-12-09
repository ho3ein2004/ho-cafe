"use strict";
const config = require("../config");
const { hashPassword } = require("./security");
const { categorySeed, createProducts } = require("../seed-data");
const { productOut, categoryOut, userOut, ordersOut } = require("./serializers");

const ORDER_STATUSES = [
  "در انتظار بررسی",
  "تأیید شده",
  "در حال آماده‌سازی",
  "آماده تحویل",
  "تکمیل شده",
  "لغو شده",
];

const listCategories = (db) => db.all("SELECT * FROM categories ORDER BY position, rowid").map(categoryOut);

const listProducts = (db, { includeInactive = false } = {}) =>
  db
    .all(`SELECT * FROM products ${includeInactive ? "" : "WHERE active = 1"} ORDER BY position, rowid`)
    .map(productOut);

const listOrders = (db, { userId = null } = {}) =>
  ordersOut(
    db,
    userId
      ? db.all("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at, rowid", userId)
      : db.all("SELECT * FROM orders ORDER BY created_at, rowid")
  );

const listUsers = (db) => db.all("SELECT * FROM users ORDER BY created_at, rowid").map(userOut);

// ساخت جدول‌ها قبلاً انجام شده؛ این‌جا فقط در اولین اجرا داده‌ی نمونه‌ی منو وارد می‌شود.
function seedIfNeeded(db) {
  if (db.get("SELECT value FROM meta WHERE key = 'seeded'")) return false;
  const now = new Date().toISOString();
  db.tx(() => {
    categorySeed.forEach((category, index) => {
      db.run(
        "INSERT INTO categories (id, name, description, art, accent, image, position) VALUES (?, ?, ?, ?, ?, NULL, ?)",
        category.id,
        category.name,
        category.description,
        category.art,
        category.accent,
        index
      );
    });
    createProducts().forEach((product, index) => {
      db.run(
        `INSERT INTO products (id, name, price, category_id, stock, description, active, discount, popular,
           featured, is_new, visual_index, image, position, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`,
        product.id,
        product.name,
        product.price,
        product.category,
        product.stock,
        product.description,
        product.active ? 1 : 0,
        product.discount,
        product.popular ? 1 : 0,
        product.featured ? 1 : 0,
        product.isNew ? 1 : 0,
        product.visualIndex,
        index,
        now,
        now
      );
    });
    db.run("INSERT INTO meta (key, value) VALUES ('seeded', ?)", now);
  });
  return true;
}

// اگر هیچ مدیری وجود نداشته باشد، مدیر اولیه با رمز هش‌شده ساخته می‌شود.
async function ensureAdmin(db) {
  if (db.get("SELECT id FROM admins LIMIT 1")) return false;
  const hash = await hashPassword(config.ADMIN_PASSWORD);
  db.run(
    "INSERT INTO admins (username, password_hash, created_at) VALUES (?, ?, ?)",
    config.ADMIN_USERNAME,
    hash,
    new Date().toISOString()
  );
  return true;
}

module.exports = { ORDER_STATUSES, listCategories, listProducts, listOrders, listUsers, seedIfNeeded, ensureAdmin };
