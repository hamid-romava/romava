(() => {
  const button = document.querySelector("[data-hold-finish]");
  if (!button?.form) return;
  const form = button.form;
  const requiredReview = form.querySelector("[data-hold-required]");
  const duration = 1500;
  let frame = 0;
  let input = null;
  let confirmed = false;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    input = null;
    button.removeAttribute("data-holding");
    button.style.removeProperty("--hold-progress");
  }

  function start(source) {
    if (input !== null || confirmed || button.disabled) return;
    input = source;
    button.setAttribute("data-holding", "");
    const startTime = performance.now();

    function update(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      button.style.setProperty("--hold-progress", progress * 100 + "%");
      if (progress === 1) {
        cancel();
        confirmed = true;
        button.disabled = true;
        form.requestSubmit();
        return;
      }
      frame = requestAnimationFrame(update);
    }

    frame = requestAnimationFrame(update);
  }

  button.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    button.setPointerCapture(event.pointerId);
    start(event.pointerId);
  });
  button.addEventListener("pointermove", event => {
    if (input !== event.pointerId) return;
    const rect = button.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) cancel();
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    button.addEventListener(event, cancel);
  }
  button.addEventListener("contextmenu", event => event.preventDefault());
  button.addEventListener("keydown", event => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) start(event.key);
  });
  button.addEventListener("keyup", cancel);
  button.addEventListener("blur", cancel);
  window.addEventListener("blur", cancel);
  document.addEventListener("visibilitychange", cancel);
  form.addEventListener("submit", event => {
    if (!confirmed || (requiredReview && !requiredReview.checked)) event.preventDefault();
  });
  function updateAvailability() {
    button.disabled = confirmed || Boolean(requiredReview && !requiredReview.checked);
    if (button.disabled) cancel();
  }

  requiredReview?.addEventListener("change", updateAvailability);
  updateAvailability();
})();
