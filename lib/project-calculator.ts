import { defaultCalculatorSettings, type CalculatorSettings } from "./pricing-store";
import { dashboardVersion } from "./dashboard-navigation";
import type { pricedPlans } from "./pricing-plans";

export function projectCalculator(plans: ReturnType<typeof pricedPlans>, personalOnly = false, settings: CalculatorSettings = defaultCalculatorSettings, romavaPercent = 0) {
  const format = new Intl.NumberFormat("fa-IR");
  return `<style>
.project-calculator label{display:block;margin-bottom:6px;font-weight:700}
.project-calculator select{width:100%;max-width:320px}
.project-calculator input[type=text]{max-width:320px;direction:ltr;text-align:right}
.project-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}
[data-field="project-personal-title"]{margin:0}
.project-role-instructions{margin:4px 0 16px;color:#626d80}
.project-role-grid{display:grid;gap:8px}
.project-role-grid details,.project-role-grid > .project-direct-role{border:1px solid #e3e6ec;border-radius:10px;background:#fff}
.project-role-grid summary{padding:9px 12px;cursor:pointer;background:#fff;border-radius:9px}
.project-role-grid details[open] summary{border-radius:9px 9px 0 0;border-bottom:1px solid #e9ebef}
.project-role-grid summary::marker{color:#647088}
.project-role-group{position:relative}
.project-role-group summary{padding-inline-start:39px}
.project-role-group .project-role-select{position:absolute;inset-block-start:14px;inset-inline-start:12px;z-index:1}
.project-role-group:has(> input:checked) summary{background:#f3f6ff}
.project-role-grid summary span{float:left}
.project-role-grid summary span,.project-task-weight{font-size:.82em;font-weight:400;color:#68758a;font-variant-numeric:tabular-nums;text-align:left}
.project-role-tasks{display:grid}
.project-role-grid label{display:flex;gap:9px;align-items:center;min-height:44px;font-weight:400;margin:0;padding:6px 12px;cursor:pointer}
.project-role-tasks label+label{border-top:1px solid #f0f1f4}
.project-role-grid > .project-direct-role{font-weight:700}
.project-role-grid label:has(input:checked){background:#f3f6ff}
.project-role-grid label:has(input:disabled){color:#697486;cursor:default}
.project-task-weight{margin-inline-start:auto}
.project-role-grid input{width:17px;height:17px;flex:none;margin:0;accent-color:#244dff}
.project-personal-romava input{width:100%;margin-bottom:0}
[data-field="project-personal"]{margin-top:16px}
[data-field="project-personal"]:not([hidden]){display:grid;gap:4px;padding:16px;background:#f7f8fa;border:1px solid #e1e5ec;border-radius:13px}
[data-field="project-personal"] strong{font-size:24px}
[data-field="project-totals"]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;margin:16px 0}
[data-field="project-totals"] article{display:grid;gap:4px;background:#fff;padding:16px;border:1px solid #e1e5ec;border-radius:13px;align-content:start}
[data-field="project-totals"] strong{font-size:24px}
.project-calculator table{width:100%;border-collapse:collapse;text-align:right;font-size:clamp(12px,3vw,15px)}
.project-calculator :is(th,td){padding:10px 6px;border-bottom:1px solid #e4e9f2}
.project-calculator td{white-space:nowrap}
.project-calculator .team-total,.project-calculator tfoot{background:#f5f6f8;font-weight:700}
.project-calculator [role=alert]{color:#9a302a}
.project-calculator .project-month-tabs{display:flex;flex-wrap:nowrap;gap:8px;align-items:center;margin:14px 0;overflow-x:auto;padding:3px}
.project-month-tabs button{flex:none;white-space:nowrap}
.project-month-tabs button{border:1px solid #dce2ef;background:#fff;color:#26324a}
.project-month-tabs button[aria-pressed="true"]{background:#e9efff;border-color:#aebfff;color:#234fea}
.project-month-entry{border:1px solid #dce2ef;border-radius:16px;padding:clamp(10px,2.5vw,20px);min-width:0}
.project-month-entry-header{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
.project-month-entry-header h2{margin:0;font-size:1.15rem}
.project-month-entry-footer{display:flex;justify-content:flex-end;margin-top:12px}
.project-month-entry-footer button{font-size:.85rem;color:#9a302a;background:#fff;border:1px solid #e5c6c1}
.project-month-view{display:flex;justify-content:flex-end;margin-bottom:12px}
.project-month-view button{border:1px solid #dce2ef;background:#fff;color:#26324a}
.project-month-view button:disabled{opacity:.5}
#project-month-editor[hidden],[data-project-month-totals][hidden],.project-month-entry[hidden],.project-month-entry-footer button[hidden]{display:none}
.project-month-totals{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:12px;margin:16px 0 0}
.project-month-totals div{padding:12px;background:#f5f6f8;border-radius:10px}
.project-month-totals :is([data-project-breakdown], [data-project-gross]){background:#edf3ff}
.project-month-totals [data-project-expense]{background:#f9eeee}
.project-month-totals div:last-child{background:#e9efe9}
.project-calculator .project-bonus-note{margin-top:12px}
.project-bonus-note strong{color:var(--accent, inherit)}
.project-month-totals dd{margin:0;font-weight:700;font-size:1.1rem}
[data-calculator-stage]:not([data-calculator-stage="settings"]) [data-project-settings],
[data-calculator-stage="settings"] [data-project-tabs],
[data-calculator-stage="settings"] [data-project-list],
[data-calculator-stage="result"] [data-project-list],
[data-calculator-stage="amount"] [data-field="project-results"],
[data-calculator-stage="roles"] [data-project-amount-step],
[data-calculator-stage]:not([data-calculator-stage="result"]) [data-project-summary],
[data-calculator-stage]:not([data-calculator-stage="result"]) [data-project-add],
[data-calculator-stage] [data-field="project-personal"]{display:none}
[data-calculator-stage]:not([data-calculator-stage="settings"]) [data-project-start],
[data-calculator-stage] .project-month-view,
[data-calculator-stage] [data-project-add],
[data-calculator-stage] .project-month-entry-header{display:none}
[data-calculator-stage] .card,[data-calculator-stage] .project-month-entry{margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
[data-calculator-stage] .project-month-tabs{position:sticky;top:0;z-index:2;background:#fff;margin:0 0 12px;padding:4px 0}
[data-calculator-stage] .project-month-tabs button{padding:5px 12px}
[data-calculator-stage] .project-role-grid{grid-template-columns:minmax(0,1fr);gap:0}
[data-calculator-stage] .project-role-grid :is(details,.project-direct-role){border:0;border-radius:0;border-bottom:1px solid #e3e6ec}
[data-calculator-stage] .project-role-grid label{min-height:28px;padding-block:0}
[data-calculator-stage] .project-role-grid summary{padding-block:3px}
[data-calculator-stage] .project-role-group .project-role-select{inset-block-start:7px}
[data-calculator-stage] .project-role-instructions{margin-bottom:6px}
[data-calculator-stage] .project-month-totals{gap:6px;margin-top:8px}
[data-calculator-stage] .project-month-totals div{padding:6px 10px}
</style><main class="project-calculator" id="project-calculator"${personalOnly ? ' data-calculator-stage="settings"' : ""} data-romava-percent="${romavaPercent}">
  <div class="project-month-view"${personalOnly ? " hidden" : ""}><button type="button" data-project-view aria-controls="project-month-editor" aria-expanded="true" disabled>فقط نتیجه</button></div>
  ${personalOnly ? '<p data-project-start>یه پروژه اضافه کن و کارهایی رو که انجام دادی انتخاب کن.</p>' : ""}
  <div id="project-month-editor">
    <section class="card" aria-label="تنظیمات ماه" data-project-settings hidden><div class="project-fields">
        <div><label for="project-exchange">قیمت یک دلار (هزار تومان)</label>
          <input id="project-exchange" type="text" inputmode="decimal" autocomplete="off" value="${settings.dollarToman / 1000}" aria-describedby="project-exchange-error">
          <p id="project-exchange-error" role="alert" hidden>قیمت دلار باید یه عدد معتبر و بزرگ‌تر از صفر باشه.</p>
        </div>
      <div>
      <label for="project-month-expense">هزینهٔ ماهانه (میلیون تومان)</label>
      <input id="project-month-expense" type="text" inputmode="decimal" autocomplete="off" value="${settings.monthlyExpenseToman / 1_000_000}" aria-describedby="${personalOnly ? "project-month-error" : "project-month-help project-month-error"}">
      ${personalOnly ? "" : `<p id="project-month-help">سهمت از هزینه با همون نسبتی حساب می‌شه که از مجموع مبلغ پروژه‌های ماه سهم داری.</p>`}
      <p id="project-month-error" role="alert" hidden>هزینهٔ ماهانه رو به‌صورت عدد نامنفی وارد کن.</p>
      </div>
    </div></section>
    <nav class="project-month-tabs" aria-label="پروژه‌ها" data-project-tabs>
      <button type="button" data-project-add>افزودن پروژه +</button>
    </nav>
    <div data-project-list></div>
  </div>
  <section class="card" aria-labelledby="project-month-title" data-project-summary>
    <h2 id="project-month-title">${personalOnly ? "سهم اجرایی از پروژه‌ها" : "جمع ماه و خالص دریافتی"}</h2>
    <p data-project-month-status role="status"></p>
    <dl class="project-month-totals" data-project-month-totals aria-live="polite" hidden>
      ${personalOnly ? "" : `<div><dt>مجموع مبلغ پروژه‌ها</dt><dd data-month-value="projectTotal"></dd></div>`}
      <div data-project-gross><dt>سهمت از پروژه‌ها</dt><dd data-month-value="gross"></dd></div>
      <div data-project-expense><dt>سهم از هزینه (اجاره و …)</dt><dd data-month-value="expenseShare"></dd></div>
      <div data-project-net><dt>خالص دریافتی</dt><dd data-month-value="net"></dd></div>
    </dl>
    ${personalOnly ? '<p class="project-bonus-note">اگه از هدف <strong>KPI</strong> نقشت جلو بزنی، در کنار سهم اجرایی پروژه‌ها پاداش هم می‌گیری.</p>' : ""}
  </section>
  <template data-project-template>
    <article class="project-month-entry">
      <div class="project-month-entry-header"><h2 data-project-heading></h2></div>
  <section class="card" data-project-amount-step>
    <div class="project-fields">
      <div><label for="project-plan">انتخاب طرح</label>
        <select id="project-plan" data-field="project-plan">
          <option value="">طرحت رو انتخاب کن</option>
          ${plans.map(plan => `<option value="${plan.id}" data-price="${plan.priceToman}">${plan.name} · ${format.format(plan.priceToman)} تومان</option>`).join("")}
          <option value="custom">مبلغ دلخواه</option>
        </select>
      </div>
      <div id="project-custom-fields" data-field="project-custom-fields" hidden>
        <label for="project-custom">مبلغ دلخواه (میلیون تومان)</label>
        <input id="project-custom" data-field="project-custom" type="text" inputmode="decimal" autocomplete="off" placeholder="مثلاً ۵۰" aria-describedby="project-custom-error">
        <p id="project-custom-error" data-field="project-custom-error" role="alert" hidden>مبلغ پروژه باید یه عدد معتبر و بزرگ‌تر از صفر باشه.</p>
      </div>
      ${personalOnly ? "" : `<div class="project-personal-romava">
        <label for="project-romava-rate">درصد از سهم روماوا (اختیاری)</label>
        <input id="project-romava-rate" data-field="project-romava-rate" type="text" inputmode="decimal" autocomplete="off" value="۰" aria-describedby="project-romava-help project-romava-error">
        <small id="project-romava-help" data-field="project-romava-help">مثلاً ۱۰ یعنی ۱۰٪ از مبلغ کارت «سهم روماوا».</small>
        <p id="project-romava-error" data-field="project-romava-error" role="alert" hidden>یه درصد بین صفر تا ۱۰۰ وارد کن.</p>
      </div>`}
    </div>
  </section>
  <section id="project-results" data-field="project-results" hidden>
    <section class="card" aria-labelledby="project-personal-title">
      <h2 id="project-personal-title" data-field="project-personal-title">انتخاب کارهای انجام‌شده</h2>
      <p class="project-role-instructions">هر کاری رو که انجام دادی تیک بزن تا سهمت حساب بشه.</p>
      <div class="project-role-grid" id="project-roles" data-field="project-roles"></div>
      <output id="project-personal" data-field="project-personal" hidden>
        <span>سهم شما از پروژه</span>
        <strong id="project-personal-amount" data-field="project-personal-amount"></strong>
        <span id="project-personal-rate" data-field="project-personal-rate"></span>
        ${personalOnly ? "" : '<small id="project-personal-romava" data-field="project-personal-romava" hidden></small>'}
      </output>
    </section>
    ${personalOnly ? "" : `<div id="project-totals" data-field="project-totals"></div>
    <p class="notice" id="project-extra" data-field="project-extra" hidden></p>
    <section class="card"><h2>جزئیات تقسیم درآمد</h2>
      <table><thead><tr><th scope="col">نقش یا بخش</th><th scope="col">مبلغ (میلیون تومان)</th><th scope="col">درصد از کل</th></tr></thead>
      <tbody></tbody><tfoot><tr><th scope="row">جمع کل</th><td></td><td></td></tr></tfoot></table>
    </section>`}
  </section>
      <div class="project-month-entry-footer"><button type="button" data-project-remove>حذف پروژه</button></div>
    </article>
  </template>
</main><script type="module" src="/project-shares.mjs?v=${dashboardVersion}"></script>`;
}
