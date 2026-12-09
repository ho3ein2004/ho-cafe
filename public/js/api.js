"use strict";

// ارتباط با بک‌اند (Express + SQLite). نشست ورود با کوکی HttpOnly نگهداری می‌شود.
async function api(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    throw new Error(
      "ارتباط با سرور برقرار نشد. مطمئن شوید سرور در حال اجراست.",
    );
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch (error) {
    payload = null;
  }
  if (!response.ok) {
    if (
      response.status === 401 &&
      path.startsWith("/admin/") &&
      path !== "/admin/login"
    ) {
      isAdmin = false;
      window.setTimeout(renderApp, 0);
    }
    throw new Error((payload && payload.error) || "درخواست انجام نشد.");
  }
  return payload;
}
async function refreshData() {
  const data = await api("/bootstrap");
  categories = data.categories;
  products = data.products;
  orders = data.orders;
  users = data.users;
  sessionUser = data.user;
  isAdmin = !!data.isAdmin;
}
