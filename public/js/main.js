"use strict";

(async function () {
  try {
    await refreshData();
  } catch (error) {
    document.getElementById("app").innerHTML =
      '<div class="container"><div class="empty-state"><h2>اتصال به سرور برقرار نشد.</h2><p>سرور H&amp;O را با دستور npm start اجرا کنید و صفحه را دوباره باز کنید.</p></div></div>';
    return;
  }

  writeStore(STORE.cart, cart);

  document.addEventListener("click", onClick);
  document.addEventListener("input", onInput);
  document.addEventListener("change", onChange);
  document.addEventListener("submit", (event) => {
    void onSubmit(event);
  });
  document.addEventListener("keydown", (event) => {
    const modal = document.querySelector(".modal-backdrop:not(.closing)");
    if (event.key === "Escape") {
      if (modal) return closeModal();
      if (document.querySelector("#main-nav.open")) {
        setMenu(false);
        document.querySelector(".mobile-menu-button").focus();
      } else if (document.querySelector(".nav-item.open")) {
        document.querySelector(".dropdown-toggle").focus();
        setDropdown(false);
      }
    } else if (event.key === "Tab" && modal) {
      const items = [
        ...modal.querySelectorAll("button, a[href], input, select, textarea"),
      ];
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (
        document.activeElement === edge ||
        !modal.contains(document.activeElement)
      ) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    }
  });
  document.addEventListener("pointerdown", (event) => {
    const button = event.target.closest(".button, .add-button");
    if (!button || button.disabled || reducedMotion.matches) return;
    const box = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - box.left}px`;
    ripple.style.top = `${event.clientY - box.top}px`;
    button.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 700);
  });
  window.addEventListener("hashchange", () => {
    closeModal();
    renderApp();
    instantScroll(0);
  });
  window.addEventListener(
    "scroll",
    () => {
      updateBackToTop();
      queueScrollFrame();
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    if (window.innerWidth > 780) setMenu(false);
    moveIndicator(activeNavLink());
  });
  document.fonts?.ready.then(() => moveIndicator(activeNavLink()));
  document
    .getElementById("back-to-top")
    .addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" }),
    );
  renderApp();
})();
