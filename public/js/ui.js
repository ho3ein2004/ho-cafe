"use strict";

function toast(message, type = "success") {
  const region = document.getElementById("toast-region");
  if (!region) return;
  const item = document.createElement("div");
  item.className = `toast ${type === "error" ? "error" : ""}`;
  item.textContent = message;
  region.appendChild(item);
  window.setTimeout(() => item.classList.add("leaving"), 3300);
  window.setTimeout(() => item.remove(), 3600);
}
function currentRoute() {
  const raw = location.hash.replace(/^#\/?/, "");
  try {
    return decodeURIComponent(raw).split("?")[0] || "home";
  } catch (error) {
    return "home";
  }
}
function rememberProduct(id) {
  const history = readStore(STORE.history, []);
  const updated = [id, ...history.filter((item) => item !== id)].slice(0, 8);
  writeStore(STORE.history, updated);
}
function renderApp() {
  const route = currentRoute();
  const app = document.getElementById("app");
  if (route.startsWith("admin")) {
    app.innerHTML = adminPage(route);
  } else {
    let content = "";
    if (route === "home") content = homePage();
    else if (route === "menu") content = menuPage();
    else if (route.startsWith("category/"))
      content = categoryPage(route.split("/")[1]);
    else if (route.startsWith("product/")) {
      const id = route.split("/")[1];
      rememberProduct(id);
      content = productPage(id);
    } else if (route === "cart") content = cartPage();
    else if (route === "login") content = loginPage();
    else if (route === "register") content = registerPage();
    else if (route === "profile") content = profilePage();
    else if (route === "favorites") content = favoritesPage();
    else if (route === "orders") content = ordersPage();
    else if (route === "about") content = aboutPage();
    else if (route === "contact") content = contactPage();
    else content = notFoundPage();
    app.innerHTML = `${header(
      route,
    )}<main id="main-content">${content}</main>${footer()}`;
  }
  decorate(route);
  revealElements();
  updateBackToTop();
}
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const instantScroll = (y) => window.scrollTo({ top: y, behavior: "instant" });
let lastRoute = null;
let lastCount = null;
let lastNav = null;

function decorate(route) {
  const app = document.getElementById("app");
  const changed = route !== lastRoute;
  app.classList.toggle("no-intro", !changed);
  app.classList.toggle("first-load", lastRoute === null);
  if (changed && lastRoute !== null)
    document.getElementById("main-content")?.classList.add("page-enter");
  lastRoute = route;
  setMenu(false);

  // بخش‌هایی که باید هنگام اسکرول آشکار شوند
  app
    .querySelectorAll(
      ".section-head, .intro-copy, .values-grid > *, .split-feature-copy, .offer-content, .closing-cta > *, .about-story > div, .contact-info, .contact-form, .auth-wrap, .profile-main, .footer-grid > *, .stat-box",
    )
    .forEach((element) => element.classList.add("reveal"));
  app
    .querySelectorAll(".intro-image, .split-feature-media, .gallery-item")
    .forEach((element) => element.classList.add("reveal", "reveal-image"));
  app.querySelectorAll(".reveal").forEach((element) => {
    const index = Array.prototype.indexOf.call(
      element.parentElement.children,
      element,
    );
    element.style.setProperty("--d", `${(index % 4) * 0.09}s`);
  });

  const badge = document.getElementById("cart-count");
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  if (badge && lastCount !== null && count !== lastCount)
    badge.classList.add("bump");
  lastCount = count;

  app.querySelectorAll(".header-actions a").forEach((link) => {
    if (link.getAttribute("href") === `#/${route}`) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
  app
    .querySelectorAll('[data-action="toggle-password"]')
    .forEach((button) => button.setAttribute("aria-pressed", "false"));
  setupNav();
  onScrollFrame();
}

function moveIndicator(link) {
  const bar = document.querySelector(".nav-indicator");
  if (!bar) return;
  if (!link || !link.offsetWidth) return void (bar.style.opacity = "0");
  const nav = bar.parentElement.getBoundingClientRect();
  const box = link.getBoundingClientRect();
  bar.style.opacity = "1";
  bar.style.width = `${box.width}px`;
  bar.style.transform = `translateX(${box.left - nav.left}px)`;
  return { width: bar.style.width, transform: bar.style.transform };
}
const activeNavLink = () =>
  document.querySelector(
    "#main-nav > a.active, #main-nav > .nav-item > a.active",
  );
function setupNav() {
  const nav = document.getElementById("main-nav");
  if (!nav) return;
  const bar = nav.querySelector(".nav-indicator");
  // خط زیر منو از جای قبلی به آیتم تازه سُر می‌خورد
  if (lastNav) {
    Object.assign(bar.style, lastNav, { opacity: "1" });
    void bar.offsetWidth;
  }
  lastNav = moveIndicator(activeNavLink()) || null;
  nav.querySelectorAll(":scope > a, .nav-item > a").forEach((link) => {
    link.addEventListener("pointerenter", () => moveIndicator(link));
    link.addEventListener("focus", () => moveIndicator(link));
  });
  nav.addEventListener("pointerleave", () => moveIndicator(activeNavLink()));
  const item = nav.querySelector(".nav-item");
  if (!item) return;
  let timer;
  item.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || window.innerWidth <= 780) return;
    clearTimeout(timer);
    setDropdown(true);
  });
  item.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse" || window.innerWidth <= 780) return;
    timer = setTimeout(() => setDropdown(false), 180);
  });
  item.addEventListener("focusout", (event) => {
    if (window.innerWidth > 780 && !item.contains(event.relatedTarget))
      setDropdown(false);
  });
}
function setDropdown(open) {
  const item = document.querySelector(".nav-item");
  if (!item) return;
  item.classList.toggle("open", open);
  item
    .querySelector(".dropdown-toggle")
    .setAttribute("aria-expanded", String(open));
}
function setMenu(open) {
  const nav = document.getElementById("main-nav");
  document.body.classList.toggle("menu-lock", open && !!nav);
  if (!nav) return;
  nav.classList.toggle("open", open);
  nav.closest(".site-header").classList.toggle("menu-open", open);
  const button = document.querySelector(".mobile-menu-button");
  button.setAttribute("aria-expanded", String(open));
  button.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
  if (!open) setDropdown(false);
}

