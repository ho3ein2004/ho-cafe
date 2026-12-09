"use strict";
const express = require("express");
const { HttpError } = require("../lib/http");
const v = require("../lib/validation");
const { randomId } = require("../lib/security");
const { userOut, ordersOut } = require("../lib/serializers");
const repo = require("../lib/repo");

const COUPONS = { HO10: 10 };
const effectivePrice = (product) =>
  product.discount ? Math.round((product.price * (100 - product.discount)) / 100) : product.price;

module.exports = function publicRoutes({ db, limiter }) {
  const router = express.Router();

  // همه‌ی داده‌های لازم برای نمایش سایت در یک درخواست؛ پنل مدیریت داده‌ی بیشتری می‌گیرد.
  router.get("/bootstrap", (req, res) => {
    const isAdmin = !!req.admin;
    res.json({
      categories: repo.listCategories(db),
      products: repo.listProducts(db, { includeInactive: isAdmin }),
      user: req.user ? userOut(req.user) : null,
      isAdmin,
      orders: isAdmin ? repo.listOrders(db) : req.user ? repo.listOrders(db, { userId: req.user.id }) : [],
      users: isAdmin ? repo.listUsers(db) : [],
    });
  });

  router.get("/categories", (req, res) => res.json({ categories: repo.listCategories(db) }));

  router.get("/products", (req, res) => {
    let products = repo.listProducts(db, { includeInactive: !!req.admin });
    if (req.query.category) products = products.filter((item) => item.category === String(req.query.category));
    res.json({ products });
  });

  router.get("/products/:id", (req, res) => {
    const product = repo.listProducts(db, { includeInactive: !!req.admin }).find((item) => item.id === req.params.id);
    if (!product) throw new HttpError(404, "این محصول در منو موجود نیست.");
    res.json({ product });
  });

  router.post("/messages", (req, res) => {
    const body = req.body || {};
    const message = {
      id: `msg-${Date.now()}-${randomId(3)}`,
      name: v.text(body.name, 120),
      email: v.email(body.email),
      subject: v.text(body.subject, 200),
      body: v.text(body.body, 3000),
    };
    if (!message.name || !message.body) throw new HttpError(400, "نام و متن پیام الزامی است.");
    db.run(
      "INSERT INTO messages (id, name, email, subject, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      message.id,
      message.name,
      message.email,
      message.subject,
      message.body,
      new Date().toISOString()
    );
    res.status(201).json({ ok: true });
  });

  // ثبت سفارش: قیمت‌ها، تخفیف و موجودی همگی در سرور محاسبه و بررسی می‌شوند.
  router.post("/orders", (req, res) => {
    const body = req.body || {};
    const customerName = v.text(body.name, 120);
    let customerPhone;
    try {
      customerPhone = v.phone(body.phone);
    } catch (error) {
      customerPhone = null;
    }
    if (!customerName || !customerPhone) throw new HttpError(400, "نام و شماره موبایل معتبر وارد کنید.");

    const requested = new Map();
    for (const line of Array.isArray(body.items) ? body.items.slice(0, 200) : []) {
      const qty = Math.floor(Number(line && line.qty));
      const productId = String((line && line.productId) || "");
      if (!productId || !Number.isFinite(qty) || qty < 1) continue;
      requested.set(productId, (requested.get(productId) || 0) + Math.min(qty, 99));
    }
    if (!requested.size) throw new HttpError(400, "سبد خرید خالی است.");

    const couponCode = String(body.coupon || "").trim().toUpperCase();
    const couponPercent = COUPONS[couponCode] || 0;

    const order = db.tx(() => {
      const lines = [];
      for (const [productId, qty] of requested) {
        const product = db.get("SELECT * FROM products WHERE id = ? AND active = 1", productId);
        if (!product || product.stock < qty)
          throw new HttpError(409, "موجودی یکی از محصولات تغییر کرده است؛ سبد را بازبینی کنید.");
        lines.push({ product, qty, price: effectivePrice(product) });
      }
      const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
      const discount = couponPercent ? Math.round((subtotal * couponPercent) / 100) : 0;
      const total = subtotal - discount;

      let id = `HO-${Date.now().toString().slice(-8)}`;
      while (db.get("SELECT id FROM orders WHERE id = ?", id)) id = `HO-${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`;
      const createdAt = new Date().toISOString();
      const status = repo.ORDER_STATUSES[0];

      db.run(
        `INSERT INTO orders (id, user_id, customer_name, customer_phone, customer_email, subtotal, discount, total, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        req.user ? req.user.id : null,
        customerName,
        customerPhone,
        req.user ? req.user.email : "",
        subtotal,
        discount,
        total,
        status,
        createdAt
      );
      for (const line of lines) {
        db.run(
          "INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)",
          id,
          line.product.id,
          line.product.name,
          line.price,
          line.qty
        );
        const result = db.run(
          "UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ? AND stock >= ?",
          line.qty,
          createdAt,
          line.product.id,
          line.qty
        );
        if (!result.changes) throw new HttpError(409, "موجودی یکی از محصولات تغییر کرده است؛ سبد را بازبینی کنید.");
      }
      return ordersOut(db, [db.get("SELECT * FROM orders WHERE id = ?", id)])[0];
    });

    res.status(201).json({ order });
  });

  router.get("/orders/mine", (req, res) => {
    if (!req.user) throw new HttpError(401, "برای دیدن سفارش‌ها وارد حساب شوید.");
    res.json({ orders: repo.listOrders(db, { userId: req.user.id }) });
  });

  return router;
};
