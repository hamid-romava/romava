const face = (x:number,y:number) => `<g transform="translate(${x} ${y})">
  <circle r="14" fill="#ffc562"/><path d="M-5-3v2M5-3v2"/>
  <path d="M-10 2h3M7 2h3" stroke="#e87b41" stroke-width="3"/>
</g>`;


function sketch(drawing:string) {
  return `<svg aria-hidden="true" viewBox="0 0 76 60" fill="none" stroke="#51291d" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${drawing}</svg>`;
}

const drawings = [
  sketch(`
    <path d="M14 11Q16 5 26 6L53 5Q64 5 64 16L63 36Q62 44 52 44L43 44 30 55 31 44 22 44Q12 44 13 32Z" fill="#fffaf0"/>
    ${face(38,25)}
    <path d="M29 30h18m-14-2v4m5-4v4m5-4v4M47 30l4 4-3 3-4-4z"/>
    <path d="M7 16l-4-3m5 11H3" stroke="#c34a21"/>`),
  sketch(`
    <path d="M38 17Q28 1 54 3L65 14Q53 10 48 15" fill="#e8582b"/>
    <path d="M18 45V28C18 4 58 4 58 28V45L38 54Z" fill="#edb793"/>
    ${face(38,30)}
    <path d="M13 25Q38 17 63 25L58 29Q38 24 18 29Z" fill="#fff8e9"/>
    <path d="M16 33L38 38 60 33 58 48 38 56 18 48Z" fill="#fff8e9"/>
    <path d="M26 40v6m6-4v6m6-5v7m6-8v6m6-8v6"/>`),
  sketch(`
    <ellipse cx="38" cy="44" rx="33" ry="11" stroke="#c44920" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="M32 36l-2 9h-5m19-9 2 9h5M22 30l-7 6m39-6 7 6"/>
    ${face(38,23)}<path d="M33 27q5 6 10 0M33 5l4 4 5-6"/>`),
  sketch(`
    <path d="M52 11h15M57 18h16M55 35h12" stroke="#c44920"/>
    <path d="M36 31L26 40 14 37 10 44M32 36l12 5 9-9 5 3M43 26l9-2 4 4M23 25l-9-3-5 5" stroke-width="3"/>
    <g transform="rotate(-17 33 20)">${face(33,20)}<ellipse cx="30" cy="26" rx="3" ry="2" fill="#fffaf0"/></g>
    <path d="M8 52h31m5 0h6M10 15H2l5-5m-5 5 5 5" stroke="#c44920"/>`),
];
const cues = ["چونه کم", "زره تن", "توی دایره‌ت بمون", "بیکار شدی دور شو!"];
export const rulesReminder = `<div class="rule-sketches" tabindex="0" role="region" aria-label="مرور اسلایدهای قوانین ضبط">${drawings.map((svg,i)=>`<span>${svg}${cues[i]}</span>`).join("")}</div>`;

export const illustratedRulesStyles = `<style>
.recording-rules{max-width:660px;margin:18px auto;text-align:right;line-height:1.9}
.recording-rules article{padding:20px 2px;border-bottom:1px solid #827b682e}
.recording-rules article:last-child{border:0}
.recording-rules h2{display:flex;align-items:center;gap:12px;margin:0 0 10px;font-size:19px;line-height:1.6}
.recording-rules h2 svg{width:58px;flex:none}
.recording-rules article p{margin:8px 0;font-size:16px;line-height:1.95;text-align:right}
</style>`;

export const recordingRules = `${illustratedRulesStyles}
<div class="recording-rules">
<article>
  <h2>${drawings[0]}پرچونگی ممنوع!</h2>
  <p>سر ضبط فقط درباره‌ی سناریوی همون ضبط حرف می‌زنیم. از مشاوره‌ی کلی به کلاینت گرفته تا بحث سیاسی، همه رو می‌ذاریم برای یه وقت دیگه.</p>
</article>
<article>
  <h2>${drawings[1]}زره‌پوش (رازدار باش و خودمونی نشو!)</h2>
  <p>در حدی گپ می‌زنیم که یخ مجری آب بشه. از زندگی شخصی‌مون حرف نمی‌زنیم. «رازدار زره‌پوش» هم هستیم و رازهای روماوا پیش خودمون می‌مونه.</p>
</article>
<article>
  <h2>${drawings[2]}از دایره‌ی نقشت خارج نشو!</h2>
  <p>تا وقتی همکارت ازت کمک نخواسته، وارد کارش نشو.</p>
  <p>مثلاً اگه نویسنده داره متن رو بازنویسی می‌کنه و یه ایده به ذهنت رسید، صبر کن تا خودش نظرت رو بپرسه. وقتی هم کارگردان داره از مجری اکت می‌گیره، وسط کارش نپر.</p>
  <p><strong>حرف آخر رو درباره‌ی نقش‌ها فقط اوستای ضبط می‌زنه.</strong></p>
</article>
<article>
  <h2>${drawings[3]}دور شو!</h2>
  <p>هر وقت بین ضبط‌ها کاری نداشتی، از فضای ضبط بیا بیرون.</p>
</article>
</div>`;
