import { recordingRules } from "./recording-rules";
import { applyDashboardBrand } from "./dashboard-brand";
import { clientTabSpotlight, dashboardBackIcon } from "./dashboard-navigation";
import { teamCollaboration } from "./team-collaboration";
import { getStudioPricing } from "./pricing-store";
import { pricedPlans } from "./pricing-plans";
import { createDashboardPassword, dashboardSetup, verifyDashboardPassword, type DashboardSetup } from "./dashboard-password";
import { equal, hash, htmlHeaders } from "./report-auth";
import { guideSections } from "./client-guides-content";
import { cultureIntroduction } from "./team-culture-content";

type Audience = "client" | "team";
type SetupStep = { inputs?: string; title: string; text: string; details?: string; check: string; culture?: boolean; brandbook?: boolean; collaboration?: boolean; spotlight?: "monthly" | "preparation" | "idea" };

const steps: Record<Audience, readonly SetupStep[]> = {
  client: [
    { title: "شناخت و اصول همکاری", text: "برای اینکه بیشتر با تیم و روال ما آشنا بشی، چند مورد رو برات اینجا آوردیم که خوندنش به همکاری بهتر کمک می‌کنه.", details: guideSections(), check: "شناخت و اصول همکاری رو خوندم." },
    { title: "گزارش ماهانه", text: "از «گزارش‌ها» می‌تونی گزارش کامل رو ببینی یا «گزارش ماهانه» رو بزنی و ماه موردنظرت رو انتخاب کنی.", spotlight: "monthly", check: "راهنمای دیدن گزارش ماهانه رو خوندم." },
    { title: "آمادگی ضبط", text: "قبل از روز ضبط، روی این بخش کلیک کن و چک‌لیست رو چک کن تا برای روز ضبط آماده باشی.", spotlight: "preparation", check: "راهنمای آمادگی ضبط رو خوندم." },
    { title: "ایده‌ی جدید", text: "اگه یه ایده‌ی جدید داری، روی دکمه‌ی «+» بزن و «ایده با بانک» یا «ایده از خودم» رو انتخاب کن تا برامون ثبتش کنی.", spotlight: "idea", check: "راهنمای ثبت ایده رو خوندم." },
  ],
  team: [
    { title: "فرهنگ‌نامهٔ روماوا", text: "فرهنگ‌نامهٔ سایت رو باز کن و تا انتها بخون.", culture: true, check: "فرهنگ‌نامه رو خوندم." },
    { title: "متمم فرهنگ‌نامه", text: "حالا متمم فرهنگ‌نامهٔ تیم رو بخون.", details: cultureIntroduction, check: "متمم فرهنگ‌نامه رو خوندم." },
    { title: "برندبوک روماوا", text: "برندبوک رو باز کن و با هویت بصری و لحن روماوا آشنا شو.", brandbook: true, check: "برندبوک رو خوندم." },
    { title: "مدل همکاری و درآمد", text: "نقش‌ها رو ببین، سهمت رو حساب کن و بعد شرایط همکاری رو مرور کن.", collaboration: true, check: "مدل همکاری و درآمد رو دیدم." },
    { title: "قوانین ضبط", text: "قبل از اولین آفیش، این چهار تا قانون رو بخون.", details: recordingRules, check: "قوانین ضبط رو خوندم." },
  ],
};

const profileSteps: SetupStep[] = [
  { title: "اطلاعات قرارداد", text: "برای تنظیم قرارداد، کد ملی و آدرس پستی‌ات رو وارد کن.", check: "", inputs: '<label>کد ملی<input name="nationalId" dir="ltr" inputmode="numeric" minlength="10" maxlength="10" required></label><label>آدرس پستی<textarea name="address" maxlength="600" autocomplete="street-address" rows="3" required></textarea></label>' },
  { title: "ایمیل جلسات آنلاین", text: "جیمیل فعالی رو وارد کن که باهاش می‌تونی وارد Google Meet بشی. دعوت‌نامهٔ جلسه‌ها رو به همین جیمیل می‌فرستیم.", check: "", inputs: '<label>جیمیل<input type="email" name="email" placeholder="name@gmail.com" dir="ltr" autocomplete="email" maxlength="254" required></label>' },
  { title: "تاریخ تولد", text: "تاریخ تولدت رو برای برنامه‌ریزی مناسبت‌ها می‌پرسیم.", check: "", inputs: '<label>تاریخ تولد (شمسی)<input name="birthday" dir="ltr" placeholder="۱۳۷۰/۰۶/۱۵" maxlength="10" required></label>' },
];

