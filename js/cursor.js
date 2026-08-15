// NEXORA Desktop Custom Pointer & Interactive Cursor

class NexoraCustomCursor {
  constructor() {
    if (window.innerWidth < 768) return;

    this.dot = document.createElement("div");
    this.dot.className = "custom-cursor-dot";
    document.body.appendChild(this.dot);

    this.ring = document.createElement("div");
    this.ring.className = "custom-cursor-ring";
    document.body.appendChild(this.ring);

    this.mouse = { x: -100, y: -100 };
    this.ringPos = { x: -100, y: -100 };

    this.init();
  }

  init() {
    window.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;

      this.dot.style.left = `${this.mouse.x}px`;
      this.dot.style.top = `${this.mouse.y}px`;
    });

    this.bindHoverElements();
    this.animate();
  }

  bindHoverElements() {
    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest("a, button, .event-card-hover, .interest-picker-btn");
      if (!target) {
        this.ring.classList.remove("active-hover", "active-card");
        this.ring.textContent = "";
        return;
      }

      if (target.classList.contains("register-now-btn") || target.classList.contains("btn-organic")) {
        this.ring.classList.add("active-hover");
        this.ring.textContent = "JOIN";
      } else if (target.classList.contains("view-details-btn") || target.closest("article")) {
        this.ring.classList.add("active-card");
        this.ring.textContent = "VIEW";
      } else if (target.tagName === "BUTTON" || target.tagName === "A") {
        this.ring.classList.add("active-hover");
        this.ring.textContent = "OPEN";
      }
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.ringPos.x += (this.mouse.x - this.ringPos.x) * 0.15;
    this.ringPos.y += (this.mouse.y - this.ringPos.y) * 0.15;

    this.ring.style.left = `${this.ringPos.x}px`;
    this.ring.style.top = `${this.ringPos.y}px`;
  }
}
