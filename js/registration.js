// NEXORA Registration & Ticket Management System

class NexoraRegistration {
  constructor() {
    this.form = document.getElementById("nexora-registration-form");
    this.init();
  }

  init() {
    this.populateEventSelect();
    if (this.form) {
      this.form.addEventListener("submit", (e) => this.handleSubmit(e));
    }
  }

  populateEventSelect(selectedEventId = null) {
    const select = document.getElementById("reg-event-select");
    if (!select) return;

    select.innerHTML = `
      <option value="" disabled ${!selectedEventId ? 'selected' : ''}>-- CHOOSE AN EVENT --</option>
      ${NEXORA_EVENTS.map(event => `
        <option value="${event.id}" ${event.id === selectedEventId ? 'selected' : ''}>
          ${event.name} (${event.category} - ${event.formattedDate})
        </option>
      `).join("")}
    `;
  }

  handleSubmit(event) {
    event.preventDefault();

    const nameInput = document.getElementById("reg-full-name");
    const emailInput = document.getElementById("reg-email");
    const collegeInput = document.getElementById("reg-college");
    const eventSelect = document.getElementById("reg-event-select");
    const teamInput = document.getElementById("reg-team-name");

    const errors = [];

    // Validation
    if (!nameInput || !nameInput.value.trim()) {
      errors.push({ field: "name", msg: "Full name is required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput || !emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
      errors.push({ field: "email", msg: "A valid email address is required." });
    }

    if (!collegeInput || !collegeInput.value.trim()) {
      errors.push({ field: "college", msg: "College / University name is required." });
    }

    if (!eventSelect || !eventSelect.value) {
      errors.push({ field: "event", msg: "Please select an event to register." });
    }

    // Display inline errors
    this.clearErrors();

    if (errors.length > 0) {
      errors.forEach(err => {
        const errorEl = document.getElementById(`reg-error-${err.field}`);
        if (errorEl) {
          errorEl.textContent = err.msg;
          errorEl.classList.remove("hidden");
        }
      });
      return;
    }

    // Process Registration
    const registrationRecord = StorageService.saveRegistration({
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      college: collegeInput.value.trim(),
      eventId: eventSelect.value,
      teamName: teamInput ? teamInput.value.trim() : ""
    });

    // Reset Form
    this.form.reset();

    // Show Success Ticket Modal
    this.showSuccessModal(registrationRecord);
  }

  clearErrors() {
    ["name", "email", "college", "event"].forEach(field => {
      const el = document.getElementById(`reg-error-${field}`);
      if (el) {
        el.textContent = "";
        el.classList.add("hidden");
      }
    });
  }

  showSuccessModal(record) {
    const targetEvent = NEXORA_EVENTS.find(e => e.id === record.eventId);
    const modal = document.getElementById("registration-success-modal");
    const ticketArea = document.getElementById("success-ticket-details");

    if (!modal || !ticketArea) return;

    ticketArea.innerHTML = `
      <div class="glass-panel p-6 md:p-8 rounded-2xl border border-tertiary/40 bg-surface-container/90 relative overflow-hidden">
        <!-- Confetti Accent -->
        <div class="absolute -top-12 -right-12 w-32 h-32 bg-tertiary/20 rounded-full blur-2xl pointer-events-none"></div>

        <div class="flex items-center justify-between border-b border-surface-cream/10 pb-4 mb-6">
          <div class="flex items-center gap-2 text-tertiary font-metadata-sm text-[12px] font-bold">
            <span class="material-symbols-outlined text-[20px]">verified</span>
            <span>REGISTRATION CONFIRMED</span>
          </div>
          <span class="font-metadata-sm text-[11px] text-on-surface-variant font-mono">
            TICKET #${record.id}
          </span>
        </div>

        <h3 class="font-display-xl text-[32px] md:text-[42px] leading-none text-on-surface mb-2">
          ${targetEvent ? targetEvent.name : 'NEXORA EVENT'}
        </h3>
        <p class="font-metadata-sm text-[12px] text-primary mb-6">
          ${targetEvent ? targetEvent.formattedDate : ''} | ${targetEvent ? targetEvent.time : ''}
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-surface-container-low border border-surface-cream/5 font-metadata-sm text-[12px] mb-6">
          <div>
            <span class="block text-on-surface-variant text-[10px]">PARTICIPANT</span>
            <span class="font-bold text-on-surface text-[14px]">${record.name}</span>
          </div>
          <div>
            <span class="block text-on-surface-variant text-[10px]">COLLEGE / INSTITUTION</span>
            <span class="font-bold text-on-surface text-[14px]">${record.college}</span>
          </div>
          <div>
            <span class="block text-on-surface-variant text-[10px]">EMAIL ADDRESS</span>
            <span class="font-bold text-on-surface text-[14px]">${record.email}</span>
          </div>
          <div>
            <span class="block text-on-surface-variant text-[10px]">MODE & VENUE</span>
            <span class="font-bold text-tertiary text-[14px]">${targetEvent ? targetEvent.mode : 'Online'}</span>
          </div>
        </div>

        <div class="text-center font-metadata-sm text-[12px] text-on-surface-variant">
          A confirmation email has been dispatched to <span class="text-primary">${record.email}</span>
        </div>
      </div>
    `;

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    const closeSuccessModal = () => {
      modal.classList.add("hidden");
      document.body.style.overflow = "";
      window.removeEventListener("keydown", escSuccessHandler);
    };

    const escSuccessHandler = (e) => {
      if (e.key === "Escape") closeSuccessModal();
    };

    modal.onclick = (e) => {
      if (e.target === modal) closeSuccessModal();
    };
    window.addEventListener("keydown", escSuccessHandler);

    // Bind close CTA
    document.getElementById("view-my-events-btn")?.addEventListener("click", () => {
      closeSuccessModal();
      if (window.nexoraApp) {
        window.nexoraApp.navigateToView("passes");
      }
    });

    document.getElementById("close-success-modal-btn")?.addEventListener("click", () => {
      closeSuccessModal();
    });
  }

  renderMyPasses() {
    const grid = document.getElementById("my-passes-grid");
    const emptyState = document.getElementById("my-passes-empty-state");

    if (!grid) return;

    const registrations = StorageService.getRegistrations();

    if (registrations.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    grid.innerHTML = registrations.map(record => {
      const targetEvent = NEXORA_EVENTS.find(e => e.id === record.eventId);
      return `
        <div class="glass-panel p-6 md:p-8 rounded-3xl border border-tertiary/30 bg-surface-container/80 relative overflow-hidden group hover:border-tertiary/60 transition-all shadow-xl">
          <!-- Accent Glow -->
          <div class="absolute -top-10 -right-10 w-36 h-36 bg-tertiary/10 rounded-full blur-3xl pointer-events-none"></div>

          <!-- Ticket Header -->
          <div class="flex items-center justify-between border-b border-surface-cream/10 pb-4 mb-6">
            <div class="flex items-center gap-2 text-tertiary font-metadata-sm text-[12px] font-bold">
              <span class="material-symbols-outlined text-[20px]">verified</span>
              <span>CONFIRMED PASS</span>
            </div>
            <span class="font-metadata-sm text-[12px] text-primary font-mono bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
              TICKET #${record.id}
            </span>
          </div>

          <!-- Event Title -->
          <h3 class="font-display-xl text-[30px] md:text-[38px] leading-tight text-on-surface mb-2 group-hover:text-primary transition-colors">
            ${targetEvent ? targetEvent.name : 'NEXORA TECHNICAL EVENT'}
          </h3>
          <p class="font-metadata-sm text-[13px] text-tertiary mb-6">
            ${targetEvent ? targetEvent.formattedDate : ''} | ${targetEvent ? targetEvent.time : ''}
          </p>

          <!-- Details Grid -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-2xl bg-surface-container-low border border-surface-cream/5 font-metadata-sm text-[12px] mb-6">
            <div>
              <span class="block text-on-surface-variant text-[10px] uppercase">ATTENDEE</span>
              <span class="font-bold text-on-surface text-[13px]">${record.name}</span>
            </div>
            <div>
              <span class="block text-on-surface-variant text-[10px] uppercase">INSTITUTION</span>
              <span class="font-bold text-on-surface text-[13px] line-clamp-1">${record.college}</span>
            </div>
            <div>
              <span class="block text-on-surface-variant text-[10px] uppercase">VENUE / MODE</span>
              <span class="font-bold text-tertiary text-[13px]">${targetEvent ? targetEvent.mode : 'Online'}</span>
            </div>
            <div>
              <span class="block text-on-surface-variant text-[10px] uppercase">REGISTERED DATE</span>
              <span class="font-bold text-on-surface text-[13px]">${new Date(record.registeredAt).toLocaleDateString()}</span>
            </div>
          </div>

          <!-- Ticket Barcode Simulation & Controls -->
          <div class="pt-4 border-t border-surface-cream/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div class="font-mono text-[11px] text-on-surface-variant tracking-[0.3em] bg-surface-container-high px-4 py-2 rounded-lg border border-surface-cream/5">
              |||| | ||||| || |||||| | |||| ${record.id}
            </div>
            <button 
              class="cancel-pass-btn px-4 py-2 rounded-xl font-metadata-sm text-[11px] text-secondary hover:bg-secondary/10 border border-secondary/20 transition-colors" 
              data-id="${record.id}"
            >
              Cancel Registration Pass
            </button>
          </div>
        </div>
      `;
    }).join("");

    // Bind cancel pass buttons
    grid.querySelectorAll(".cancel-pass-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        if (confirm("Are you sure you want to cancel this registration pass?")) {
          StorageService.deleteRegistration(id);
          this.renderMyPasses();
        }
      });
    });
  }
}