function digits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c >= "۰" ? 1776 : 1632)));
}

function validBirthday(value: string) {
  if (!/^1[34]\d{2}\/\d{2}\/\d{2}$/.test(value)) return false;
  const [y,m,d] = value.split("/").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > (m <= 6 ? 31 : 30)) return false;
  const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {year:"numeric",month:"numeric",day:"numeric",timeZone:"Asia/Tehran"});
  const offset = (m-1)*30 + Math.min(m-1,6) + d-1;
  for (const start of [19,20,21,22]) {
    const date = new Date(Date.UTC(y+621,2,start+offset));
    const parts = formatter.formatToParts(date);
    const part = (key: string) => Number(parts.find(p => p.type === key)?.value);
    if (date <= new Date() && part("year") === y && part("month") === m && part("day") === d) return true;
  }
  return false;
}

export function setupRedirect(location: string) {
  return new Response(null, { status: 303, headers: { ...htmlHeaders, Location: location } });
}

function unavailable() {
  return new Response("دریافت وضعیت شروع داشبورد ممکن نیست. دوباره امتحان کن.", { status: 503, headers: htmlHeaders });
}

function setupPath(audience: Audience) {
  return audience === "client" ? "/r/onboarding" : "/blackhorse?view=onboarding";
}

function missingClientProfileStep(profile: DashboardSetup["clientProfile"]) {
  return !profile?.nationalId || !profile.address ? 0 : !profile.email ? 1 : !profile.birthday ? 2 : 3;
}

export function onboardingComplete(audience: Audience, setup?: Pick<DashboardSetup, "password" | "requirePasswordChange" | "step" | "teamStep" | "clientAccess" | "demoStep" | "clientProfile"> | null) {
  return Boolean(setup?.password && !setup.requirePasswordChange &&
    (audience !== "client" || missingClientProfileStep(setup.clientProfile) === 3) &&
    (audience === "client" && setup.clientAccess === "demo"
      ? (setup.demoStep ?? 0) >= steps.client.filter(step => step.spotlight === "preparation" || step.spotlight === "idea").length
      : (audience === "team" ? setup.teamStep ?? 0 : setup.step) >= steps[audience].length));
}

export async function requireOnboarding(audience: Audience, id: string) {
  try {
    const setup = await (await dashboardSetup()).findOne({ _id: id });
    return !onboardingComplete(audience, setup) ? setupRedirect(setupPath(audience)) : null;
  } catch { return unavailable(); }
}

const passwordRule = "رمز جدید باید حداقل ۸ نویسه و ترکیبی از حرف و عدد باشه. حداقل یک عدد لازمه.";
const passwordStep = { title: "رمز عبور دلخواهت رو بذار", text: passwordRule, check: "" };

