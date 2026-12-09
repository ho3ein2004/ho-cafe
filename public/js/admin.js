"use strict";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
}
function statusClass(status) {
  if (status === "تکمیل شده" || status === "آماده تحویل") return "success";
  if (status === "لغو شده") return "danger";
  if (status === "در حال آماده‌سازی" || status === "تأیید شده") return "info";
  return "";
}
function adminTopbar() {
  return `<header class="admin-topbar">${brand()}<div class="admin-top-actions"><span>پنل مدیریت نمایشی</span><a href="#/">بازگشت به فروشگاه</a></div></header>`;
}
function adminLoginPage() {
  return `<div class="admin-page">${adminTopbar()}<main class="admin-login"><form class="admin-login-card" data-form="admin-login">${logoMark()}<h1>ورود مدیر</h1><p>پنل محلی H&amp;O برای مدیریت محتوای همین مرورگر.</p><label class="field">نام کاربری<input name="username" required autocomplete="username" placeholder="نام کاربری"></label><label class="field">رمز عبور<input name="password" required type="password" autocomplete="current-password" placeholder="رمز عبور"></label><button class="button button-gold button-block" type="submit">ورود به پنل</button><p class="demo-note">اطلاعات آزمایشی: admin / admin123</p></form></main></div>`;
}
function adminNav(route) {
  const links = [
    ["dashboard", "داشبورد", "dashboard"],
    ["products", "مدیریت محصولات", "box"],
    ["categories", "مدیریت دسته‌بندی‌ها", "layers"],
    ["orders", "مدیریت سفارش‌ها", "orders"],
    ["users", "مدیریت کاربران", "users"],
  ];
  return `<aside class="admin-sidebar"><p class="admin-sidebar-label">مدیریت کافه</p><nav class="admin-nav">${links
    .map(
      ([id, label, iconName]) =>
        `<a class="${
          route === id ? "active" : ""
        }" href="#/admin/${id}">${icon(iconName)}${label}</a>`,
    )
    .join("")}<button type="button" data-action="admin-logout">${icon(
    "logout",
  )}خروج از مدیریت</button></nav></aside>`;
}
function adminShell(route, content) {
  return `<div class="admin-page">${adminTopbar()}<div class="admin-layout">${adminNav(
    route,
  )}<main class="admin-main">${content}</main></div></div>`;
}
function adminHeading(title, description, action = "") {
  return `<div class="admin-heading"><div><h1>${escapeHTML(
    title,
  )}</h1><p>${escapeHTML(description)}</p></div>${action}</div>`;
}
function adminDashboard() {
  const totalSales = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0,
  );
  const outOfStock = products.filter(
    (product) => Number(product.stock) < 1,
  ).length;
  const max = Math.max(
    55,
    ...[38, 54, 45, 72, 63, 89, 76, 95, 68, 83, 77, 100],
  );
  const months = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
  ];
  const bars = [38, 54, 45, 72, 63, 89, 76, 95, 68, 83, 77, 100];
  const latest = orders.slice().reverse().slice(0, 5);
  return `${adminHeading(
    "داشبورد",
    "نمای کلی از وضعیت فروشگاه آزمایشی H&O.",
  )}<div class="stats-grid"><article class="stat-box"><span>کل محصولات فعال</span><strong>${faNumber(
    activeProducts().length,
  )}</strong><small>محصول در منوی کافه</small></article><article class="stat-box"><span>دسته‌بندی‌ها</span><strong>${faNumber(
    categories.length,
  )}</strong><small>دسته فعال</small></article><article class="stat-box"><span>کاربران ثبت‌نامی</span><strong>${faNumber(
    users.length,
  )}</strong><small>ذخیره‌شده در این مرورگر</small></article><article class="stat-box"><span>سفارش‌های ثبت‌شده</span><strong>${faNumber(
    orders.length,
  )}</strong><small>مجموع فروش ${money(
    totalSales,
  )}</small></article></div><div class="stats-grid"><article class="stat-box"><span>محصولات ناموجود</span><strong>${faNumber(
    outOfStock,
  )}</strong><small>نیازمند بررسی موجودی</small></article><article class="stat-box"><span>مجموع فروش آزمایشی</span><strong style="font-size:20px">${money(
    totalSales,
  )}</strong><small>بر مبنای سفارش‌های همین مرورگر</small></article><article class="stat-box"><span>فروش امروز</span><strong>${money(
    orders
      .filter(
        (order) =>
          new Date(order.createdAt).toDateString() ===
          new Date().toDateString(),
      )
      .reduce((sum, order) => sum + order.total, 0),
  )}</strong><small>مقدار واقعی در این نسخه</small></article><article class="stat-box"><span>فروش ماه جاری</span><strong>${money(
    orders
      .filter(
        (order) =>
          new Date(order.createdAt).getMonth() === new Date().getMonth(),
      )
      .reduce((sum, order) => sum + order.total, 0),
  )}</strong><small>نمودار زیر صرفاً نمونه است</small></article></div><div class="admin-dashboard-grid"><section class="admin-panel"><h2>روند فروش نمونه</h2><div class="sales-chart" aria-label="نمودار نمونه فروش">${bars
    .map(
      (value, index) =>
        `<div class="chart-col"><div class="chart-bar" style="height:${Math.round(
          (value / max) * 82,
        )}%"></div><span>${months[index]}</span></div>`,
    )
    .join(
      "",
    )}</div><p class="demo-note">نمودار ماهانه نمایشی است و به داده بیرونی متصل نیست.</p></section><section class="admin-panel"><h2>آخرین سفارش‌ها</h2><div class="data-table-wrap"><table class="data-table"><thead><tr><th>شماره</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th></tr></thead><tbody>${
    latest.length
      ? latest
          .map(
            (order) =>
              `<tr><td><button class="text-button" type="button" data-action="show-order" data-id="${escapeHTML(
                order.id,
              )}">${escapeHTML(order.id)}</button></td><td>${escapeHTML(
                order.customer?.name || "مهمان",
              )}</td><td>${money(
                order.total,
              )}</td><td><span class="status ${statusClass(
                order.status,
              )}">${escapeHTML(order.status)}</span></td></tr>`,
          )
          .join("")
      : '<tr><td colspan="4">هنوز سفارشی ثبت نشده است.</td></tr>'
  }</tbody></table></div></section></div>`;
}
function productAdminForm() {
  const product = products.find((item) => item.id === editingProductId) || null;
  const title = product ? "ویرایش محصول" : "افزودن محصول تازه";
  return `<section class="form-panel"><h2>${title}</h2><form data-form="admin-product"><input type="hidden" name="id" value="${escapeHTML(
    product?.id || "",
  )}"><div class="form-grid"><label class="field">نام محصول<input name="name" required value="${escapeHTML(
    product?.name || "",
  )}" placeholder="مثلاً لاته عسل"></label><label class="field">دسته‌بندی<select name="category" required>${categories
    .map(
      (category) =>
        `<option value="${escapeHTML(category.id)}" ${
          product?.category === category.id ? "selected" : ""
        }>${escapeHTML(category.name)}</option>`,
    )
    .join(
      "",
    )}</select></label><label class="field">قیمت به تومان<input name="price" type="number" min="1000" step="1000" required value="${
    product?.price ?? ""
  }" placeholder="۱۸۰۰۰۰"></label><label class="field">موجودی<input name="stock" type="number" min="0" step="1" required value="${
    product?.stock ?? 10
  }"></label><label class="field">درصد تخفیف<input name="discount" type="number" min="0" max="80" step="1" value="${
    product?.discount || 0
  }"></label><label class="field">تصویر محصول<input name="image" type="file" accept="image/*"><small class="demo-note">تصویر انتخابی داخل مرورگر ذخیره می‌شود؛ در غیر این صورت تصویر SVG اختصاصی ساخته می‌شود.</small></label><label class="field field-full">توضیحات<textarea name="description" required minlength="8" placeholder="توضیح کوتاه و دقیق محصول">${escapeHTML(
    product?.description || "",
  )}</textarea></label><label class="field field-full" style="display:flex;align-items:center;gap:10px"><input name="active" type="checkbox" ${
    product?.active === false ? "" : "checked"
  } style="width:17px;min-height:17px"> نمایش محصول در سایت</label></div><div class="form-actions"><button class="button button-gold button-small" type="submit">${
    product ? "ذخیره تغییرات" : "افزودن محصول"
  }</button>${
    product
      ? '<button class="button button-soft button-small" type="button" data-action="cancel-product-edit">لغو ویرایش</button>'
      : ""
  }</div></form></section>`;
}
function adminProductsPage() {
  const rows = products
    .map(
      (product) =>
        `<tr data-product-row data-search="${escapeHTML(
          `${product.name} ${
            categoryFor(product.category).name
          }`.toLocaleLowerCase("fa"),
        )}"><td><img class="admin-product-thumb" src="${
          product.image || productArt(product)
        }" alt=""></td><td>${escapeHTML(product.name)}</td><td>${escapeHTML(
          categoryFor(product.category).name,
        )}</td><td>${money(effectivePrice(product))}</td><td>${faNumber(
          product.stock,
        )}</td><td><span class="status ${
          product.active === false
            ? "danger"
            : product.stock < 1
              ? ""
              : "success"
        }">${
          product.active === false
            ? "غیرفعال"
            : product.stock < 1
              ? "ناموجود"
              : "فعال"
        }</span></td><td><div class="table-actions"><button class="table-button" type="button" data-action="edit-product" data-id="${escapeHTML(
          product.id,
        )}" aria-label="ویرایش">${icon(
          "edit",
        )}</button><button class="table-button danger" type="button" data-action="delete-product" data-id="${escapeHTML(
          product.id,
        )}" aria-label="حذف">${icon("trash")}</button></div></td></tr>`,
    )
    .join("");
  return `${adminHeading(
    "مدیریت محصولات",
    `${faNumber(
      products.length,
    )} محصول در کاتالوگ؛ تغییرات مستقیم در فروشگاه نمایش داده می‌شوند.`,
  )}${productAdminForm()}<div class="admin-search"><label class="field">جست‌وجوی محصول<input id="admin-product-search" type="search" placeholder="نام محصول یا دسته‌بندی"></label></div><div class="data-table-wrap"><table class="data-table"><thead><tr><th>تصویر</th><th>محصول</th><th>دسته</th><th>قیمت</th><th>موجودی</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody id="admin-product-rows">${rows}</tbody></table></div>`;
}
function categoryAdminForm() {
  const category =
    categories.find((item) => item.id === editingCategoryId) || null;
  return `<section class="form-panel"><h2>${
    category ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"
  }</h2><form data-form="admin-category"><input type="hidden" name="id" value="${escapeHTML(
    category?.id || "",
  )}"><div class="form-grid"><label class="field">نام دسته‌بندی<input name="name" required value="${escapeHTML(
    category?.name || "",
  )}" placeholder="نام فارسی دسته"></label><label class="field">ترتیب نمایش<input name="order" type="number" min="0" step="1" value="${
    category ? categories.indexOf(category) : categories.length
  }"></label><label class="field field-full">توضیح کوتاه<textarea name="description" required minlength="5">${escapeHTML(
    category?.description || "",
  )}</textarea></label><label class="field field-full">تصویر دسته‌بندی<input name="image" type="file" accept="image/*"><small class="demo-note">تصویر انتخابی محلی است؛ بدون تصویر، اثر SVG داخلی نمایش داده می‌شود.</small></label></div><div class="form-actions"><button class="button button-gold button-small" type="submit">${
    category ? "ذخیره دسته‌بندی" : "افزودن دسته‌بندی"
  }</button>${
    category
      ? '<button class="button button-soft button-small" type="button" data-action="cancel-category-edit">لغو ویرایش</button>'
      : ""
  }</div></form></section>`;
}
function adminCategoriesPage() {
  const rows = categories
    .map(
      (category, index) =>
        `<tr><td><img class="admin-product-thumb" src="${categoryImage(
          category,
          index,
        )}" alt=""></td><td>${escapeHTML(category.name)}</td><td>${faNumber(
          products.filter((product) => product.category === category.id).length,
        )}</td><td>${faNumber(index + 1)}</td><td>${escapeHTML(
          category.description || "",
        )}</td><td><div class="table-actions"><button class="table-button" type="button" data-action="edit-category" data-id="${escapeHTML(
          category.id,
        )}" aria-label="ویرایش">${icon(
          "edit",
        )}</button><button class="table-button danger" type="button" data-action="delete-category" data-id="${escapeHTML(
          category.id,
        )}" aria-label="حذف">${icon("trash")}</button></div></td></tr>`,
    )
    .join("");
  return `${adminHeading(
    "مدیریت دسته‌بندی‌ها",
    "نام، توضیح، تصویر و ترتیب دسته‌های منوی کافه را مدیریت کنید.",
  )}${categoryAdminForm()}<div class="data-table-wrap"><table class="data-table"><thead><tr><th>تصویر</th><th>دسته‌بندی</th><th>محصولات</th><th>ترتیب</th><th>توضیح</th><th>عملیات</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function adminOrdersPage() {
  const rows = orders
    .slice()
    .reverse()
    .map(
      (order) =>
        `<tr><td>${escapeHTML(order.id)}</td><td>${escapeHTML(
          order.customer?.name || "مهمان",
        )}</td><td>${escapeHTML(
          order.customer?.phone || "—",
        )}</td><td>${money(order.total)}</td><td>${formatDate(
          order.createdAt,
        )}</td><td><select class="input-control" style="min-height:34px;padding:5px 8px;font-size:10px" data-action="order-status" data-id="${escapeHTML(
          order.id,
        )}" aria-label="وضعیت سفارش">${orderStatuses
          .map(
            (status) =>
              `<option value="${escapeHTML(status)}" ${
                order.status === status ? "selected" : ""
              }>${escapeHTML(status)}</option>`,
          )
          .join(
            "",
          )}</select></td><td><button class="text-button" type="button" data-action="show-order" data-id="${escapeHTML(
          order.id,
        )}">جزئیات</button></td></tr>`,
    )
    .join("");
  return `${adminHeading(
    "مدیریت سفارش‌ها",
    `${faNumber(orders.length)} سفارش ثبت‌شده در این مرورگر.`,
  )}<div class="data-table-wrap"><table class="data-table"><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>موبایل</th><th>مبلغ نهایی</th><th>تاریخ</th><th>وضعیت</th><th>جزئیات</th></tr></thead><tbody>${
    rows || '<tr><td colspan="7">سفارشی برای نمایش وجود ندارد.</td></tr>'
  }</tbody></table></div>`;
}
function adminUsersPage() {
  const rows = users
    .map(
      (user) =>
        `<tr data-user-row data-search="${escapeHTML(
          `${user.name} ${user.phone} ${user.email}`.toLocaleLowerCase("fa"),
        )}"><td>${escapeHTML(user.name)}</td><td>${escapeHTML(
          user.phone,
        )}</td><td>${escapeHTML(user.email)}</td><td>${faNumber(
          orders.filter((order) => order.userId === user.id).length,
        )}</td><td>${formatDate(
          user.createdAt,
        )}</td><td><button class="text-button" type="button" data-action="user-orders" data-id="${escapeHTML(
          user.id,
        )}">مشاهده سفارش‌ها</button></td></tr>`,
    )
    .join("");
  return `${adminHeading(
    "مدیریت کاربران",
    `${faNumber(users.length)} حساب نمایشی ثبت‌شده.`,
  )}<div class="admin-search"><label class="field">جست‌وجوی کاربر<input id="admin-user-search" type="search" placeholder="نام، شماره موبایل یا ایمیل"></label></div><div class="data-table-wrap"><table class="data-table"><thead><tr><th>نام</th><th>موبایل</th><th>ایمیل</th><th>سفارش‌ها</th><th>تاریخ عضویت</th><th>عملیات</th></tr></thead><tbody id="admin-user-rows">${
    rows || '<tr><td colspan="6">کاربری هنوز ثبت‌نام نکرده است.</td></tr>'
  }</tbody></table></div>`;
}
function adminPage(route) {
  if (!isAdmin || route === "admin/login") return adminLoginPage();
  const view = route.split("/")[1] || "dashboard";
  const content =
    view === "products"
      ? adminProductsPage()
      : view === "categories"
        ? adminCategoriesPage()
        : view === "orders"
          ? adminOrdersPage()
          : view === "users"
            ? adminUsersPage()
            : adminDashboard();
  return adminShell(view, content);
}
