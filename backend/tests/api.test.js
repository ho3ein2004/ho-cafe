"use strict";
// اجرا: npm test   (از دیتابیس و پوشه‌ی آپلود موقت استفاده می‌کند و به داده‌های واقعی دست نمی‌زند)
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ho-test-"));
process.env.DB_FILE = path.join(tmp, "test.sqlite");
process.env.UPLOADS_DIR = path.join(tmp, "uploads");

const { createApp } = require("../app");

// PNG یک‌پیکسلی معتبر
const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

let ctx;
async function start() {
  const { app, db } = await createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  return { db, server, base: `http://127.0.0.1:${server.address().port}` };
}
async function stop(c) {
  await new Promise((resolve) => c.server.close(resolve));
  c.db.close();
}

// کلاینت ساده با نگهداری کوکی (مثل مرورگر)
function client(getBase) {
  const jar = {};
  return async function call(method, url, body, headers = {}) {
    const cookie = Object.entries(jar)
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
    const res = await fetch(getBase() + url, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(cookie ? { cookie } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      keepalive: false,
    });
    for (const line of res.headers.getSetCookie ? res.headers.getSetCookie() : []) {
      const [pair, ...attrs] = line.split(";");
      const [k, v] = pair.split("=");
      if (/max-age=0/i.test(attrs.join(";"))) delete jar[k.trim()];
      else jar[k.trim()] = v;
    }
    let json = null;
    try {
      json = await res.json();
    } catch (e) {
      /* بدنه‌ی غیر JSON */
    }
    return { status: res.status, json, headers: res.headers };
  };
}

test.before(async () => {
  ctx = await start();
});
test.after(async () => {
  await stop(ctx);
  fs.rmSync(tmp, { recursive: true, force: true });
});

const admin = client(() => ctx.base);
const shopper = client(() => ctx.base);
const guest = client(() => ctx.base);
let productId;
let imagePath;

const productBody = (extra = {}) => ({
  name: "قهوه آزمایشی",
  category: "hot-coffee",
  price: 175000,
  stock: 9,
  discount: 10,
  description: "ویرایش شد",
  active: true,
  ...extra,
});

test("اولین اجرا: جدول‌ها و داده‌ی اولیه‌ی منو ساخته می‌شود", async () => {
  const r = await guest("GET", "/api/bootstrap");
  assert.equal(r.status, 200);
  assert.equal(r.json.categories.length, 10);
  assert.equal(r.json.products.length, 100);
  assert.equal(r.json.isAdmin, false);
  assert.deepEqual(r.json.users, []);
});

test("مسیرهای مدیریت بدون ورود رد می‌شوند", async () => {
  const cases = [
    ["GET", "/api/admin/orders"],
    ["POST", "/api/admin/products", {}],
    ["DELETE", "/api/admin/products/ho-001"],
    ["PUT", "/api/admin/orders/x/status", { status: "تأیید شده" }],
  ];
  for (const [m, u, b] of cases) assert.equal((await guest(m, u, b)).status, 401, `${m} ${u}`);
});

test("ورود مدیر: رمز اشتباه رد و رمز درست پذیرفته می‌شود؛ رمز هش‌شده است", async () => {
  assert.equal((await admin("POST", "/api/admin/login", { username: "admin", password: "bad" })).status, 401);
  assert.equal((await admin("POST", "/api/admin/login", { username: "admin", password: "admin123" })).status, 200);
  const row = ctx.db.get("SELECT password_hash FROM admins WHERE username = 'admin'");
  assert.match(row.password_hash, /^scrypt\$/);
  assert.ok(!row.password_hash.includes("admin123"));
  assert.equal((await admin("GET", "/api/bootstrap")).json.isAdmin, true);
});

test("افزودن محصول همراه با آپلود تصویر", async () => {
  const r = await admin("POST", "/api/admin/products", productBody({ price: 150000, stock: 7, discount: 0, description: "توضیح آزمایشی", image: PNG }));
  assert.equal(r.status, 201);
  productId = r.json.product.id;
  imagePath = r.json.product.image;
  assert.match(imagePath, /^\/uploads\/[a-f0-9]{32}\.png$/);
  assert.ok(fs.existsSync(path.join(process.env.UPLOADS_DIR, path.basename(imagePath))));
  const img = await fetch(ctx.base + imagePath);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get("content-type"), "image/png");
  await img.arrayBuffer();
  const boot = await guest("GET", "/api/bootstrap");
  assert.equal(boot.json.products[0].id, productId, "محصول جدید باید اول منو باشد");
});

