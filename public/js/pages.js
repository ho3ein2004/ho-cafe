"use strict";

function homePage() {
  const all = activeProducts();
  const best = all.filter((item) => item.popular).slice(0, 4);
  const recent = all.filter((item) => item.isNew).slice(0, 4);
  const viewed = readStore(STORE.history, [])
    .map((id) => all.find((item) => item.id === id))
    .filter(Boolean)
    .slice(0, 4);
  const shownCategories = [
    "hot-coffee",
    "specialty-coffee",
    "tea-herbal",
    "cakes-desserts",
  ]
    .map((id) => categories.find((item) => item.id === id))
    .filter(Boolean);
  const gallery = [
    "espresso",
    "iced-coffee",
    "pastries",
    "coffee-beans",
    "latte-art",
  ].map((n) => `images/${n}.jpg`);
  return `<section class="hero"><img class="hero-art" src="${heroImage()}" alt="فنجان قهوه دست‌ساز در فضای گرم H&O"><div class="hero-content"><div class="hero-copy"><span class="hero-brand">H&amp;O</span><span class="eyebrow">قهوه، با مکثی دلنشین</span><h1>طعم اصیل قهوه، تجربه‌ای فراتر از انتظار</h1><p>در H&amp;O هر فنجان قهوه، داستانی از عطر، کیفیت و هنر است.</p><div class="hero-actions"><a class="button button-gold" href="#/menu">مشاهده منوی کافه ${icon(
    "arrow",
  )}</a><a class="button button-outline" href="#/category/specialty-coffee">کشف طعم‌های جدید</a></div><div class="hero-note">دانه منتخب، عصاره‌گیری دقیق، لحظه‌ای برای شما</div></div></div></section>
  <div class="marquee">${(() => {
    const row = (hidden) =>
      categories
        .map(
          (c) =>
            `<a href="#/category/${encodeURIComponent(c.id)}" ${hidden ? 'tabindex="-1" aria-hidden="true"' : ""}>${escapeHTML(c.name)}</a>`,
        )
        .join("");
    return `<div>${row(false)}${row(true)}</div>`;
  })()}</div>
  <section class="section"><div class="container intro-grid"><div class="intro-copy reveal"><span class="eyebrow">روایت H&amp;O</span><h2>برای لحظه‌هایی که باید آهسته‌تر گذشت.</h2><p>از انتخاب دانه تا آخرین نقش روی فوم، هر جزئیات در H&amp;O با حوصله شکل می‌گیرد. ما قهوه را نه فقط به‌عنوان یک نوشیدنی، بلکه به‌عنوان فرصتی برای مکث، گفت‌وگو و کشف طعم می‌شناسیم.</p><a class="text-button" href="#/about">آشنایی با داستان ما ${icon(
    "arrow",
  )}</a></div><div class="intro-image reveal"><img src="${"images/latte-art.jpg"}" alt="دم‌آوری آرام قهوه تخصصی" loading="lazy"></div></div></section>
  <section class="section" style="background:#f7f2e9"><div class="container">${sectionHead(
    "پیشنهاد ویژه",
    "طعم‌هایی برای ساختن لحظه‌های به‌یادماندنی",
    "از عطر دل‌انگیز قهوه تا طعم بی‌نظیر شیرینی‌های تازه؛ اینجا هر انتخاب، شروع یک تجربه لذت‌بخش است.",
    { href: "#/menu", label: "تمام دسته‌ها" },
  )}<div class="category-grid">${shownCategories
    .map((item, index) => categoryCard(item, index))
    .join("")}</div></div></section>
  <section class="section"><div class="container">${sectionHead(
    "محبوب‌ترین انتخاب‌ها",
    "طعم‌هایی که همیشه طرفدار دارند",
    "از نوشیدنی‌های خاص و خوش‌عطر تا انتخاب‌های منحصربه‌فرد؛ محبوب‌ترین طعم‌ها برای لحظاتی که ارزش تکرار دارند.",
    { href: "#/menu", label: "دیدن منوی کامل" },
  )}${productGrid(best)}</div></section>
  <section class="offer-band"><div class="offer-content"><span class="eyebrow">پیشنهاد ویژه امروز</span><h2>لحظه‌ای برای خودتان، با طعمی فراموش‌نشدنی</h2><p>با استفاده از کد تخفیف COFFEE10، از ۱۰٪ تخفیف در سفارش خود لذت ببرید.</p><a class="button button-gold" href="#/menu">انتخاب قهوه ${icon(
    "arrow",
  )}</a></div></section>
  <section class="section" style="background:#f7f2e9"><div class="container">${sectionHead(
    "تازه‌های منو",
    "طعم‌های جدید، تجربه‌های تازه",
    "با انتخاب‌های تازه و ترکیب‌های متفاوت آشنا شوید؛ شاید طعم بعدیِ موردعلاقه‌تان همین‌جا منتظر شما باشد.",
    { href: "#/menu", label: "مشاهده محصولات تازه" },
  )}${productGrid(recent)}</div></section>
  ${
    viewed.length
      ? `<section class="section"><div class="container">${sectionHead(
          "ردپای آخرین بازدید",
          "ادامه کشف‌های قبلی",
          "آخرین محصولاتی که در همین مرورگر دیده‌اید.",
          { href: "#/menu", label: "رفتن به منو" },
        )}${productGrid(viewed)}</div></section>`
      : ""
  }
  <section class="split-feature"><div class="split-feature-media"><img src="${"images/pour-over.jpg"}" alt="عصاره‌گیری دستی قهوه تک‌خاستگاه" loading="lazy"></div><div class="split-feature-copy"><span class="eyebrow">قهوه تخصصی</span><h2>عطر و طعمی که از دل دانه‌ها آغاز می‌شود</h2><p>هر دانه داستان و شخصیت منحصربه‌فرد خودش را دارد. با انتخاب بهترین دانه‌ها و دم‌آوری اصولی، تجربه‌ای متفاوت از طعم واقعی قهوه را کشف کنید.</p><a class="text-button" href="#/category/specialty-coffee">کشف قهوه‌های تخصصی ${icon(
    "arrow",
  )}</a></div></section>
  <section class="section"><div class="container">${sectionHead(
    "گالری H&O",
    "جزئیاتی از یک قرار همیشگی",
    "نور گرم، سرامیک دست‌ساز و عطر قهوه تازه؛ تصویری از فضای ما.",
  )}<div class="gallery-grid">${gallery
    .map((src, i) => {
      const alt = [
        "فنجان قهوه دست‌ساز",
        "قهوه سرد",
        "شیرینی روز کافه",
        "قهوه تخصصی H&O",
        "دم‌آوری آرام قهوه تخصصی",
        "عصاره‌گیری دستی قهوه تک‌خاستگاه",
        "دم‌نوش تازه‌دم",
        "شکلات",
        "فنجان قهوه در فضای H&O",
        "فضای گرم H&O",
      ][i];
      return `<button type="button" class="gallery-item reveal" data-action="zoom" data-src="${src}" aria-label="${alt}"><img src="${src}" alt="${alt}" loading="lazy"></button>`;
    })
    .join("")}</div></div></section>
  <section class="section section-dark"><div class="container"><div class="quote-block reveal"><div class="quote-mark">“</div><blockquote>«عطر قهوه، مکثی کوتاه میان شلوغی روز است؛ همان لحظه‌ای که دوباره به خودمان می‌رسیم.»</blockquote><p>روایت یکی از مهمانان H&amp;O</p></div></div></section>
  <section class="closing-cta"><h2>طعم بعدی‌تان منتظر شماست.</h2><p>منوی کافه را ببینید و ترکیب دلخواهتان را پیدا کنید.</p><a class="button button-outline" href="#/menu">رفتن به منوی کافه ${icon(
    "arrow",
  )}</a></section>`;
}

