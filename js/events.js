// NEXORA Event Manager - Discovery, Search, Category Filter, Bookmark & Detail Modal

class NexoraEventManager {
  constructor() {
    this.currentCategory = "ALL";
    this.searchQuery = "";
    this.activeModalEvent = null;

    this.init();
  }

  init() {
    this.bindSearchAndFilter();
    this.renderCategoryChips();
    this.renderEvents();
  }

  bindSearchAndFilter() {
    const searchInput = document.getElementById("event-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderEvents();
      });
    }

    const clearSearchBtn = document.getElementById("clear-search-btn");
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        if (searchInput) searchInput.value = "";
        this.searchQuery = "";
        this.renderEvents();
      });
    }
  }

  renderCategoryChips() {
    const container = document.getElementById("category-chips-container");
    if (!container) return;

    container.innerHTML = NEXORA_CATEGORIES.map(cat => `
      <button 
        class="category-chip px-5 py-2.5 rounded-full font-metadata-sm text-[12px] tracking-wider transition-all duration-300 whitespace-nowrap ${cat === this.currentCategory ? 'bg-primary text-on-primary font-bold shadow-lg shadow-primary/20 scale-105' : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-bright border border-surface-cream/10'}"
        data-category="${cat}"
      >
        ${cat}
      </button>
    `).join("");

    container.querySelectorAll(".category-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        this.currentCategory = btn.dataset.category;
        this.renderCategoryChips();
        this.renderEvents();

        // 3D Scene interaction if available
        if (window.nexora3D) {
          window.nexora3D.highlightCategories(this.currentCategory === "ALL" ? [] : [this.currentCategory]);
        }
      });
    });
  }

  filterEvents() {
    return NEXORA_EVENTS.filter(event => {
      // Category match
      const matchesCategory = this.currentCategory === "ALL" || event.category === this.currentCategory;

      // Search match
      const matchesSearch = !this.searchQuery || 
        event.name.toLowerCase().includes(this.searchQuery) ||
        event.description.toLowerCase().includes(this.searchQuery) ||
        event.category.toLowerCase().includes(this.searchQuery) ||
        event.tags.some(tag => tag.toLowerCase().includes(this.searchQuery));

      return matchesCategory && matchesSearch;
    });
  }

  renderEvents() {
    const grid = document.getElementById("events-grid");
    const countDisplay = document.getElementById("events-count-display");
    const emptyState = document.getElementById("events-empty-state");

    if (!grid) return;

    const filtered = this.filterEvents();

    if (countDisplay) {
      countDisplay.textContent = `${filtered.length} ${filtered.length === 1 ? 'EVENT' : 'EVENTS'} FOUND`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    grid.innerHTML = filtered.map(event => this.createEventCardHtml(event)).join("");

    this.bindCardEvents(grid);
  }

  createEventCardHtml(event) {
    const isSaved = StorageService.isEventSaved(event.id);
    const statusBadgeClass = 
      event.status === "Open" ? "bg-tertiary/15 text-tertiary border-tertiary/30" :
      event.status === "Closing Soon" ? "bg-secondary/15 text-secondary border-secondary/30" :
      "bg-primary/15 text-primary border-primary/30";

    return `
      <article class="glass-panel glass-panel-hover p-6 md:p-8 flex flex-col justify-between relative group rounded-2xl overflow-hidden border border-surface-cream/10 hover:border-primary/40 transition-all duration-300">
        <!-- Accent Top Bar -->
        <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-tertiary opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        <div>
          <!-- Header Meta -->
          <div class="flex items-center justify-between gap-2 mb-4">
            <span class="inline-flex items-center px-3 py-1 rounded-full font-label-caps text-[10px] tracking-widest border ${statusBadgeClass}">
              <span class="w-1.5 h-1.5 rounded-full ${event.status === 'Open' ? 'bg-tertiary live-pulse' : 'bg-primary'} mr-2"></span>
              ${event.status.toUpperCase()}
            </span>
            <div class="flex items-center gap-2">
              <span class="font-metadata-sm text-[11px] text-on-surface-variant bg-surface-container-high px-2.5 py-1 rounded-md border border-surface-cream/5">
                ${event.mode.toUpperCase()}
              </span>
              <button 
                class="save-event-btn p-2 rounded-full text-on-surface-variant hover:text-secondary hover:bg-surface-bright/50 transition-colors"
                data-id="${event.id}"
                title="${isSaved ? 'Unsave Event' : 'Save Event'}"
              >
                <span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' ${isSaved ? 1 : 0}; color: ${isSaved ? '#FFB0CD' : 'currentColor'}">
                  bookmark
                </span>
              </button>
            </div>
          </div>

          <!-- Title -->
          <h3 class="font-display-xl text-[28px] md:text-[34px] leading-tight text-on-surface tracking-tight mb-3 group-hover:text-primary transition-colors">
            ${event.name}
          </h3>

          <!-- Description -->
          <p class="font-body-md text-on-surface-variant text-[14px] leading-relaxed line-clamp-2 mb-6">
            ${event.description}
          </p>
        </div>

        <!-- Card Footer -->
        <div>
          <!-- Tags -->
          <div class="flex flex-wrap gap-1.5 mb-6">
            ${event.tags.map(tag => `
              <span class="font-metadata-sm text-[10px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant/80 border border-surface-cream/5">
                #${tag}
              </span>
            `).join("")}
          </div>

          <!-- Date & Prize Bar -->
          <div class="pt-4 border-t border-surface-cream/10 flex items-center justify-between gap-4 font-metadata-sm text-[12px] text-on-surface-variant">
            <div class="flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-primary">calendar_today</span>
              <span>${event.formattedDate}</span>
            </div>
            <div class="font-bold text-tertiary">
              ${event.prize}
            </div>
          </div>

          <!-- Actions -->
          <div class="mt-6 flex items-center gap-3">
            <button 
              class="view-details-btn flex-1 py-3 px-4 rounded-xl font-metadata-sm text-[12px] font-bold tracking-wider text-on-surface bg-surface-container-high hover:bg-surface-bright border border-surface-cream/15 hover:border-primary/40 transition-all flex items-center justify-center gap-2"
              data-id="${event.id}"
            >
              <span>DETAILS</span>
              <span class="material-symbols-outlined text-[16px]">visibility</span>
            </button>
            <button 
              class="register-now-btn flex-1 py-3 px-4 rounded-xl font-metadata-sm text-[12px] font-bold tracking-wider text-on-primary bg-primary hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              data-id="${event.id}"
            >
              <span>REGISTER</span>
              <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  bindCardEvents(container) {
    // Save Event buttons
    container.querySelectorAll(".save-event-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const nowSaved = StorageService.toggleSaveEvent(id);
        
        // Update icon visual
        const icon = btn.querySelector(".material-symbols-outlined");
        if (icon) {
          icon.style.fontVariationSettings = `'FILL' ${nowSaved ? 1 : 0}`;
          icon.style.color = nowSaved ? '#FFB0CD' : 'currentColor';
        }
        btn.title = nowSaved ? "Unsave Event" : "Save Event";

        // Re-render saved view if currently open
        if (document.getElementById("saved-view")?.classList.contains("active")) {
          this.renderSavedEvents();
        }
      });
    });

    // View Details buttons
    container.querySelectorAll(".view-details-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        this.openEventModal(id);
      });
    });

    // Register buttons
    container.querySelectorAll(".register-now-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        if (window.nexoraApp) {
          window.nexoraApp.navigateToView("register", { eventId: id });
        }
      });
    });
  }

  renderSavedEvents() {
    const grid = document.getElementById("saved-events-grid");
    const emptyState = document.getElementById("saved-empty-state");

    if (!grid) return;

    const savedIds = StorageService.getSavedEvents();
    const savedEvents = NEXORA_EVENTS.filter(e => savedIds.includes(e.id));

    if (savedEvents.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    grid.innerHTML = savedEvents.map(event => this.createEventCardHtml(event)).join("");
    this.bindCardEvents(grid);
  }

  openEventModal(eventId) {
    const event = NEXORA_EVENTS.find(e => e.id === eventId);
    if (!event) return;

    this.activeModalEvent = event;
    const modal = document.getElementById("event-detail-modal");
    const content = document.getElementById("modal-content-area");

    if (!modal || !content) return;

    const isSaved = StorageService.isEventSaved(event.id);

    content.innerHTML = `
      <div class="relative p-6 md:p-10">
        <!-- Close Button -->
        <button id="close-modal-btn" class="absolute top-6 right-6 p-2 text-on-surface-variant hover:text-on-surface rounded-full bg-surface-container hover:bg-surface-bright transition-colors">
          <span class="material-symbols-outlined">close</span>
        </button>

        <!-- Category & Mode -->
        <div class="flex items-center gap-3 mb-4">
          <span class="font-metadata-sm text-[12px] font-bold text-tertiary bg-tertiary/15 px-3 py-1 rounded-full border border-tertiary/30">
            ${event.category}
          </span>
          <span class="font-metadata-sm text-[12px] text-on-surface-variant bg-surface-container px-3 py-1 rounded-full border border-surface-cream/10">
            ${event.mode.toUpperCase()} MODE
          </span>
        </div>

        <!-- Title -->
        <h2 class="font-display-xl text-[36px] md:text-[54px] leading-tight text-on-surface mb-6">
          ${event.name}
        </h2>

        <!-- Key Meta Grid -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-surface-container/60 border border-surface-cream/10 mb-8 font-metadata-sm text-[13px]">
          <div>
            <span class="block text-on-surface-variant text-[11px]">DATE</span>
            <span class="font-bold text-on-surface">${event.formattedDate}</span>
          </div>
          <div>
            <span class="block text-on-surface-variant text-[11px]">TIME</span>
            <span class="font-bold text-on-surface">${event.time}</span>
          </div>
          <div>
            <span class="block text-on-surface-variant text-[11px]">PRIZE POOL</span>
            <span class="font-bold text-tertiary">${event.prize}</span>
          </div>
          <div>
            <span class="block text-on-surface-variant text-[11px]">DEADLINE</span>
            <span class="font-bold text-secondary">${event.formattedDeadline}</span>
          </div>
        </div>

        <!-- Description -->
        <div class="mb-8">
          <h4 class="font-metadata-sm text-[12px] tracking-widest text-primary mb-2">ABOUT THE CHALLENGE</h4>
          <p class="font-body-lg text-on-surface/90 leading-relaxed">
            ${event.description}
          </p>
        </div>

        <!-- Requirements Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div class="p-5 rounded-xl bg-surface-container-low border border-surface-cream/5">
            <h5 class="font-metadata-sm text-[12px] text-on-surface-variant mb-2">ELIGIBILITY</h5>
            <p class="font-body-md text-on-surface">${event.eligibility}</p>
          </div>
          <div class="p-5 rounded-xl bg-surface-container-low border border-surface-cream/5">
            <h5 class="font-metadata-sm text-[12px] text-on-surface-variant mb-2">TEAM SPECIFICATIONS</h5>
            <p class="font-body-md text-on-surface">${event.teamSize}</p>
          </div>
        </div>

        <!-- Venue -->
        <div class="mb-8 p-4 rounded-xl bg-surface-container-high/50 border border-surface-cream/5 flex items-center gap-3">
          <span class="material-symbols-outlined text-primary text-[24px]">location_on</span>
          <div>
            <span class="block font-metadata-sm text-[11px] text-on-surface-variant">VENUE / LOCATION</span>
            <span class="font-body-md font-bold text-on-surface">${event.venue}</span>
          </div>
        </div>

        <!-- Modal Action Footer -->
        <div class="flex items-center gap-4 pt-6 border-t border-surface-cream/10">
          <button 
            id="modal-save-btn" 
            class="px-6 py-4 rounded-xl font-metadata-sm text-[12px] font-bold tracking-wider text-on-surface bg-surface-container hover:bg-surface-bright border border-surface-cream/15 transition-all flex items-center gap-2"
          >
            <span class="material-symbols-outlined text-[20px]" style="font-variation-settings: 'FILL' ${isSaved ? 1 : 0}; color: ${isSaved ? '#FFB0CD' : 'currentColor'}">
              bookmark
            </span>
            <span>${isSaved ? 'SAVED' : 'SAVE EVENT'}</span>
          </button>
          <button 
            id="modal-register-btn" 
            class="flex-1 py-4 px-6 rounded-xl font-metadata-sm text-[13px] font-bold tracking-wider text-on-primary bg-primary hover:bg-primary-container transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
          >
            <span>REGISTER NOW</span>
            <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    // Modal listeners
    document.getElementById("close-modal-btn")?.addEventListener("click", () => this.closeEventModal());

    modal.onclick = (e) => {
      if (e.target === modal) this.closeEventModal();
    };

    this.escListener = (e) => {
      if (e.key === "Escape") this.closeEventModal();
    };
    window.addEventListener("keydown", this.escListener);

    document.getElementById("modal-save-btn")?.addEventListener("click", () => {
      const nowSaved = StorageService.toggleSaveEvent(event.id);
      this.openEventModal(event.id); // re-render modal state
      this.renderEvents();
      if (document.getElementById("saved-view")?.classList.contains("active")) {
        this.renderSavedEvents();
      }
    });

    document.getElementById("modal-register-btn")?.addEventListener("click", () => {
      this.closeEventModal();
      if (window.nexoraApp) {
        window.nexoraApp.navigateToView("register", { eventId: event.id });
      }
    });
  }

  closeEventModal() {
    const modal = document.getElementById("event-detail-modal");
    if (modal) modal.classList.add("hidden");
    document.body.style.overflow = "";
    if (this.escListener) {
      window.removeEventListener("keydown", this.escListener);
      this.escListener = null;
    }
  }
}
