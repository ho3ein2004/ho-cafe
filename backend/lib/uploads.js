"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const config = require("../config");
const { HttpError } = require("./http");

const TYPES = {
  "image/png": { ext: "png", magic: (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/jpeg": { ext: "jpg", magic: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/webp": { ext: "webp", magic: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" },
  "image/gif": { ext: "gif", magic: (b) => b.length > 6 && ["GIF87a", "GIF89a"].includes(b.toString("ascii", 0, 6)) },
};

const OWN_FILE = /^\/uploads\/[a-f0-9]{32}\.(png|jpg|webp|gif)$/;

fs.mkdirSync(config.UPLOADS_DIR, { recursive: true });

// تصویر دریافتی (data URL) را اعتبارسنجی و در پوشه uploads ذخیره می‌کند.
// خروجی: مسیر عمومی مانند /uploads/abc123.jpg  (یا null اگر تصویری ارسال نشده باشد)
function saveImage(dataUrl) {
  if (dataUrl === undefined || dataUrl === null || dataUrl === "") return null;
  const match = /^data:(image\/[a-z+.-]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(String(dataUrl));
  if (!match) throw new HttpError(400, "فقط فایل تصویر قابل انتخاب است.");
  const type = TYPES[match[1].toLowerCase()];
  if (!type) throw new HttpError(400, "فقط تصویر با فرمت JPG، PNG، WebP یا GIF قابل بارگذاری است.");
  const buffer = Buffer.from(match[2].replace(/\s/g, ""), "base64");
  if (!buffer.length) throw new HttpError(400, "خواندن تصویر انجام نشد.");
  if (buffer.length > config.MAX_IMAGE_BYTES) throw new HttpError(400, "حجم تصویر باید کمتر از ۲٫۵ مگابایت باشد.");
  if (!type.magic(buffer)) throw new HttpError(400, "محتوای فایل با فرمت تصویر مطابقت ندارد.");
  const name = `${crypto.randomBytes(16).toString("hex")}.${type.ext}`;
  fs.writeFileSync(path.join(config.UPLOADS_DIR, name), buffer, { flag: "wx" });
  return `/uploads/${name}`;
}

// فقط فایل‌هایی که خود سرور ساخته حذف می‌شوند (جلوگیری از حذف مسیرهای دلخواه).
function removeImage(publicPath) {
  if (!publicPath || !OWN_FILE.test(publicPath)) return;
  try {
    fs.unlinkSync(path.join(config.UPLOADS_DIR, path.basename(publicPath)));
  } catch (error) {
    /* فایل از قبل وجود نداشته است */
  }
}

module.exports = { saveImage, removeImage };
