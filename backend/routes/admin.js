"use strict";
const express = require("express");
const { HttpError, wrap } = require("../lib/http");
const v = require("../lib/validation");
const { verifyPassword, burnVerification, randomId } = require("../lib/security");
const { productOut, categoryOut } = require("../lib/serializers");
const { saveImage, removeImage } = require("../lib/uploads");
const repo = require("../lib/repo");

const BAD_PRODUCT = "اطلاعات محصول را بررسی کنید.";

module.exports = function adminRoutes({ db, sessions, limiter }) {
  const router = express.Router();

  // ---------- ورود و خروج مدیر (بدون نیاز به نشست قبلی) ----------
  router.post(
    "/login",
    wrap(async (req, res) => {
      const body = req.body || {};
      const username = v.text(body.username, 100);
      const password = String(body.password ?? "");
      const key = `admin|${req.socket.remoteAddress || "local"}`;
      if (!limiter.check(key)) throw new HttpError(429, "تلاش‌های ناموفق زیاد بود؛ چند دقیقه بعد دوباره امتحان کنید.");

      const admin = db.get("SELECT * FROM admins WHERE username = ?", username);
      if (!admin) await burnVerification(password);
      if (!admin || !(await verifyPassword(password, admin.password_hash)))
        throw new HttpError(401, "نام کاربری یا رمز عبور مدیر درست نیست.");

      limiter.reset(key);
      sessions.destroy(req, res, "admin");
      sessions.create(res, "admin", admin.id);
      res.json({ ok: true, username: admin.username });
    })
  );

  router.post("/logout", (req, res) => {
    sessions.destroy(req, res, "admin");
    res.json({ ok: true });
  });

  router.get("/me", (req, res) => res.json({ isAdmin: !!req.admin, username: req.admin ? req.admin.username : null }));

  // ---------- از این‌جا به بعد فقط مدیر وارد‌شده ----------
  router.use((req, res, next) => {
    if (!req.admin) return next(new HttpError(401, "برای ادامه وارد پنل مدیریت شوید."));
    next();
  });

  router.get("/products", (req, res) => res.json({ products: repo.listProducts(db, { includeInactive: true }) }));
  router.get("/orders", (req, res) => res.json({ orders: repo.listOrders(db) }));
  router.get("/users", (req, res) => res.json({ users: repo.listUsers(db) }));
  router.get("/messages", (req, res) =>
    res.json({
      messages: db.all("SELECT * FROM messages ORDER BY created_at DESC, rowid DESC").map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        subject: row.subject,
        body: row.body,
        createdAt: row.created_at,
      })),
    })
  );

  // ---------- محصولات ----------
  function parseProduct(body) {
    const name = v.text(body.name, 120);
    const category = String(body.category ?? "");
    const price = Number(body.price);
    const stock = Number(body.stock);
    const discount = Math.max(0, Math.min(80, Math.round(Number(body.discount)) || 0));
    const description = v.text(body.description, 1500);
    if (
      !name ||
      !db.get("SELECT id FROM categories WHERE id = ?", category) ||
      !Number.isInteger(price) ||
      price < 1000 ||
      price > 1_000_000_000 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      stock > 1_000_000
    )
      throw new HttpError(400, BAD_PRODUCT);
    return { name, category, price, stock, discount, description, active: body.active === true || body.active === "on" };
  }

  router.post("/products", (req, res) => {
    const input = parseProduct(req.body || {});
    const image = saveImage(req.body.image);
    try {
      const id = `custom-${Date.now()}-${randomId(2)}`;
      const now = new Date().toISOString();
      db.tx(() => {
        const position = db.get("SELECT COALESCE(MIN(position), 0) - 1 AS p FROM products").p;
        const visual = db.get("SELECT COUNT(*) AS c FROM products").c + 1;
        db.run(
          `INSERT INTO products (id, name, price, category_id, stock, description, active, discount, popular,
             featured, is_new, visual_index, image, position, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, ?, ?, ?, ?, ?)`,
          id, input.name, input.price, input.category, input.stock, input.description,
          input.active ? 1 : 0, input.discount, visual, image, position, now, now
        );
      });
      res.status(201).json({ product: productOut(db.get("SELECT * FROM products WHERE id = ?", id)) });
    } catch (error) {
      removeImage(image);
      throw error;
    }
  });

  router.put("/products/:id", (req, res) => {
    const existing = db.get("SELECT * FROM products WHERE id = ?", req.params.id);
    if (!existing) throw new HttpError(404, "محصول پیدا نشد.");
    const input = parseProduct(req.body || {});
    const image = saveImage(req.body.image);
    try {
      db.run(
        `UPDATE products SET name = ?, price = ?, category_id = ?, stock = ?, description = ?, active = ?,
           discount = ?, image = ?, updated_at = ? WHERE id = ?`,
        input.name, input.price, input.category, input.stock, input.description, input.active ? 1 : 0,
        input.discount, image || existing.image, new Date().toISOString(), existing.id
      );
    } catch (error) {
      removeImage(image);
      throw error;
    }
    if (image) removeImage(existing.image);
    res.json({ product: productOut(db.get("SELECT * FROM products WHERE id = ?", existing.id)) });
  });

  router.delete("/products/:id", (req, res) => {
    const existing = db.get("SELECT * FROM products WHERE id = ?", req.params.id);
    if (!existing) throw new HttpError(404, "محصول پیدا نشد.");
    db.run("DELETE FROM products WHERE id = ?", existing.id);
    removeImage(existing.image);
    res.json({ ok: true });
  });

  // ---------- دسته‌بندی‌ها ----------
  const orderedCategoryIds = () => db.all("SELECT id FROM categories ORDER BY position, rowid").map((row) => row.id);
  const writePositions = (ids) => ids.forEach((id, index) => db.run("UPDATE categories SET position = ? WHERE id = ?", index, id));
  const clampOrder = (value, length) => Math.max(0, Math.min(length, Number(value) || 0));

  router.post("/categories", (req, res) => {
    const body = req.body || {};
    const name = v.text(body.name, 100);
    const description = v.text(body.description, 300);
    if (!name) throw new HttpError(400, "نام دسته‌بندی الزامی است.");
    const image = saveImage(body.image);
    try {
      let id = v.slugify(name) || `category-${Date.now()}`;
      while (db.get("SELECT id FROM categories WHERE id = ?", id)) id = `${v.slugify(name) || "category"}-${Math.floor(Math.random() * 90 + 10)}`;
      db.tx(() => {
        db.run(
          "INSERT INTO categories (id, name, description, art, accent, image, position) VALUES (?, ?, ?, 'cup', '#c6a15b', ?, 0)",
          id, name, description, image
        );
        const ids = orderedCategoryIds().filter((item) => item !== id);
        ids.splice(Math.min(clampOrder(body.order, ids.length), ids.length), 0, id);
        writePositions(ids);
      });
      res.status(201).json({ categories: repo.listCategories(db) });
    } catch (error) {
      removeImage(image);
      throw error;
    }
  });

  router.put("/categories/:id", (req, res) => {
    const body = req.body || {};
    const existing = db.get("SELECT * FROM categories WHERE id = ?", req.params.id);
    if (!existing) throw new HttpError(404, "دسته‌بندی پیدا نشد.");
    const name = v.text(body.name, 100);
    const description = v.text(body.description, 300);
    if (!name) throw new HttpError(400, "نام دسته‌بندی الزامی است.");
    const image = saveImage(body.image);
    try {
      db.tx(() => {
        db.run("UPDATE categories SET name = ?, description = ?, image = ? WHERE id = ?", name, description, image || existing.image, existing.id);
        const ids = orderedCategoryIds().filter((item) => item !== existing.id);
        ids.splice(Math.min(clampOrder(body.order, orderedCategoryIds().length), ids.length), 0, existing.id);
        writePositions(ids);
      });
    } catch (error) {
      removeImage(image);
      throw error;
    }
    if (image) removeImage(existing.image);
    res.json({ categories: repo.listCategories(db) });
  });

  router.delete("/categories/:id", (req, res) => {
    const existing = db.get("SELECT * FROM categories WHERE id = ?", req.params.id);
    if (!existing) throw new HttpError(404, "دسته‌بندی پیدا نشد.");
    if (db.get("SELECT id FROM products WHERE category_id = ? LIMIT 1", existing.id))
      throw new HttpError(409, "ابتدا محصولات این دسته را به دسته دیگری منتقل یا حذف کنید.");
    db.tx(() => {
      db.run("DELETE FROM categories WHERE id = ?", existing.id);
      writePositions(orderedCategoryIds());
    });
    removeImage(existing.image);
    res.json({ categories: repo.listCategories(db) });
  });

  // ---------- سفارش‌ها ----------
  router.put("/orders/:id/status", (req, res) => {
    const status = String((req.body || {}).status ?? "");
    if (!repo.ORDER_STATUSES.includes(status)) throw new HttpError(400, "وضعیت سفارش معتبر نیست.");
    const result = db.run("UPDATE orders SET status = ? WHERE id = ?", status, req.params.id);
    if (!result.changes) throw new HttpError(404, "سفارش پیدا نشد.");
    res.json({ ok: true, status });
  });

  return router;
};
