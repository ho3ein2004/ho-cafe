"use strict";

function pageBanner(
  title,
  description,
  parent = null,
  image = "images/menu-banner.jpg",
) {
  return `<section class="page-banner${image ? " has-image" : ""}"${
    image ? ` style="--banner-image:url('${new URL(image, document.baseURI).href}')"` : ""
  }><div class="container"><div class="breadcrumbs"><a href="#/">صفحه اصلی</a>${
    parent
      ? `<span> / </span><a href="${parent.href}">${escapeHTML(
          parent.label,
        )}</a>`
      : ""
  }<span> / </span><span>${escapeHTML(
    title,
  )}</span></div><span class="eyebrow">H&amp;O / کافه تخصصی قهوه</span><h1>${escapeHTML(
    title,
  )}</h1><p>${escapeHTML(description)}</p></div></section>`;
}
function sectionHead(eyebrow, title, description = "", link = null) {
  return `<div class="section-head"><div><span class="eyebrow">${escapeHTML(
    eyebrow,
  )}</span><h2>${escapeHTML(title)}</h2>${
    description ? `<p>${escapeHTML(description)}</p>` : ""
  }</div>${
    link
      ? `<a class="text-button" href="${link.href}">${escapeHTML(
          link.label,
        )} ${icon("arrow")}</a>`
      : ""
  }</div>`;
}
function header(route) {
  const links = [
    ["home", "#/", "صفحه اصلی"],
    ["menu", "#/menu", "منوی کافه"],
    ["about", "#/about", "داستان ما"],
    ["contact", "#/contact", "تماس با ما"],
  ];
  const current = currentUser();
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  return `<header class="site-header"><div class="header-inner">${brand()}<button class="icon-button mobile-menu-button" type="button" data-action="toggle-menu" aria-label="باز کردن منو" aria-expanded="false" aria-controls="main-nav"><svg class="icon burger" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg></button><nav class="main-nav" id="main-nav" aria-label="منوی اصلی">${links
    .map(([key, href, label]) => {
      const on =
        route === key ||
        (key === "menu" && /^(category|product)\//.test(route));
      const link = `<a class="${on ? "active" : ""}" ${
        on ? 'aria-current="page"' : ""
      } href="${href}">${label}</a>`;
      if (key !== "menu" || !categories.length) return link;
      return `<div class="nav-item">${link}<button class="dropdown-toggle" type="button" data-action="toggle-dropdown" aria-expanded="false" aria-controls="menu-dropdown" aria-label="دسته‌بندی‌ها">${icon(
        "chevron",
      )}</button><div class="dropdown" id="menu-dropdown">${categories
        .map(
          (category) =>
            `<a class="${
              route === `category/${category.id}` ? "active" : ""
            }" href="#/category/${encodeURIComponent(
              category.id,
            )}">${escapeHTML(category.name)}</a>`,
        )
        .join("")}</div></div>`;
    })
    .join(
      "",
    )}<a class="mobile-only" href="#/favorites">علاقه‌مندی‌ها</a><span class="nav-indicator" aria-hidden="true"></span></nav><div class="header-actions"><a class="icon-link" href="#/favorites" aria-label="علاقه‌مندی‌ها">${icon(
    "heart",
  )}</a><a class="icon-link" href="${
    current ? "#/profile" : "#/login"
  }" aria-label="حساب کاربری">${icon(
    "user",
  )}</a><a class="icon-link" href="#/cart" aria-label="سبد خرید"><span class="visually-hidden">سبد خرید</span>${icon(
    "bag",
  )}<span class="count-badge" id="cart-count">${faNumber(
    total,
  )}</span></a></div></div><span class="scroll-progress" aria-hidden="true"></span></header>`;
}
function footer() {
  return `<footer class="site-footer"><div class="container"><div class="footer-grid"><div class="footer-about">${brand()}<p>در H&amp;O قهوه را با احترام به خاستگاه دانه، مهارت باریستا و لحظه‌ای که برای خودتان کنار می‌گذارید، روایت می‌کنیم.</p></div><div class="footer-col"><h3>دسترسی سریع</h3><a href="#/menu">منوی کافه</a><a href="#/about">داستان ما</a><a href="#/favorites">علاقه‌مندی‌ها</a><a href="#/orders">پیگیری سفارش</a></div><div class="footer-col"><h3>راهنمای خرید</h3><a href="#/cart">سبد خرید</a><a href="#/login">حساب کاربری</a><a href="#/contact">پرسش و تماس</a><a href="#/admin">ورود مدیریت</a></div><div class="footer-col"><h3>اطلاعات نمونه</h3><p>شماره تماس: ۰۹۱۵۲۴۴۲۵۲۳</p><p>ساعت کاری: هر روز، ۹ تا ۲۳</p><p>نشانی: مشهد، خیابان وکیل‌آباد، وکیل‌آباد ۱۰، کوچه لاله ۴، مجتمع جام جم، پلاک ۳۱۲</p></div></div><div class="footer-bottom"><span>تمام حقوق برای H&amp;O محفوظ است.</span><span>این وب‌سایت نسخه نمایشی و مستقل از سرور است.</span></div></div></footer>`;
}
function categoryCard(category, index) {
  return `<article class="category-card reveal"><a href="#/category/${encodeURIComponent(
    category.id,
  )}" class="category-image" aria-label="مشاهده ${escapeHTML(
    category.name,
  )}"><img src="${categoryImage(category, index)}" alt="تصویر ${escapeHTML(
    category.name,
  )}" loading="lazy"></a><div class="category-copy"><h3>${escapeHTML(
    category.name,
  )}</h3><p>${escapeHTML(
    category.description || "انتخابی تازه از منوی H&O",
  )}</p><a class="category-link" href="#/category/${encodeURIComponent(
    category.id,
  )}">مشاهده محصولات ${icon("arrow")}</a></div></article>`;
}
function productCard(product) {
  const category = categoryFor(product.category);
  const liked = favoriteIds().includes(product.id);
  const stock = Number(product.stock) || 0;
  return `<article class="product-card reveal"><div class="product-media"><a href="#/product/${encodeURIComponent(
    product.id,
  )}" aria-label="جزئیات ${escapeHTML(
    product.name,
  )}"><img src="${productImage(product)}" alt="${escapeHTML(
    product.name,
  )}" loading="lazy"></a><div class="product-flags">${
    product.discount
      ? `<span class="product-flag">${faNumber(product.discount)}٪ تخفیف</span>`
      : ""
  }${
    product.isNew ? '<span class="product-flag">تازه</span>' : ""
  }</div><button class="favorite-toggle ${
    liked ? "is-favorite" : ""
  }" type="button" data-action="toggle-favorite" data-id="${escapeHTML(
    product.id,
  )}" aria-label="${liked ? "حذف از" : "افزودن به"} علاقه‌مندی‌ها">${icon(
    "heart",
  )}</button></div><div class="product-info"><span class="product-category">${escapeHTML(
    category.name,
  )}</span><a class="product-name" href="#/product/${encodeURIComponent(
    product.id,
  )}">${escapeHTML(product.name)}</a><p class="product-desc">${escapeHTML(
    product.description,
  )}</p><div class="product-bottom"><div><span class="product-price">${money(
    effectivePrice(product),
  )}${
    product.discount
      ? `<del class="old-price">${money(product.price)}</del>`
      : ""
  }</span><span class="stock-label ${stock < 1 ? "out" : ""}">${
    stock > 0 ? "موجود در کافه" : "فعلاً ناموجود"
  }</span></div><button class="add-button" type="button" data-action="add-cart" data-id="${escapeHTML(
    product.id,
  )}" aria-label="افزودن ${escapeHTML(product.name)} به سبد خرید" ${
    stock < 1 ? "disabled" : ""
  }>${icon("plus")}</button></div></div></article>`;
}
function productGrid(list) {
  if (!list.length)
    return `<div class="empty-state"><h3>محصولی پیدا نشد</h3><p>عبارت جست‌وجو یا فیلترها را تغییر دهید.</p><a class="button button-soft button-small" href="#/menu">مشاهده همه محصولات</a></div>`;
  return `<div class="product-grid">${list.map(productCard).join("")}</div>`;
}
