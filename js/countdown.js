// NEXORA Real-time Event Countdown Timer

class NexoraCountdown {
  constructor(targetDateString, containerId) {
    this.targetDate = new Date(targetDateString).getTime();
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.daysEl = document.getElementById("countdown-days");
    this.hoursEl = document.getElementById("countdown-hours");
    this.minutesEl = document.getElementById("countdown-minutes");
    this.secondsEl = document.getElementById("countdown-seconds");

    this.start();
  }

  start() {
    this.update();
    this.timer = setInterval(() => this.update(), 1000);
  }

  update() {
    const now = new Date().getTime();
    const distance = this.targetDate - now;

    if (distance < 0) {
      if (this.daysEl) this.daysEl.textContent = "00";
      if (this.hoursEl) this.hoursEl.textContent = "00";
      if (this.minutesEl) this.minutesEl.textContent = "00";
      if (this.secondsEl) this.secondsEl.textContent = "00";
      clearInterval(this.timer);
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (this.daysEl) this.daysEl.textContent = days.toString().padStart(2, '0');
    if (this.hoursEl) this.hoursEl.textContent = hours.toString().padStart(2, '0');
    if (this.minutesEl) this.minutesEl.textContent = minutes.toString().padStart(2, '0');
    if (this.secondsEl) this.secondsEl.textContent = seconds.toString().padStart(2, '0');
  }
}
