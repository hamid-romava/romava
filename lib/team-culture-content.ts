import { illustratedRulesStyles } from "./recording-rules";

function cultureIcon(drawing: string) {
  return `<svg aria-hidden="true" viewBox="0 0 76 60" fill="none" stroke="#2B211C" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`;
}

const shield = cultureIcon(`
  <path d="M37 6c8 5 17 7 24 8l-1 14c-1 12-10 21-22 26-12-5-21-14-23-26l-1-14c8-1 16-3 23-8Z" fill="#BAA18A"/>
  <path d="M38 12c6 4 12 5 17 6l-1 10c-1 9-7 16-16 21-8-4-15-11-16-21l-1-10c6-1 12-2 17-6Z" fill="#3F4939"/>
  <path d="m38 20 9 10-9 10-9-10Z" fill="#E9DDC3"/>
  <path d="m38 26 4 4-4 4-4-4Z" fill="#79372D" stroke="none"/>
`);

const obstacle = cultureIcon(`
  <path d="M7 48c11 1 17-1 25-2m13 1c8 2 15 2 24 0"/>
  <path d="m25 46 3-10 10-5 9 5 5 11Z" fill="#BAA18A"/>
  <path d="m28 36 10 5 9-5"/>
  <path d="M11 37c5-14 17-23 32-23 8 0 15 3 21 9m-11-1 11 1-3-10" stroke="#79372D"/>
  <path d="m31 8 2-4m-9 7-3-3" stroke="#3F4939"/>
`);

const checklist = cultureIcon(`
  <path d="m22 13 34-2 2 41-35 2Z" fill="#E9DDC3"/>
  <path d="m31 10 5-1c0-4 7-5 8-1l5 1v7l-18 1Z" fill="#BAA18A"/>
  <path d="m29 26 3 3 5-6m-8 16 3 3 5-6" stroke="#3F4939"/>
  <path d="m42 27 9-1m-8 14 9-1"/>
  <path d="m64 13 5-4m-3 12 7-1M15 36l-6 2" stroke="#79372D"/>
`);

export const cultureAddendumCards = `${illustratedRulesStyles}<div class="recording-rules">
  <article><h2>${shield}رازدار زره‌پوش</h2>
    <p>یه سری چیزها رازهای بین خودمونه و واسشون زره می‌پوشیم. هر چیزی که توی سایت روماوا منتشر نشده بین خودمون می‌مونه. مثلاً قیمت طرح‌ها، مدل کار کردنمون و استراتژی‌های فصلی و ماهانه.</p></article>
  <article><h2>${obstacle}غر زدن ممنوع</h2>
    <p>توی کار، وقتی یه سنگ جلوی پامون می‌افته، به چشم یه چالش بهش نگاه می‌کنیم. می‌گیم کجا گیر کردیم و دنبال راهی می‌گردیم که ازش رد بشیم.</p>
  </article>
  <article><h2>${checklist}حواس‌جمع</h2>
    <p>وقتی سیستم رو باز می‌کنیم، اولین کارمون اینه که تسک‌هامون رو توی کلیک‌آپ چک کنیم.</p>
    <p>قبل از اینکه یه تسک رو Done کنیم، حواسمون هست همهٔ موارد چک‌لیستش انجام شده باشه. همین که کار تموم شد، توی کلیک‌آپ هم Done می‌زنیم.</p>
    <p>تا تسک‌های اون روز رو انجام ندیم و توی کلیک‌آپ Done نزنیم، پامون رو بیرون نمی‌ذاریم :))</p>
  </article>
</div>`;

export const cultureIntroduction = `<p><a href="/culture" target="_blank" rel="noopener">فرهنگ‌نامه روماوا ↗</a></p>${cultureAddendumCards}`;
