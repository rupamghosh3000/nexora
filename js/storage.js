// NEXORA Storage Helper - LocalStorage API Wrapper

const STORAGE_KEYS = {
  SAVED_EVENTS: "nexora_saved_events",
  REGISTRATIONS: "nexora_registrations",
  THEME: "nexora_theme"
};

const StorageService = {
  // Saved Events
  getSavedEvents() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_EVENTS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn("LocalStorage access error:", e);
      return [];
    }
  },

  isEventSaved(eventId) {
    const saved = this.getSavedEvents();
    return saved.includes(eventId);
  },

  toggleSaveEvent(eventId) {
    let saved = this.getSavedEvents();
    if (saved.includes(eventId)) {
      saved = saved.filter(id => id !== eventId);
    } else {
      saved.push(eventId);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_EVENTS, JSON.stringify(saved));
    } catch (e) {
      console.warn("Failed to save event to LocalStorage:", e);
    }
    return saved.includes(eventId);
  },

  // Registrations
  getRegistrations() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.REGISTRATIONS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn("LocalStorage access error:", e);
      return [];
    }
  },

  saveRegistration(registrationData) {
    const registrations = this.getRegistrations();
    const newRecord = {
      id: "NEX-" + Math.floor(100000 + Math.random() * 900000),
      ...registrationData,
      registeredAt: new Date().toISOString()
    };
    registrations.unshift(newRecord);
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(registrations));
    } catch (e) {
      console.warn("Failed to save registration:", e);
    }
    return newRecord;
  },

  deleteRegistration(id) {
    let registrations = this.getRegistrations();
    registrations = registrations.filter(r => r.id !== id);
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(registrations));
    } catch (e) {
      console.warn("Failed to delete registration:", e);
    }
  },

  // Theme Persistence
  getTheme() {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) || "dark";
    } catch (e) {
      return "dark";
    }
  },

  setTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (e) {
      console.warn("Failed to save theme setting:", e);
    }
  }
};
