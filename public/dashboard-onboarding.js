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
    const article = culture.querySelector(".setup-guide-content");
    const revealAtEnd = area => {
      if (!culture.open || !area?.clientHeight || area.scrollHeight - area.clientHeight - area.scrollTop > 2) return;
      checkbox.disabled = false;
      continueReading.disabled = false;
      continueReading.closest("footer").hidden = false;
    };
    if (article && continueReading.disabled) {
      const check = () => revealAtEnd(article);
      article.addEventListener("scroll", check, { passive: true });
      new ResizeObserver(check).observe(article);
    }
    trigger.addEventListener("click", () => {
      culture.showModal();
      if (frame && !frame.hasAttribute("src")) frame.src = culture.dataset.readerUrl;
    });
    culture.querySelector("[data-culture-close]").addEventListener("click", () => culture.close());
    frame?.addEventListener("load", () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      if (doc.URL === "about:blank") return;
      const checkEnd = () => revealAtEnd(doc.scrollingElement);
      new ResizeObserver(checkEnd).observe(doc.documentElement);
      doc.addEventListener("scroll", checkEnd, { passive: true });
      doc.addEventListener("keydown", event => {
        if (event.key === "Escape" && culture.open) culture.close();
      });
      checkEnd();
    });
  }
})();

(() => {
  const input = document.querySelector('input[name="birthday"]');
  if (!input) return;

  const calendar = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "Asia/Tehran", year: "numeric", month: "numeric", day: "numeric"
  });
  const parts = date => Object.fromEntries(calendar.formatToParts(date).map(p => [p.type, Number(p.value)]));
  const today = parts(new Date());
  const months = "فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند".split(" ");
  const fa = n => n.toLocaleString("fa-IR", {useGrouping: false});
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-label", "انتخاب تاریخ تولد");
  dialog.style.cssText = "width:min(90vw,360px);padding:20px;border:1px solid #dce3ef;border-radius:20px;color:inherit;font:inherit";
  dialog.innerHTML = '<header><strong>انتخاب تاریخ تولد</strong></header><p><select aria-label="سال تولد"></select> <select aria-label="ماه تولد"></select></p><div data-days style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center"></div><p><button type="button" data-close>بستن</button></p>';
  document.body.append(dialog);
  const [year, month] = dialog.querySelectorAll("select");
  for (let y = today.year; y >= 1300; y--) year.add(new Option(fa(y), y));
  months.forEach((name, i) => month.add(new Option(name, i + 1)));
  const grid = dialog.querySelector("[data-days]");
  function draw() {
    grid.replaceChildren();
    for (const name of ["ش","ی","د","س","چ","پ","ج"]) {
      const label = document.createElement("small");
      label.textContent = name;
      grid.append(label);
    }
    const y = Number(year.value), m = Number(month.value);
    const offset = (m-1)*30 + Math.min(m-1,6);
    for (let i = 0; i < 36; i++) {
      const date = new Date(Date.UTC(y+621, 2, 18+offset+i, 12));
      const p = parts(date);
      if (p.year !== y || p.month !== m) continue;
      const day = document.createElement("button");
      day.type = "button";
      day.textContent = fa(p.day);
      day.setAttribute("aria-label", fa(p.day)+" "+months[m-1]+" "+fa(y));
      day.style.cssText = "padding:6px 0;min-width:0;font:inherit";
      if (p.day === 1) day.style.gridColumnStart = String((date.getUTCDay()+1)%7+1);
      day.disabled = y === today.year && (m > today.month || (m === today.month && p.day > today.day));
      day.onclick = () => {
        input.value = [y,m,p.day].map(n => String(n).padStart(2,"0")).join("/");
        trigger.textContent = fa(p.day)+" "+months[m-1]+" "+fa(y);
        dialog.close();
      };
      grid.append(day);
    }
  }
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.textContent = "انتخاب تاریخ تولد";
  trigger.style.cssText = "background:#f5f5f1;color:#34382e;border:1px solid #c7c9bd;text-align:start;padding-inline:14px";
  trigger.setAttribute("aria-haspopup","dialog");
  input.type = "hidden";
  input.after(trigger);
  trigger.onclick = () => {
    const [y,m] = input.value.split("/");
    year.value = y || "1370";
    month.value = m || "1";
    draw();
    dialog.showModal();
  };
  year.onchange = month.onchange = draw;
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  input.form.addEventListener("submit", event => {
    if (!input.value) { event.preventDefault(); trigger.click(); }
  });
})();
