const dashboardRole = ["گزارش سیستمی", 0.5];
const management = { name: "مدیر پروژه", weight: 2.5, tasks: ["مدیریت پروژه"], locked: true };
const acquisition = { name: "جذب", weight: 2, tasks: ["جذب"], locked: true };
const roles = [
  { name: "کاوشگر (دیسکاوری)", weight: 10, tasks: ["دیسکاوری"] },
  { name: "نویسنده و آنالیزور", weight: 15, tasks: ["اسکریپت", "آنالیز"], taskWeights: [14, 1] },
  { name: "کارگردان", weight: 10, tasks: ["دکوپاژ", "آفیش کارگردانی", "هماهنگی و انتشار"], taskWeights: [3.5, 4.5, 2] },
  { name: "تصویرگر (ادیتور)", weight: 15, tasks: ["ادیت"] },
  { name: "آچار فرانسه", weight: 5, tasks: ["آفیش کمک", "استوریست"], taskWeights: [2.5, 2.5], automated: dashboardRole },
  management,
  acquisition,
];
const roleWeight = roles.reduce((total, role) => total + role.weight, dashboardRole[1]);

function taskWeight(weight, weights, index, count) {
  return weights ? weight * (weights[index] / weights.reduce((sum, part) => sum + part, 0)) : weight / count;
}

function weightedTasks({ weight, tasks, taskWeights }) {
  return tasks.map((name, index) => [
    name, taskWeight(weight, taskWeights, index, tasks.length),
  ]);
}

const baseThresholdDollars = 160;
const exchangeUnit = 1_000;

export function parseProjectAmount(input, unit = 1) {
  const text = input.trim()
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
    .replace(/٫/g, ".").replace(/٬/g, ",");
  if (!text) return null;
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(text)) return NaN;
  return Number(text.replaceAll(",", "")) * unit;
}

export function calculateProjectShares(projectAmount, exchangeRate = 1) {
  if (!Number.isFinite(projectAmount) || projectAmount < 0) {
    throw new Error("مبلغ پروژه باید یه عدد معتبر و نامنفی باشه.");
  }
  const threshold = baseThresholdDollars * exchangeRate;
  if (!Number.isFinite(threshold) || threshold <= 0) {
    throw new Error("قیمت دلار باید یه عدد معتبر و بزرگ‌تر از صفر باشه.");
  }
  const baseAmount = Math.min(projectAmount, threshold);
  const extraAmount = Math.max(projectAmount - threshold, 0);
  const extraTeamBudget = extraAmount * 0.30;
  const share = (name, baseShare, extraShare = 0) => {
    const amount = baseShare + extraShare;
    return { name, baseShare, extraShare, amount, percentage: projectAmount ? (amount / projectAmount) * 100 : 0 };
  };
  const roleShare = ([name, weight]) => share(name, baseAmount * (weight / 100), extraTeamBudget * (weight / roleWeight));
  const teamShares = roles.filter(role => role.weight > 0 && !role.locked).map(role => ({
    ...roleShare([
      role.name,
      role.weight + (role.automated?.[1] ?? 0),
    ]),
    tasks: weightedTasks(role).map(roleShare),
  }));
  const dashboard = roleShare(dashboardRole);
  const acquisitionShare = roleShare([acquisition.name, acquisition.weight]);
  const projectManagement = roleShare([management.tasks[0], management.weight]);
  const teamAmount = teamShares.reduce((sum, role) => sum + role.amount, projectManagement.amount + acquisitionShare.amount);
  const teamTotal = { name: "جمع تیم اجرایی", amount: teamAmount, percentage: projectAmount ? (teamAmount / projectAmount) * 100 : 0 };
  const projectSupport = share("تجهیزات و ایاب‌وذهاب", baseAmount * 0.10);
  const romavaCore = share("سهم پایهٔ روماوا", baseAmount * 0.30, extraAmount * 0.70);
  const romava = { ...romavaCore, name: "سهم روماوا" };
  return { projectAmount, baseAmount, extraAmount, extraTeamBudget, teamShares, taskShares: teamShares.flatMap(role => role.tasks), teamTotal, projectSupport, projectManagement, romava, romavaCore, dashboard, acquisitionShare,
    allocatedTotal: teamAmount + projectSupport.amount + romava.amount };
}

