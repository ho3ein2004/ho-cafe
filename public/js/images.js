"use strict";

const iconShapes = {
  heart:
    '<path d="M20.8 8.9c0 4.2-8.8 10-8.8 10S3.2 13.1 3.2 8.9A4.2 4.2 0 0 1 11 6.5l1 1 1-1a4.2 4.2 0 0 1 7.8 2.4Z"/>',
  bag: '<path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  user: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20c.5-3.4 2.9-5.2 7-5.2s6.5 1.8 7 5.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  search: '<circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 4.5 4.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevron: '<path d="m8 5 7 7-7 7"/>',
  trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  edit: '<path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5 4 16.5Z"/><path d="m13.8 6.7 3.5 3.5"/>',
  eye: '<path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/>',
  dashboard:
    '<rect x="3" y="3" width="8" height="8"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="11" width="7" height="10"/><rect x="3" y="14" width="8" height="7"/>',
  box: '<path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
  layers:
    '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  orders: '<path d="M7 4h10M7 8h10M7 12h10M7 16h6"/><path d="M5 3h14v18H5z"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20c.3-3.6 2.2-5.4 6-5.4s5.7 1.8 6 5.4M16 5.5a3 3 0 0 1 0 5.8M17 15c2.5.2 3.8 1.8 4 4.4"/>',
  logout: '<path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/>',
  leaf: '<path d="M20 4c-8 .1-13.7 2.2-15.5 7.1C3 15.1 6 19 9.6 18.1 16 16.6 19.3 10.8 20 4Z"/><path d="M5 20c3-5 7-8 12-11"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  phone:
    '<path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-4.7-2-2 2.3a14 14 0 0 1-6.6-6.6L10 8.7 8 4 7 3Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m4 7 8 6 8-6"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const icon = (name, extra = "") =>
  `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${
    iconShapes[name] || iconShapes.star
  }</svg>`;

const logoMark = () =>
  `<img class="brand-mark" src="images/logo.png" alt="لوگوی H&O">`;

const brand = () =>
  `<a class="brand" href="#/" aria-label="صفحه اصلی H&O">${logoMark()}<span class="brand-word"><strong>H&amp;O</strong><small>کافه تخصصی قهوه</small></span></a>`;

function hashNumber(value) {
  let hash = 0;
  for (let i = 0; i < String(value).length; i += 1)
    hash = ((hash << 5) - hash + String(value).charCodeAt(i)) | 0;
  return Math.abs(hash);
}
function svgData(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
// تصویرهای پیش‌فرض عمداً خالی هستند؛ برای استفاده از عکس خودتان
// مقدار image محصول/دسته را به مسیر فایل تصویر تغییر دهید.
function placeholderImage(label = "محل قرارگیری تصویر") {
  const safeLabel = String(label).replace(/[<>&]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 680">
  <rect width="860" height="680" fill="#eee7dc"/>
  <rect x="22" y="22" width="816" height="636" rx="8" fill="none" stroke="#b9a990" stroke-width="3" stroke-dasharray="12 10"/>
  <path d="M365 270h130v100H365z M365 270l65 58 65-58" fill="none" stroke="#a28d72" stroke-width="7" stroke-linejoin="round"/>
  <circle cx="465" cy="295" r="10" fill="#a28d72"/>
  <text x="430" y="425" text-anchor="middle" fill="#776653" font-family="Tahoma,Arial,sans-serif" font-size="26">${safeLabel}</text>
</svg>`;
  return svgData(svg);
}

// تصاویر پیش‌فرض اختصاصی هر گروه؛ تصویر بارگذاری‌شده در پنل مدیریت اولویت دارد.
function productArt(product) {
  const images = {
    "hot-coffee": "images/latte-art.jpg",
    espresso: "images/espresso.jpg",
    "cold-coffee": "images/iced-coffee.jpg",
    "iced-coffee": "images/iced-coffee.jpg",
    "specialty-coffee": "images/pour-over.jpg",
    "tea-herbal": "images/herbal-tea.jpg",
    "cakes-desserts": "images/pastries.jpg",
    "cookies-pastry": "images/pastries.jpg",
    chocolate: "images/Chocolate.jpg",
    "signature-drinks": "images/cafe-table.jpg",
  };
  return images[product?.category] || "images/cafe-table.jpg";
}
function categoryImage(category, index = 0) {
  if (category.image) return category.image;
  return productArt({
    id: `cat-${category.id}`,
    name: category.name,
    category: category.id,
    visualIndex: index + 211,
  });
}
function productImage(product) {
  return product.image || productArt(product);
}
function heroImage() {
  return "images/cafe-interior.jpg";
}
