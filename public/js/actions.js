"use strict";

function saveCart() {
  writeStore(STORE.cart, cart);
}
function addToCart(id, amount = 1) {
  const product = products.find(
    (item) => item.id === id && item.active !== false,
  );
  if (!product) return toast("این محصول در منو موجود نیست.", "error");
  if (Number(product.stock) < 1)
    return toast("این محصول فعلاً ناموجود است.", "error");
  const quantity = Math.max(1, Math.floor(Number(amount) || 1));
  const existing = cart.find((item) => item.productId === id);
  const nextQty = Math.min(
    Number(product.stock),
    (existing?.qty || 0) + quantity,
  );
  if (existing) existing.qty = nextQty;
  else cart.push({ productId: id, qty: nextQty });
  saveCart();
  rerenderKeepingScroll();
  celebrate("add-cart", id);
  toast(`${product.name} به سبد خرید اضافه شد.`);
}
function setCartQuantity(id, quantity, quiet = false) {
  const product = products.find((item) => item.id === id);
  const line = cart.find((item) => item.productId === id);
  if (!line || !product) return;
  if (Number(product.stock) < 1) return removeFromCart(id);
  const value = Math.max(
    1,
    Math.min(Number(product.stock), Math.floor(Number(quantity) || 1)),
  );
  line.qty = value;
  saveCart();
  if (!quiet) rerenderKeepingScroll();
}
function removeFromCart(id) {
  cart = cart.filter((item) => item.productId !== id);
  saveCart();
  rerenderKeepingScroll();
  toast("محصول از سبد خرید حذف شد.");
}
function toggleFavorite(id) {
  const list = favoriteIds();
  const exists = list.includes(id);
  const updated = exists ? list.filter((item) => item !== id) : [id, ...list];
  writeStore(favoritesKey(), updated);
  rerenderKeepingScroll();
  celebrate("toggle-favorite", id);
  toast(exists ? "از علاقه‌مندی‌ها حذف شد." : "به علاقه‌مندی‌ها اضافه شد.");
}
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.name) return resolve("");
    if (!file.type || !file.type.startsWith("image/"))
      return reject(new Error("فقط فایل تصویر قابل انتخاب است."));
    if (file.size > 2_500_000)
      return reject(new Error("حجم تصویر باید کمتر از ۲٫۵ مگابایت باشد."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("خواندن تصویر انجام نشد."));
    reader.readAsDataURL(file);
  });
}
let modalOpener = null;
function closeModal() {
  const backdrop = document.querySelector(".modal-backdrop:not(.closing)");
  if (!backdrop) return;
  backdrop.classList.add("closing");
  window.setTimeout(() => backdrop.remove(), reducedMotion.matches ? 0 : 230);
  document.body.style.overflow = "";
  if (modalOpener?.isConnected) modalOpener.focus({ preventScroll: true });
}
function showModal(content) {
  if (!document.querySelector(".modal-backdrop:not(.closing)"))
    modalOpener = document.activeElement;
  document.body.style.overflow = "hidden";
  document.getElementById("modal-root").innerHTML =
    `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal-box" role="dialog" aria-modal="true">${content}<button class="modal-close" type="button" data-action="close-modal" aria-label="بستن">${icon(
      "close",
    )}</button></section></div>`;
  document.querySelector(".modal-close").focus({ preventScroll: true });
}
function showOrder(id, title = "جزئیات سفارش") {
  const order = orders.find((item) => item.id === id);
  if (!order) return toast("سفارش پیدا نشد.", "error");
  const items = order.items || [];
  const itemList = items
    .map(
      (item) =>
        `<div class="modal-order-item"><span>${escapeHTML(
          item.name,
        )} × ${faNumber(item.qty)}</span><strong>${money(
          item.price * item.qty,
        )}</strong></div>`,
    )
    .join("");
  showModal(
    `<h2>${escapeHTML(title)} · ${escapeHTML(
      order.id,
    )}</h2><p class="demo-note">${formatDate(order.createdAt)} · ${escapeHTML(
      order.status,
    )}</p><p><strong>مشتری:</strong> ${escapeHTML(
      order.customer?.name || "مهمان",
    )} | <strong>موبایل:</strong> ${escapeHTML(
      order.customer?.phone || "—",
    )}</p><div class="modal-order-items">${
      itemList || "<p>جزئیاتی ثبت نشده است.</p>"
    }</div><div class="summary-line"><span>جمع محصولات</span><strong>${money(
      order.subtotal,
    )}</strong></div><div class="summary-line"><span>تخفیف</span><strong>${money(
      order.discount || 0,
    )}</strong></div><div class="summary-line summary-total"><span>مبلغ نهایی</span><strong>${money(
      order.total,
    )}</strong></div>`,
  );
}
function showUserOrders(id) {
  const user = users.find((item) => item.id === id);
  if (!user) return;
  const list = orders
    .filter((order) => order.userId === id)
    .slice()
    .reverse();
  showModal(
    `<h2>سفارش‌های ${escapeHTML(
      user.name,
    )}</h2><p class="demo-note">${escapeHTML(user.phone)} · ${escapeHTML(
      user.email,
    )}</p><div class="data-table-wrap"><table class="data-table"><thead><tr><th>شماره</th><th>تاریخ</th><th>مبلغ</th><th>وضعیت</th><th>جزئیات</th></tr></thead><tbody>${
      list.length
        ? list
            .map(
              (order) =>
                `<tr><td>${escapeHTML(order.id)}</td><td>${formatDate(
                  order.createdAt,
                )}</td><td>${money(order.total)}</td><td>${escapeHTML(
                  order.status,
                )}</td><td><button class="text-button" type="button" data-action="show-order" data-id="${escapeHTML(
                  order.id,
                )}">بازکردن</button></td></tr>`,
            )
            .join("")
        : '<tr><td colspan="5">این کاربر سفارشی ندارد.</td></tr>'
    }</tbody></table></div>`,
  );
}
function filterAdminRows(inputId, rowSelector) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const query = input.value.trim().toLocaleLowerCase("fa");
  document.querySelectorAll(rowSelector).forEach((row) => {
    row.hidden = !row.dataset.search.includes(query);
  });
}
function updateMenuResults() {
  const results = document.getElementById("menu-results");
  if (results) results.innerHTML = menuResults();
  revealElements();
}
function updateCategoryResults(input) {
  const id = input.dataset.category;
  const query = input.value.trim().toLocaleLowerCase("fa");
  const list = activeProducts().filter(
    (product) =>
      product.category === id &&
      `${product.name} ${product.description}`
        .toLocaleLowerCase("fa")
        .includes(query),
  );
  const results = document.getElementById("category-results");
  if (results) results.innerHTML = productGrid(list);
  revealElements();
}