function screen(step: SetupStep, index: number, total: number, action: string, csrf: string, passwordForm = false, error = "", backTo: string | undefined, audience: Audience, collaboration = "", destination = "", replay = false, installFirst = false) {
  const fields = passwordForm ? `<label>رمز فعلی<input type="password" name="current-password" autocomplete="current-password" maxlength="256" required></label>
  <label>رمز جدید<input type="password" name="new-password" autocomplete="new-password" minlength="8" maxlength="256" required></label>
  <label>تکرار رمز جدید<input type="password" name="confirm-password" autocomplete="new-password" minlength="8" maxlength="256" required></label>` :
    step.inputs ?? `<label><input type="checkbox" name="confirmed" value="1" required${step.culture ? " disabled" : ""}>${step.check}</label>`;
  const spotlight = step.spotlight && audience === "client"
    ? clientTabSpotlight(destination === "/r/preparation" ? "/r/reports" : destination.split("?")[0], step.spotlight, destination === "/r/preparation")
    : undefined;
  const guideSheet = Boolean(step.details);
  const teamReader = audience === "team" && (guideSheet || step.culture || step.brandbook);
  const showInstall = !backTo && (!spotlight || audience === "client");
  const appLinks = showInstall ? `<link rel="manifest" href="/romava-${audience}.webmanifest"><link rel="apple-touch-icon" href="/brand/dashboard-app-180.png"><script src="/dashboard-install.js?v=3" defer></script>` : "";
  const fa = new Intl.NumberFormat("fa-IR");
  return new Response(applyDashboardBrand(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${appLinks}<title>${step.title} | روماوا</title><style>
  @font-face{font-family:Yekan;src:url('/fonts/YekanBakh-Regular.ttf');font-display:swap}
  *{box-sizing:border-box}body{margin:0;background:linear-gradient(145deg,#edf2ff,#fafbfe 65%);color:#26324a;font:16px/1.9 Yekan,sans-serif}
  body>main{width:min(100%,570px);min-height:100svh;margin:auto;padding:36px 24px;display:grid;align-content:center}
  h1{font-size:clamp(24px,6vw,34px);margin:0}p{color:#526078}a{color:#234fea}
  .setup-back{position:absolute;inset-inline-end:0;top:0;display:grid;place-items:center;width:44px;height:44px;background:#fff;border:1px solid #dce3ef;border-radius:12px}
  body>main>header{position:relative}
  header{text-align:center;margin-bottom:16px}header img{width:102px}header small{display:block;color:#526078;margin-top:14px}
  details,form{background:white;border:1px solid #dce3ef;border-radius:16px;padding:16px;margin-top:14px}
  summary{cursor:pointer;color:#234fea}h2,h3,h4{margin-bottom:4px}
  form{display:grid;gap:14px}label{display:flex;gap:10px;align-items:center}input[type=checkbox]{width:19px;height:19px;accent-color:#2855f5}
  input[type=password]{width:100%;padding:10px;border:1px solid #dce3ef;border-radius:10px;font:inherit}
  .password-form :is(input:not([type=password]),textarea){width:100%;padding:10px;border:1px solid #dce3ef;border-radius:10px;font:inherit}
  .password-form label{display:grid;gap:4px}.setup-error{color:#9a302a;margin:0}
  button{min-height:46px;border:0;border-radius:11px;background:#2855f5;color:#fff;font:inherit;cursor:pointer}button:disabled{opacity:.45;cursor:default}
  #dashboard-install button{padding:0 14px;margin-top:10px}
  #dashboard-install[data-first-step] button{width:100%}
  body>main.setup-collaboration{width:min(100%,850px);height:100vh;height:100svh;min-height:0;display:flex;flex-direction:column;padding:8px 12px max(8px,env(safe-area-inset-bottom));gap:6px}
  .setup-collaboration>header{display:flex;align-items:center;justify-content:space-between;margin:0;flex:none}
  .setup-collaboration>header h1{font-size:18px}
  .setup-collaboration>header small{margin:0}
  .setup-collaboration>header :is(img,p){display:none}
  .setup-collaboration>.collaboration-wizard{flex:1;min-height:0;height:auto}
  .setup-collaboration>#setup-form{flex:none;margin:0;padding:8px 12px;gap:4px}
  .setup-collaboration>#dashboard-install{flex:none;margin:0;padding:4px 12px;max-height:22dvh;overflow:auto}
  .setup-collaboration > #setup-form{display:none}
  .setup-culture{position:fixed;inset:auto 0 0;margin:0 auto;width:min(100%,850px);height:92dvh;max-width:none;max-height:none;padding:0;border:0;border-radius:20px 20px 0 0}
  .setup-culture[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
  .setup-culture::backdrop{background:#26324a80}
  .setup-culture header{display:flex;align-items:center;justify-content:space-between;margin:0;padding:8px 16px}
  .setup-culture footer{padding:8px 16px;text-align:center}
  .setup-culture footer button{width:100%}
  .setup-culture.setup-guide-sheet[open]{grid-template-rows:auto minmax(0,1fr)}
  .setup-guide-content .guide-rules li{font:inherit;color:inherit}
  .setup-guide-content{overflow:auto;padding:0 16px 24px;overscroll-behavior:contain}
  #setup-form[hidden]{display:none}
  .setup-culture footer[hidden]{display:none}
  .setup-culture iframe{width:100%;height:100%;border:0}
  @media(prefers-reduced-motion:no-preference){.setup-culture[open]{animation:culture-up .25s ease-out}@keyframes culture-up{from{transform:translateY(100%)}}}
  :focus-visible{outline:2px solid #2855f5;outline-offset:3px}
  ${spotlight ? spotlight.styles + `
    body.setup-spotlight{padding-bottom:0}
    body.setup-spotlight::before{content:"";position:fixed;inset:0;background:#17233b80;backdrop-filter:blur(5px)}
    body.setup-spotlight::after{display:none}
    body.setup-spotlight>main{position:relative;min-height:100svh;align-content:end;padding:20px 16px calc(115px + env(safe-area-inset-bottom))}
    .setup-spotlight-card{padding:18px;background:#fff;border:1px solid #dce3ef;border-radius:20px;box-shadow:0 12px 40px #101b3440}
    .setup-spotlight-card header{margin:0;text-align:right}
    .setup-spotlight-card header small{margin-top:0}
    .setup-spotlight-card p{margin:6px 0 0}
    .setup-spotlight-card form{padding:0;border:0}
    .setup-tab-preview .app-tabs-floating{background:#26324a;border-color:#62708a}
    .setup-tab-preview .client-more:not([aria-current]){opacity:.55}
    .setup-tab-preview .client-more[aria-current]{background:#fff;outline:3px solid #9cacff;box-shadow:0 0 20px #9cacff85}
    .setup-tab-preview a:not([aria-current]){opacity:.55;color:white}
    .setup-tab-preview a[aria-current]{position:relative;background:#fff;color:#234fea;outline:3px solid #9cacff;box-shadow:0 0 20px #9cacff85}
  ` : ""}
  </style></head><body${spotlight ? ' class="setup-spotlight"' : ""}><main${step.collaboration ? ' class="setup-collaboration"' : ""}>${spotlight ? '<section class="setup-spotlight-card" aria-labelledby="spotlight-title">' : ""}<header>${backTo ? `<a class="setup-back" href="${backTo}" aria-label="بازگشت به داشبورد">${dashboardBackIcon}</a>` : ""}${spotlight ? "" : '<img src="/brand/romava-logo-focus.svg" alt="روماوا">'}${backTo ? "" : `<small>${fa.format(index+1)} از ${fa.format(total)}</small>`}<h1${spotlight ? ' id="spotlight-title"' : ""}>${step.title}</h1><p>${step.text}</p></header>
  ${guideSheet ? `<button type="button" id="open-culture" aria-haspopup="dialog">${step.title} رو بخون</button>
    <dialog class="setup-culture${teamReader ? "" : " setup-guide-sheet"}" id="setup-culture" aria-labelledby="setup-culture-title">
      <header><strong id="setup-culture-title">${step.title}</strong><button type="button" aria-label="بستن" data-culture-close>×</button></header>
      <div class="setup-guide-content">${step.details}${teamReader ? "" : '<footer><button type="button" data-culture-continue>خوندم</button></footer>'}</div>
      ${teamReader ? '<footer hidden><button type="button" data-culture-continue disabled>خوندم، ادامه</button></footer>' : ""}
    </dialog>` : step.details ? `<details><summary>${step.title} رو بخون</summary>${step.details}</details>` : ""}
  ${step.culture || step.brandbook ? `<button type="button" id="open-culture" aria-haspopup="dialog">باز کردن ${step.brandbook ? "برندبوک" : "فرهنگ‌نامه"}</button>
    <dialog class="setup-culture" id="setup-culture" data-reader-url="${step.brandbook ? "/blackhorse?view=brandbook" : "/culture"}" aria-labelledby="setup-culture-title">
      <header><strong id="setup-culture-title">${step.title}</strong><button type="button" aria-label="بستن" data-culture-close>×</button></header>
      <iframe title="${step.title}"></iframe>
      <footer hidden><button type="button" data-culture-continue disabled>خوندم، ادامه</button></footer>
    </dialog>` : ""}
  ${collaboration}
  ${installFirst ? `<div id="dashboard-install" data-audience="${audience}" data-first-step>
    <button type="button">نصب اپ روماوا</button>
    <p>از منوی مرورگر، گزینهٔ نصب برنامه یا افزودن به صفحهٔ اصلی رو انتخاب کن.</p>
  </div>` : ""}
  <form id="setup-form"${guideSheet || teamReader || installFirst ? " hidden" : ""}${passwordForm || step.inputs ? ' class="password-form"' : ""} method="post" action="${action.replaceAll("&","&amp;")}"><input type="hidden" name="csrf" value="${csrf}"><input type="hidden" name="step" value="${index}">${error ? `<p role="alert" class="setup-error">${error}</p>` : ""}${replay || installFirst || step.collaboration ? "" : fields}<button${!passwordForm && !step.inputs && !replay && !installFirst ? " disabled" : ""}>${replay ? "شروع مرور" : backTo ? "ذخیرهٔ رمز جدید" : index+1 === total ? "ورود به داشبورد" : "ادامه"}</button></form>
  ${showInstall && !installFirst ? `<details id="dashboard-install" data-audience="${audience}" hidden><summary>نصب اپ روماوا</summary><button type="button" hidden>نصب اپ</button><p>از منوی مرورگر، گزینهٔ نصب برنامه یا افزودن به صفحهٔ اصلی رو انتخاب کن.</p></details>` : ""}
  ${spotlight ? "</section>" : ""}
  </main>${spotlight?.navigation ?? ""}<script src="/dashboard-onboarding.js?v=rules1" defer></script></body></html>`), { status: error ? 400 : 200, headers: htmlHeaders });
}

export async function dashboardOnboarding(
  request: Request, audience: Audience, id: string, session: string, destination: string,
  initialPasswordHash: string, createCookie: (key: string) => string,
) {
  const setupUrl = setupPath(audience);
  const view = new URL(request.url).searchParams.get("view");
  const changing = view === "password";
  const replay = audience === "client" && view === "replay";
  const path = changing ? (audience === "client" ? "/r/onboarding?view=password" : "/blackhorse?view=password") : setupUrl;
  const csrf = hash(session + (changing ? ":dashboard-password-change" : ":dashboard-onboarding"));
  try {
    const collection = await dashboardSetup();
    const setup = await collection.findOne({ _id: id });
    const demo = audience === "client" && setup?.clientAccess === "demo";
    if (demo) destination = "/r/preparation";
    const flow = demo ? steps.client.filter(step => step.spotlight === "preparation" || step.spotlight === "idea") : steps[audience];
    const progressField = audience === "team" ? "teamStep" : demo ? "demoStep" : "step";
    const completed = setup?.[progressField] ?? 0;
    const needsPassword = !setup?.password || setup.requirePasswordChange === true;
    const profile = setup?.clientProfile;
    const profileEnabled = audience === "client";
    const profileIndex = missingClientProfileStep(profile);
    const finished = !needsPassword && completed >= flow.length && (!profileEnabled || profileIndex === 3);
    if (replay) {
      if (!finished) return setupRedirect(setupUrl);
      const replayPath = setupUrl + "?view=replay";
      const replayCsrf = hash(session + ":onboarding-replay");
      if (request.method === "GET") {
        return screen({ title: "مرور دوبارهٔ آنبوردینگ", text: "راهنمای شروع کار با داشبورد رو یه بار دیگه ببین.", check: "" },
          0, flow.length, replayPath, replayCsrf, false, "", destination, audience, "", "", true);
      }
      const form = await request.formData().catch(() => null);
      if (form?.get("csrf") !== replayCsrf) return new Response("Forbidden", { status: 403, headers: htmlHeaders });
      await collection.updateOne({ _id: id, "password.sessionKey": setup?.password?.sessionKey, clientDeleted: { $ne: true } },
        { $set: { [progressField]: 0, updatedAt: new Date() } });
      return setupRedirect(setupUrl);
    }
    if (changing && !finished) return setupRedirect(setupUrl);
    const installFirst = !changing && completed < flow.length && !setup?.installStepSeen &&
      (Boolean(setup?.passkey) || (audience === "client" && needsPassword && completed === 0));
    if (!changing && finished && !installFirst) return setupRedirect(destination);
    const offset = audience === "client" || setup?.passkey ? 1 : 0;
    const passwordForm = !installFirst && (needsPassword || changing);
    const collecting = profileEnabled && !installFirst && !passwordForm && profileIndex < 3;
    const index = installFirst ? 0 : offset + (passwordForm ? 0 : completed + 1 + (profileEnabled ? profileIndex : 0));
    const current: SetupStep = installFirst
      ? { title: "نصب اپ روماوا", text: "اگه دوست داری، روماوا رو به صفحهٔ اصلی گوشیت اضافه کن تا راحت‌تر وارد پنل بشی.", check: "" }
      : changing ? { ...passwordStep, title: "تغییر رمز عبور" } : needsPassword ? passwordStep : collecting ? profileSteps[profileIndex] : flow[completed];
    const render = async (error = "") => {
      let collaboration = "";
      if (current.collaboration) {
        const { pricing, calculator } = await getStudioPricing();
        collaboration = teamCollaboration(pricedPlans(pricing), calculator, true, setup?.member?.romavaPercent);
      }
      return screen(current, index, flow.length + 1 + offset + (profileEnabled ? 3 : 0), path, csrf, passwordForm, error, changing ? destination : undefined, audience, collaboration, destination, false, installFirst);
    };
    if (request.method !== "POST") return await render();
    if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return new Response(null, { status: 415, headers: htmlHeaders });
    const form = await request.formData().catch(() => null);
    if (!form || form.get("csrf") !== csrf) return new Response("Forbidden", { status: 403, headers: htmlHeaders });
    if (form.get("step") !== String(index)) return setupRedirect(path);

    if (installFirst) {
      await collection.updateOne(
        { _id: id, clientDeleted: { $ne: true } },
        { $set: { installStepSeen: true, updatedAt: new Date() }, $setOnInsert: { step: 0 } },
        { upsert: !setup },
      );
      return setupRedirect(path);
    }

    if (passwordForm) {
      const old = form.get("current-password"), password = form.get("new-password");
      const previous = setup?.password;
      if (typeof old !== "string" || old.length > 256) return render("رمز فعلی درست نیست.");
      const matches = previous ? await verifyDashboardPassword(old, previous) : equal(hash(old), initialPasswordHash);
      if (!matches) return render("رمز فعلی درست نیست.");
      if (typeof password !== "string" || password.trim().length < 8 || password.length > 256 || !/\p{L}/u.test(password) || !/\p{Nd}/u.test(password)) return render(passwordRule);
      if (password === old) return render("رمز جدید باید با رمز فعلی فرق داشته باشه.");
      if (password !== form.get("confirm-password")) return render("رمز جدید و تکرارش یکی نیستن.");

      const credential = await createDashboardPassword(password);
      const filter = previous ? { _id: id, "password.sessionKey": previous.sessionKey } : { _id: id, password: { $exists: false } };
      const saved = await collection.updateOne(filter,
        { $set: { password: credential, ...(profileEnabled && !profile ? {clientProfile:{}} : {}), requirePasswordChange: false, updatedAt: new Date() }, $setOnInsert: { step: 0 } }, { upsert: !previous })
        .catch(error => { if (error?.code === 11000) return null; throw error; });
      if (!saved || saved.matchedCount + saved.upsertedCount !== 1) return setupRedirect(path);
      return new Response(null, { status: 303, headers: { ...htmlHeaders,
        Location: completed >= flow.length && (!profileEnabled || profileIndex === 3) ? destination : path,
        "Set-Cookie": createCookie(credential.sessionKey),
      } });
    }

    if (collecting) {
      const field = (name: string) => String(form.get(name) ?? "").trim();
      const next = {...profile};
      if (profileIndex === 0) {
        next.nationalId = digits(field("nationalId"));
        next.address = field("address");
        if (!/^\d{10}$/.test(next.nationalId) || !next.address || next.address.length > 600) return render("کد ملی ۱۰ رقمی و آدرس پستی رو وارد کن.");
      } else if (profileIndex === 1) {
        next.email = field("email").toLowerCase();
        if (!/^[^\s@]+@gmail\.com$/.test(next.email) || next.email.length > 254) return render("یه آدرس جیمیل کامل وارد کن.");
      } else {
        next.birthday = digits(field("birthday")).replace(/-/g,"/");
        if (!validBirthday(next.birthday)) return render("تاریخ تولد شمسی رو مثل ۱۳۷۰/۰۶/۱۵ وارد کن.");
      }
      await collection.updateOne({_id:id, clientDeleted:{$ne:true},clientProfile:profile ?? {$exists:false},"password.sessionKey":setup?.password?.sessionKey},
        {$set:{clientProfile:next,updatedAt:new Date()}});
      return setupRedirect(path);
    }

    if (form.get("confirmed") !== "1") return setupRedirect(path);
    const result = await collection.updateOne({ _id: id, [progressField]: setup?.[progressField] ?? { $exists: false } }, { $set: { [progressField]: completed + 1, ...(current.collaboration ? {collaborationAcceptance:{version:"collaboration-terms-v2",acceptedAt:new Date()}} : {}), updatedAt: new Date() } });
    return setupRedirect(result.matchedCount === 1 && completed + 1 === flow.length ? destination : path);
  } catch { return unavailable(); }
}