test("تغییر قیمت، موجودی و وضعیت فعال/غیرفعال", async () => {
  const r = await admin("PUT", `/api/admin/products/${productId}`, productBody());
  assert.equal(r.status, 200);
  assert.equal(r.json.product.price, 175000);
  assert.equal(r.json.product.image, imagePath, "تصویر قبلی بدون آپلود جدید حفظ می‌شود");
  const off = await admin("PUT", `/api/admin/products/${productId}`, productBody({ active: false }));
  assert.equal(off.json.product.active, false);
  assert.ok(!(await guest("GET", "/api/bootstrap")).json.products.some((p) => p.id === productId), "محصول غیرفعال به مشتری نشان داده نمی‌شود");
  assert.ok((await admin("GET", "/api/bootstrap")).json.products.some((p) => p.id === productId), "مدیر محصول غیرفعال را می‌بیند");
  await admin("PUT", `/api/admin/products/${productId}`, productBody());
});

test("اعتبارسنجی: قیمت نامعتبر، دسته‌ی ناموجود و تصویر جعلی/SVG رد می‌شود", async () => {
  const base = productBody({ name: "x", price: 5000, stock: 1, discount: 0, description: "" });
  assert.equal((await admin("POST", "/api/admin/products", { ...base, price: 10 })).status, 400);
  assert.equal((await admin("POST", "/api/admin/products", { ...base, category: "nope" })).status, 400);
  assert.equal((await admin("POST", "/api/admin/products", { ...base, image: "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=" })).status, 400);
  const fake = "data:image/png;base64," + Buffer.from("not really a png at all").toString("base64");
  assert.equal((await admin("POST", "/api/admin/products", { ...base, image: fake })).status, 400);
  assert.equal(fs.readdirSync(process.env.UPLOADS_DIR).length, 1, "هیچ فایل اضافه‌ای باقی نمی‌ماند");
});

test("ماندگاری: پس از خاموش و روشن‌شدن کامل سرور، داده‌ها و تصویر همچنان هستند", async () => {
  await stop(ctx);
  ctx = await start(); // دقیقاً مثل بستن و دوباره اجرای npm start
  const r = await guest("GET", "/api/bootstrap");
  const p = r.json.products.find((item) => item.id === productId);
  assert.equal(p.price, 175000);
  assert.equal(p.discount, 10);
  assert.equal(p.image, imagePath);
  assert.equal(r.json.products.length, 101, "داده‌ی اولیه دوباره وارد نشده است");
  const img = await fetch(ctx.base + imagePath);
  assert.equal(img.status, 200);
  await img.arrayBuffer();
  // نشست مدیر هم در دیتابیس است و پس از ری‌استارت معتبر می‌ماند
  assert.equal((await admin("GET", "/api/admin/me")).json.isAdmin, true);
});

test("ثبت‌نام، ورود و ویرایش پروفایل مشتری با رمز هش‌شده", async () => {
  const bad = await shopper("POST", "/api/auth/register", { name: "علی رضایی", phone: "0912", email: "a@b.com", password: "123456", confirm: "123456" });
  assert.equal(bad.status, 400);
  const reg = await shopper("POST", "/api/auth/register", { name: "علی رضایی", phone: "۰۹۱۲۳۴۵۶۷۸۹", email: "Ali@Example.com", password: "secret12", confirm: "secret12" });
  assert.equal(reg.status, 201);
  assert.equal(reg.json.user.phone, "09123456789");
  assert.equal(reg.json.user.password, undefined);
  const row = ctx.db.get("SELECT * FROM users WHERE phone = '09123456789'");
  assert.ok(!row.password_hash.includes("secret12") && row.password_hash.startsWith("scrypt$"));
  const dup = await guest("POST", "/api/auth/register", { name: "تکراری", phone: "09123456789", email: "x@y.com", password: "secret12", confirm: "secret12" });
  assert.equal(dup.status, 409);
  assert.equal((await guest("POST", "/api/auth/login", { identity: "ali@example.com", password: "wrong" })).status, 401);
  assert.equal((await guest("POST", "/api/auth/login", { identity: "ali@example.com", password: "secret12" })).status, 200);
  await guest("POST", "/api/auth/logout", {});
  const prof = await shopper("PUT", "/api/auth/profile", { name: "علی رضایی‌نژاد", phone: "09123456789", email: "ali@example.com" });
  assert.equal(prof.json.user.name, "علی رضایی‌نژاد");
});

