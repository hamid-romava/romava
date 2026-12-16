import { dashboardBackIcon } from "./dashboard-navigation";
import type { CalculatorSettings } from "./pricing-store";
import { calculateProjectShares } from "../public/project-shares.mjs";
import { projectCalculator } from "./project-calculator";

const sampleExchangeRate = 300_000;
const smallProject = calculateProjectShares(45_000_000, sampleExchangeRate);
const largeProject = calculateProjectShares(500_000_000, sampleExchangeRate);
const number = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });

const roleCopy: Record<string, { slug: string; color: string; title?: string; description: string }> = {
  "کاوشگر (دیسکاوری)": { slug: "discovery", color: "#313827", description: "کاوشگر قبل از ساختن می‌ره سراغ مخاطب و مسئله‌ش. پیدا می‌کنه چی براش مهمه و چه سوژه‌ای ارزش ساختن داره." },
  "نویسنده و آنالیزور": { slug: "writing", color: "#844936", title: "اوستابنویس", description: "اوستابنویس میرزانویسی نمی‌کنه. اون نقاش محتواهای روماواست. ایده رو به قصه و سناریو تبدیل می‌کنه و بعد از انتشار می‌بینه چی جواب داده و دفعهٔ بعد چی بهتر می‌شه." },
  "کارگردان": { slug: "direction", color: "#270B03", description: "کارگردان سناریو رو از روی کاغذ میاره جلوی دوربین. قاب و اجرای ضبط رو می‌چینه و هماهنگی و انتشار رو جلو می‌بره." },
  "تصویرگر (ادیتور)": { slug: "editing", color: "#0F1433", title: "قابچین", description: "قابچین از بین راش‌ها لحظه‌های درست رو پیدا می‌کنه و با تصویر، صدا و ریتم، ویدئو رو برای انتشار می‌چینه." },
  "آفیش کمک": { slug: "production-support", color: "#C3B094", description: "سر ضبط حواست به آماده بودن وسایل و صحنه‌ست. تا کارگردان یه برداشت رو تموم می‌کنه، تو مقدمات برداشت بعدی رو آماده می‌کنی." },
  "استوریست": { slug: "storyteller", color: "#65765B", description: "از یه سؤال یا دغدغه‌ی مخاطب شروع می‌کنی و براش رشته‌استوری می‌سازی. هر قاب باید یه دلیل بهش بده که قاب بعدی رو هم ببینه." },
  "مدیریت پروژه": { slug: "project-management", color: "#A58B73", title: "حواس‌جمع پروژه", description: "اگه یه کار بین ادیت و انتشار گیر کنه، حواس‌جمع پروژه پیداش می‌کنه. می‌دونه توپ تو زمین کیه و کمک می‌کنه کار بره مرحلهٔ بعد." },
  "جذب": { slug: "acquisition", color: "#C48562", description: "جذب مشتری مناسب رو پیدا می‌کنه و گفت‌وگو رو تا شروع همکاری جلو می‌بره." },
};

function roleExamples(onboarding: boolean) {
  const rows = (project: typeof smallProject) => [
    ...project.teamShares.flatMap(role => role.name === "آچار فرانسه" ? role.tasks.map(({ name, amount }: { name: string; amount: number }) => ({ name, amount })) : [{
      name: role.name,
      amount: role.tasks.reduce((sum: number, task: { amount: number }) => sum + task.amount, 0),
    }]),
    project.projectManagement,
    project.acquisitionShare,
  ];
  const small = rows(smallProject);
  return rows(largeProject).map((role, index) => {
    const lowAmount = small[index].amount;
    const rates = [lowAmount / smallProject.projectAmount, role.amount / largeProject.projectAmount].sort((a, b) => a - b);
    const copy = roleCopy[role.name];
    const title = copy?.title ?? role.name;
    return `<li data-collaboration-role${index ? " hidden" : ""} style="--role-color:${copy?.color ?? "#A58B73"}">
      <h3>${title}</h3>
      <p>${copy?.description ?? ""}</p>
      <div class="collaboration-pay">
      <p class="collaboration-amount"><strong>${number.format(lowAmount / 1_000_000)} تا ${number.format(role.amount / 1_000_000)} میلیون تومان</strong></p>
      <p class="collaboration-note">به‌ازای هر پروژه</p>
      <p class="collaboration-rate">${number.format(rates[0] * 100)} تا ${number.format(rates[1] * 100)}٪ از مبلغ پروژه</p></div>
        ${copy && !onboarding ? `<a class="collaboration-role-link" href="/blackhorse?view=collaboration&amp;role=${copy.slug}">صفحهٔ نقش ↖</a>` : ""}
        </li>`;
  }).join("");
}

