const decks = [
  {
    id: "analogy", name: "قیاس مع‌الافتخار!", skill: "هرگونه قیاس در این مکان بلامانع است.", color: "#3F4939",
    criterion: "شباهت رو توضیح داد و به تعداد خواسته‌شده مثال زد؟",
    cards: [
      "دریا رو به یه بازی فوتبال تشبیه کن.",
      "باجناق، از جنبهٔ بی‌خاصیت بودن. به سه چیز تشبیهش کن.",
      "مغز آدم رو به یه آشپزخونه تشبیه کن.",
      "اینترنت کند رو به سه چیز تشبیه کن.",
      "یه رابطهٔ یک‌طرفه رو به یه وسیلهٔ خونه تشبیه کن.",
      "حافظهٔ آدم، از جنبهٔ فراموش‌کاری. سه تا مشبه‌به پیدا کن.",
      "ترافیک رو به یه اتفاق توی مدرسه تشبیه کن.",
      "یه دوست قابل اعتماد رو به سه چیز تشبیه کن.",
      "استرس قبل از امتحان رو به یه حیوان تشبیه کن.",
      "صبر رو به یه کاری که تو آشپزخونه انجام می‌دیم تشبیه کن.",
    ],
  },
  {
    id: "simple", name: "راه‌راه؟ نه، ساده!", skill: "ساده‌سازی", color: "#79372D",
    criterion: "معنی اصلی رو با کلمه‌های آشنا رسوند؟",
    cards: [
      "«آدمی مخفی‌ست در زیر زبان» رو طوری بگو که یه بچهٔ ده‌ساله بفهمه.",
      "تورم رو با یه مثال از خرید روزمره توضیح بده.",
      "این جمله رو ساده کن. «تداوم رفتارهای اجتنابی مانع مواجهه با مسئله می‌شود.»",
      "الگوریتم رو برای کسی که کامپیوتر بلد نیست توضیح بده.",
      "«هر کسی را بهر کاری ساختند» رو با یه مثال روزمره توضیح بده.",
      "سوگیری تأیید رو بدون استفاده از اصطلاح تخصصی توضیح بده.",
      "اثر مرکب رو با یه مثال از زندگی روزمره بگو.",
      "این جمله رو ساده کن. «عدم انطباق انتظارات با واقعیت موجب سرخوردگی می‌شود.»",
      "اصل عرضه و تقاضا رو برای یه بچه توضیح بده.",
      "«تو نیکی می‌کن و در دجله انداز» رو به زبون امروزی بگو.",
    ],
  },
  {
    id: "concrete", name: "شعار نده!", skill: "غیرشعاری گفتن", color: "#926546",
    criterion: "یه صحنه یا رفتار مشخص گفت که بشه دیدش؟",
    cards: [
      "«به خودت ایمان داشته باش» رو به یه رفتار مشخص تبدیل کن.",
      "به جای «قدر لحظه‌ها رو بدون»، یه صحنهٔ واقعی تعریف کن.",
      "«مشتری‌مداری اولویت ماست» رو با یه اقدام قابل مشاهده بگو.",
      "«هیچ‌وقت تسلیم نشو» رو توی یه موقعیت مشخص نشون بده.",
      "«کیفیت برای ما مهمه» رو با یه نمونهٔ قابل سنجش بگو.",
      "«از منطقهٔ امنت بیرون بیا» رو به یه کار مشخص تبدیل کن.",
      "به جای «خودت رو دوست داشته باش»، یه رفتار واقعی مثال بزن.",
      "«تیم ما خلاقه» رو با تصویر یه اتفاق توی تیم نشون بده.",
      "«زمان طلاست» رو با یه انتخاب روزمره توضیح بده.",
      "«ما به قول‌هامون عمل می‌کنیم» رو با یه رفتار واقعی بگو.",
    ],
  },
  {
    id: "suspense", name: "هیچکاک", skill: "تعلیق", color: "#26333B",
    criterion: "یه سرنخ داد و جواب رو نگه داشت؟",
    cards: [
      ["چرایی", "عکاس چون پدر عروس تو راهه، نمی‌ذاره کیک رو ببرن. صحنه رو تعریف کن، ولی نگو چرا جلوشون رو می‌گیره.", "عروس چاقو رو برداشت. عکاس برای سومین بار به در نگاه کرد و گفت «فقط دو دقیقه دیگه دست نگه دارین.»"],
      ["چیستی", "توی جیب پالتوی دست‌دوم یه حلقه پیدا کردی. با لمسش و واکنشت صحنه بساز، ولی نگو چی پیدا کردی.", "یه چیز سرد و گرد ته جیب بود. زیر نور که گرفتمش، دیدم اسم دو نفر روش حک شده."],
      ["چرایی", "راننده چون پسرش توی رادیو مسابقه داره، آخر مسیر ازت می‌خواد پیاده نشی. درخواستش رو بگو، دلیلش رو لو نده.", "جلوی خونه ترمز کرد، صدای رادیو رو زیاد کرد و گفت «می‌شه یه دقیقه بمونی؟ دلم نمی‌خواد تنهایی گوش بدم.»"],
      ["چیستی", "توی فیلم قدیمیِ تولدت، خودِ فیلم‌بردار رو توی آینه دیدی. واکنشت رو بگو، ولی نگو چی دیدی.", "همه داشتن شمع‌ها رو می‌شمردن. زدم عقب، تصویر رو روی آینه نگه داشتم و پرسیدم «مامان، اون شب کی فیلم می‌گرفت؟»"],
      ["چرایی", "نانوا چون مشتری همیشگی‌ش دیر کرده، آخرین نون رو نمی‌فروشه. رفتارش رو تعریف کن، دلیلش رو نگه دار.", "پولم رو پس داد و گفت «تموم شد.» گفتم «پس اون یکی؟» ساعتش رو نگاه کرد و نون رو لای پارچه پیچید."],
      ["چیستی", "توی بسته‌ای که به دستت رسیده کلید خونهٔ قبلی‌ته. یه نشونه بده، ولی نگو توی بسته چیه.", "پاکت که افتاد روی میز، صدای فلز داد. تا اون تیکه لاک قرمز رو دیدم، یاد درِ آبی حیاطمون افتادم."],
      ["چرایی", "مادرت چون می‌خواد صدای پدربزرگ رو نگه داره، نمی‌ذاره تلفن قدیمی رو دور بندازی. کارش رو بگو، دلیلش رو نگه دار.", "مامان تلفن رو از توی کارتن اسباب‌کشی کشید بیرون. گفت «هر چی می‌خوای ببر، فقط دستت به این دکمهٔ پاک کردن نخوره.»"],
      ["چیستی", "سر میز شام پیام قبولی دانشگاهت اومده. واکنش خودت و خانواده رو تعریف کن، متن پیام رو لو نده.", "قاشقم وسط راه موند. گوشی رو دادم به بابا. عینکش رو زد، دوباره خوند و پرسید «حالا خوابگاه هم داره؟»"],
      ["چرایی", "مربی چون فهمیده کفش یکی از بچه‌ها پاره شده، از همه می‌خواد پابرهنه تمرین کنن. تصمیمش رو بگو، دلیلش رو لو نده.", "مربی یه نگاه به پای امیر انداخت، بند کفش‌های خودش رو باز کرد و گفت «بچه‌ها، امروز همه پابرهنه!»"],
      ["چیستی", "همسایه پشت در یه بچه‌گربه گذاشته. با صدا و حرکت یه سرنخ بده، ولی نگو پشت در چیه.", "زنگ رو زدن. از چشمی کسی پیدا نبود. بعد یه پنجهٔ کوچیک از زیر در اومد تو و بند کفشم رو کشید."],
    ],
  },
  {
    id: "proverb", name: "پیر ما", skill: "ضرب‌المثل", color: "#786F4C",
    criterion: "ضرب‌المثلی که گفت به این موقعیت می‌خورد؟",
    cards: [
      "تیمت نیمهٔ اول جلوئه و رفیقت از الان داره جشن قهرمانی می‌گیره. چه ضرب‌المثلی بهش می‌گی؟",
      "دو نفر هم‌زمان مسئول یه کار شدن. هر کدوم یه دستور می‌ده و آخرش کار خراب می‌شه. چه ضرب‌المثلی به این وضع می‌خوره؟",
      "دو نفر دارن اختلافشون رو حل می‌کنن. یکی دیگه بدون اینکه ازش نظر بخوان، می‌پره وسط. چه ضرب‌المثلی براش داری؟",
      "دوستت از هول اینکه زودتر پیام رو بفرسته، می‌فرستتش تو گروه اشتباهی. چه ضرب‌المثلی بهش می‌گی؟",
      "رفیقت منتظره یه کار خوب پیدا بشه، ولی هنوز یه جا هم رزومه نفرستاده. با چه ضرب‌المثلی تشویقش می‌کنی قدم اول رو برداره؟",
      "یکی کلی وعده می‌ده، ولی وقت عمل خبری ازش نیست. چه ضرب‌المثلی براش داری؟",
      "دوستت تازه دو جلسه‌ست گیتار می‌زنه و می‌خواد ولش کنه چون هنوز نمی‌تونه آهنگ محبوبش رو بزنه. با چه ضرب‌المثلی بهش می‌گی صبور باشه؟",
      "یکی هر روز یه مبلغ کوچیک کنار گذاشته و حالا با همون پول یه دوربین خریده. چه ضرب‌المثلی به ذهنت می‌رسه؟",
      "دفعهٔ قبل همهٔ فایل‌هاش پرید. این بار هم بدون نسخهٔ پشتیبان داره لپ‌تاپش رو آمادهٔ نصب مجدد می‌کنه. چه ضرب‌المثلی بهش می‌گی؟",
      "رفیقت فقط چون مطب یه دکتر خیلی شیکه، مطمئنه کارش هم عالیه. چه ضرب‌المثلی بهش می‌گی؟",
    ],
  },
  {
    id: "picture", name: "تخیل و تلفظ!", skill: "تصویرسازی", color: "#604359",
    criterion: "برای قاب‌های آبی یه سرنخ مشترک پیدا کنین.",
    cards: Array.from({ length: 10 }, (_, i) => "نقشه " + (i + 1)),
  },
] as const;

