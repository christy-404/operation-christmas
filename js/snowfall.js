import CONFIG from "./config.js";

export class Snowfall {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas?.getContext("2d");
    this.flakes = [];
    this.frame = null;
    this.width = 0;
    this.height = 0;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.resize = this.resize.bind(this);
    this.draw = this.draw.bind(this);
    if (!this.ctx || this.reduced) return;
    this.resize();
    window.addEventListener("resize", this.resize, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility = () => document.hidden ? this.stop() : this.start());
    this.start();
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * ratio);
    this.canvas.height = Math.floor(this.height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.flakes = Array.from({ length: CONFIG.snowfall.count }, () => this.createFlake(true));
  }

  createFlake(randomY = false) {
    const c = CONFIG.snowfall;
    return { x: Math.random() * this.width, y: randomY ? Math.random() * this.height : -10, r: c.minSize + Math.random() * (c.maxSize - c.minSize), speed: c.minSpeed + Math.random() * (c.maxSpeed - c.minSpeed), drift: (Math.random() - .5) * .42, alpha: .28 + Math.random() * .55, phase: Math.random() * Math.PI * 2 };
  }

  draw(time = 0) {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
    for (const flake of this.flakes) {
      flake.y += flake.speed / 60;
      flake.x += flake.drift + Math.sin(time / 1500 + flake.phase) * .18;
      if (flake.y > this.height + 10) Object.assign(flake, this.createFlake(false));
      if (flake.x < -10) flake.x = this.width + 10;
      if (flake.x > this.width + 10) flake.x = -10;
      this.ctx.beginPath();
      this.ctx.fillStyle = `rgba(255,252,241,${flake.alpha})`;
      this.ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.frame = requestAnimationFrame(this.draw);
  }

  start() { if (!this.reduced && !document.hidden && this.frame === null) this.frame = requestAnimationFrame(this.draw); }
  stop() { if (this.frame !== null) cancelAnimationFrame(this.frame); this.frame = null; }
  destroy() { this.stop(); window.removeEventListener("resize", this.resize); if (this.onVisibility) document.removeEventListener("visibilitychange", this.onVisibility); }
}
