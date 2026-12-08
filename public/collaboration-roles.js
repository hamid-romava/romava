const wizard = document.querySelector(".collaboration-wizard");

if (wizard) {
  const pane = wizard.querySelector(".collaboration-pane");
  const steps = [...pane.querySelectorAll("[data-collaboration-step]")];
  const count = wizard.querySelector("[data-collaboration-count]");
  const progress = wizard.querySelector("progress");
  const previous = wizard.querySelector("[data-collaboration-prev]");
  const next = wizard.querySelector("[data-collaboration-next]");
  const calculator = wizard.querySelector("#project-calculator");
  const readTerms = wizard.querySelector("[data-collaboration-read]");
  const register = wizard.querySelector("[data-collaboration-register]");
  const calculatorStep = steps.findIndex(panel => panel.contains(calculator));
  const roles = [...wizard.querySelectorAll("[data-collaboration-role]")];
  const roleCount = wizard.querySelector("[data-role-count]");
  const previousRole = wizard.querySelector("[data-role-prev]");
  const nextRole = wizard.querySelector("[data-role-next]");
  const format = new Intl.NumberFormat("fa-IR");
  let step = location.hash === "#collaboration-share" ? 1 : 0;
  let role = 0;

  function renderStep(focus = false) {
    steps.forEach((panel, index) => { panel.hidden = index !== step; });
    count.textContent = `مرحلهٔ ${format.format(step + 1)} از ${format.format(steps.length)}`;
    progress.value = step + 1;
    previous.disabled = step === 0;
    next.textContent = "ادامه ←";
    next.disabled = false;
    next.hidden = step === steps.length - 1;
    if (step === calculatorStep) calculator.dispatchEvent(new Event("calculator-enter"));
    pane.scrollTop = 0;
    if (focus) steps[step].querySelector("h1, h2").focus({ preventScroll: true });
  }

  function renderRole() {
    roles.forEach((card, index) => { card.hidden = index !== role; });
    roleCount.textContent = `${format.format(role + 1)} از ${format.format(roles.length)}`;
    previousRole.disabled = role === 0;
    nextRole.disabled = role === roles.length - 1;
  }

  previous.addEventListener("click", () => {
    if (step === calculatorStep && calculator.dataset.calculatorStage !== "settings") {
      calculator.dispatchEvent(new Event("calculator-previous"));
      return;
    }
    step--;
    renderStep(true);
  });
  next.addEventListener("click", () => {
    if (step === calculatorStep && calculator.dataset.calculatorStage !== "result") {
      calculator.dispatchEvent(new Event("calculator-next"));
      return;
    }
    step++;
    renderStep(true);
  });
  readTerms?.addEventListener("change", () => { register.disabled = !readTerms.checked; });
  previousRole.addEventListener("click", () => { role--; renderRole(); });
  nextRole.addEventListener("click", () => { role++; renderRole(); });
  renderRole();
  renderStep();
}
