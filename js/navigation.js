import { $ } from "./utils.js";

export function initNavigation(onNavigate = () => {}, onMenuToggle = () => {}) {
  const toggle = $("#menu-toggle");
  const links = $("#nav-links");
  const nav = $("#site-navigation");
  if (!toggle || !links) return () => {};

  const close = () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  const onToggleClick = () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    links.classList.toggle("is-open", open);
    onMenuToggle();
  };

  const onDocumentClick = event => {
    if (nav && !nav.contains(event.target)) close();
  };

  const onKeyDown = event => {
    if (event.key === "Escape" && links.classList.contains("is-open")) {
      close();
      toggle.focus({ preventScroll: true });
    }
  };

  const onLinkClick = event => {
    const link = event.currentTarget;
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    }
    close();
    onNavigate();
  };

  toggle.addEventListener("click", onToggleClick);
  links.querySelectorAll("a[href^='#']").forEach(link => link.addEventListener("click", onLinkClick));
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeyDown);

  const sections = Array.from(document.querySelectorAll("#main-content > section[id]"));
  let observer = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.querySelectorAll("a").forEach(link => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sections.forEach(section => observer.observe(section));
  }

  return () => {
    observer?.disconnect();
    toggle.removeEventListener("click", onToggleClick);
    links.querySelectorAll("a[href^='#']").forEach(link => link.removeEventListener("click", onLinkClick));
    document.removeEventListener("click", onDocumentClick);
    document.removeEventListener("keydown", onKeyDown);
    close();
  };
}