export function personalProjectShare(data, taskIndices, romavaPercent) {
  const taskAmount = taskIndices.reduce((sum, index) => sum + data.taskShares[index].amount, 0);
  const romavaAmount = data.romava.amount * (romavaPercent / 100);
  return { amount: taskAmount + romavaAmount, romavaAmount };
}

export function calculateMonthlyProjectShare(projects, monthlyExpense) {
  const projectTotal = projects.reduce((sum, project) => sum + project.projectAmount, 0);
  const gross = projects.reduce((sum, project) => sum + project.personalAmount, 0);
  const expenseShare = projectTotal > 0 ? (gross / projectTotal) * monthlyExpense : 0;
  return { projectTotal, gross, expenseShare, net: gross - expenseShare };
}

const format = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 });
const money = amount => format.format(amount) + " تومان";

function initializeProject(calculator, readExchange, reportShare, assignedRomavaPercent) {
  const plan = calculator.querySelector('[data-field="project-plan"]');
  const customFields = calculator.querySelector('[data-field="project-custom-fields"]');
  const custom = calculator.querySelector('[data-field="project-custom"]');
  const customError = calculator.querySelector('[data-field="project-custom-error"]');
  const choices = calculator.querySelector('[data-field="project-roles"]');
  const personal = calculator.querySelector('[data-field="project-personal"]');
  const personalAmountOutput = personal.querySelector('[data-field="project-personal-amount"]');
  const personalRateOutput = personal.querySelector('[data-field="project-personal-rate"]');
  const romavaRate = calculator.querySelector('[data-field="project-romava-rate"]');
  const romavaError = calculator.querySelector('[data-field="project-romava-error"]');
  const personalRomavaOutput = personal.querySelector('[data-field="project-personal-romava"]');
  const percentageBadges = new Map();
  let taskIndex = 0;
  for (const role of roles) {
    const direct = role.tasks.length === 1 && !role.automated;
    const group = document.createElement("details");
    const taskList = document.createElement("div");
    const groupTasks = [];
    if (!direct) {
      group.open = !calculator.closest("[data-calculator-stage]");
      const heading = document.createElement("summary");
      const title = document.createElement("strong");
      title.textContent = role.name;
      const selectRole = document.createElement("input");
      selectRole.type = "checkbox";
      selectRole.setAttribute("aria-label", "انتخاب همهٔ کارهای " + role.name);
      heading.append(title);
      const roleRow = document.createElement("div");
      roleRow.className = "project-role-group";
      selectRole.className = "project-role-select";
      selectRole.addEventListener("change", () => {
        for (const checkbox of groupTasks) checkbox.checked = selectRole.checked;
      });
      taskList.addEventListener("change", () => {
        const selectedCount = groupTasks.filter(checkbox => checkbox.checked).length;
        selectRole.checked = selectedCount === groupTasks.length;
        selectRole.indeterminate = selectedCount > 0 && !selectRole.checked;
      });
      const badge = document.createElement("span");
      badge.textContent = format.format(role.weight + (role.automated?.[1] ?? 0)) + "٪";
      percentageBadges.set(role.name, badge);
      heading.append(badge);
      group.append(heading);
      taskList.className = "project-role-tasks";
      group.append(taskList);
      roleRow.append(selectRole, group);
      choices.append(roleRow);
    }

    const tasks = weightedTasks(role);
    if (role.automated) tasks.push(role.automated);
    for (const [task, weight] of tasks) {
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.disabled = role.locked || role.weight === 0 || task === role.automated?.[0];
      if (!checkbox.disabled) {
        checkbox.value = taskIndex++;
        checkbox.dataset.projectTask = "";
        groupTasks.push(checkbox);
      }
      const labelText = direct ? role.name : task;
      checkbox.setAttribute("aria-label", labelText);
      label.append(checkbox, labelText);
      if (weight > 0) {
        const badge = document.createElement("span");
        badge.className = "project-task-weight";
        badge.textContent = format.format(weight) + "٪";
        percentageBadges.set(labelText, badge);
        label.append(badge);
      }
      if (direct) {
        label.className = "project-direct-role";
        choices.append(label);
      } else {
        taskList.append(label);
      }
    }
  }
  const results = calculator.querySelector('[data-field="project-results"]');
  const table = results.querySelector("tbody");
  const cards = results.querySelector('[data-field="project-totals"]');
  const extra = results.querySelector('[data-field="project-extra"]');
  const millions = amount => format.format(amount / 1_000_000);
  const upwardRate = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1, roundingMode: "ceil" });
  const rate = (percentage, aboveThreshold) =>
    (aboveThreshold ? upwardRate : format).format(Number(percentage.toPrecision(14))) + "٪";

  function update() {
    const usesCustom = plan.value === "custom";
    customFields.hidden = !usesCustom;
    const amount = usesCustom ? parseProjectAmount(custom.value, 1_000_000) : Number(plan.selectedOptions[0]?.dataset.price);
    const invalidCustom = usesCustom && amount !== null && (!Number.isFinite(amount) || amount <= 0);
    customError.hidden = !invalidCustom;
    custom.setAttribute("aria-invalid", String(invalidCustom));
    const exchangeRate = readExchange();
    const validExchange = exchangeRate > 0 && Number.isFinite(baseThresholdDollars * exchangeRate);
    const romavaPercent = romavaRate ? parseProjectAmount(romavaRate.value) ?? 0 : assignedRomavaPercent;
    const invalidRomava = !Number.isFinite(romavaPercent) || romavaPercent > 100;
    if (romavaError) romavaError.hidden = !invalidRomava;
    romavaRate?.setAttribute("aria-invalid", String(invalidRomava));
    results.hidden = !Number.isFinite(amount) || amount <= 0 || !validExchange;
    if (results.hidden) {
      reportShare(null);
      return;
    }

    const data = calculateProjectShares(amount, exchangeRate);
    const displayRate = percentage => rate(percentage, data.extraAmount > 0);
    for (const row of [...data.teamShares, ...data.taskShares, data.projectManagement, data.acquisitionShare, data.dashboard]) {
      const badge = percentageBadges.get(row.name);
      if (badge) badge.textContent = displayRate(row.percentage);
    }
    const selected = Array.from(choices.querySelectorAll("input[data-project-task]:checked:not(:disabled)"));
    personal.hidden = invalidRomava || (selected.length === 0 && romavaPercent === 0);
    const personalShare = invalidRomava ? null : personalProjectShare(data, selected.map(checkbox => Number(checkbox.value)), romavaPercent);
    reportShare(personalShare ? { projectAmount: amount, personalAmount: personalShare.amount } : null);
    if (!personal.hidden && personalShare) {
      personalAmountOutput.textContent = money(personalShare.amount);
      personalRateOutput.textContent = displayRate((personalShare.amount / amount) * 100) + " از کل پروژه";
      if (personalRomavaOutput) {
        personalRomavaOutput.hidden = romavaPercent === 0;
        personalRomavaOutput.textContent = money(personalShare.romavaAmount) + " از سهم روماوا";
      }
    }
    if (!cards) return;
    cards.innerHTML = [data.teamTotal, data.projectSupport, data.romava].map(row =>
      `<article><span>${row.name}</span><strong>${money(row.amount)}</strong><span>${displayRate(row.percentage)} از کل پروژه</span></article>`).join("");
    table.innerHTML = [...data.teamShares, data.projectManagement, data.acquisitionShare, data.teamTotal, data.projectSupport, data.romavaCore].map(row =>
      `<tr${row === data.teamTotal ? ' class="team-total"' : ""}><th scope="row">${row.name}</th><td>${millions(row.amount)}</td><td>${displayRate(row.percentage)}</td></tr>`).join("");
    results.querySelector("tfoot td").textContent = millions(data.allocatedTotal);
    results.querySelector("tfoot tr td:last-child").textContent = displayRate(100);
    extra.hidden = data.extraAmount === 0;
    extra.textContent = extra.hidden ? "" : `از ${money(data.extraAmount)} اضافه بر مرز ${money(data.baseAmount)}، ${money(data.extraTeamBudget)} به تیم اجرایی و ${money(data.romava.extraShare)} به روماوا می‌رسه.`;
  }

  plan.addEventListener("change", update);
  custom.addEventListener("input", update);
  choices.addEventListener("change", update);
  romavaRate?.addEventListener("input", update);
  return update;
}

