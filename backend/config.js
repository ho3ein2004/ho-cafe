"use strict";
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

module.exports = {
  ROOT,
  // فقط روی همین کامپیوتر در دسترس است؛ برای دسترسی از شبکه HOST=0.0.0.0 بگذارید.
  HOST: process.env.HOST || "127.0.0.1",
  PORT: Number(process.env.PORT) || 3000,
  PUBLIC_DIR: path.join(ROOT, "public"),
  UPLOADS_DIR: process.env.UPLOADS_DIR || path.join(ROOT, "uploads"),
  DB_FILE: process.env.DB_FILE || path.join(ROOT, "database", "ho.sqlite"),
  // مدیر اولیه فقط در اولین اجرا ساخته می‌شود. رمز به‌صورت هش ذخیره می‌شود.
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || "admin",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "admin123",
  MAX_IMAGE_BYTES: 2_500_000,
  USER_SESSION_MS: 14 * 24 * 60 * 60 * 1000,
  ADMIN_SESSION_MS: 12 * 60 * 60 * 1000,
  COOKIE_USER: "ho_user_sid",
  COOKIE_ADMIN: "ho_admin_sid",
};
