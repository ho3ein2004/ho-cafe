"use strict";

const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
const faNumber = (value) =>
  new Intl.NumberFormat("fa-IR").format(Number(value) || 0);
const money = (value) => `${faNumber(Math.round(Number(value) || 0))} تومان`;
const normalizeDigits = (value) =>
  String(value || "")
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .slice(0, 34);
const currentUser = () => sessionUser;
const favoritesKey = () => `${STORE.favorites}${currentUser()?.id || "guest"}`;
const favoriteIds = () => readStore(favoritesKey(), []);
const effectivePrice = (product) =>
  product.discount
    ? Math.round((product.price * (100 - product.discount)) / 100)
    : product.price;
const activeProducts = () =>
  products.filter((product) => product.active !== false);
const categoryFor = (id) =>
  categories.find((category) => category.id === id) || {
    id: "other",
    name: "دسته‌بندی تازه",
    description: "انتخاب روز کافه",
    art: "cup",
    accent: "#c6a15b",
  };
