"use strict";

function onInput(event) {
  const target = event.target;
  if (target.id === "menu-search") {
    menuState.query = target.value;
    menuState.limit = 24;
    updateMenuResults();
  } else if (target.id === "category-search") updateCategoryResults(target);
  else if (target.id === "admin-product-search")
    filterAdminRows("admin-product-search", "[data-product-row]");
  else if (target.id === "admin-user-search")
    filterAdminRows("admin-user-search", "[data-user-row]");
}
function onChange(event) {
  const target = event.target;
  if (target.id === "menu-category") {
    menuState.category = target.value;
    menuState.limit = 24;
    updateMenuResults();
  } else if (target.id === "menu-sort") {
    menuState.sort = target.value;
    updateMenuResults();
  } else if (target.matches('[data-action="cart-quantity"]')) {
    setCartQuantity(target.dataset.id, normalizeDigits(target.value));
  } else if (target.matches('[data-action="order-status"]')) {
    const order = orders.find((item) => item.id === target.dataset.id);
    if (order) {
      const previous = order.status;
      const next = target.value;
      api(`/admin/orders/${encodeURIComponent(order.id)}/status`, {
        method: "PUT",
        body: { status: next },
      })
        .then(() => {
          order.status = next;
          toast("وضعیت سفارش به‌روزرسانی شد.");
        })
        .catch((error) => {
          target.value = previous;
          toast(error.message, "error");
        });
    }
  }
}
function onClick(event) {
  const link = event.target.closest('a[href^="#/"]');
  if (link) setMenu(false);
  else if (!event.target.closest(".site-header")) setMenu(false);
  if (link || !event.target.closest(".nav-item")) setDropdown(false);
  if (event.target.matches(".site-header")) setMenu(false);
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;
  const id = control.dataset.id;
  if (action === "zoom") {
    showModal(
      `<img class="zoomed" src="${control.dataset.src}" alt="${control.getAttribute("aria-label")}">`,
    );
  } else if (action === "toggle-menu") {
    setMenu(!document.getElementById("main-nav")?.classList.contains("open"));
  } else if (action === "toggle-dropdown") {
    setDropdown(control.getAttribute("aria-expanded") !== "true");
  } else if (action === "add-cart") addToCart(id, 1);
  else if (action === "add-cart-quantity")
    addToCart(id, document.getElementById("product-qty")?.value || 1);
  else if (action === "toggle-favorite") toggleFavorite(id);
  else if (action === "cart-plus") {
    const line = cart.find((item) => item.productId === id);
    if (line) setCartQuantity(id, line.qty + 1);
  } else if (action === "cart-minus") {
    const line = cart.find((item) => item.productId === id);
    if (line && line.qty > 1) setCartQuantity(id, line.qty - 1);
  } else if (action === "remove-cart") removeFromCart(id);
  else if (action === "empty-cart") {
    if (cart.length && window.confirm("سبد خرید خالی شود؟")) {
      cart = [];
      saveCart();
      removeRaw(STORE.coupon);
      rerenderKeepingScroll();
      toast("سبد خرید خالی شد.");
    }
  } else if (action === "load-more") {
    menuState.limit += 24;
    updateMenuResults();
  } else if (action === "product-qty-minus" || action === "product-qty-plus") {
    const input = document.getElementById("product-qty");
    if (input) {
      input.classList.remove("tick");
      void input.offsetWidth;
      input.classList.add("tick");
      input.value = Math.max(
        1,
        Math.min(
          Number(input.max) || 99,
          Number(input.value || 1) + (action.endsWith("plus") ? 1 : -1),
        ),
      );
    }
  } else if (action === "toggle-password") {
    // داخل <label> هستیم؛ فقط همین فیلد تغییر می‌کند
    const input = control.parentElement.querySelector("input");
    if (input) {
      input.type = input.type === "password" ? "text" : "password";
      control.setAttribute("aria-pressed", String(input.type === "text"));
    }
  } else if (action === "logout") {
    api("/auth/logout", { method: "POST", body: {} })
      .then(refreshData)
      .catch(() => {})
      .then(() => {
        navigate("home");
        toast("از حساب کاربری خارج شدید.");
      });
  } else if (action === "admin-logout") {
    api("/admin/logout", { method: "POST", body: {} })
      .then(refreshData)
      .catch(() => {})
      .then(() => {
        navigate("admin");
        toast("از پنل مدیریت خارج شدید.");
      });
  } else if (action === "edit-product") {
    editingProductId = id;
    renderApp();
    instantScroll(0);
  } else if (action === "cancel-product-edit") {
    editingProductId = null;
    renderApp();
  } else if (action === "delete-product") deleteProduct(id);
  else if (action === "edit-category") {
    editingCategoryId = id;
    renderApp();
    instantScroll(0);
  } else if (action === "cancel-category-edit") {
    editingCategoryId = null;
    renderApp();
  } else if (action === "delete-category") deleteCategory(id);
  else if (action === "show-order") showOrder(id);
  else if (action === "user-orders") showUserOrders(id);
  else if (action === "close-modal") closeModal();
  else if (action === "backdrop-close" && event.target === control)
    closeModal();
}
async function deleteProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product || !window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
  try {
    await api(`/admin/products/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch (error) {
    return toast(error.message, "error");
  }
  products = products.filter((item) => item.id !== id);
  cart = cart.filter((item) => item.productId !== id);
  saveCart();
  try {
    const keys = Array.from({ length: localStorage.length }, (_, index) =>
      localStorage.key(index),
    ).filter(Boolean);
    keys
      .filter((key) => key.startsWith(STORE.favorites))
      .forEach((key) => {
        const values = readStore(key, []);
        writeStore(
          key,
          values.filter((item) => item !== id),
        );
      });
  } catch (error) {
    /* Product deletion still succeeds if storage access is restricted. */
  }
  editingProductId = null;
  renderApp();
  toast("محصول حذف شد.");
}
async function deleteCategory(id) {
  const category = categories.find((item) => item.id === id);
  if (!category) return;
  if (products.some((product) => product.category === id))
    return toast(
      "ابتدا محصولات این دسته را به دسته دیگری منتقل یا حذف کنید.",
      "error",
    );
  if (!window.confirm(`دسته «${category.name}» حذف شود؟`)) return;
  try {
    const result = await api(`/admin/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    categories = result.categories;
  } catch (error) {
    return toast(error.message, "error");
  }
  renderApp();
  toast("دسته‌بندی حذف شد.");
}

