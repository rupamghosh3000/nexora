// NEXORA Smart Event Match Recommendation Engine

class NexoraSmartMatch {
  constructor() {
    this.selectedInterests = new Set(["ai_ml", "web_dev"]);
    this.init();
  }

  init() {
    this.renderInterestChips();
    this.calculateAndRenderMatches();
  }

  renderInterestChips() {
    const container = document.getElementById("smart-match-interests-grid");
    if (!container) return;

    container.innerHTML = SMART_MATCH_INTERESTS.map(interest => {
      const isSelected = this.selectedInterests.has(interest.id);
      return `
        <button 
          class="interest-picker-btn p-4 rounded-xl font-metadata-sm text-[13px] border transition-all duration-300 flex items-center gap-3 ${isSelected ? 'bg-primary/20 text-primary border-primary shadow-lg shadow-primary/10 scale-105' : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-bright border-surface-cream/10'}"
          data-id="${interest.id}"
        >
          <span class="material-symbols-outlined text-[20px] ${isSelected ? 'text-primary' : 'text-on-surface-variant'}">${interest.icon}</span>
          <span class="font-bold">${interest.label}</span>
          ${isSelected ? '<span class="material-symbols-outlined text-[16px] ml-auto">check_circle</span>' : ''}
        </button>
      `;
    }).join("");

    container.querySelectorAll(".interest-picker-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        if (this.selectedInterests.has(id)) {
          if (this.selectedInterests.size > 1) {
            this.selectedInterests.delete(id);
          }
        } else {
          this.selectedInterests.add(id);
        }

        this.renderInterestChips();
        this.calculateAndRenderMatches();

        // 3D Visual Feedback
        if (window.nexora3D) {
          const matchedCategories = Array.from(this.selectedInterests)
            .flatMap(interestId => {
              const obj = SMART_MATCH_INTERESTS.find(i => i.id === interestId);
              return obj ? obj.categoryMatch : [];
            });
          window.nexora3D.highlightCategories(matchedCategories);
        }
      });
    });
  }

  calculateAndRenderMatches() {
    const resultsContainer = document.getElementById("smart-match-results-grid");
    if (!resultsContainer) return;

    if (this.selectedInterests.size === 0) {
      resultsContainer.innerHTML = `
        <div class="col-span-full py-16 text-center text-on-surface-variant font-metadata-sm">
          Select at least one tech interest above to calculate recommendations.
        </div>
      `;
      return;
    }

    // Dynamic Scoring Algorithm
    const scoredEvents = NEXORA_EVENTS.map(event => {
      let score = 30; // base potential

      this.selectedInterests.forEach(interestId => {
        const item = SMART_MATCH_INTERESTS.find(i => i.id === interestId);
        if (!item) return;

        // Category direct match (+40)
        if (item.categoryMatch.includes(event.category)) {
          score += 40;
        }

        // Tag match (+15 per tag)
        event.tags.forEach(tag => {
          if (item.label.toLowerCase().includes(tag.toLowerCase()) || tag.toLowerCase().includes(item.id.replace('_', ''))) {
            score += 15;
          }
        });
      });

      // Normalize score between 60% and 99%
      const finalScore = Math.min(99, Math.max(62, Math.round(score)));

      return { event, matchScore: finalScore };
    });

    // Sort descending
    scoredEvents.sort((a, b) => b.matchScore - a.matchScore);

    resultsContainer.innerHTML = scoredEvents.map(({ event, matchScore }) => `
      <article class="glass-panel p-6 md:p-8 rounded-2xl border border-surface-cream/10 hover:border-primary/40 transition-all flex flex-col justify-between group">
        <div>
          <!-- Top Match Badge -->
          <div class="flex items-center justify-between mb-4">
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary/15 border border-tertiary/30 text-tertiary font-metadata-sm text-[12px] font-bold">
              <span class="material-symbols-outlined text-[16px]">auto_awesome</span>
              <span>${matchScore}% MATCH</span>
            </div>
            <span class="font-metadata-sm text-[11px] text-on-surface-variant bg-surface-container px-2.5 py-1 rounded">
              ${event.category}
            </span>
          </div>

          <!-- Event Name -->
          <h4 class="font-display-xl text-[28px] leading-tight text-on-surface mb-3 group-hover:text-primary transition-colors">
            ${event.name}
          </h4>

          <!-- Description -->
          <p class="font-body-md text-on-surface-variant text-[14px] line-clamp-2 mb-6">
            ${event.description}
          </p>
        </div>

        <div>
          <!-- Meta Bar -->
          <div class="pt-4 border-t border-surface-cream/10 flex items-center justify-between font-metadata-sm text-[12px] text-on-surface-variant mb-6">
            <span>${event.formattedDate}</span>
            <span class="text-tertiary font-bold">${event.prize}</span>
          </div>

          <button 
            class="match-register-btn w-full py-3 px-4 rounded-xl font-metadata-sm text-[12px] font-bold text-on-primary bg-primary hover:bg-primary-container transition-all flex items-center justify-center gap-2"
            data-id="${event.id}"
          >
            <span>REGISTER FOR THIS EVENT</span>
            <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </article>
    `).join("");

    // Bind registration buttons
    resultsContainer.querySelectorAll(".match-register-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        if (window.nexoraApp) {
          window.nexoraApp.navigateToView("register", { eventId: id });
        }
      });
    });
  }
}
