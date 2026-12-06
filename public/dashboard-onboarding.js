(() => {
  const form = document.querySelector("#setup-form");
  const checkbox = form.querySelector('input[name="confirmed"]');
  const button = form.querySelector("button");
  if (checkbox) {
    const update = () => { button.disabled = checkbox.disabled || !checkbox.checked; };
    checkbox.addEventListener("change", update);
    window.addEventListener("pageshow", update);
    update();
  }

  const culture = document.querySelector("#setup-culture");
  if (culture) {
    const trigger = document.querySelector("#open-culture");
    const continueReading = culture.querySelector("[data-culture-continue]");
    continueReading.addEventListener("click", () => {
      checkbox.checked = true;
      form.requestSubmit();
    });
    const frame = culture.querySelector("iframe");
    trigger.addEventListener("click", () => {
      culture.showModal();
      if (frame && !frame.hasAttribute("src")) frame.src = culture.dataset.readerUrl;
    });
    culture.querySelector("[data-culture-close]").addEventListener("click", () => culture.close());
    frame?.addEventListener("load", () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      const checkEnd = () => {
        const area = doc.scrollingElement;
        if (culture.open && area && area.scrollHeight - area.clientHeight - area.scrollTop <= 2) {
          checkbox.disabled = false;
          continueReading.disabled = false;
        }
      };
      doc.addEventListener("scroll", checkEnd, { passive: true });
      doc.addEventListener("keydown", event => {
        if (event.key === "Escape" && culture.open) culture.close();
      });
      checkEnd();
    });
  }
})();