const examples: Record<string, string[]> = {
  proverb: [
    "جوجه رو آخر پاییز می‌شمرن. هنوز دوتا بازی مونده، جام رو سفارش نده!",
    "آشپز که دو تا شد، آش یا شور می‌شه یا بی‌نمک. هر دو ادمین همون پست رو منتشر کردن.",
    "نخود هر آشی نباش. این دوتا خودشون دارن با هم کنار میان.",
    "عجله کار شیطونه. پیام رو قبل از خوندن فرستادم تو گروه اشتباهی.",
    "از تو حرکت، از خدا برکت. اول نمونه‌کارت رو بفرست، شاید دعوتت کردن.",
    "دو صد گفته چون نیم کردار نیست. یه صفحه تحویل بده، قولِ یه کتاب پیشکش.",
    "گر صبر کنی ز غوره حلوا سازی. بعضی نتیجه‌ها زمان می‌خوان.",
    "قطره‌قطره جمع گردد وانگهی دریا شود. پول خرد هر روزش شد پول یه دوربین.",
    "آدم عاقل دو بار از یه سوراخ گزیده نمی‌شه. باز بدون بکاپ رفتی سراغ آپدیت؟",
    "هر گردی گردو نیست. از روی دکور مطب نمی‌شه فهمید دکتر چقدر کار بلده.",
  ],
};

