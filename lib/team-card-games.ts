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
    id: "simple", name: "لپ کلام", skill: "ساده‌سازی", color: "#79372D",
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
  {
    id:"turn", name:"رودست", skill:"آخرش ورق رو برگردون", color:"#973724",
    criterion:"با یه جمله برداشت اولمون رو عوض کرد؟ سرنخِ پایان توی خود داستان بود؟",
    cards:[
      "هر روز جلوی مدرسه منتظر می‌ایستاد. همهٔ بچه‌ها که می‌رفتن، تازه در ماشین رو باز می‌کرد. آخرش رو بگو.",
      "عروس گفت «تا اون نیاد، بله نمی‌گم.» همه برگشتن سمت در. کی اومد؟",
      "با دسته‌گل رفت دم خونهٔ همسر سابقش. شوهر جدیدش در رو باز کرد و بغلش کرد. چرا؟",
      "گفت «این آخرین شبیه که توی این خونه می‌خوابیم.» بچه‌ها از خوشحالی جیغ کشیدن. ادامه بده.",
      "قاضی عکس رو دید، عینکش رو برداشت و گفت «این که خودمم!» ادامه بده.",
      "هر شب ساعت ده، همسایه سه بار به دیوار می‌زد. شبی که نزد، زنگ زدم اورژانس. چرا؟",
      "مشتری بعد از اولین قاشق گفت «می‌شه آشپز رو صدا کنین؟» آشپز با ترس اومد. مشتری چی گفت؟",
      "بابام بالاخره بعد از سی سال بهم گفت «از فردا دیگه نیا مغازه.» بعد کلید رو گذاشت توی دستم. چرا؟",
      "وقتی سارق عکس روی یخچال رو دید، هرچی برداشته بود سر جاش گذاشت. چی دید؟",
      "تماشاچی‌ها برای آخرین نفر مسابقه بیشتر از نفر اول دست زدن. چرا؟"
    ]
  },
  {
    id:"contrast",name:"تضاد",skill:"لانگ دیستنس خوبه!",color:"#27504b",
    criterion:"یه نگاه مخالف یا راه سوم گفت که بشه ازش دفاع کرد؟",
    cards:[
      "دیت اول رو پسر باید حساب کنه.",
      "رابطهٔ راه دور آخر و عاقبت نداره.",
      "برای اینکه پیجت رشد کنه باید هر روز پست بذاری.",
      "هرچی عروسی شلوغ‌تر باشه بیشتر خوش می‌گذره.",
      "آدم اگه دوستت داشته باشه خودش می‌فهمه چی می‌خوای.",
      "اونی که تا دیروقت شرکت می‌مونه بیشتر از بقیه کار می‌کنه.",
      "هرچی دوربین گرون‌تر باشه، فیلم بهتر می‌شه.",
      "با رفیقت شریک نشو، رفاقتتون خراب می‌شه.",
      "مشتری همیشه حق داره.",
      "تو مصاحبهٔ کاری نباید از نقطه‌ضعفت حرف بزنی."
    ]
  },
] as const;
export const gameDeckIds:string[]=decks.map(deck=>deck.id);

