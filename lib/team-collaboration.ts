import { calculateProjectShares } from "../public/project-shares.mjs";
import { projectCalculator } from "./project-calculator";

const sampleExchangeRate = 300_000;
const smallProject = calculateProjectShares(45_000_000, sampleExchangeRate);
const largeProject = calculateProjectShares(500_000_000, sampleExchangeRate);
const number = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 });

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
    return `<li><h3>${role.name}</h3>
      <p class="collaboration-amount"><strong>${number.format(lowAmount / 1_000_000)} تا ${number.format(role.amount / 1_000_000)} میلیون تومان</strong></p>
      <p class="collaboration-note">به‌ازای هر پروژه</p>
      <p class="collaboration-rate">${number.format(rates[0] * 100)} تا ${number.format(rates[1] * 100)}٪ از مبلغ پروژه</p></li>`;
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
  .collaboration-roles{list-style:none;padding:0;margin:24px 0 12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:1px;background:var(--line);border:1px solid var(--line)}
  .collaboration-roles li{padding:18px;background:var(--paper)}
  .collaboration-roles h3{font-size:1rem}
  .collaboration-roles p.collaboration-amount{color:var(--accent);font-size:clamp(1.15rem,2.2vw,1.45rem);line-height:1.55;margin-top:8px}
  .collaboration-roles p.collaboration-rate{font-size:.9rem;margin-top:8px}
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
      <h2 id="collaboration-share">سهم هر نقش چقدره؟</h2>
      <p>اگه همهٔ کارهای یه نقش رو انجام بدی، سهم کامل کارهای اون نقش رو می‌گیری. اگه چندتا کار رو برداری، ماشین‌حساب سهمشون رو با هم جمع می‌کنه. بسته به سطح و مسئولیتی که می‌گیری، کارهایی که به عهده‌ته می‌تونه فرق کنه.</p>
      <ul class="collaboration-roles">${roleExamples()}</ul>
      <p class="collaboration-note">این‌ها نمونه‌ان، با دلار ۳۰۰ هزار تومنی. مبلغ واقعی به پروژه، نرخ دلار و کارهایی که انجام می‌دی بستگی داره. گزارش سیستمی توی سهم قابل‌انتخاب آچار فرانسه حساب نشده. مدیریت پروژه و جذب طبق مسئولیتی که بهت سپرده می‌شه حساب می‌شن.</p>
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
  </div>`;
}
