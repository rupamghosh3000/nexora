// NEXORA Core SPA Application Controller

class NexoraApp {
  constructor() {
    this.currentView = "home";
    this.eventManager = null;
    this.smartMatch = null;
    this.registration = null;
    this.countdown = null;

    this.init();
  }

  init() {
    // Apply Theme
    this.applyTheme(StorageService.getTheme());

    // Initialize Components
    window.nexora3D = new NexoraThreeScene("threejs-hero-container");
    window.nexoraShader = new NexoraShaderBackground("shader-canvas-bg");
    
    this.eventManager = new NexoraEventManager();
    this.smartMatch = new NexoraSmartMatch();
    this.registration = new NexoraRegistration();
    this.countdown = new NexoraCountdown("2026-09-15T09:00:00", "countdown-container");
    this.cursor = new NexoraCustomCursor();

    // Bind Navigation Links
    this.bindNavigation();
    this.bindThemeToggle();
    this.bindMobileMenu();

    // Default view from hash or home
    const hashView = window.location.hash.replace("#", "");
    if (hashView && ["home", "events", "match", "saved", "passes", "register"].includes(hashView)) {
      this.navigateToView(hashView);
    } else {
      this.navigateToView("home");
    }
  }

  bindNavigation() {
    document.querySelectorAll("[data-nav-target]").forEach(el => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const targetView = el.dataset.navTarget;
        const targetEventId = el.dataset.eventId;
        this.navigateToView(targetView, { eventId: targetEventId });
      });
    });

    window.addEventListener("popstate", () => {
      const hashView = window.location.hash.replace("#", "") || "home";
      this.navigateToView(hashView, {}, false);
    });
  }

  navigateToView(viewName, params = {}, updateHash = true) {
    if (viewName === "match") viewName = "smart-match"; // alias

    // Hide all view sections
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.remove("active");
    });

    // Show target view
    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) {
      targetSection.classList.add("active");
      this.currentView = viewName;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Update Nav Active Links
    document.querySelectorAll(".nav-link-hover").forEach(link => {
      const target = link.dataset.navTarget;
      if (target === viewName || (target === "match" && viewName === "smart-match")) {
        link.classList.add("text-primary", "font-bold", "active");
        link.classList.remove("text-on-surface-variant");
      } else {
        link.classList.remove("text-primary", "font-bold", "active");
        link.classList.add("text-on-surface-variant");
      }
    });

    // Hash Update
    if (updateHash) {
      window.history.pushState(null, "", `#${viewName}`);
    }

    // View specific hooks
    if (viewName === "saved" && this.eventManager) {
      this.eventManager.renderSavedEvents();
    }

    if (viewName === "passes" && this.registration) {
      this.registration.renderMyPasses();
    }

    if (viewName === "register" && params.eventId && this.registration) {
      this.registration.populateEventSelect(params.eventId);
    }

    // Close Mobile Drawer
    const mobileMenu = document.getElementById("mobile-menu-drawer");
    if (mobileMenu && !mobileMenu.classList.contains("hidden")) {
      mobileMenu.classList.add("hidden");
    }
  }

  bindThemeToggle() {
    const toggleBtns = document.querySelectorAll(".theme-toggle-btn");
    toggleBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const current = StorageService.getTheme();
        const nextTheme = current === "dark" ? "light" : "dark";
        StorageService.setTheme(nextTheme);
        this.applyTheme(nextTheme);
      });
    });
  }

  applyTheme(theme) {
    const htmlEl = document.documentElement;
    if (theme === "light") {
      htmlEl.classList.remove("dark");
      htmlEl.classList.add("light");
    } else {
      htmlEl.classList.remove("light");
      htmlEl.classList.add("dark");
    }

    // Update icons
    document.querySelectorAll(".theme-toggle-btn .material-symbols-outlined").forEach(icon => {
      icon.textContent = theme === "dark" ? "light_mode" : "dark_mode";
    });
  }

  bindMobileMenu() {
    const hamburgerBtn = document.getElementById("hamburger-menu-btn");
    const closeBtn = document.getElementById("close-mobile-menu-btn");
    const drawer = document.getElementById("mobile-menu-drawer");

    if (hamburgerBtn && drawer) {
      hamburgerBtn.addEventListener("click", () => drawer.classList.remove("hidden"));
    }
    if (closeBtn && drawer) {
      closeBtn.addEventListener("click", () => drawer.classList.add("hidden"));
    }
  }
}

// Global Application Boot
document.addEventListener("DOMContentLoaded", () => {
  window.nexoraApp = new NexoraApp();
});
