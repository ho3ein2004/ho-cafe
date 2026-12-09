"use strict";
const express = require("express");
const { HttpError, wrap } = require("../lib/http");
const v = require("../lib/validation");
const { hashPassword, verifyPassword, burnVerification } = require("../lib/security");
const { userOut } = require("../lib/serializers");
const repo = require("../lib/repo");

module.exports = function authRoutes({ db, sessions, limiter }) {
  const router = express.Router();
  const clientKey = (req, extra = "") => `${req.socket.remoteAddress || "local"}|${extra}`;

  router.get("/me", (req, res) => res.json({ user: req.user ? userOut(req.user) : null }));

  router.post(
    "/register",
    wrap(async (req, res) => {
      const body = req.body || {};
      const name = v.name(body.name);
      const phone = v.phone(body.phone);
      const email = v.email(body.email);
      const password = v.password(body.password);
      if (String(body.confirm ?? "") !== password) throw new HttpError(400, "تکرار رمز عبور با رمز اصلی یکسان نیست.");

      const exists = db.get("SELECT id FROM users WHERE phone = ? OR email = ?", phone, email);
      if (exists) throw new HttpError(409, "با این موبایل یا ایمیل قبلاً حساب ساخته شده است.");

      const passwordHash = await hashPassword(password);
      const id = `user-${Date.now()}-${Math.floor(Math.random() * 1e4)}`;
      try {
        db.run(
          "INSERT INTO users (id, name, phone, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)",
          id,
          name,
          phone,
          email,
          passwordHash,
          new Date().toISOString()
        );
      } catch (error) {
        throw new HttpError(409, "با این موبایل یا ایمیل قبلاً حساب ساخته شده است.");
      }
      sessions.destroy(req, res, "user");
      sessions.create(res, "user", id);
      res.status(201).json({ user: userOut(db.get("SELECT * FROM users WHERE id = ?", id)) });
    })
  );

  router.post(
    "/login",
    wrap(async (req, res) => {
      const body = req.body || {};
      const identity = v.normalizeDigits(body.identity).trim().toLowerCase();
      const password = String(body.password ?? "");
      const key = clientKey(req, identity);
      if (!limiter.check(key)) throw new HttpError(429, "تلاش‌های ناموفق زیاد بود؛ چند دقیقه بعد دوباره امتحان کنید.");

      const user = db.get("SELECT * FROM users WHERE phone = ? OR lower(email) = ?", identity, identity);
      if (!user) await burnVerification(password);
      if (!user || !(await verifyPassword(password, user.password_hash)))
        throw new HttpError(401, "شماره/ایمیل یا رمز عبور درست نیست.");

      limiter.reset(key);
      sessions.destroy(req, res, "user");
      sessions.create(res, "user", user.id);
      res.json({ user: userOut(user) });
    })
  );

  router.post("/logout", (req, res) => {
    sessions.destroy(req, res, "user");
    res.json({ ok: true });
  });

  router.put("/profile", (req, res) => {
    if (!req.user) throw new HttpError(401, "برای ادامه وارد حساب شوید.");
    const body = req.body || {};
    const name = v.name(body.name);
    let phone;
    try {
      phone = v.phone(body.phone);
    } catch (error) {
      throw new HttpError(400, "شماره موبایل معتبر وارد کنید.");
    }
    const email = v.email(body.email);
    const clash = db.get("SELECT id FROM users WHERE id != ? AND (phone = ? OR email = ?)", req.user.id, phone, email);
    if (clash) throw new HttpError(409, "این موبایل یا ایمیل برای حساب دیگری ثبت شده است.");
    db.run("UPDATE users SET name = ?, phone = ?, email = ? WHERE id = ?", name, phone, email, req.user.id);
    res.json({ user: userOut(db.get("SELECT * FROM users WHERE id = ?", req.user.id)) });
  });

  return router;
};