async function onSubmit(event) {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const type = form.dataset.form;
  const data = new FormData(form);
  if (type === "login") {
    try {
      const result = await api("/auth/login", {
        method: "POST",
        body: {
          identity: String(data.get("identity") || ""),
          password: String(data.get("password") || ""),
        },
      });
      await refreshData();
      toast(`خوش آمدید، ${result.user.name}.`);
    } catch (error) {
      return toast(error.message, "error");
    }
    navigate("profile");
  } else if (type === "register") {
    const phone = normalizeDigits(data.get("phone")).trim();
    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirm") || "");
    if (!/^09\d{9}$/.test(phone))
      return toast(
        "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم داشته باشد.",
        "error",
      );
    if (password.length < 6)
      return toast("رمز عبور باید دست‌کم ۶ نویسه داشته باشد.", "error");
    if (password !== confirmPassword)
      return toast("تکرار رمز عبور با رمز اصلی یکسان نیست.", "error");
    try {
      await api("/auth/register", {
        method: "POST",
        body: {
          name: String(data.get("name") || "").trim(),
          phone,
          email: String(data.get("email") || "").trim(),
          password,
          confirm: confirmPassword,
        },
      });
      await refreshData();
      toast("حساب کاربری با موفقیت ساخته شد.");
    } catch (error) {
      return toast(error.message, "error");
    }
    navigate("profile");
  } else if (type === "profile") {
    const user = currentUser();
    if (!user) return navigate("login");
    const phone = normalizeDigits(data.get("phone")).trim();
    if (!/^09\d{9}$/.test(phone))
      return toast("شماره موبایل معتبر وارد کنید.", "error");
    try {
      await api("/auth/profile", {
        method: "PUT",
        body: {
          name: String(data.get("name") || "").trim(),
          phone,
          email: String(data.get("email") || "").trim(),
        },
      });
      await refreshData();
    } catch (error) {
      return toast(error.message, "error");
    }
    renderApp();
    toast("اطلاعات پروفایل ذخیره شد.");
  } else if (type === "contact") {
    try {
      await api("/messages", {
        method: "POST",
        body: {
          name: String(data.get("name")).trim(),
          email: String(data.get("email")).trim(),
          subject: String(data.get("subject")).trim(),
          body: String(data.get("body")).trim(),
        },
      });
    } catch (error) {
      return toast(error.message, "error");
    }
    form.reset();
    toast("پیام شما در همین مرورگر ذخیره شد.");
  } else if (type === "coupon") {
    const code = String(data.get("code") || "")
      .trim()
      .toUpperCase();
    if (code !== "HO10") {
      removeRaw(STORE.coupon);
      rerenderKeepingScroll();
      return toast("کد تخفیف معتبر نیست. کد آزمایشی: HO10", "error");
    }
    setRaw(STORE.coupon, code);
    rerenderKeepingScroll();
    toast("کد تخفیف ۱۰٪ اعمال شد.");
  } else if (type === "checkout") {
    const entries = cartEntries();
    if (!entries.length) return toast("سبد خرید خالی است.", "error");
    const name = String(data.get("name") || "").trim();
    const phone = normalizeDigits(data.get("phone")).trim();
    if (!name || !/^09\d{9}$/.test(phone))
      return toast("نام و شماره موبایل معتبر وارد کنید.", "error");
    if (entries.some((entry) => Number(entry.product.stock) < entry.line.qty))
      return toast(
        "موجودی یکی از محصولات تغییر کرده است؛ سبد را بازبینی کنید.",
        "error",
      );
    const totals = cartTotals();
    let order;
    try {
      const result = await api("/orders", {
        method: "POST",
        body: {
          name,
          phone,
          coupon: totals.code,
          items: entries.map(({ line, product }) => ({
            productId: product.id,
            qty: line.qty,
          })),
        },
      });
      order = result.order;
    } catch (error) {
      try {
        await refreshData();
      } catch (ignored) {
        /* نمایش پیام خطا مهم‌تر است */
      }
      rerenderKeepingScroll();
      return toast(error.message, "error");
    }
    cart = [];
    saveCart();
    removeRaw(STORE.coupon);
    try {
      await refreshData();
    } catch (ignored) {
      /* سفارش ثبت شده است؛ فهرست‌ها در بارگذاری بعدی به‌روز می‌شوند */
    }
    if (!orders.some((item) => item.id === order.id)) orders.push(order);
    const alreadyThere = location.hash === "#/cart";
    navigate("cart");
    if (alreadyThere) showOrder(order.id, "سفارش ثبت شد");
    else
      window.addEventListener(
        "hashchange",
        () => showOrder(order.id, "سفارش ثبت شد"),
        { once: true },
      );
    toast("سفارش نمایشی با موفقیت ثبت شد.");
  } else if (type === "admin-login") {
    try {
      await api("/admin/login", {
        method: "POST",
        body: {
          username: String(data.get("username") || ""),
          password: String(data.get("password") || ""),
        },
      });
      await refreshData();
    } catch (error) {
      return toast(error.message, "error");
    }
    toast("ورود مدیر با موفقیت انجام شد.");
    navigate("admin/dashboard");
  } else if (type === "admin-product") {
    const id = String(data.get("id") || "");
    const name = String(data.get("name") || "").trim();
    const category = String(data.get("category") || "");
    const price = Number(data.get("price"));
    const stock = Number(data.get("stock"));
    const discount = Math.max(
      0,
      Math.min(80, Number(data.get("discount")) || 0),
    );
    const description = String(data.get("description") || "").trim();
    if (
      !categories.some((item) => item.id === category) ||
      !Number.isFinite(price) ||
      price < 1000 ||
      !Number.isFinite(stock) ||
      stock < 0
    )
      return toast("اطلاعات محصول را بررسی کنید.", "error");
    let uploadedImage = "";
    try {
      uploadedImage = await fileToDataUrl(data.get("image"));
    } catch (error) {
      return toast(error.message, "error");
    }
    const payload = {
      name,
      category,
      price,
      stock,
      discount,
      description,
      active: data.get("active") === "on",
    };
    if (uploadedImage) payload.image = uploadedImage;
    try {
      if (id) {
        const result = await api(`/admin/products/${encodeURIComponent(id)}`, {
          method: "PUT",
          body: payload,
        });
        products = products.map((product) =>
          product.id === id ? result.product : product,
        );
        toast("تغییرات محصول ذخیره شد.");
      } else {
        const result = await api("/admin/products", {
          method: "POST",
          body: payload,
        });
        products.unshift(result.product);
        toast("محصول تازه به منو اضافه شد.");
      }
    } catch (error) {
      return toast(error.message, "error");
    }
    editingProductId = null;
    renderApp();
  } else if (type === "admin-category") {
    const id = String(data.get("id") || "");
    const name = String(data.get("name") || "").trim();
    const description = String(data.get("description") || "").trim();
    const orderIndex = Math.max(
      0,
      Math.min(categories.length, Number(data.get("order")) || 0),
    );
    let uploadedImage = "";
    try {
      uploadedImage = await fileToDataUrl(data.get("image"));
    } catch (error) {
      return toast(error.message, "error");
    }
    const payload = { name, description, order: orderIndex };
    if (uploadedImage) payload.image = uploadedImage;
    try {
      const result = await api(
        id
          ? `/admin/categories/${encodeURIComponent(id)}`
          : "/admin/categories",
        { method: id ? "PUT" : "POST", body: payload },
      );
      categories = result.categories;
      toast(id ? "دسته‌بندی به‌روزرسانی شد." : "دسته‌بندی تازه افزوده شد.");
    } catch (error) {
      return toast(error.message, "error");
    }
    editingCategoryId = null;
    renderApp();
  }
}
