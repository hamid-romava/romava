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
  "آچار فرانسه": { slug: "production-support", color: "#C3B094", description: "آچار فرانسه هر جا دست کم داریم وارد می‌شه. سر آفیش کمک می‌کنه و برای پیج رشته‌استوری می‌سازه." },
  "مدیریت پروژه": { slug: "project-management", color: "#A58B73", title: "حواس‌جمع پروژه", description: "اگه یه کار بین ادیت و انتشار گیر کنه، حواس‌جمع پروژه پیداش می‌کنه. می‌دونه توپ تو زمین کیه و کمک می‌کنه کار بره مرحلهٔ بعد." },
  "جذب": { slug: "acquisition", color: "#C48562", description: "جذب مشتری مناسب رو پیدا می‌کنه و گفت‌وگو رو تا شروع همکاری جلو می‌بره." },
};

function roleExamples() {
  const rows = (project: typeof smallProject) => [
    ...project.teamShares.map(role => ({
      name: role.name,
      amount: role.tasks.reduce((sum: number, task: { amount: number }) => sum + task.amount, 0),
    })),
    project.projectManagement,
    project.acquisitionShare,
  ];
  const small = rows(smallProject);
  return rows(largeProject).map((role, index) => {
    const lowAmount = small[index].amount;
    const rates = [lowAmount / smallProject.projectAmount, role.amount / largeProject.projectAmount].sort((a, b) => a - b);
    const copy = roleCopy[role.name];
    const title = copy?.title ?? role.name;
    const bodyId = `collaboration-role-${index}`;
    return `<li class="collaboration-role-card" style="--role-color:${copy?.color ?? "#A58B73"}">
      <button class="collaboration-role-toggle" type="button" aria-label="${title}" aria-controls="${bodyId}" aria-expanded="false"></button>
      <div class="collaboration-role-faces">
        <div class="collaboration-role-front" aria-hidden="true"><strong>${title}</strong><span>دیدن نقش و سهم <i>↶</i></span></div>
        <div class="collaboration-role-body" id="${bodyId}"><p class="collaboration-role-description">${copy?.description ?? ""}</p>
      <div class="collaboration-pay">
      <p class="collaboration-amount"><strong>${number.format(lowAmount / 1_000_000)} تا ${number.format(role.amount / 1_000_000)} میلیون تومان</strong></p>
      <p class="collaboration-note">به‌ازای هر پروژه</p>
      <p class="collaboration-rate">${number.format(rates[0] * 100)} تا ${number.format(rates[1] * 100)}٪ از مبلغ پروژه</p></div>
        ${copy ? `<a class="collaboration-role-link" href="/blackhorse?view=collaboration&amp;role=${copy.slug}">صفحهٔ نقش ↖</a>` : ""}
        </div></div></li>`;
  }).join("");
}