function menuProducts() {
  let list = activeProducts();
  if (menuState.category !== "all")
    list = list.filter((product) => product.category === menuState.category);
  const query = menuState.query.trim().toLocaleLowerCase("fa");
  if (query)
    list = list.filter((product) =>
      `${product.name} ${product.description} ${
        categoryFor(product.category).name
      }`
        .toLocaleLowerCase("fa")
        .includes(query),
    );
  if (menuState.sort === "price-up")
    list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
  else if (menuState.sort === "price-down")
    list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
  else if (menuState.sort === "new")
    list.sort(
      (a, b) =>
        Number(b.isNew) - Number(a.isNew) || b.visualIndex - a.visualIndex,
    );
  else
    list.sort(
      (a, b) =>
        Number(b.popular) - Number(a.popular) ||
        Number(b.featured) - Number(a.featured),
    );
  return list;
}
function menuResults() {
  const list = menuProducts();
  const visible = list.slice(0, menuState.limit);
  return `<div class="results-meta"><span><strong>${faNumber(
    list.length,
  )}</strong> محصول در منوی کافه</span><span>${
    menuState.category === "all"
      ? "نمایش همه دسته‌ها"
      : escapeHTML(categoryFor(menuState.category).name)
  }</span></div>${productGrid(visible)}${
    list.length > visible.length
      ? `<div class="load-more-wrap"><button class="button button-soft" type="button" data-action="load-more">نمایش محصولات بیشتر (${faNumber(
          list.length - visible.length,
        )} محصول)</button></div>`
      : ""
  }`;
}
function menuPage() {
  return `${pageBanner(
    "منوی کافه",
    "از میان قهوه‌های تخصصی، نوشیدنی‌های سرد و گرم، دمنوش‌ها و شیرینی‌های روز انتخاب کنید.",
    null,
    "images/menu-banner.jpg",
  )}
  <section class="section" style="padding-top:60px"><div class="container"><div class="category-grid">${categories
    .map(categoryCard)
    .join("")}</div><div style="height:75px"></div><div>${sectionHead(
    "منوی کامل",
    "جست‌وجو و انتخاب آسان",
    "جست‌وجوی زنده، فیلتر دسته‌بندی و مرتب‌سازی قیمت برای انتخاب دقیق‌تر.",
  )}</div><div class="toolbar"><label class="field search-field">جست‌وجوی محصول<input id="menu-search" type="search" placeholder="نام قهوه، دمنوش یا شیرینی…" value="${escapeHTML(
    menuState.query,
  )}" autocomplete="off"></label><label class="field select-field">دسته‌بندی<select id="menu-category"><option value="all">همه دسته‌ها</option>${categories
    .map(
      (category) =>
        `<option value="${escapeHTML(category.id)}" ${
          menuState.category === category.id ? "selected" : ""
        }>${escapeHTML(category.name)}</option>`,
    )
    .join(
      "",
    )}</select></label><label class="field select-field">مرتب‌سازی<select id="menu-sort"><option value="popular" ${
    menuState.sort === "popular" ? "selected" : ""
  }>محبوبیت</option><option value="price-up" ${
    menuState.sort === "price-up" ? "selected" : ""
  }>قیمت: کم به زیاد</option><option value="price-down" ${
    menuState.sort === "price-down" ? "selected" : ""
  }>قیمت: زیاد به کم</option><option value="new" ${
    menuState.sort === "new" ? "selected" : ""
  }>تازه‌ترین‌ها</option></select></label></div><div id="menu-results">${menuResults()}</div></div></section>`;
}
function categoryPage(id) {
  const category = categories.find((item) => item.id === id);
  if (!category) return notFoundPage();
  const list = activeProducts().filter((product) => product.category === id);
  return `${pageBanner(
    category.name,
    category.description || `محصولات دسته ${category.name} در منوی H&O.`,
    { href: "#/menu", label: "منوی کافه" },
  )}<section class="section" style="padding-top:55px"><div class="container"><div class="about-story" style="grid-template-columns:.85fr 1.15fr;margin-bottom:56px"><div class="intro-image"><img src="${categoryImage(
    category,
    categories.indexOf(category),
  )}" alt="${escapeHTML(
    category.name,
  )}" loading="lazy"></div><div><span class="eyebrow">${faNumber(
    list.length,
  )} انتخاب</span><h2 style="margin:12px 0;font-size:clamp(25px,3vw,38px);font-weight:500">${escapeHTML(
    category.name,
  )}</h2><p style="color:var(--muted);font-size:14px;line-height:2">${escapeHTML(
    category.description || "انتخاب‌های تازه و روزانه کافه.",
  )}</p><label class="field search-field" style="max-width:390px;margin-top:20px">جست‌وجو در این دسته<input type="search" id="category-search" data-category="${escapeHTML(
    id,
  )}" placeholder="نام محصول…"></label></div></div><div class="results-meta"><span>همه محصولات این دسته</span><strong>${faNumber(
    list.length,
  )} محصول</strong></div><div id="category-results">${productGrid(
    list,
  )}</div></div></section>`;
}
function productPage(id) {
  const product = products.find(
    (item) => item.id === id && item.active !== false,
  );
  if (!product) return notFoundPage();
  const category = categoryFor(product.category);
  const liked = favoriteIds().includes(product.id);
  const stock = Number(product.stock) || 0;
  const related = activeProducts()
    .filter(
      (item) => item.category === product.category && item.id !== product.id,
    )
    .slice(0, 4);
  return `<section class="container"><div class="breadcrumbs" style="margin:28px 0 0;color:var(--muted)"><a href="#/">صفحه اصلی</a><span>/</span><a href="#/menu">منوی کافه</a><span>/</span><a href="#/category/${encodeURIComponent(
    category.id,
  )}">${escapeHTML(category.name)}</a><span>/</span><span>${escapeHTML(
    product.name,
  )}</span></div><div class="product-detail"><div class="detail-image"><img src="${productImage(
    product,
  )}" alt="${escapeHTML(
    product.name,
  )}"></div><div class="detail-copy"><span class="eyebrow">${escapeHTML(
    category.name,
  )}</span><h1>${escapeHTML(product.name)}</h1><p>${escapeHTML(
    product.description,
  )} در H&amp;O مواد اولیه با دقت انتخاب می‌شوند و هر سفارش با توجه به تازگی و تعادل طعم آماده می‌شود.</p><div class="detail-price">${money(
    effectivePrice(product),
  )}${
    product.discount ? `<del>${money(product.price)}</del>` : ""
  }</div><div class="detail-stock ${stock < 1 ? "out" : ""}">${
    stock > 0 ? `موجود در کافه · ${faNumber(stock)} عدد` : "در حال حاضر ناموجود"
  }</div><div class="detail-actions"><div class="quantity-control"><button type="button" data-action="product-qty-minus" aria-label="کم‌کردن تعداد">${icon(
    "minus",
  )}</button><input id="product-qty" type="number" value="1" min="1" max="${Math.max(
    1,
    stock,
  )}" aria-label="تعداد محصول"><button type="button" data-action="product-qty-plus" aria-label="زیادکردن تعداد">${icon(
    "plus",
  )}</button></div><button class="button button-gold" type="button" data-action="add-cart-quantity" data-id="${escapeHTML(
    product.id,
  )}" ${stock < 1 ? "disabled" : ""}>افزودن به سبد خرید ${icon(
    "bag",
  )}</button><button class="button button-soft" type="button" data-action="toggle-favorite" data-id="${escapeHTML(
    product.id,
  )}">${icon("heart")} ${
    liked ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
  }</button></div><div class="detail-meta"><span><strong>دسته‌بندی</strong><a href="#/category/${encodeURIComponent(
    category.id,
  )}">${escapeHTML(
    category.name,
  )}</a></span><span><strong>آماده‌سازی</strong>روزانه و پس از ثبت سفارش</span><span><strong>پرداخت</strong>سفارش نمایشی، بدون پرداخت واقعی</span></div></div></div></section>${
    related.length
      ? `<section class="related-section"><div class="container">${sectionHead(
          "همراه این انتخاب",
          "شاید این‌ها را هم دوست داشته باشید",
          "",
        )}${productGrid(related)}</div></section>`
      : ""
  }`;
}
function notFoundPage() {
  return `${pageBanner(
    "صفحه پیدا نشد",
    "نشانی موردنظر در این نسخه از H&O وجود ندارد.",
  )}<section class="section"><div class="container"><div class="empty-state"><h2>راه را گم کرده‌ایم؟</h2><p>به صفحه اصلی برگردید یا منوی کافه را ببینید.</p><a class="button button-gold" href="#/">بازگشت به صفحه اصلی</a></div></div></section>`;
}