const monthlyCalculator = typeof document !== "undefined" && document.querySelector("#project-calculator");
if (monthlyCalculator) {
  const template = monthlyCalculator.querySelector("[data-project-template]");
  const list = monthlyCalculator.querySelector("[data-project-list]");
  const exchange = monthlyCalculator.querySelector("#project-exchange");
  const exchangeError = monthlyCalculator.querySelector("#project-exchange-error");
  const readExchange = () => parseProjectAmount(exchange.value, exchangeUnit);
  const add = monthlyCalculator.querySelector("[data-project-add]");
  const expense = monthlyCalculator.querySelector("#project-month-expense");
  const expenseError = monthlyCalculator.querySelector("#project-month-error");
  const totals = monthlyCalculator.querySelector("[data-project-month-totals]");
  const status = monthlyCalculator.querySelector("[data-project-month-status]");
  const editor = monthlyCalculator.querySelector("#project-month-editor");
  const view = monthlyCalculator.querySelector("[data-project-view]");
  view.addEventListener("click", () => {
    editor.hidden = !editor.hidden;
    view.setAttribute("aria-expanded", String(!editor.hidden));
    view.textContent = editor.hidden ? "ویرایش پروژه‌ها" : "فقط نتیجه";
  });
  const grossCard = totals.querySelector('[data-month-value="gross"]').parentElement;
  const projects = new Map();
  let nextId = 0;
  let active;
  const collaboration = monthlyCalculator.closest(".collaboration-wizard");
  const forward = collaboration?.querySelector("[data-collaboration-next]");

  function setStage(stage, focus = false) {
    monthlyCalculator.dataset.calculatorStage = stage;
    syncStage();
    if (focus) monthlyCalculator.closest(".collaboration-pane")?.scrollTo(0, 0);
  }

  function syncStage() {
    if (!forward || monthlyCalculator.closest("[data-collaboration-step]").hidden) return;
    const stage = monthlyCalculator.dataset.calculatorStage;
    const validSettings = readExchange() > 0 && Number.isFinite(baseThresholdDollars * readExchange())
      && expense.getAttribute("aria-invalid") !== "true";
    const hasShare = Boolean(projects.get(active)?.share);
    forward.textContent = {
      settings: "ایجاد پروژه ←",
      amount: "انتخاب نقش‌ها ←",
      roles: "دیدن نتیجه ←",
      result: "شرایط همکاری ←",
    }[stage];
    forward.disabled = stage === "settings" ? !validSettings : stage !== "result" && !hasShare;
  }

  function renderMonth() {
    const monthlyExpense = parseProjectAmount(expense.value, 1_000_000) ?? 0;
    const validExpense = Number.isFinite(monthlyExpense) && monthlyExpense >= 0;
    expenseError.hidden = validExpense;
    expense.setAttribute("aria-invalid", String(!validExpense));
    const entries = [...projects.values()];
    const completed = entries
      .map(({ share }, index) => ({ share, number: index + 1 }))
      .filter(({ share }) => share !== null);
    totals.hidden = completed.length === 0 || !validExpense;
    status.textContent = completed.length === 0
      ? "مبلغ دست‌کم یک پروژه و نرخ دلار رو وارد کن تا جمع ماه حساب بشه."
      : completed.length < entries.length ? "جمع فعلی فقط پروژه‌هایی رو حساب می‌کنه که اطلاعاتشون کامل شده." : "";
    view.disabled = totals.hidden;
    syncStage();
    if (totals.hidden) return;
    const summary = calculateMonthlyProjectShare(completed.map(({ share }) => share), monthlyExpense);
    for (const row of totals.querySelectorAll("[data-project-breakdown]")) row.remove();
    grossCard.before(...completed.map(({ share, number }) => {
      const row = document.createElement("div");
      row.dataset.projectBreakdown = "";
      const label = document.createElement("dt");
      const value = document.createElement("dd");
      label.textContent = "سهم از پروژهٔ " + format.format(number);
      value.textContent = money(share.personalAmount);
      const percentage = document.createElement("small");
      percentage.textContent = format.format(share.personalAmount / share.projectAmount * 100) + "٪ از پروژه";
      row.append(label, value, percentage);
      return row;
    }));
    for (const output of totals.querySelectorAll("[data-month-value]")) {
      output.textContent = money(summary[output.dataset.monthValue]);
    }
  }

  function selectProject(selected) {
    active = selected;
    for (const [entry, project] of projects) {
      entry.hidden = entry !== selected;
      project.tab.setAttribute("aria-pressed", String(entry === selected));
    }
  }

  function updateProjectControls() {
    [...projects.keys()].forEach((entry, index) => {
      const label = "پروژهٔ " + format.format(index + 1);
      entry.querySelector("[data-project-heading]").textContent = label;
      projects.get(entry).tab.textContent = label;
      const remove = entry.querySelector("[data-project-remove]");
      remove.hidden = projects.size === 1;
      remove.setAttribute("aria-label", "حذف پروژهٔ " + format.format(index + 1));
    });
  }

  function addProject(focus = false) {
    const entry = template.content.firstElementChild.cloneNode(true);
    const suffix = "-" + ++nextId;
    for (const element of entry.querySelectorAll("[id], [for], [aria-describedby], [aria-labelledby]")) {
      for (const attribute of ["id", "for", "aria-describedby", "aria-labelledby"]) {
        if (element.hasAttribute(attribute)) {
          element.setAttribute(attribute, element.getAttribute(attribute).split(/\s+/).map(id => id + suffix).join(" "));
        }
      }
    }
    const tab = document.createElement("button");
    tab.type = "button";
    entry.id = "project-panel" + suffix;
    tab.setAttribute("aria-controls", entry.id);
    tab.addEventListener("click", () => {
      selectProject(entry);
      if (forward) setStage("amount", true);
    });
    const project = { tab, share: null, update: null };
    projects.set(entry, project);
    project.update = initializeProject(entry, readExchange, share => {
      project.share = share;
      renderMonth();
    }, Number(monthlyCalculator.dataset.romavaPercent ?? 0));
    entry.querySelector("[data-project-remove]").addEventListener("click", () => {
      projects.delete(entry);
      tab.remove();
      entry.remove();
      const remaining = [...projects.keys()];
      const selected = remaining.at(-1);
      selectProject(selected);
      updateProjectControls();
      renderMonth();
      projects.get(selected).tab.focus();
    });
    add.before(tab);
    list.append(entry);
    selectProject(entry);
    updateProjectControls();
    project.update();
    if (focus && !forward) entry.querySelector('[data-field="project-plan"]').focus();
  }

  add.addEventListener("click", () => {
    addProject(true);
    if (forward) setStage("amount", true);
  });
  monthlyCalculator.addEventListener("calculator-enter", syncStage);
  monthlyCalculator.addEventListener("calculator-next", () => {
    const stage = monthlyCalculator.dataset.calculatorStage;
    if (stage === "result") {
      addProject();
      setStage("amount", true);
      return;
    }
    if (stage === "settings" && projects.size === 0) addProject();
    setStage({ settings: "amount", amount: "roles", roles: "result" }[stage], true);
  });
  monthlyCalculator.addEventListener("calculator-previous", () => {
    const stage = monthlyCalculator.dataset.calculatorStage;
    setStage({ amount: "settings", roles: "amount", result: "roles" }[stage], true);
  });
  exchange.addEventListener("input", () => {
    const rate = readExchange();
    const invalid = rate !== null && (!(rate > 0) || !Number.isFinite(baseThresholdDollars * rate));
    exchangeError.hidden = !invalid;
    exchange.setAttribute("aria-invalid", String(invalid));
    for (const project of projects.values()) project.update();
    syncStage();
  });
  expense.addEventListener("input", renderMonth);
  if (forward) renderMonth();
  else addProject();
}
