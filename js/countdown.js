import CONFIG from "./config.js";
import { $ } from "./utils.js";

function localMidnight(year, monthIndex, day) { return new Date(year, monthIndex, day, 0, 0, 0, 0); }

export class ChristmasCountdown {
  constructor() {
    this.message = $("#countdown-message");
    this.units = $("#countdown-units");
    this.interval = null;
    this.onVisibility = () => { if (!document.hidden) this.tick(); };
    this.tick();
    this.interval = window.setInterval(() => this.tick(), 1000);
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  tick() {
    const now = new Date();
    const christmasDate = new Date(CONFIG.dates.christmas);
    const postChristmasDate = new Date(CONFIG.dates.postChristmasFrom);
    const christmas = localMidnight(
      christmasDate.getFullYear(), christmasDate.getMonth(), christmasDate.getDate()
    );
    const postChristmas = localMidnight(
      postChristmasDate.getFullYear(), postChristmasDate.getMonth(), postChristmasDate.getDate()
    );

    if (now >= postChristmas) {
      this.showMessage("Christmas is over... Until next time!");
      return;
    }
    if (now >= christmas) {
      this.showMessage("It's Christmas time!");
      return;
    }

    const remaining = Math.max(0, christmas.getTime() - now.getTime());
    const values = {
      days: Math.floor(remaining / 86400000),
      hours: Math.floor((remaining % 86400000) / 3600000),
      minutes: Math.floor((remaining % 3600000) / 60000),
      seconds: Math.floor((remaining % 60000) / 1000)
    };
    for (const [unit, value] of Object.entries(values)) {
      const element = $(`[data-unit="${unit}"]`);
      if (element) element.textContent = String(value).padStart(2, "0");
    }
    if (this.units) this.units.hidden = false;
    if (this.message) this.message.textContent = "COUNTING DOWN TO CHRISTMAS";
  }

  showMessage(message) {
    if (this.units) this.units.hidden = true;
    if (this.message) this.message.textContent = message;
  }

  destroy() {
    if (this.interval !== null) window.clearInterval(this.interval);
    document.removeEventListener("visibilitychange", this.onVisibility);
  }
}

export default ChristmasCountdown;
