"use strict";
const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const SCRYPT = { N: 16384, r: 8, p: 1 };
const KEY_LENGTH = 64;

// هش رمز عبور با scrypt و salt تصادفی؛ رمز اصلی هیچ‌جا ذخیره نمی‌شود.
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(String(password), salt, KEY_LENGTH, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("hex")}$${key.toString("hex")}`;
}

async function verifyPassword(password, stored) {
  try {
    const [scheme, N, r, p, saltHex, keyHex] = String(stored || "").split("$");
    if (scheme !== "scrypt") return false;
    const expected = Buffer.from(keyHex, "hex");
    const actual = await scrypt(String(password), Buffer.from(saltHex, "hex"), expected.length, {
      N: Number(N),
      r: Number(r),
      p: Number(p),
    });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch (error) {
    return false;
  }
}

// برای یکسان‌ماندن زمان پاسخ وقتی کاربر وجود ندارد (جلوگیری از شناسایی حساب‌ها).
let dummyHashPromise = null;
async function burnVerification(password) {
  if (!dummyHashPromise) dummyHashPromise = hashPassword("dummy-password");
  await verifyPassword(password, await dummyHashPromise);
}

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const randomId = (bytes = 16) => crypto.randomBytes(bytes).toString("hex");

function parseCookies(header) {
  const out = {};
  String(header || "")
    .split(";")
    .forEach((part) => {
      const index = part.indexOf("=");
      if (index < 0) return;
      const key = part.slice(0, index).trim();
      if (!key) return;
      try {
        out[key] = decodeURIComponent(part.slice(index + 1).trim());
      } catch (error) {
        /* کوکی خراب نادیده گرفته می‌شود */
      }
    });
  return out;
}

function appendCookie(res, value) {
  const existing = res.getHeader("Set-Cookie");
  const list = existing ? (Array.isArray(existing) ? existing : [existing]) : [];
  res.setHeader("Set-Cookie", [...list, value]);
}

function setCookie(res, name, token, maxAgeMs) {
  appendCookie(
    res,
    `${name}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(maxAgeMs / 1000)}`
  );
}
function clearCookie(res, name) {
  appendCookie(res, `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

// محدودکننده ساده تعداد تلاش (در حافظه) برای جلوگیری از حدس‌زدن رمز.
function createRateLimiter({ windowMs, max }) {
  const hits = new Map();
  return {
    check(key) {
      const now = Date.now();
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= max;
    },
    reset(key) {
      hits.delete(key);
    },
    sweep() {
      const now = Date.now();
      for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
    },
  };
}

module.exports = {
  hashPassword,
  verifyPassword,
  burnVerification,
  sha256,
  randomId,
  parseCookies,
  setCookie,
  clearCookie,
  createRateLimiter,
};