test("سفارش: قیمت و تخفیف در سرور محاسبه می‌شود و موجودی کم می‌شود", async () => {
  // تلاش برای دستکاری قیمت از سمت کلاینت اثری ندارد
  const r = await shopper("POST", "/api/orders", { name: "علی", phone: "09123456789", coupon: "HO10", items: [{ productId, qty: 2, price: 1 }] });
  assert.equal(r.status, 201);
  const eff = Math.round((175000 * 90) / 100); // ۱۰٪ تخفیف محصول
  assert.equal(r.json.order.items[0].price, eff);
  assert.equal(r.json.order.subtotal, eff * 2);
  assert.equal(r.json.order.discount, Math.round(eff * 2 * 0.1));
  assert.equal(r.json.order.total, r.json.order.subtotal - r.json.order.discount);
  assert.equal(r.json.order.status, "در انتظار بررسی");
  const stock = (await guest("GET", "/api/bootstrap")).json.products.find((p) => p.id === productId).stock;
  assert.equal(stock, 7);
  const tooMany = await guest("POST", "/api/orders", { name: "مهمان", phone: "09120000000", items: [{ productId, qty: 8 }] });
  assert.equal(tooMany.status, 409);
  const soldOut = await guest("POST", "/api/orders", { name: "مهمان", phone: "09120000000", items: [{ productId: "ho-029", qty: 1 }] });
  assert.equal(soldOut.status, 409, "محصول ناموجود");
  const guestOrder = await guest("POST", "/api/orders", { name: "مهمان", phone: "09120000000", items: [{ productId, qty: 1 }] });
  assert.equal(guestOrder.status, 201);
  assert.equal(guestOrder.json.order.userId, null);
});

test("هر مشتری فقط سفارش‌های خودش را می‌بیند؛ مدیر همه را", async () => {
  const mine = (await shopper("GET", "/api/bootstrap")).json;
  assert.equal(mine.orders.length, 1);
  assert.deepEqual(mine.users, []);
  const all = (await admin("GET", "/api/bootstrap")).json;
  assert.equal(all.orders.length, 2);
  assert.equal(all.users.length, 1);
  assert.equal(all.users[0].password_hash, undefined);
  assert.equal((await guest("GET", "/api/bootstrap")).json.orders.length, 0);
});

test("مدیر وضعیت سفارش را تغییر می‌دهد و ماندگار می‌شود", async () => {
  const id = (await shopper("GET", "/api/orders/mine")).json.orders[0].id;
  assert.equal((await admin("PUT", `/api/admin/orders/${id}/status`, { status: "نامعتبر" })).status, 400);
  assert.equal((await admin("PUT", `/api/admin/orders/${id}/status`, { status: "تکمیل شده" })).status, 200);
  assert.equal((await shopper("GET", "/api/orders/mine")).json.orders[0].status, "تکمیل شده");
});

test("دسته‌بندی‌ها: افزودن، جابه‌جایی، ویرایش و حذف", async () => {
  let r = await admin("POST", "/api/admin/categories", { name: "دسته آزمایشی", description: "توضیح", order: 0, image: PNG });
  assert.equal(r.status, 201);
  assert.equal(r.json.categories[0].name, "دسته آزمایشی");
  assert.equal(r.json.categories.length, 11);
  const id = r.json.categories[0].id;
  r = await admin("PUT", `/api/admin/categories/${id}`, { name: "دسته ویرایش‌شده", description: "x", order: 3 });
  assert.equal(r.json.categories[3].name, "دسته ویرایش‌شده");
  assert.ok(r.json.categories[3].image, "تصویر دسته حفظ می‌شود");
  assert.equal((await admin("DELETE", "/api/admin/categories/hot-coffee")).status, 409, "دسته‌ی دارای محصول حذف نمی‌شود");
  assert.equal((await admin("DELETE", `/api/admin/categories/${id}`)).status, 200);
  assert.equal((await guest("GET", "/api/categories")).json.categories.length, 10);
});

test("حذف محصول، فایل تصویر آن را هم پاک می‌کند اما سفارش‌های قبلی سالم می‌مانند", async () => {
  assert.equal((await admin("DELETE", `/api/admin/products/${productId}`)).status, 200);
  assert.ok(!fs.existsSync(path.join(process.env.UPLOADS_DIR, path.basename(imagePath))));
  assert.equal((await admin("GET", "/api/admin/orders")).json.orders.length, 2);
});

test("پیام تماس ذخیره می‌شود و فقط مدیر می‌تواند آن را ببیند", async () => {
  const sent = await guest("POST", "/api/messages", { name: "سارا", email: "s@x.com", subject: "سلام", body: "متن پیام" });
  assert.equal(sent.status, 201);
  assert.equal((await guest("GET", "/api/admin/messages")).status, 401);
  assert.equal((await admin("GET", "/api/admin/messages")).json.messages[0].name, "سارا");
});

test("خروج مدیر نشست را باطل می‌کند و CSRF از مبدأ بیگانه رد می‌شود", async () => {
  const evil = await admin("POST", "/api/admin/products", {}, { Origin: "http://evil.example" });
  assert.equal(evil.status, 403);
  assert.equal((await admin("POST", "/api/admin/logout", {})).status, 200);
  assert.equal((await admin("GET", "/api/admin/orders")).status, 401);
});

test("محدودیت تلاش ناموفق ورود", async () => {
  const c = client(() => ctx.base);
  let last;
  for (let i = 0; i < 12; i += 1) last = await c("POST", "/api/admin/login", { username: "admin", password: "x" + i });
  assert.equal(last.status, 429);
});