function renderCard(card: string | readonly [string, string, string], deckId: string, index: number) {
  if (typeof card === "string") return `<li data-example="${examples[deckId]?.[index] ?? ""}">${card}</li>`;
  const [kind, prompt, example] = card;
  const criterion = kind === "چرایی" ? "اتفاق رو گفت و یه سرنخ داد، ولی دلیلش رو نگفت؟" : "نشونه داد، ولی نگفت دقیقاً چی بود؟";
  return `<li data-kind="${kind}" data-criterion="${criterion}" data-example="${example}">${prompt}</li>`;
}

const analogyArt = `<span class="game-art" aria-hidden="true" style="background:url(/game-analogy.webp) center/contain no-repeat"></span>`;
const pictureArt = `<span class="game-art" aria-hidden="true" style="background:url(/game-imagination.webp) center/contain no-repeat"></span>`;

function artwork(index: number) {
  return `<span class="game-art" aria-hidden="true" style="background-position:${index % 3 * 50}% ${Math.floor(index / 3) * 100}%"></span>`;
}

export function teamCardGames() {
  return `<style>
    .team-games{max-width:620px;margin:0 auto;padding:16px 0 24px;color:#2b211c}
    .team-games [hidden]{display:none!important}
    .team-games h2{font-size:21px;margin:0 0 14px;color:#2b211c}
    @font-face{font-family:GameTitle;src:url(/fonts/Lalezar-Regular.ttf);font-display:swap}
    .game-decks{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 10px;margin:16px auto 26px}
    .game-deck{position:relative;width:calc((100% - 20px)/3);cursor:pointer;min-width:0}
    .game-deck input{position:absolute;opacity:0;width:1px;height:1px}
    .game-deck-face{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px 2px;border:1px solid #d5c2ad;border-radius:16px;background:#fbf0e5;box-shadow:0 3px #ded0bb,0 5px #aa947b,0 9px 12px #49342914;text-align:center;transition:transform .2s}
    .game-deck input:not(:checked)+.game-deck-face{filter:grayscale(1);opacity:.6;transform:translateY(3px)}
    .game-deck input:focus-visible+.game-deck-face{outline:2px solid #79372d;outline-offset:3px}
    .game-art{display:block;width:80%;max-width:132px;aspect-ratio:1;background:url(/game-art.webp) 0 0/300% 200%;mix-blend-mode:multiply}
    .game-board-title,.game-deck strong,.game-card-front strong,.game-result h2{font-family:GameTitle,Yekan,sans-serif;font-weight:400}
    .game-deck strong{color:var(--deck);font-size:clamp(16px,3vw,22px);line-height:1.5}
    .game-deck small{color:#645041;font-size:12px}
    .game-deck-mark{position:absolute;inset:6px auto auto 6px;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--deck);color:white}
    .game-deck input:not(:checked)+.game-deck-face .game-deck-mark{visibility:hidden}
    .team-games .game-board-title{font-size:32px;text-align:center;margin:0;line-height:1.4}
    .team-games .game-caption{margin:4px auto 12px;text-align:center;color:#635344;line-height:1.7}
    .game-card-front{background:#fbf0e5;color:var(--deck);box-shadow:inset 0 0 0 7px #fbf0e5,inset 0 0 0 8px var(--deck);border-radius:24px}
    .game-card-front .game-art{width:clamp(100px,19svh,165px);max-width:none}
    .game-result .game-art{margin:auto}
    .game-card-back .game-criterion{margin:0;color:#534637;font-size:14px}
    .game-card-back:not([hidden]){animation:game-reveal .3s ease-out}
    .game-round-track{display:flex;gap:4px;margin:0 auto 14px;justify-content:center}
    .game-round-track span{flex:1;max-width:44px;height:5px;background:#d6ccbe;border-radius:5px}
    .game-round-track .past{background:#3f4939}
    .game-round-track .current{background:#bd6947}
    .team-games button:disabled{opacity:.45}
    @media(max-width:480px){.game-deck{width:calc(50% - 6px)}.game-deck .game-art{width:82px}.game-deck strong{font-size:18px}}
    .game-setup-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .game-setup-fields label{min-width:0}.game-setup-fields input{margin:5px 0 8px}
    .team-games button.game-primary{display:block;width:100%;min-height:48px;border-radius:14px;background:#3f4939;color:#fff;font-weight:700}
    .game-scoreboard{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-block:0 16px}
    .game-score{border:1px solid #d4c7b7;border-radius:14px;padding:10px 12px;background:#fffaf1;display:grid;gap:4px;text-align:center;overflow-wrap:anywhere}
    .game-score[data-active=true]{border-color:#79372d;box-shadow:0 0 0 1px #79372d}
    .game-score strong{font-size:24px;color:#3f4939;line-height:1.3}
    .game-turn{text-align:center;font-size:13px;color:#665747;margin:0 0 8px}
    [data-pictures]{max-width:360px;margin:auto;text-align:center;overflow-wrap:anywhere}
    [data-picture-clock]{font-size:22px;color:#79372d;font-weight:bold}
    [data-tiles]{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}
    .team-games [data-tiles] button{position:relative;opacity:1;width:100%;aspect-ratio:1;min-height:0;padding:0;border:0;border-radius:13px;background:#fff center/contain no-repeat;box-shadow:inset 0 0 0 1px #48342030}
    .team-games [data-tiles] .target{outline:3px solid #2258ad}
    [data-tiles] .target:before,[data-tiles] .picked:after{position:absolute;top:0;right:0;content:"★";background:#2258ad;color:white;border-radius:50%;width:25px;line-height:25px}
    [data-tiles] .rival,[data-tiles] .red{outline:3px solid #b32b35}
    [data-tiles] .dark{outline:3px solid #131319}
    [data-tiles] .rival:before,[data-tiles] .red:before{content:"◆";position:absolute;top:0;right:0;background:#b32b35;color:white;border-radius:50%;width:23px;line-height:23px}
    [data-tiles] :is(.red,.picked,.miss){filter:brightness(.6)}
    [data-tiles] .red:before{content:"✓"}
    [data-picture-note]{font-size:14px;line-height:1.65}
    [data-clue-size]{width:100%;font:inherit;padding:6px 12px;border-radius:12px;margin-bottom:8px;background:#fffaf1;color:#382c21}
    [data-tiles] .dark:after,[data-tiles] .miss:after{position:absolute;top:0;right:0;content:"⚠";background:#211821;color:white;border-radius:50%;width:25px;line-height:25px}
    [data-tiles] .miss:after{content:"×";background:#962e28}
    [data-tiles] .picked:after{content:"✓";background:#264e46;left:0;right:auto}
    .game-stack{position:relative;max-width:360px;margin:0 auto 16px;perspective:900px}
    .game-stack:before,.game-stack:after{content:"";position:absolute;inset:8px 8px -5px;border:1px solid #c3b094;border-radius:25px;background:#e9ddc3;z-index:-1}
    .game-stack:after{inset:10px 13px -10px;z-index:-2}
    .game-card{display:grid;min-height:clamp(240px,43vh,340px);border:1px solid #d6c3a8;border-radius:25px;background:var(--deck,#3f4939);color:#fff;overflow:hidden;box-shadow:0 12px 30px #2b211c20;animation:game-reveal .35s ease-out}
    .game-card-front,.game-card-back{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center}
    .game-card-front strong{font-size:30px}
    .game-card-front small{font-size:14px;color:#574638}
    .game-card-back{background:#fff9ee;color:#2b211c}
    .game-card-back .game-prompt{font-size:clamp(18px,4.7vw,24px);font-weight:700;line-height:1.7;margin:0;color:#2b211c}
    .game-card-back .game-card-kind{font-size:13px;color:#79372d;margin:0}
    .game-card-back .game-time{font:600 36px/1.2 Yekan,sans-serif;color:#79372d}
    .game-time-track{height:5px;width:100%;background:#e9ddc3;border-radius:10px;overflow:hidden}
    .game-time-track>span{display:block;height:100%;background:#79372d;width:100%;transition:width .15s linear}
    [data-game-example]{background:#f7eddf;color:#382c21;border-radius:16px;padding:12px;line-height:1.9}.game-judge{text-align:center}.game-judge p{color:#2b211c;font-weight:700}
    .game-decisions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .game-decisions button{min-height:48px;background:#e8eee5;color:#32462f;font-weight:700}
    .game-decisions button[data-point="0"]{background:#f6e6e2;color:#79372d}
    .game-result{text-align:center;padding:32px 12px;background:#fff9ee;border-radius:20px;border:1px solid #d6c3a8}
    .game-result h2{font-size:27px;overflow-wrap:anywhere}
    .game-result p{color:#665747}.game-result button{margin-top:12px}
    @keyframes game-reveal{from{transform:rotateY(65deg);opacity:.4}to{transform:rotateY(0);opacity:1}}
    @media(prefers-reduced-motion:reduce){.game-card,.game-card-back:not([hidden]){animation:none}.game-deck-face,.game-time-track>span{transition:none}}
  </style>
  <h1>بازی‌های کارتی</h1>
  <main class="team-games" id="team-card-games">
    <form data-game-setup>
      <h2 class="game-board-title">نوبتِ حرف توئه!</h2>
      <p class="game-caption">هر دور، یه مهارت و دو سؤال متفاوت. زمان هر دو نفر برابره و نفر مقابل داوره. توی «تخیل و تلفظ!» با هم امتیاز می‌گیرین.</p>
      <h2>با کدوم دسته‌ها بازی کنیم؟</h2>
      <div class="game-decks">${decks.map((deck, index) => `
        <label class="game-deck" style="--deck:${deck.color}">
          <input type="checkbox" name="deck" value="${deck.id}" checked>
          <span class="game-deck-face"><span class="game-deck-mark" aria-hidden="true">✓</span>${deck.id === "picture" ? pictureArt : deck.id === "analogy" ? analogyArt : artwork(index)}<strong>${deck.name}</strong><small>${deck.skill}</small></span>
        </label>`).join("")}</div>
      <div class="game-setup-fields">
        <label>بازیکن اول<input name="player1" maxlength="40" placeholder="اسم بازیکن اول" required></label>
        <label>بازیکن دوم<input name="player2" maxlength="40" placeholder="اسم بازیکن دوم" required></label>
        <label>تعداد دور<input name="rounds" type="number" min="1" max="30" value="5" required inputmode="numeric"></label>
        <label>زمان هر نفر (ثانیه)<input name="seconds" type="number" min="5" max="120" value="20" required inputmode="numeric"></label>
      </div>
      <p class="game-caption" data-game-capacity role="status"></p>
      <button class="game-primary" type="submit">شروع بازی</button>
    </form>
    <section data-game-play hidden>
      <div class="game-scoreboard">
        <div class="game-score" data-score-player="0"><span data-player-name></span><strong data-player-score>۰</strong></div>
        <div class="game-score" data-score-player="1"><span data-player-name></span><strong data-player-score>۰</strong></div>
      </div>
      <div class="game-round-track" aria-hidden="true"></div>
      <p class="game-turn" data-game-turn></p>
      <section data-pictures hidden>
        <strong data-picture-clock></strong>
        <div data-picture-note aria-live="polite"></div>
        <div data-tiles></div>
        <select data-clue-size aria-label="تعداد تصویرهای مرتبط با سرنخ" hidden></select>
        <button class="game-primary" type="button" data-picture-action></button>
      </section>
      <div class="game-stack"><div class="game-card" data-game-card>
        <div class="game-card-front" data-game-front></div>
        <div class="game-card-back" data-game-back hidden>
          <p class="game-card-kind" data-game-kind></p>
          <p class="game-prompt" data-game-prompt></p>
          <p class="game-criterion" data-criterion></p>
          <span class="game-time" data-game-time role="timer" aria-live="off" dir="ltr">۲۰</span>
          <div class="game-time-track" aria-hidden="true"><span data-game-progress></span></div>
        </div>
      </div></div>
      <button type="button" class="game-primary" data-game-reveal>کارت رو برگردون</button>
      <section class="game-judge" data-game-judge hidden>
        <div data-game-example hidden><strong>یه جواب نمونه</strong><div></div></div>
        <p data-game-verdict></p>
        <div class="game-decisions"><button type="button" data-point="1">جواب داد ✓</button><button type="button" data-point="0">جواب نداد ×</button></div>
      </section>
    </section>
    <section class="game-result" data-game-result hidden>
      ${artwork(5)}<h2 data-game-winner></h2><p data-game-final-score></p>
      <button type="button" class="game-primary" data-game-restart>بازی دوباره</button>
    </section>
    ${decks.map((deck, index) => `<template data-deck-id="${deck.id}" data-name="${deck.name}" data-color="${deck.color}" data-criterion="${deck.criterion}"><div data-deck-front>${deck.id === "picture" ? pictureArt : deck.id === "analogy" ? analogyArt : artwork(index)}<strong>${deck.name}</strong><small>${deck.skill}</small></div><ul>${deck.cards.map((card, i) => renderCard(card, deck.id, i)).join("")}</ul></template>`).join("")}
  </main><script src="/team-card-games.js?v=7" defer></script>`;
}
