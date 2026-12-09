"use strict";

// داده‌های ماندگار (محصولات، دسته‌ها، سفارش‌ها، کاربران، ورود مدیر) در سرور و دیتابیس SQLite ذخیره می‌شوند؛
// سبد خرید، علاقه‌مندی‌ها و کد تخفیف فقط در مرورگر همین دستگاه می‌مانند.
const STORE = {
  cart: "ho_cart_v1",
  coupon: "ho_coupon_v1",
  favorites: "ho_favorites_",
  history: "ho_history_v1",
};
const orderStatuses = [
  "در انتظار بررسی",
  "تأیید شده",
  "در حال آماده‌سازی",
  "آماده تحویل",
  "تکمیل شده",
  "لغو شده",
];

function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}
function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    toast("فضای ذخیره‌سازی مرورگر در دسترس نیست.", "error");
    return false;
  }
}
function getRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}
function setRaw(key, value) {
  try {
    localStorage.setItem(key, String(value));
    return true;
  } catch (error) {
    toast("ذخیره‌سازی مرورگر در دسترس نیست.", "error");
    return false;
  }
}
function removeRaw(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    /* Storage can be disabled in private contexts. */
  }
}
let cart = readStore(STORE.cart, []);
if (!Array.isArray(cart)) cart = [];
let categories = [];
let products = [];
let users = [];
let orders = [];
let sessionUser = null;
let isAdmin = false;
let editingProductId = null;
let editingCategoryId = null;
let menuState = {
  query: "",
  category: "all",
  sort: "popular",
  limit: 24,
};