export function teamCollaboration(plans: Parameters<typeof projectCalculator>[0]) {
  return `<style>
  .team-collaboration{--paper:#f6f0e6;--ink:#201d22;--accent:#762f39;--line:#d9cdc1;color:var(--ink);line-height:1.95}
  .team-collaboration h1,.team-collaboration h2,.team-collaboration h3{color:inherit;line-height:1.35;margin:0}
  .team-collaboration p{color:inherit;margin:0}
  .collaboration-hero{background:var(--paper);padding:clamp(24px,6vw,70px);display:grid;grid-template-columns:minmax(0,2.5fr) minmax(80px,1fr);gap:24px;align-items:center;overflow:hidden}
  .collaboration-hero img{width:100%;height:auto;max-width:280px;justify-self:center}
  .collaboration-hero h1{font-size:clamp(2rem,6vw,4.5rem);letter-spacing:-.055em;margin:8px 0 16px}
  .collaboration-hero h1 span,.collaboration-amount{color:var(--accent)}
  .collaboration-hero p{max-width:42ch}
  .collaboration-cta{display:inline-block;color:var(--accent);font-weight:700;margin-top:18px;text-underline-offset:4px}
  .collaboration-section{padding:clamp(24px,5vw,56px) clamp(12px,3vw,32px);border-bottom:1px solid var(--line)}
  .collaboration-section h2{font-size:clamp(1.55rem,3.8vw,2.6rem);margin-bottom:12px}
  .collaboration-section > p{max-width:70ch}
  .collaboration-roles{list-style:none;padding:0;width:min(100% - clamp(20px,6vw,64px),720px);margin:24px auto 16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,2vw,14px)}
  .collaboration-role-card{position:relative;min-width:0;perspective:1100px}
  .collaboration-role-toggle{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:18px;background:transparent!important;box-shadow:none;z-index:1;cursor:pointer}
  .collaboration-role-toggle:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
  .collaboration-role-faces{position:relative;z-index:2;pointer-events:none;display:grid;height:100%;transform-style:preserve-3d;transition:transform .42s ease}
  .collaboration-role-card[data-flipped] .collaboration-role-faces{transform:rotateY(180deg)}
  .collaboration-role-front,.collaboration-role-body{grid-area:1/1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:clamp(8px,2vw,16px);border:1px solid color-mix(in srgb,var(--role-color) 22%,white);border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow-wrap:anywhere}
  .collaboration-role-front{background:color-mix(in srgb,var(--role-color) 16%,white);color:var(--ink);justify-content:center;align-items:center;text-align:center}
  .collaboration-role-front strong{font-size:clamp(.95rem,2.5vw,1.45rem);line-height:1.45}
  .collaboration-role-front span{font-size:.75rem;color:var(--accent)}
  .collaboration-role-front i{font-style:normal;margin-inline-start:4px}
  .collaboration-role-body{background:color-mix(in srgb,var(--role-color) 6%,white);transform:rotateY(180deg);visibility:hidden;transition:visibility 0s .21s}
  .collaboration-role-card[data-flipped] .collaboration-role-front{visibility:hidden;transition:visibility 0s .21s}
  .collaboration-role-card[data-flipped] .collaboration-role-body{visibility:visible}
  .collaboration-role-link{pointer-events:auto;align-self:start;color:var(--accent);font-size:.84rem;font-weight:700;text-underline-offset:3px}
  .collaboration-role-link:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
  .collaboration-role-body .collaboration-role-description{font-size:clamp(.76rem,2.3vw,.94rem);color:#41383d;line-height:1.8}
  .collaboration-pay{padding:clamp(6px,1.5vw,10px);background:color-mix(in srgb,var(--role-color) 12%,white);border-radius:10px}
  .collaboration-roles p.collaboration-amount{color:var(--accent);font-size:clamp(.9rem,2.5vw,1.4rem);line-height:1.55}
  .collaboration-roles p.collaboration-rate{font-size:clamp(.72rem,2vw,.84rem);margin-top:7px;padding-top:6px;border-top:1px solid var(--line)}
  @media(prefers-reduced-motion:reduce){.collaboration-role-faces,.collaboration-role-front,.collaboration-role-body{transition:none!important}}
  .team-collaboration .collaboration-note{font-size:.84rem;color:#48536a}
  .collaboration-bonus{margin-top:28px;background:#232a38;color:var(--paper);border:0}
  .collaboration-bonus strong{color:#ebcbb5}
  .collaboration-calculator{padding-top:32px}
  .collaboration-calculator > p{margin-bottom:16px}
  @media(max-width:530px){.collaboration-hero{grid-template-columns:minmax(0,1fr)}.collaboration-hero img{width:100%;max-width:210px;justify-self:start}}
  </style>
  <div class="team-collaboration">
    <section class="collaboration-hero">
      <div><p>مدل همکاری توی روماوا</p>
      <h1>توی کاری که می‌سازی،<br><span>سهم داری.</span></h1>
      <p>هر پروژه یه سهم اجرایی داره. هر کاری رو که به عهده می‌گیری و تحویل می‌دی، سهم همون کار رو می‌گیری.</p>
      <a class="collaboration-cta" href="#project-calculator">سهمم رو حساب کنم ↓</a></div>
      <img src="/blackhorse?view=brandbook&amp;asset=romava-rider-seated-v2.png" alt="" width="280" height="280">
    </section>
    <section class="collaboration-section" aria-labelledby="collaboration-share">
      <h2 id="collaboration-share">اندر حکایت نقش‌ها در روماوا</h2>
      <p>اگه همهٔ کارهای یه نقش رو انجام بدی، سهم کامل کارهای اون نقش رو می‌گیری. اگه چندتا کار رو برداری، ماشین‌حساب سهمشون رو با هم جمع می‌کنه. بسته به سطح و مسئولیتی که می‌گیری، کارهایی که به عهده‌ته می‌تونه فرق کنه.</p>
      <ul class="collaboration-roles">${roleExamples()}</ul>
      <p class="collaboration-note">این‌ها نمونه‌ان، با دلار ۳۰۰ هزار تومنی. مبلغ واقعی به پروژه، نرخ دلار و کارهایی که انجام می‌دی بستگی داره. گزارش سیستمی توی سهم قابل‌انتخاب آچار فرانسه حساب نشده. حواس‌جمع پروژه و جذب طبق مسئولیتی که بهت سپرده می‌شه حساب می‌شن.</p>
    </section>
    <section class="collaboration-section collaboration-bonus" aria-labelledby="collaboration-bonus">
      <h2 id="collaboration-bonus">از هدف جلو بزنی، پاداش هم داری.</h2>
      <p>تیم با <strong>OKR</strong> مشخص می‌کنه می‌خوایم به چه نتیجه‌ای برسیم. برای نقش تو هم یه <strong>KPI</strong> داریم تا معلوم باشه پیشرفت رو با چی می‌سنجیم. اگه از هدفی که برای نقش تو گذاشتیم جلو بزنی، در کنار سهم اجرایی پروژه پاداش هم می‌گیری.</p>
    </section>
    <section class="collaboration-section collaboration-calculator" aria-labelledby="collaboration-calculation">
      <h2 id="collaboration-calculation">حالا سهم خودت رو حساب کن.</h2>
      <p>طرحت یا مبلغ دلخواه رو وارد کن، نرخ دلار رو بزن و کارهایی که انجام می‌دی تیک بزن.</p>
      ${projectCalculator(plans, true)}
    </section>
  </div><script src="/collaboration-roles.js" defer></script>`;
}

export function teamCollaborationRole(slug: string) {
  const entry = Object.entries(roleCopy).find(([, role]) => role.slug === slug);
  if (!entry) return null;
  const [name, role] = entry;
  return `<main class="card" aria-labelledby="team-role-title">
    <a href="/blackhorse?view=collaboration#collaboration-share">برگشت به نقش‌ها →</a>
    <h1 id="team-role-title">${role.title ?? name}</h1>
    <p>${role.description}</p>
  </main>`;
}