let frame = 0;
function onScrollFrame() {
  frame = 0;
  const header = document.querySelector(".site-header");
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 12);
    header.style.setProperty(
      "--progress",
      max > 0 ? Math.min(1, window.scrollY / max) : 0,
    );
  }
  if (reducedMotion.matches) return;
  // Parallax ملایم؛ از ویژگی translate استفاده می‌شود تا با انیمیشن‌های transform تداخل نکند
  const hero = document.querySelector(".hero-art");
  if (hero && window.scrollY < window.innerHeight * 1.3) {
    hero.style.translate = `0 ${window.scrollY * 0.18}px`;
  }
  const media = document.querySelector(".split-feature-media img");
  if (media) {
    const box = media.parentElement.getBoundingClientRect();
    const offset =
      (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
    media.style.scale = "1.12";
    media.style.translate = `0 ${Math.max(-1, Math.min(1, offset)) * -18}px`;
  }
}
const queueScrollFrame = () => {
  if (!frame) frame = requestAnimationFrame(onScrollFrame);
};

function revealElements() {
  const elements = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -40px 0px" },
  );
  elements.forEach((element) => observer.observe(element));
}
function updateBackToTop() {
  const button = document.getElementById("back-to-top");
  if (button) button.classList.toggle("visible", window.scrollY > 480);
}
function rerenderKeepingScroll() {
  const y = window.scrollY;
  // فوکوس صفحه‌کلید پس از بازرندر روی همان کنترل برمی‌گردد
  const focused = document.activeElement?.closest("#app [data-action]");
  const selector = focused?.dataset.id
    ? `#app [data-action="${focused.dataset.action}"][data-id="${CSS.escape(focused.dataset.id)}"]`
    : null;
  renderApp();
  instantScroll(y);
  if (selector)
    document.querySelector(selector)?.focus({ preventScroll: true });
}
function celebrate(action, id) {
  document
    .querySelectorAll(`[data-action="${action}"][data-id="${CSS.escape(id)}"]`)
    .forEach((button) => button.classList.add("done"));
}
function navigate(path) {
  const next = `#/${path}`;
  if (location.hash === next) {
    renderApp();
    window.scrollTo(0, 0);
  } else location.hash = next;
}
