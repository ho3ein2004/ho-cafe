"use strict";
const { HttpError } = require("./http");

const normalizeDigits = (value) =>
  String(value ?? "")
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));

const text = (value, max = 500) => String(value ?? "").trim().slice(0, max);

function phone(value) {
  const normalized = normalizeDigits(value).trim();
  if (!/^09\d{9}$/.test(normalized))
    throw new HttpError(400, "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم داشته باشد.");
  return normalized;
}

function email(value) {
  const normalized = text(value, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new HttpError(400, "ایمیل واردشده معتبر نیست.");
  return normalized;
}

function name(value, min = 3) {
  const normalized = text(value, 120);
  if (normalized.length < min) throw new HttpError(400, "نام واردشده کوتاه است.");
  return normalized;
}

function password(value) {
  const normalized = String(value ?? "");
  if (normalized.length < 6) throw new HttpError(400, "رمز عبور باید دست‌کم ۶ نویسه داشته باشد.");
  if (normalized.length > 200) throw new HttpError(400, "رمز عبور بیش از حد طولانی است.");
  return normalized;
}

const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .slice(0, 34);

module.exports = { normalizeDigits, text, phone, email, name, password, slugify };
