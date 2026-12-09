"use strict";
const express = require("express");
const config = require("./config");
const { openDatabase } = require("./db");
const { createSessionStore } = require("./lib/sessions");
const { createRateLimiter } = require("./lib/security");
const { HttpError } = require("./lib/http");
const repo = require("./lib/repo");

async function createApp() {
  const db = openDatabase(config.DB_FILE);
  repo.seedIfNeeded(db);
  await repo.ensureAdmin(db);

  const sessions = createSessionStore(db);
  sessions.purgeExpired();
  const limiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });
  const sweeper = setInterval(() => {
    sessions.purgeExpired();
    limiter.sweep();
  }, 60 * 60 * 1000);
  sweeper.unref();

  const app = express();
  app.disable("x-powered-by");

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "same-origin");
    next();
  });

  // ---- API ----
  const api = express.Router();
  api.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  api.use(express.json({ limit: "6mb" }));

  // محافظت CSRF: درخواست‌های تغییردهنده فقط از همین سایت پذیرفته می‌شوند.
  api.use((req, res, next) => {
    if (req.method === "GET" || req.method === "HEAD") return next();
    const origin = req.headers.origin;
    if (origin) {
      let host = "";
      try {
        host = new URL(origin).host;
      } catch (error) {
        /* origin نامعتبر */
      }
      if (host !== req.headers.host) return next(new HttpError(403, "درخواست از مبدأ نامعتبر ارسال شده است."));
    }
    if (req.headers["content-length"] && Number(req.headers["content-length"]) > 0) {
      if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json"))
        return next(new HttpError(415, "فرمت درخواست باید JSON باشد."));
    }
    next();
  });

  // شناسایی کاربر و مدیر از روی کوکی نشست
  api.use((req, res, next) => {
    const userId = sessions.lookup(req, "user");
    req.user = userId ? db.get("SELECT * FROM users WHERE id = ?", userId) || null : null;
    const adminId = sessions.lookup(req, "admin");
    req.admin = adminId ? db.get("SELECT id, username FROM admins WHERE id = ?", Number(adminId)) || null : null;
    next();
  });

  api.use("/auth", require("./routes/auth")({ db, sessions, limiter }));
  api.use("/admin", require("./routes/admin")({ db, sessions, limiter }));
  api.use("/", require("./routes/public")({ db, limiter }));
  api.use((req, res, next) => next(new HttpError(404, "مسیر مورد نظر پیدا نشد.")));
  app.use("/api", api);

  // ---- فایل‌ها ----
  app.use(
    "/uploads",
    express.static(config.UPLOADS_DIR, {
      index: false,
      maxAge: "30d",
      immutable: true,
      setHeaders: (res) => res.setHeader("Content-Disposition", "inline"),
    })
  );
  app.use(express.static(config.PUBLIC_DIR, { index: "index.html", maxAge: 0 }));

  // ---- خطاها ----
  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    let status = error.status || error.statusCode || 500;
    let message = error.expose && error.message ? error.message : "خطای داخلی سرور رخ داد.";
    if (error.type === "entity.too.large") {
      status = 413;
      message = "حجم درخواست بیش از حد مجاز است.";
    } else if (error.type === "entity.parse.failed") {
      status = 400;
      message = "درخواست نامعتبر است.";
    } else if (status >= 500) {
      console.error(error);
    }
    if (String(req.originalUrl || req.url).startsWith("/api")) return res.status(status).json({ error: message });
    res.status(status).send(message);
  });

  return { app, db };
}

module.exports = { createApp };