function cartEntries() {
  return cart
    .map((line) => ({
      line,
      product: products.find((product) => product.id === line.productId),
    }))
    .filter((entry) => entry.product);
}
function cartTotals() {
  const subtotal = cartEntries().reduce(
    (sum, entry) => sum + effectivePrice(entry.product) * entry.line.qty,
    0,
  );
  const code = getRaw(STORE.coupon) || "";
  const discount = code === "HO10" ? Math.round(subtotal * 0.1) : 0;
  return { subtotal, discount, total: subtotal - discount, code };
}
function cartPage() {
  const entries = cartEntries();
  if (!entries.length)
    return `${pageBanner(
      "سبد خرید",
      "انتخاب‌های شما اینجا کنار هم قرار می‌گیرند.",
    )}<section class="section"><div class="container"><div class="empty-state">${icon(
      "bag",
    )}<h2>سبد خریدتان هنوز خالی است.</h2><p>از منوی H&amp;O محصول دلخواهتان را انتخاب کنید.</p><a class="button button-gold" href="#/menu">رفتن به منوی کافه</a></div></div></section>`;
  const totals = cartTotals();
  const user = currentUser();
  return `${pageBanner(
    "سبد خرید",
    "سفارش خود را مرور کنید؛ قیمت‌ها با آخرین اطلاعات منو محاسبه می‌شوند.",
  )}<section class="section" style="padding-top:52px"><div class="container"><div style="display:flex;justify-content:flex-end;margin-bottom:14px"><button class="text-button" type="button" data-action="empty-cart">${icon(
    "trash",
  )} خالی‌کردن سبد</button></div><div class="cart-layout"><div class="cart-list">${entries
    .map(
      ({ line, product }) =>
        `<article class="cart-row"><a href="#/product/${encodeURIComponent(
          product.id,
        )}"><img src="${productImage(product)}" alt="${escapeHTML(
          product.name,
        )}" loading="lazy"></a><div><h3><a href="#/product/${encodeURIComponent(
          product.id,
        )}">${escapeHTML(product.name)}</a></h3><p>${escapeHTML(
          categoryFor(product.category).name,
        )} · ${money(
          effectivePrice(product),
        )}</p><div class="cart-row-actions"><div class="quantity-control"><button type="button" data-action="cart-minus" data-id="${escapeHTML(
          product.id,
        )}" aria-label="کم‌کردن تعداد">${icon(
          "minus",
        )}</button><input type="number" value="${
          line.qty
        }" min="1" max="${Math.max(
          1,
          product.stock,
        )}" data-action="cart-quantity" data-id="${escapeHTML(
          product.id,
        )}" aria-label="تعداد"><button type="button" data-action="cart-plus" data-id="${escapeHTML(
          product.id,
        )}" aria-label="زیادکردن تعداد">${icon(
          "plus",
        )}</button></div><button class="remove-line" type="button" data-action="remove-cart" data-id="${escapeHTML(
          product.id,
        )}">${icon(
          "trash",
        )} حذف</button></div></div><span class="cart-line-price">${money(
          effectivePrice(product) * line.qty,
        )}</span></article>`,
    )
    .join(
      "",
    )}</div><aside class="cart-summary"><h2>خلاصه سفارش</h2><div class="summary-line"><span>جمع محصولات</span><strong>${money(
    totals.subtotal,
  )}</strong></div><div class="summary-line"><span>تخفیف</span><strong>${
    totals.discount ? `− ${money(totals.discount)}` : money(0)
  }</strong></div><div class="summary-line"><span>هزینه ارسال</span><strong>نمایشی</strong></div><div class="summary-line summary-total"><span>مبلغ قابل پرداخت</span><strong>${money(
    totals.total,
  )}</strong></div><form class="coupon-form" data-form="coupon"><label class="visually-hidden" for="coupon-code">کد تخفیف</label><input id="coupon-code" name="code" type="text" value="${escapeHTML(
    totals.code,
  )}" placeholder="کد تخفیف" autocomplete="off"><button class="button button-ink button-small" type="submit">اعمال</button></form>${
    totals.discount
      ? '<p class="stock-label">کد HO10 با موفقیت اعمال شد.</p>'
      : ""
  }<div class="checkout-box"><h3>ثبت سفارش نمایشی</h3><form data-form="checkout"><label class="field">نام و نام خانوادگی<input name="name" value="${escapeHTML(
    user?.name || "",
  )}" required placeholder="نام سفارش‌دهنده"></label><label class="field">شماره موبایل<input name="phone" value="${escapeHTML(
    user?.phone || "",
  )}" required inputmode="tel" pattern="[0-9۰-۹٠-٩]{11}" placeholder="۰۹۱۲۳۴۵۶۷۸۹"></label><button class="button button-gold button-block" type="submit">ثبت سفارش نمایشی</button><p class="demo-note">پرداختی انجام نمی‌شود. سفارش فقط در همین مرورگر ذخیره خواهد شد.</p></form></div></aside></div></div></section>`;
}
function authAside() {
  return `<aside class="auth-aside">${logoMark()}<h2>H&amp;O</h2><p>به جمع دوست‌داران قهوه خوش آمدید؛ حساب کاربری شما در همین مرورگر نگهداری می‌شود.</p></aside>`;
}
function loginPage() {
  return `${pageBanner(
    "ورود به حساب",
    "برای مشاهده سفارش‌ها و نگهداری انتخاب‌های شخصی وارد حساب خود شوید.",
  )}<div class="container"><div class="auth-wrap">${authAside()}<form class="auth-form" data-form="login"><h1>خوش برگشتید</h1><p>با شماره موبایل یا ایمیل خود وارد شوید.</p><label class="field">شماره موبایل یا ایمیل<input name="identity" required autocomplete="username" placeholder="موبایل یا ایمیل"></label><label class="field" style="margin-top:14px">رمز عبور<div class="password-wrap"><input name="password" type="password" required autocomplete="current-password" placeholder="رمز عبور"><button class="password-toggle" type="button" data-action="toggle-password" aria-label="نمایش رمز عبور">${icon(
    "eye",
  )}</button></div></label><button class="button button-gold button-block" style="margin-top:21px" type="submit">ورود به حساب</button><div class="form-note">حساب ندارید؟ <a href="#/register">ثبت‌نام کنید</a></div><p class="demo-note">ورود آزمایشی محلی است و جایگزین احراز هویت امن نیست.</p></form></div></div>`;
}
function registerPage() {
  return `${pageBanner(
    "ساخت حساب کاربری",
    "یک حساب آزمایشی بسازید تا سفارش‌ها و علاقه‌مندی‌ها در مرورگر ذخیره شوند.",
  )}<div class="container"><div class="auth-wrap">${authAside()}<form class="auth-form" data-form="register"><h1>به H&amp;O بپیوندید</h1><p>اطلاعات شما فقط در حافظه محلی همین مرورگر ذخیره می‌شود.</p><div class="form-grid"><label class="field field-full">نام و نام خانوادگی<input name="name" required minlength="3" autocomplete="name" placeholder="نام شما"></label><label class="field">شماره موبایل<input name="phone" required inputmode="tel" pattern="[0-9۰-۹٠-٩]{11}" autocomplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹"></label><label class="field">ایمیل<input name="email" type="email" required autocomplete="email" placeholder="name@example.com"></label><label class="field">رمز عبور<div class="password-wrap"><input name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="حداقل ۶ نویسه"><button class="password-toggle" type="button" data-action="toggle-password" aria-label="نمایش رمز عبور">${icon(
    "eye",
  )}</button></div></label><label class="field">تکرار رمز عبور<div class="password-wrap"><input name="confirm" type="password" required minlength="6" autocomplete="new-password" placeholder="تکرار رمز عبور"><button class="password-toggle" type="button" data-action="toggle-password" aria-label="نمایش رمز عبور">${icon(
    "eye",
  )}</button></div></label></div><button class="button button-gold button-block" style="margin-top:21px" type="submit">ساخت حساب</button><div class="form-note">قبلاً حساب ساخته‌اید؟ <a href="#/login">وارد شوید</a></div><p class="demo-note">از رمز عبور یکسان با حساب‌های واقعی خود استفاده نکنید.</p></form></div></div>`;
}
function orderRows(list) {
  if (!list.length)
    return '<tr><td colspan="5">هنوز سفارشی ثبت نشده است.</td></tr>';
  return list
    .map(
      (order) =>
        `<tr><td>${escapeHTML(order.id)}</td><td>${formatDate(
          order.createdAt,
        )}</td><td>${money(
          order.total,
        )}</td><td><span class="status ${statusClass(
          order.status,
        )}">${escapeHTML(
          order.status,
        )}</span></td><td><button class="text-button" type="button" data-action="show-order" data-id="${escapeHTML(
          order.id,
        )}">جزئیات</button></td></tr>`,
    )
    .join("");
}
function profileSidebar(user, active) {
  return `<aside class="profile-aside"><h2>${escapeHTML(
    user.name,
  )}</h2><p>${escapeHTML(user.email)}</p><nav class="profile-menu"><a class="${
    active === "profile" ? "active" : ""
  }" href="#/profile">اطلاعات من</a><a class="${
    active === "orders" ? "active" : ""
  }" href="#/orders">سفارش‌های من</a><a href="#/favorites">علاقه‌مندی‌ها</a><button type="button" data-action="logout">خروج از حساب</button></nav></aside>`;
}
function profilePage() {
  const user = currentUser();
  if (!user)
    return `${pageBanner(
      "حساب کاربری",
      "برای مشاهده اطلاعات شخصی و سفارش‌ها وارد حساب شوید.",
    )}<section class="section"><div class="container"><div class="empty-state"><h2>برای دیدن پروفایل وارد شوید.</h2><p>حساب آزمایشی شما در حافظه محلی مرورگر ذخیره می‌شود.</p><a class="button button-gold" href="#/login">ورود به حساب</a></div></div></section>`;
  const mine = orders
    .filter((order) => order.userId === user.id)
    .slice()
    .reverse();
  return `${pageBanner(
    "پروفایل من",
    "اطلاعات حساب، سفارش‌ها و انتخاب‌های ذخیره‌شده شما.",
  )}<section class="section" style="padding-top:50px"><div class="container profile-grid">${profileSidebar(
    user,
    "profile",
  )}<div><section class="profile-main"><h2>اطلاعات شخصی</h2><form data-form="profile"><div class="form-grid"><label class="field">نام و نام خانوادگی<input name="name" required value="${escapeHTML(
    user.name,
  )}"></label><label class="field">شماره موبایل<input name="phone" required inputmode="tel" pattern="[0-9۰-۹٠-٩]{11}" value="${escapeHTML(
    user.phone,
  )}"></label><label class="field field-full">ایمیل<input name="email" type="email" required value="${escapeHTML(
    user.email,
  )}"></label></div><button class="button button-gold button-small" style="margin-top:16px" type="submit">ذخیره تغییرات</button></form></section><section class="profile-main" style="margin-top:18px"><div class="section-head" style="margin-bottom:16px"><div><h2 style="margin:0">آخرین سفارش‌ها</h2></div><a class="text-button" href="#/orders">همه سفارش‌ها ${icon(
    "arrow",
  )}</a></div><div class="data-table-wrap"><table class="data-table"><thead><tr><th>شماره سفارش</th><th>تاریخ</th><th>مبلغ</th><th>وضعیت</th><th>جزئیات</th></tr></thead><tbody>${orderRows(
    mine.slice(-4).reverse(),
  )}</tbody></table></div></section></div></div></section>`;
}
function ordersPage() {
  const user = currentUser();
  if (!user)
    return `${pageBanner(
      "سفارش‌های من",
      "وضعیت و جزئیات سفارش‌های ثبت‌شده در همین مرورگر.",
    )}<section class="section"><div class="container"><div class="empty-state"><h2>برای دیدن سفارش‌ها وارد حساب شوید.</h2><a class="button button-gold" href="#/login">ورود به حساب</a></div></div></section>`;
  const mine = orders
    .filter((order) => order.userId === user.id)
    .slice()
    .reverse();
  return `${pageBanner(
    "سفارش‌های من",
    "سفارش‌های نمایشی شما و آخرین وضعیت آن‌ها.",
  )}<section class="section" style="padding-top:50px"><div class="container profile-grid">${profileSidebar(
    user,
    "orders",
  )}<div class="profile-main"><h2>تاریخچه سفارش</h2><div class="data-table-wrap"><table class="data-table"><thead><tr><th>شماره سفارش</th><th>تاریخ</th><th>مبلغ نهایی</th><th>وضعیت</th><th>جزئیات</th></tr></thead><tbody>${orderRows(
    mine,
  )}</tbody></table></div></div></div></section>`;
}
function favoritesPage() {
  const ids = favoriteIds();
  const list = ids
    .map((id) => products.find((product) => product.id === id))
    .filter((product) => product && product.active !== false);
  return `${pageBanner(
    "علاقه‌مندی‌ها",
    "محصولاتی که برای بازگشت بعدی در این مرورگر ذخیره کرده‌اید.",
  )}<section class="section" style="padding-top:52px"><div class="container">${
    list.length
      ? `<div class="results-meta"><span>انتخاب‌های ذخیره‌شده</span><strong>${faNumber(
          list.length,
        )} محصول</strong></div>${productGrid(list)}`
      : `<div class="empty-state">${icon(
          "heart",
        )}<h2>هنوز محصولی ذخیره نکرده‌اید.</h2><p>با لمس نشان قلب کنار هر محصول، آن را به این فهرست اضافه کنید.</p><a class="button button-gold" href="#/menu">کشف منوی کافه</a></div>`
  }</div></section>`;
}
function aboutPage() {
  const images = [
    "images/coffee-beans.jpg",
    "images/cafe-table.jpg",
    "images/pastries.jpg",
  ];
  return `${pageBanner(
    "داستان H&O",
    "خانه‌ای برای قهوه‌های دقیق، گفت‌وگوهای خوب و لحظه‌هایی که ارزش مکث دارند.",
  )}<section class="section"><div class="container about-story"><div><span class="eyebrow">درباره ما</span><h2>داستان ما از علاقه به قهوه شروع شد...</h2><p>ما حسین و امید هستیم؛ دو دوست با یک علاقه مشترک به دنیای قهوه.

  H&O حاصل علاقه، سلیقه و نگاه مشترک ما به قهوه است. تصمیم گرفتیم چیزی فراتر از یک کافه بسازیم؛ فضایی که در آن کیفیت، طعم و تجربه‌ای متفاوت در کنار هم قرار بگیرند.</p><p>برای ما قهوه فقط یک نوشیدنی نیست؛ ترکیبی از عطر، طعم، هنر و لحظه‌هایی است که ارزش تجربه کردن دارند. به همین دلیل، در H&O تلاش می‌کنیم هر فنجان با دقت، کیفیت و توجه به جزئیات آماده شود.

  هدف ما ساده است: ارائه قهوه‌ای باکیفیت، فضایی دلنشین و تجربه‌ای که دوست داشته باشید دوباره تکرارش کنید.</p></div><div class="intro-image"><img src="${
    images[0]
  }" alt="دم‌آوری قهوه در H&O" loading="lazy"></div></div></section><section class="section section-dark"><div class="container"><span class="eyebrow">ارزش‌های ما</span><h2 class="section-title">چیزی که H&O را می‌سازد، فقط قهوه نیست.</h2><div class="values-grid"><article class="value-item"><span>۰۱</span><h3>کیفیت، بدون مصالحه</h3><p>از انتخاب دانه‌های قهوه تا آماده‌سازی نهایی، کیفیت برای ما یک اصل است. به جزئیاتی اهمیت می‌دهیم که شاید کوچک به نظر برسند، اما تفاوت یک قهوه معمولی با یک تجربه خوب را رقم می‌زنند.</p></article><article class="value-item"><span>۰۲</span><h3>علاقه‌ای فراتر از یک فنجان</h3><p>ما به قهوه فقط به چشم یک محصول نگاه نمی‌کنیم. شناخت طعم‌ها، تجربه روش‌های مختلف دم‌آوری و یادگیری مداوم، بخشی از مسیری است که با علاقه دنبال می‌کنیم.</p></article><article class="value-item"><span>۰۳</span><h3>تجربه‌ای که به یاد می‌ماند</h3><p>هدف ما فقط سرو یک نوشیدنی نیست؛ می‌خواهیم هر بار که کسی H&O را انتخاب می‌کند، از کیفیت محصول تا نحوه ارائه آن، تجربه‌ای خوشایند و ارزشمند داشته باشد.</p></article></div></div></section><section class="section"><div class="container gallery-grid" style="grid-template-rows:230px"><div class="gallery-item"><img src="${
    images[1]
  }" alt="فنجان قهوه در فضای H&O" loading="lazy"></div><div class="gallery-item"><img src="${
    images[2]
  }" alt="شیرینی روز H&O" loading="lazy"></div><div class="gallery-item"><img src="${productArt(
    { id: "about-4", category: "tea-herbal", visualIndex: 433 },
  )}" alt="دم‌نوش تازه‌دم" loading="lazy"></div></div></section>`;
}
function contactPage() {
  return `${pageBanner(
    "تماس با ما",
    "برای پرسش، پیشنهاد یا گفت‌وگو درباره قهوه با ما در تماس باشید. اطلاعات این بخش نمونه است.",
  )}<section class="section" style="padding-top:55px"><div class="container contact-layout"><aside class="contact-info"><h2>راه‌های ارتباطی</h2><div class="contact-item"><strong>شماره تماس</strong><span>۰۹۱۵۲۴۴۲۵۲۳</span></div><div class="contact-item"><strong>نشانی</strong><span>مشهد، خیابان وکیل‌آباد، وکیل‌آباد ۱۰، کوچه لاله ۴، مجتمع جام جم، پلاک ۳۱۲</span></div><div class="contact-item"><strong>ساعت کاری نمونه</strong><span>هر روز، ساعت ۹ تا ۲۳</span></div><div class="contact-item"><strong>شبکه‌های اجتماعی</strong><span>اینستاگرام و تلگرام: شناسه نمایشی H&amp;O</span></div><div class="contact-map"><span>${icon(
    "pin",
  )}<br>نقشه نمایشی<br>نشانی واقعی در این نسخه ثبت نشده است.</span></div></aside><form class="contact-form" data-form="contact"><h2>برای ما پیام بگذارید</h2><label class="field">نام<input name="name" required placeholder="نام شما"></label><label class="field">ایمیل<input name="email" type="email" required placeholder="name@example.com"></label><label class="field">موضوع<input name="subject" required placeholder="موضوع پیام"></label><label class="field">متن پیام<textarea name="body" required minlength="8" placeholder="چطور می‌توانیم کمک کنیم؟"></textarea></label><button class="button button-gold" type="submit">ذخیره و ارسال${icon(
    "arrow",
  )}</button></form></div></section>`;
}
