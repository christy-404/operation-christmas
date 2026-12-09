import CONFIG from "./config.js";

export class NewspaperCarousel {
  constructor(root, audio = null) {
    this.root = root;
    this.audio = audio;
    this.slides = root ? Array.from(root.querySelectorAll(".carousel-slide")) : [];
    this.dots = root?.querySelector("[data-carousel='dots']") || null;
    this.prev = root?.querySelector("[data-carousel='prev']") || null;
    this.next = root?.querySelector("[data-carousel='next']") || null;
    this.pause = root?.querySelector("[data-carousel='pause']") || null;
    this.index = 0;
    this.timer = null;
    this.paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.startX = 0;
    this.startY = 0;
    this.dotHandlers = [];

    this.onVisibility = () => document.hidden ? this.stop() : this.start();
    this.onPrevClick = () => this.manualShow(this.index - 1);
    this.onNextClick = () => this.manualShow(this.index + 1);
    this.onPauseClick = () => {
      this.toggle();
      void this.audio?.playSfx("switch", { durationMs: 300 });
    };
    this.onMouseEnter = () => this.stop();
    this.onMouseLeave = () => this.start();
    this.onFocusIn = () => this.stop();
    this.onFocusOut = event => {
      if (!this.root?.contains(event.relatedTarget)) this.start();
    };
    this.onTouchStart = event => {
      const touch = event.changedTouches?.[0];
      if (!touch) return;
      this.startX = touch.clientX;
      this.startY = touch.clientY;
    };
    this.onTouchEnd = event => {
      const touch = event.changedTouches?.[0];
      if (!touch) return;
      const dx = touch.clientX - this.startX;
      const dy = touch.clientY - this.startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        this.manualShow(this.index + (dx < 0 ? 1 : -1));
      }
    };

    this.init();
  }

  init() {
    if (!this.root || !this.slides.length) return;
    this.dots?.replaceChildren();
    this.slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Show headline ${index + 1}`);
      const handler = () => this.manualShow(index);
      dot.addEventListener("click", handler);
      this.dotHandlers.push({ dot, handler });
      this.dots?.append(dot);
    });

    this.prev?.addEventListener("click", this.onPrevClick);
    this.next?.addEventListener("click", this.onNextClick);
    this.pause?.addEventListener("click", this.onPauseClick);
    this.root.addEventListener("mouseenter", this.onMouseEnter);
    this.root.addEventListener("mouseleave", this.onMouseLeave);
    this.root.addEventListener("focusin", this.onFocusIn);
    this.root.addEventListener("focusout", this.onFocusOut);
    this.root.addEventListener("touchstart", this.onTouchStart, { passive: true });
    this.root.addEventListener("touchend", this.onTouchEnd, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.show(0, false);
    this.start();
  }

  manualShow(index) {
    this.show(index);
    void this.audio?.playSfx("click", { durationMs: 450 });
  }

  show(index, announce = true) {
    if (!this.slides.length) return;
    this.index = (index + this.slides.length) % this.slides.length;
    this.slides.forEach((slide, i) => {
      const active = i === this.index;
      slide.hidden = !active;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    this.dots?.querySelectorAll("button").forEach((dot, i) => {
      dot.setAttribute("aria-current", String(i === this.index));
    });
    if (announce) {
      this.root?.setAttribute(
        "aria-label",
        `North Pole headlines, slide ${this.index + 1} of ${this.slides.length}`
      );
    }
  }

  start() {
    this.stop();
    if (this.paused || document.hidden || this.slides.length < 2) return;
    this.timer = window.setInterval(
      () => this.show(this.index + 1, false),
      CONFIG.carousel.intervalMs
    );
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  toggle() {
    this.paused = !this.paused;
    if (this.pause) {
      this.pause.textContent = this.paused ? "Play" : "Pause";
      this.pause.setAttribute("aria-pressed", String(this.paused));
    }
    this.paused ? this.stop() : this.start();
  }

  destroy() {
    this.stop();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.prev?.removeEventListener("click", this.onPrevClick);
    this.next?.removeEventListener("click", this.onNextClick);
    this.pause?.removeEventListener("click", this.onPauseClick);
    this.root?.removeEventListener("mouseenter", this.onMouseEnter);
    this.root?.removeEventListener("mouseleave", this.onMouseLeave);
    this.root?.removeEventListener("focusin", this.onFocusIn);
    this.root?.removeEventListener("focusout", this.onFocusOut);
    this.root?.removeEventListener("touchstart", this.onTouchStart);
    this.root?.removeEventListener("touchend", this.onTouchEnd);
    this.dotHandlers.forEach(({ dot, handler }) => dot.removeEventListener("click", handler));
    this.dotHandlers = [];
  }
}
