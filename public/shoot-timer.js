(() => {
  const timer = document.querySelector("[data-recording-timer]");
  if (!timer) return;
  const duration = 60 * 60 * 1000;
  const key = "romava:shoot-timer:" + timer.dataset.recordingTimer;
  const dial = timer.querySelector("[data-timer-dial]");
  const display = timer.querySelector("[role=timer]");
  const toggle = timer.querySelector("[data-timer-toggle]");
  const reset = timer.querySelector("[data-timer-reset]");
  const status = timer.querySelector("[role=status]");
  let remaining = duration;
  const started = Number(timer.dataset.timerStarted);
  let deadline = Number.isFinite(started) && started > 0 ? started + duration : null;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Number.isFinite(saved.remaining)) {
      remaining = Math.max(0, Math.min(duration, saved.remaining));
      deadline = Number.isFinite(saved.deadline) ? saved.deadline : null;
    }
  } catch {}

  function save() {
    try { localStorage.setItem(key, JSON.stringify({ remaining, deadline })); } catch {}
  }

  function render() {
    if (deadline !== null) {
      remaining = Math.max(0, deadline - Date.now());
      if (remaining === 0) {
        deadline = null;
        save();
      }
    }
    dial?.style.setProperty("--timer-progress", (remaining / duration * 100) + "%");
    const seconds = Math.ceil(remaining / 1000);
    const pad = value => String(value).padStart(2, "0");
    display.textContent = [Math.floor(seconds / 3600), pad(Math.floor(seconds / 60) % 60), pad(seconds % 60)].join(":");
    toggle.textContent = deadline !== null ? "مکث" : remaining < duration && remaining > 0 ? "ادامه" : "شروع";
    toggle.disabled = remaining === 0;
    reset.disabled = remaining === duration && deadline === null;
    timer.toggleAttribute("data-expired", remaining === 0);
    const message = remaining === 0 ? "زمان ضبط تموم شد." : "";
    if (status.textContent !== message) status.textContent = message;
  }

  toggle.addEventListener("click", () => {
    if (deadline !== null) {
      remaining = Math.max(0, deadline - Date.now());
      deadline = null;
    } else if (remaining > 0) {
      deadline = Date.now() + remaining;
    }
    save();
    render();
  });
  reset.addEventListener("click", () => {
    remaining = duration;
    deadline = null;
    save();
    render();
  });
  render();
  setInterval(render, 250);
})();