export function teamCollaboration(plans: Parameters<typeof projectCalculator>[0], settings?: CalculatorSettings, onboarding = false, romavaPercent = 0) {
  return `<style>
  .team-collaboration{--paper:#f6f0e6;--ink:#201d22;--accent:#762f39;--line:#d9cdc1;color:var(--ink);line-height:1.95}
  .team-collaboration h1,.team-collaboration h2,.team-collaboration h3{color:inherit;line-height:1.35;margin:0}
  .team-collaboration p{color:inherit;margin:0}
  .collaboration-hero{background:var(--paper);padding:clamp(24px,6vw,70px);display:grid;grid-template-columns:minmax(0,2.5fr) minmax(80px,1fr);gap:24px;align-items:center;overflow:hidden}
  .collaboration-hero img{width:100%;height:auto;max-width:280px;justify-self:center}
  .collaboration-hero h1{font-size:clamp(2rem,6vw,4.5rem);letter-spacing:-.055em;margin:8px 0 16px}
  .collaboration-hero h1 span,.collaboration-amount{color:var(--accent)}
  .collaboration-hero p{max-width:42ch}
  [data-collaboration-step][hidden]{display:none}
  .collaboration-step-count{display:block;color:var(--accent);font-size:.9rem;margin-bottom:12px}
  .collaboration-step-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
  .collaboration-step-actions button:disabled{opacity:.5}
  .collaboration-section{padding:clamp(24px,5vw,56px) clamp(12px,3vw,32px);border-bottom:1px solid var(--line)}
  .collaboration-section h2{font-size:clamp(1.55rem,3.8vw,2.6rem);margin-bottom:12px}
  .collaboration-section > p{max-width:70ch}
  .collaboration-wizard{height:clamp(240px,calc(100vh - 180px),640px);height:clamp(240px,calc(100svh - 180px - env(safe-area-inset-bottom,0px)),640px);min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;border:1px solid var(--line);border-radius:24px;background:#fff}
  .collaboration-wizard > header,.collaboration-step-actions{padding:10px clamp(12px,4vw,28px);margin:0}
  .collaboration-wizard > header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;border-bottom:1px solid var(--line)}
  .collaboration-wizard > header .collaboration-step-count{white-space:nowrap;margin:0}
  .collaboration-wizard progress{display:block;width:100%;height:6px;accent-color:var(--accent)}
  .collaboration-back{display:grid;place-items:center;width:44px;height:44px;min-height:44px;padding:0;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--accent)}
  .collaboration-back:disabled{visibility:hidden}
  .collaboration-step-actions{justify-content:flex-end;border-top:1px solid var(--line)}
  .collaboration-pane{min-height:0;overflow:auto;overscroll-behavior:contain}
  .collaboration-pane > section{min-height:100%;box-sizing:border-box}
  .collaboration-hero{align-content:center}
  .collaboration-role-carousel{position:relative;margin:12px 0 6px}
  .collaboration-roles{list-style:none;padding:0;margin:0}
  .collaboration-roles h3{display:grid;place-items:center;min-height:44px;margin:0 48px 8px;text-align:center}
  .collaboration-roles li{padding:14px;border-radius:14px;background:color-mix(in srgb,var(--role-color) 12%,white)}
  .collaboration-roles li[hidden]{display:none}
  .collaboration-pay{margin:8px 0}
  .collaboration-amount{font-size:clamp(1rem,3vw,1.35rem)}
  .collaboration-role-link{color:var(--accent)}
  .collaboration-role-nav{position:absolute;inset:14px 14px auto;display:flex;justify-content:space-between;pointer-events:none}
  .collaboration-role-nav button{pointer-events:auto;display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:1px solid var(--line);border-radius:50%;background:#fff;color:var(--accent);font-size:26px;line-height:1;direction:ltr}
  .collaboration-role-count{text-align:center;font-size:.85rem}
  .collaboration-role-nav button:disabled{opacity:.5}
  .collaboration-terms-sheet{position:fixed;inset:auto 0 0;margin:0 auto;box-sizing:border-box;width:min(100%,680px);max-width:none;max-height:85dvh;overflow:auto;overscroll-behavior:contain;padding:24px 24px calc(24px + env(safe-area-inset-bottom));border:1px solid var(--line);border-radius:22px 22px 0 0;background:var(--paper);color:var(--ink)}
  .collaboration-terms-sheet::backdrop{background:#201d2270}
  .collaboration-terms-sheet header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
  .collaboration-terms-sheet ol{list-style:none;padding:0;margin:20px 0}
  .collaboration-terms-sheet li{padding:12px 0;border-top:1px solid var(--line)}
  .collaboration-terms-sheet li strong{display:block;margin-bottom:4px}
  .collaboration-terms-sheet label{display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);padding-top:16px}
  .collaboration-terms-sheet input{accent-color:var(--accent)}
  @media(prefers-reduced-motion:no-preference){.collaboration-terms-sheet:popover-open{animation:collaboration-terms-in .24s ease-out}@keyframes collaboration-terms-in{from{transform:translateY(100%)}to{transform:translateY(0)}}}
  .collaboration-calculator{padding-block:12px}
  .collaboration-calculator > p{margin-bottom:16px}
  @media(max-width:530px){.collaboration-hero{grid-template-columns:minmax(0,1fr)}.collaboration-hero img{display:none}}
  </style>
  <div class="team-collaboration collaboration-wizard">
    <header><span class="collaboration-step-count" data-collaboration-count>مرحلهٔ ۱ از ۴</span><progress aria-label="پیشرفت مراحل همکاری" max="4" value="1"></progress><button class="collaboration-back" type="button" data-collaboration-prev aria-label="برگشت به مرحلهٔ قبل" disabled>${dashboardBackIcon}</button></header>
    <div class="collaboration-pane">
    <section class="collaboration-hero" data-collaboration-step>
      <div><p>مدل همکاری توی روماوا</p>
      <h1 tabindex="-1">توی کاری که می‌کنی،<br><span>سهم داری.</span></h1>
      <p>هر پروژه یه سهم اجرایی داره. هر کاری رو که به عهده می‌گیری و تحویل می‌دی، سهم همون کار رو می‌گیری.</p>
      </div>
      <img src="/blackhorse?view=brandbook&amp;asset=romava-rider-seated-v2.png" alt="" width="280" height="280">
    </section>
    <section class="collaboration-section" data-collaboration-step hidden aria-labelledby="collaboration-share">
      <h2 id="collaboration-share" tabindex="-1">اندر حکایت نقش‌ها در روماوا</h2>
      <div class="collaboration-role-carousel">
        <ul class="collaboration-roles">${roleExamples(onboarding)}</ul>
        <div class="collaboration-role-nav" role="group" aria-label="ورق زدن نقش‌ها">
          <button type="button" data-role-prev aria-label="نقش قبلی">›</button>
          <button type="button" data-role-next aria-label="نقش بعدی">‹</button>
        </div>
      </div>
      <p class="collaboration-role-count" data-role-count aria-live="polite"></p>
    </section>
    <section class="collaboration-section collaboration-calculator" data-collaboration-step hidden aria-labelledby="collaboration-calculation">
      <h2 id="collaboration-calculation" tabindex="-1">حالا سهم خودت رو حساب کن.</h2>
      ${projectCalculator(plans, true, settings, romavaPercent)}
    </section>
    <section class="collaboration-section" data-collaboration-step hidden aria-labelledby="collaboration-terms-prompt">
      <h2 id="collaboration-terms-prompt" tabindex="-1">شرایط همکاری رو بخون</h2>
      <button type="button" popovertarget="collaboration-terms-sheet">مشاهدهٔ شرایط همکاری</button>
      <section id="collaboration-terms-sheet" class="collaboration-terms-sheet" popover role="dialog" aria-labelledby="collaboration-terms">
        <header>
          <h2 id="collaboration-terms">شرایط همکاری</h2>
          <button type="button" popovertarget="collaboration-terms-sheet" popovertargetaction="hide" aria-label="بستن">×</button>
        </header>
        ${onboarding ? `<ol>
          <li><strong>موضوع همکاری</strong><p>برای هر پروژه، همکاری شامل ۳ جلسهٔ ضبط، تدوین ۱۰ محتوا و آپلود و انتشار هر محتواست.</p></li>
          <li><strong>مبلغ و پرداخت</strong><p>مبلغ هر پروژه مطابق مبلغ اعلام‌شده در مرحلهٔ قبل است. این مبلغ پس از انجام کامل خدمات و تحویل خروجی‌های منطبق با توافق، قابل پرداخت است. این مبلغ تمام حق‌الزحمه و هزینه‌های بر عهدهٔ مجری را پوشش می‌دهد. مجری بابت همین خدمات، به دلیل زمان صرف‌شده، افزایش هزینه یا با هر عنوان دیگر، حق مطالبهٔ مبلغی بیش از مبلغ اعلام‌شده را ندارد.</p></li>
          <li><strong>محرمانگی و حقوق آثار</strong><p>رمزها، دسترسی‌ها، راش‌ها، فایل‌ها و اطلاعات غیرعمومی مشتریان و مراجعان محرمانه‌اند. استفاده از آن‌ها صرفاً برای اجرای پروژه مجاز است. افشا، واگذاری کار یا دسترسی، استفادهٔ شخصی، نمایش نمونه‌کار یا بارگذاری در ابزارهای بیرونی و هوش مصنوعی ممنوع است. تغییر رمز، اطلاعات بازیابی یا مالکیت حساب و حذف محتوا بدون اجازهٔ کتبی مجاز نیست.</p>
          <p>مجری از دسترسی‌ها حفاظت می‌کند و هر نشت را بلافاصله پس از اطلاع گزارش می‌دهد.</p></li>
          <li><strong>خاتمهٔ همکاری و تحویل کار</strong><p>اگر هر طرف بخواهد همکاری را پایان دهد، باید دست‌کم ۱۴ روز تقویمی پیش از تاریخ پایان، کتبی به طرف دیگر اطلاع دهد. در این مدت، مجری فایل‌ها، خروجی‌ها، دسترسی‌های کاری و وضعیت کارهای ناتمام را تحویل می‌دهد و روال کار را به همکار جایگزین آموزش می‌دهد. پس از تأیید دریافت سالم، نسخه‌های اضافی را جز در حد الزام قانونی حذف می‌کند.</p></li>
        </ol>` : `<ol>
          <li><strong>۱. موضوع و محدودهٔ همکاری</strong><p>همکاری برای انجام خدمات تولید محتوا در محدودهٔ قرارداد هر پروژه است. شرح خدمات، تعداد جلسات، زمان تحویل و مسئولیت تجهیزات و رفت‌وآمد در قرارداد پروژه مشخص می‌شود. کار خارج از این محدوده نیاز به توافق جداگانه دارد.</p></li>
          <li><strong>۲. هماهنگی، تحویل و اصلاح</strong><p>برنامهٔ ضبط، مشخصات خروجی و موعد تحویل به‌صورت مکتوب هماهنگ می‌شود. خروجی نهایی و فایل‌های قابل‌ویرایش مطابق قرارداد تحویل داده می‌شوند و همکار ایرادهای مربوط به شرح کار توافق‌شده را برطرف می‌کند.</p></li>
          <li><strong>۳. مبلغ و تسویه</strong><p>مبلغ و زمان پرداخت طبق قرارداد هر پروژه و پس از انجام و تحویل خدمات توافق‌شده تعیین می‌شود. تغییر مبلغ یا هزینهٔ اضافی به توافق جداگانه نیاز دارد.</p></li>
          <li><strong>۴. محرمانگی، دسترسی و حقوق آثار</strong><p>اطلاعات غیرعمومی، فایل‌ها و دسترسی‌ها فقط برای اجرای پروژه استفاده می‌شوند. واگذاری کار یا دسترسی، نمایش نمونه‌کار یا بارگذاری فایل در ابزار بیرونی، از جمله ابزار هوش مصنوعی، نیاز به اجازهٔ کتبی دارد. رخداد امنیتی باید سریع گزارش شود. واگذاری حقوق مادی آثار طبق قرارداد و پس از تسویه انجام می‌شود.</p></li>
          <li><strong>۵. خاتمه و تحویل کار</strong><p>اعلام فسخ باید کتبی و قابل اثبات و دست‌کم ۱۴ روز تقویمی پیش از تاریخ مؤثر باشد. تا آن تاریخ تعهدات برقرارند. همکار فایل‌ها، دسترسی‌ها و گزارش کار ناتمام را تحویل می‌دهد. تسویهٔ کار انجام‌شده طبق قرارداد محاسبه می‌شود.</p></li>
          <li><strong>۶. مکاتبات و اختلاف</strong><p>اعلام‌ها و تأییدهای پروژه از طریق راه ارتباطی تعیین‌شده در قرارداد انجام می‌شوند. اختلاف در مرجع قانونی صالح رسیدگی می‌شود.</p></li>
        </ol>`}
        ${onboarding ? '<label><input type="checkbox" form="setup-form" name="confirmed" value="1" required data-collaboration-read> با انتخاب این گزینه، تأیید می‌کنم که شرایط همکاری را خوانده‌ام و با آن موافقم.</label><button type="submit" form="setup-form" data-collaboration-register disabled>ثبت موافقت</button>' : ''}
      </section>
    </section>
    </div>
    <footer class="collaboration-step-actions">
      <button type="button" data-collaboration-next>ادامه ←</button>
    </footer>
  </div><script src="/collaboration-roles.js" defer></script>`;
}

export function teamCollaborationRole(slug: string) {
  const entry = Object.entries(roleCopy).find(([, role]) => role.slug === slug);
  if (!entry) return null;
  const [name, role] = entry;
  return `<main class="card" aria-labelledby="team-role-title">
    <h1 id="team-role-title">${role.title ?? name}</h1>
    <p>${role.description}</p>
  </main>`;
}