const examples: Record<string, string[]> = {
  turn:[
    "مدیر مدرسه سوار شد و گفت «بابا جان، من الان خودم دوتا نوه دارم، بذار تنها برم خونه!»",
    "مترجم زبان اشاره رسید. عروس می‌خواست مامانش هم بله‌ش رو بشنوه.",
    "گل رو داد دست داماد و گفت «مرسی که قبول کردی بابای دخترم باشی، وقتی من مأموریت دریام.»",
    "پدر پرده رو کنار زد و خونهٔ درختی‌ای رو نشون داد که بالاخره آماده شده بود.",
    "عکاس گفت «حالا که مطمئن شدین عکس مال خودتونه، می‌شه هزینهٔ آتلیه رو بدین؟»",
    "قرارمون این بود که اگه حالش خوبه، لازم نیست هر شب برم فشارش رو بگیرم.",
    "«مامان، قرار بود بازنشسته شی! اینجا هم پیدات کردم.»",
    "گفت «تابلو رو عوض کردم. حالا مغازه مال توئه، منم فردا میام شاگردی.»",
    "توی عکس بچگی خودش، همون جای خالی دندون جلوش بود. بالاخره خونهٔ مادرش رو پیدا کرده بود.",
    "وسط راه ایستاده بود تا بند کفش رقیب نابیناش رو ببنده."
  ],
  contrast:[
    "دیت اول رو هرکی اون یکی رو دعوت کرده حساب کنه.",
    "لانگ دیستنس خوبه، چون مجبورت می‌کنه از روزت حرف بزنی. قبلاً کنار هم فقط فیلم می‌دیدیم.",
    "اگه یه روز پست نذارم و بشینم سؤال‌های دایرکت رو بخونم، شاید پست فردام بیشتر به درد مردم بخوره.",
    "من عروسی کوچیک می‌خوام که بتونم با همهٔ مهمونام برقصم.",
    "حتی اونی که دوستم داره نمی‌دونه الان دلم می‌خواد بغلم کنه یا تنها باشم.",
    "شاید اونی که ساعت پنج می‌ره، همون کار رو توی نصف زمان تموم کرده.",
    "گاهی با گوشی یه لحظه رو می‌گیری که تا دوربین رو از کیف دربیاری تموم شده.",
    "من با رفیقم شریک می‌شم، چون قبلاً دیدم وقتی اختلاف داریم چطوری حلش می‌کنه.",
    "مشتری می‌دونه کجای کارش درد می‌کنه، ولی ممکنه راه‌حل رو اشتباه انتخاب کرده باشه.",
    "گفتن اینکه کجا کمک لازم دارم، از قبول کردن کاری که بلد نیستم حرفه‌ای‌تره."
  ],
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

type Lobby = {me:string;players:{id:string;name:string;points:number}[];recent:{time:string;players:{name:string;score:number}[]}[]};
function art(id:string,index:number) {
  if(id==="analogy") return analogyArt;
  if(id==="picture") return pictureArt;
  if(id==="turn"||id==="contrast") return `<span class="game-art" aria-hidden="true" style="background:url(/game-turn.webp) ${id==="turn"?"left":"right"} center/200% 100% no-repeat"></span>`;
  return artwork(index);
}

export function teamCardGames(lobby:Lobby,csrf:string) {
  const esc=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const num=(n:number)=>n.toLocaleString("fa-IR");
  const me=lobby.players.find(p=>p.id===lobby.me);
  const options=lobby.players.filter(p=>p.id!==lobby.me).map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>بازی‌های کارتی روماوا</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>
    @font-face{font-family:Yekan;src:url(/fonts/YekanBakh-Regular.ttf);font-display:swap}
    *{box-sizing:border-box}
    body{margin:0;background:#f3f0e9;color:#30261d;font:14px/1.85 Yekan,sans-serif;min-height:100dvh;padding:max(8px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom))}
    input,select,button{font:inherit;border:1px solid #d9cfc3;border-radius:12px;padding:10px;color:inherit}
    input,select{width:100%;background:white;margin:5px 0 8px;min-height:46px}
    button,summary{cursor:pointer}
    a,summary{color:#643127}
    .game-tools,.score-line{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .game-tools{margin-bottom:10px}
    .game-tools a{text-decoration:none;padding:6px}
    .game-history{padding:10px 14px;margin:0 0 16px;background:#fffaf1;border-radius:16px}
    .score-line{border-bottom:1px solid #ece3d6;padding:6px 0}
    .game-history time{color:#746558;font-size:12px}
    .game-deck-face{height:100%}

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
    .game-result .game-art{margin:auto}
    .game-card-back .game-criterion{margin:0;color:#534637;font-size:14px}
    .team-games button:disabled{opacity:.45}
    @media(max-width:480px){.game-deck{width:calc(50% - 6px)}.game-deck .game-art{width:82px}.game-deck strong{font-size:18px}}
    .game-setup-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .game-setup-fields label{min-width:0}.game-setup-fields input{margin:5px 0 8px}
    .team-games button.game-primary{display:block;width:100%;min-height:48px;border-radius:14px;background:#3f4939;color:#fff;font-weight:700}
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
    .game-card{display:grid;height:clamp(290px,min(57dvh,calc(var(--screen) - 226px)),446px);grid-template-rows:minmax(0,1fr);border:1px solid #d6c3a8;border-radius:25px;background:var(--deck,#3f4939);color:#fff;overflow:hidden;box-shadow:0 12px 30px #2b211c20;animation:game-reveal .35s ease-out}
    .game-card-front,.game-card-back{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center}
    .game-card-front strong{font-size:30px}
    .game-card-front small{font-size:14px;color:#574638}
    .game-card-front,.game-card-back{min-height:0;min-width:0;box-shadow:inset 0 0 0 7px #fbf0e5,inset 0 0 0 8px var(--deck);border-radius:24px}
    .game-card-front .game-art{height:min(100cqw,100cqh - 92px);width:auto;max-width:100%;flex:none}
    .game-card-front{container-type:size}
    .game-card-back{display:grid;grid-template-columns:100%;grid-template-rows:auto minmax(0,1fr) auto auto;background:#fbf0e5;color:#2b211c;gap:6px;padding:19px 21px 20px}
    .game-copy{max-height:100%;overflow:auto;overscroll-behavior:contain}
    .game-card-back .game-criterion{margin-top:12px;line-height:1.65}
    .game-card-back:has([data-game-example]:not([hidden])) .game-prompt{font-size:16px;line-height:1.55}
    .game-card-back [data-game-example]{padding:8px 0 0;margin-top:10px;border-top:1px solid #dac9b5;background:none;border-radius:0;line-height:1.55}
    .game-card-back [data-game-example] strong{font-size:12px;color:var(--deck)}
    @media(max-height:710px){
      .game-card-back:has([data-game-example]:not([hidden])) .game-criterion{display:none}
      .game-card-back .game-criterion{margin-top:6px}
      .game-card-back{padding:15px 17px 17px;gap:4px}
    }
    .game-card-back .game-prompt{font-size:clamp(18px,4.7vw,24px);font-weight:700;line-height:1.7;margin:0;color:#2b211c}
    .game-card-back .game-card-kind{font-size:12px;color:#89796b;margin:0;font-weight:400;line-height:1.5}
    .game-card-back .game-time{font:30px/1.1 GameTitle,Yekan,sans-serif;color:var(--deck)}
    .game-time-track{height:4px;width:100%;background:#e9ddc3;border-radius:10px;overflow:hidden}
    .game-time-track>span{display:block;height:100%;background:var(--deck);width:100%;transition:width .15s linear}
    [data-game-example]{background:#f7eddf;color:#382c21;border-radius:16px;padding:12px;line-height:1.9}.game-judge{text-align:center}.game-judge p{color:#2b211c;font-weight:700}
    .game-decisions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .game-decisions button{min-height:48px;background:#e8eee5;color:#32462f;font-weight:700}
    .game-decisions button[data-point="0"]{background:#f6e6e2;color:#79372d}
    .game-result{text-align:center;padding:32px 12px;background:#fff9ee;border-radius:20px;border:1px solid #d6c3a8}
    .game-result h2{font-size:27px;overflow-wrap:anywhere}
    .game-result p{color:#665747}.game-result button{margin-top:12px}
    @keyframes game-reveal{from{opacity:.4}to{transform:rotateY(0);opacity:1}}
    @media(prefers-reduced-motion:reduce){.game-card,.game-card-back:not([hidden]){animation:none}.game-deck-face,.game-time-track>span{transition:none}}
    body{--top:max(10px,env(safe-area-inset-top));--bottom:max(12px,env(safe-area-inset-bottom));padding:var(--top) 14px var(--bottom)}
    .team-games{padding:0;--screen:calc(100dvh - var(--top) - var(--bottom))}
    [data-game-play]{display:flex;flex-direction:column;min-height:var(--screen);max-width:440px;margin:auto}
    .game-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:8px 2px 0}
    .game-turn{white-space:nowrap;color:#7b6d61;font-size:13px}
    .game-scoreboard{display:grid;grid-template-columns:minmax(0,auto) auto minmax(0,auto);align-items:center;gap:7px;min-width:0}
    .game-score{display:flex;align-items:center;gap:10px;min-width:0;justify-content:flex-end;line-height:1.4}
    .game-score:last-child{flex-direction:row-reverse}
    [data-player-name]{padding-bottom:3px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;color:#65594e}
    [data-active=true] [data-player-name]{font-weight:700;color:#352c22;box-shadow:0 2px #ae492b;padding-bottom:3px}
    .game-score strong{font:22px/30px GameTitle,Yekan,sans-serif;color:#30291f;text-align:center;min-width:1ch}
    .game-scoreboard>b{color:#957c65}
    .game-roles{text-align:center;line-height:1.55;margin:clamp(16px,4dvh,42px) 0 12px;overflow-wrap:anywhere}
    .game-roles strong{font-size:18px;color:#803522}
    .game-roles span{font-size:14px;color:#55483a}
    .game-roles span:not(:empty){display:block;margin-top:3px}
    @media(max-height:730px){
      .game-heading{margin-top:0}
      .game-roles{margin:12px 0 8px}
      .game-roles span:not(:empty){display:inline}
      .game-roles span:not(:empty):before{content:" · ";margin:0 5px}
    }
    .game-stack{width:100%;margin:auto;flex:none}
    [data-game-play]>button,[data-game-judge]{margin-top:20px}
    [data-game-play]:has(.game-judge:not([hidden])) :is(.game-time,.game-time-track){display:none}
    .game-judge p{margin:6px 0}
    .game-criterion{line-height:1.6}
    [data-pictures]{width:100%;max-width:420px;display:flex;flex-direction:column;flex:1;justify-content:center;margin:0 auto;gap:6px}
    [data-picture-clock]{line-height:1.2}
    .picture-controls{display:flex;align-items:center;gap:8px;width:100%}
    [data-clue-size]{width:36%;margin:0;min-height:48px}
    [data-tiles]{width:min(100%,max(196px,calc((var(--screen) - 323px)*.8)));margin:auto;gap:6px}
    [data-tiles] button:is(.target,.rival,.dark,.red,.picked,.miss):is(:before,:after){width:18px;line-height:18px;font-size:12px}
    @media(max-height:710px){
      .game-card-back .game-prompt{font-size:17px;line-height:1.5}
      [data-game-example]{padding:7px;font-size:13px;line-height:1.6}
      .game-result{padding:12px}
      .game-result .game-art{max-width:92px}
      [data-tiles]{width:min(100%,max(196px,calc((var(--screen) - 255px)*.8)))}
      [data-picture-note]{line-height:1.5;font-size:13px}
    }
    @media(max-width:650px){
      .game-tools{margin:0}
      .team-games .game-board-title{font-size:clamp(22px,3.6dvh,30px)}
      .game-setup-fields{gap:3px 10px}
      .game-setup-fields :is(input,select){margin:1px 0 4px;padding:6px;min-height:40px;font-size:16px}
      .game-decks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0 14px}
      .game-deck{width:100%}
      .game-deck-face{flex-direction:row;gap:5px;min-height:clamp(58px,9dvh,110px);padding:6px 4px;box-shadow:0 2px #d3bda5}
      .game-deck .game-art{width:clamp(36px,13vw,66px);flex:none}
      .game-deck strong{font-size:clamp(14px,4vw,19px);padding-top:7px}
      .game-deck small,.game-caption:first-of-type,[data-game-setup]>h2:not(.game-board-title){display:none}
      .game-deck-mark{inset:2px auto auto 3px;width:15px;height:15px;font-size:11px}
      [data-game-capacity]{font-size:12px;margin:4px auto 8px}
    }
    @media(max-width:650px) and (max-height:650px){
      .game-decks{gap:6px;margin:4px 0 8px}
      .game-deck-face{min-height:52px;padding:2px}
      .game-deck .game-art{width:36px}
      .game-setup-fields{font-size:12px;line-height:1.4}
      .game-tools a{padding:2px}
      .game-deck strong{padding-top:4px;font-size:14px}
    }
    .game-stack{max-width:min(330px,48dvh)}
    .game-card-front strong{font-size:clamp(22px,6.8vw,29px)}
    .game-decks{grid-template-columns:repeat(4,minmax(0,1fr));display:grid;gap:12px 7px}
    .game-deck{width:100%}
    .game-deck-face{flex-direction:column;justify-content:center;gap:6px;min-height:180px}
    @media(max-width:650px){
      .game-deck-face{min-height:clamp(102px,19dvh,167px);padding:13px 2px 4px;gap:3px}
      .game-deck .game-art{width:min(95%,10dvh)}
      .game-deck strong{font-size:clamp(13px,3.8vw,18px);line-height:1.25;padding:0;min-height:2.5em;display:grid;align-content:center}
      .game-deck-mark{inset:3px auto auto 3px}
      .game-decks{margin:12px 0 18px}
      .game-deck-face{border-radius:12px}
    }
    @media(max-height:650px){
      .game-decks{margin:5px 0 10px;gap:8px 5px}
      .game-stack{max-width:min(290px,100%)}
      .game-roles strong{font-size:16px}
      .game-roles span{font-size:13px}
      .game-roles{margin-bottom:4px}
      .game-deck-face{min-height:100px}
    }
    .game-card-front{padding:22px 15px;gap:6px}
    .game-card-front strong{line-height:1.4}
    .game-card-front small{line-height:1.5}
    .deck-browse{display:none}
    @media(max-width:650px){
      .game-decks{display:flex;flex-wrap:nowrap;justify-content:flex-start;gap:12px;padding:6px 4px 10px;margin:4px 0;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:4px;scrollbar-width:none}
      .game-decks::-webkit-scrollbar{display:none}
      .game-deck{flex:0 0 min(46%,24dvh);scroll-snap-align:start}
      .game-deck-face{min-height:0;justify-content:center;padding:16px 4px 10px;gap:5px;box-shadow:0 3px #dfc9ac,0 5px #ab8e6e}
      .game-deck .game-art{width:100%;max-width:none}
      .game-deck strong{min-height:0;font-size:clamp(16px,4.8vw,23px);padding:0}
      .game-deck small{display:block;line-height:1.5;font-size:12px}
      .game-deck-mark{width:20px;height:20px;inset:5px auto auto 5px}
      .deck-browse{display:flex;align-items:center;justify-content:space-between;margin:0 0 8px;color:#5c4837;font-size:13px}
      .deck-browse button{width:42px;height:38px;padding:0;background:transparent;border:0;font-size:25px;line-height:1}
    }
    @media(max-height:650px){
      .game-deck small{display:none}
      .game-deck-face{padding:10px 4px 5px}
      .deck-browse{margin:0}
    }
  </style></head><body>
  <main class="team-games" id="team-card-games">
    <form data-game-setup data-token="${esc(csrf)}">
      <div class="game-tools"><a href="#history" data-history-open>امتیازها و تاریخچه</a><a href="/blackhorse" aria-label="برگشت به داشبورد">داشبورد ‹</a></div>
      <details class="game-history" id="history" hidden open><summary>جدول امتیازها</summary>
      ${lobby.players.map((p,i)=>`<div class="score-line"><span>${num(i+1)} · ${esc(p.name)}</span><b>${num(p.points)} امتیاز</b></div>`).join("")}
      <h3>بازی‌های اخیر تیم</h3>
      ${lobby.recent.map(m=>`<div class="score-line"><span>${m.players.map(p=>esc(p.name)+" "+num(p.score)).join(" ـ ")}</span><time>${esc(m.time)}</time></div>`).join("")||"هنوز بازی‌ای ثبت نشده."}
      </details>
      <h2 class="game-board-title">نوبتِ حرف توئه!</h2>
      <p class="game-caption">هر دور، یه مهارت و دو سؤال متفاوت. زمان هر دو نفر برابره و نفر مقابل داوره. توی «تخیل و تلفظ!» با هم امتیاز می‌گیرین.</p>
      <h2>با کدوم دسته‌ها بازی کنیم؟</h2>
      <div class="game-decks">${decks.map((deck, index) => `
        <label class="game-deck" style="--deck:${deck.color}">
          <input type="checkbox" name="deck" value="${deck.id}" autocomplete="off">
          <span class="game-deck-face"><span class="game-deck-mark" aria-hidden="true">✓</span>${art(deck.id,index)}<strong>${deck.name}</strong><small>${deck.skill}</small></span>
        </label>`).join("")}</div>
      <div class="deck-browse"><button type="button" data-browse="-1" aria-label="دسته‌های قبلی">→</button><span data-deck-count></span><button type="button" data-browse="1" aria-label="دسته‌های بعدی">←</button></div>
      <div class="game-setup-fields">
        <label>بازیکن اول<input name="player1" readonly value="${esc(me?.name??"")}"></label>
        <label>بازیکن دوم<select name="player2" required><option value="">${options?"انتخاب کن":"هم‌بازی موجود نیست"}</option>${options}</select></label>
        <label>تعداد دور<input name="rounds" type="number" min="1" max="40" value="5" required inputmode="numeric"></label>
        <label>زمان هر نفر (ثانیه)<input name="seconds" type="number" min="5" max="120" value="20" required inputmode="numeric"></label>
      </div>
      <p class="game-caption" data-game-capacity role="status"></p>
      <button class="game-primary" type="submit" disabled>شروع بازی</button>
    </form>
    <section data-game-play hidden>
      <div class="game-heading"><span class="game-turn" data-game-turn></span><div class="game-scoreboard">
        <div class="game-score" data-score-player="0"><span data-player-name></span><strong data-player-score>۰</strong></div>
        <b aria-hidden="true">–</b>
        <div class="game-score" data-score-player="1"><span data-player-name></span><strong data-player-score>۰</strong></div>
      </div>
      </div><div class="game-roles" aria-live="polite" aria-atomic="true"><strong data-now></strong><span data-other></span></div>
      <section data-pictures hidden>
        <strong data-picture-clock></strong>
        <div data-picture-note aria-live="polite"></div>
        <div data-tiles></div>
        <div class="picture-controls"><select data-clue-size aria-label="تعداد تصویرهای مرتبط با سرنخ" hidden></select>
        <button class="game-primary" type="button" data-picture-action></button></div>
      </section>
      <div class="game-stack"><div class="game-card" data-game-card>
        <div class="game-card-front" data-game-front></div>
        <div class="game-card-back" data-game-back hidden>
          <p class="game-card-kind" data-game-kind></p>
          <div class="game-copy"><p class="game-prompt" data-game-prompt></p>
          <p class="game-criterion" data-criterion></p>
          <div data-game-example hidden><strong>یه جواب نمونه</strong><div></div></div></div>
          <span class="game-time" data-game-time role="timer" aria-live="off" dir="ltr">۲۰</span>
          <div class="game-time-track" aria-hidden="true"><span data-game-progress></span></div>
        </div>
      </div></div>
      <button type="button" class="game-primary" data-game-reveal>کارت رو برگردون</button>
      <button type="button" class="game-primary" data-early hidden>جواب دادم</button>
      <section class="game-judge" data-game-judge hidden>
        <p data-game-verdict></p>
        <div class="game-decisions"><button type="button" data-point="1">قبوله ✓</button><button type="button" data-point="0">قبول نیست ×</button></div>
      </section>
    </section>
    <section class="game-result" data-game-result hidden>
      ${artwork(5)}<h2 data-game-winner></h2><p data-game-final-score></p>
      <p data-save-status role="status"></p>
      <button type="button" data-retry hidden>تلاش دوباره</button>
      <button type="button" class="game-primary" data-game-restart>بازی دوباره</button>
    </section>
    ${decks.map((deck, index) => `<template data-deck-id="${deck.id}" data-name="${deck.name}" data-color="${deck.color}" data-criterion="${deck.criterion}"><div data-deck-front>${art(deck.id,index)}<strong>${deck.name}</strong><small>${deck.skill}</small></div><ul>${deck.cards.map((card, i) => renderCard(card, deck.id, i)).join("")}</ul></template>`).join("")}
  </main><script src="/team-card-games.js?v=12" defer></script></body></html>`;
}
