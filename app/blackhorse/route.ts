import { loginTemplate } from "@/lib/report-login";
import { gameLobby, saveGame } from "../../lib/team-game-history";
import { teamCardGames } from "../../lib/team-card-games";
import { recordingRules } from "../../lib/recording-rules";
import { cultureAddendumCards } from "../../lib/team-culture-content";
import { dashboardSetup, teamMemberRoles } from "../../lib/dashboard-password";
import { teamCollaboration, teamCollaborationRole } from "../../lib/team-collaboration";
import { teamBrandbook, teamBrandbookArchive, teamBrandbookAsset } from "../../lib/team-brandbook";
import { projectCalculator } from "../../lib/project-calculator";
import { dashboardOnboarding, requireOnboarding } from "../../lib/onboarding";
import { feedbackKinds, isFeedbackKind } from "../../lib/feedback-types";
import { calculatorSettingsFromForm, getPricing, getStudioPricing, pricingFromForm, savePricing } from "../../lib/pricing-store";
import { pricedPlans } from "../../lib/pricing-plans";
import { dashboardLogo, dashboardMenuIcon, teamNavigationLayout } from "../../lib/dashboard-navigation";
import type { MongoClient } from "mongodb";
import { bookingLines } from "@/lib/meeting-booking";
import { hash, htmlHeaders } from "@/lib/report-auth";
import { listMeetings } from "@/lib/meeting-store";
import { loginNonce, readCookie, teamConfigured, teamCookie, teamLoginKey, teamPasswordHash, teamRole, teamAccount, teamMemberCookie, signInTeamMember, createTeamMember, deleteTeamMember, listTeamMembers, memberDashboardSections, setTeamMemberRomavaPercent, type TeamRole } from "@/lib/team-auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const escape = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!));
const headers = { ...htmlHeaders, "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
const labels: Record<string, string> = { liked: "چی به دلش نشست؟", improve: "کجا جای بهترشدن داره؟", results: "خبرهای پشت پیج", "next-month": "رویدادها و اتفاق‌های پیش رو", ideas: "ایده‌های پیشنهادی" };
function page(body: string, view = "", backLink?: readonly [string,string]) { return teamNavigationLayout( `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>پنل تیم روماوا</title><style>@font-face{font-family:Yekan;src:url('/fonts/YekanBakh-Regular.ttf')}*{box-sizing:border-box}body{font:14px/2 Yekan,sans-serif;background:#f7f8fa;color:#26324a;margin:0}.page{max-width:900px;margin:auto;padding:28px 20px}header{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #e1e6f0;padding-bottom:20px}header img{width:100px}h1{font-size:26px;margin:30px 0 8px}p{color:#788397}button,input{font:inherit}button{cursor:pointer;background:#2855f5;color:white;border:0;border-radius:10px;padding:10px 20px}input{display:block;width:100%;border:1px solid #dce2ef;padding:12px;border-radius:10px;margin:8px 0 18px}.login{max-width:390px;margin:60px auto}.card{background:white;border:1px solid #e1e6ef;border-radius:16px;margin:16px 0;padding:20px}summary{cursor:pointer;font-weight:bold}small{color:#8792a5}.answer{padding:15px 0;border-bottom:1px solid #edf0f6}.answer:last-child{border:0}.answer h3{font-size:13px;margin:0}.answer p{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 0;color:#58677e}.notice{background:#fff3d6;border-radius:12px;padding:15px}.logout{background:white;color:#68738c;border:1px solid #dce2ef}label{display:block}.team-nav,.paging{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}.team-nav a,.paging a{padding:6px 14px;border:1px solid #dce2ef;border-radius:10px;color:#26324a;text-decoration:none;background:white}.team-nav a[aria-current]{background:#2855f5;color:white;border-color:#2855f5}.contact-meta{margin:10px 0 0}.contact-meta div{display:flex;gap:10px;flex-wrap:wrap}.contact-meta dt{color:#58677e}.contact-meta dd{margin:0;overflow-wrap:anywhere}.analytics-list{list-style:none;padding:0;margin:0}.analytics-list li{display:flex;justify-content:space-between;gap:16px;padding:10px 0}.analytics-list li+li{border-top:1px solid #e5e8f0}select{font:inherit;display:block;width:100%;background:white;color:inherit;border:1px solid #dce2ef;border-radius:10px;padding:12px;margin:8px 0 18px}.shoot-items{margin:12px 0 18px}.shoot-items label{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #edf0f6;cursor:pointer}.shoot-items input{width:20px;height:20px;flex:none;margin:0;accent-color:#2855f5}
.team-brand{display:flex;align-items:center;gap:14px}
.team-menu-toggle,.team-menu-heading button{display:grid;place-content:center;width:44px;height:44px;padding:0;background:#fff;color:#26324a;border:1px solid #dce2ef;border-radius:10px}


.shoot-progress{margin:20px 0}.shoot-progress-label{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.shoot-progress-label span{color:#58677e}
.shoot-progress progress{display:block;width:100%;height:8px;margin-top:8px;accent-color:#2855f5}
.shoot-stages{margin:12px 0}.shoot-stages a{display:inline-flex;gap:6px;align-items:center}.stage-locked{display:inline-flex;align-items:center;padding:10px 14px;border:1px solid #e1e6ef;border-radius:10px;background:#f1f3f7;color:#68738c}.shoot-stages .stage-add{border-style:dashed}
.shoot-stages .stage-complete:not([aria-current]){color:#176344;border-color:#a8d9c6;background:#edf9f3}.stage-mark{font-weight:bold}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.card textarea{display:block;width:100%;font:inherit;color:inherit;border:1px solid #dce2ef;border-radius:10px;padding:12px;margin:8px 0 18px;resize:vertical}</style></head><body class="team-panel"><div class="page">${body}</div></body></html>`, view, backLink); }
function login(request: Request, error = "") {
  const nonce = loginNonce();
  return new Response(loginTemplate(nonce, error, "team"), { headers: { ...headers, "Set-Cookie": `romava_team_csrf=${nonce}; Path=/blackhorse; HttpOnly; SameSite=Strict; Max-Age=600${new URL(request.url).protocol === "https:" ? "; Secure" : ""}` } });
}
const analyticsTestCookie = "romava_ga_test";

async function teamNavigation(request: Request, active: "meetings" | "requests" | "analytics" | "qc" | "shoots" | "pricing" | "feedback" | "culture-addendum" | "recording-rules" | "project-shares" | "collaboration" | "client-accounts" | "concerns" | "discovery" | "team-members" | "onboarding-options" | "card-games") {
  const menuRole = await teamRole(request);
  return `<header>
    <div class="team-brand"${menuRole==="discovery" ? ' data-can-discover="true"' : ""}${menuRole !== "manager" ? ' data-team-role="creator"' : ""}>
      <button type="button" class="team-menu-toggle" popovertarget="team-menu" aria-label="منوی پنل تیم">
        ${dashboardMenuIcon}
      </button>
      <img class="dashboard-mark" src="/brandbook/assets/romava-symbol.svg" alt="روماوا">
    </div>
    <form method="post" action="/blackhorse">
      <input type="hidden" name="action" value="logout">
      <input type="hidden" name="csrf" value="${hash(readCookie(request, "romava_team_session") + ":logout")}">
      <button class="logout">خروج</button>
    </form>
  </header>
  <div id="team-menu" class="team-menu" popover>
    <div class="team-menu-heading">
      <img class="drawer-logo" src="${dashboardLogo}" alt="روماوا">
      <button type="button" popovertarget="team-menu" popovertargetaction="hide" aria-label="بستن منو">×</button>
    </div>
    <nav class="team-nav team-menu-links" aria-label="بخش‌های پنل تیم">
    <a href="/blackhorse"${active === "meetings" ? ' aria-current="page"' : ""}>فیدبک ماهانه</a>
    <a href="/blackhorse?view=requests"${active === "requests" ? ' aria-current="page"' : ""}>درخواست‌های سایت</a>
    <a href="/blackhorse?view=analytics"${active === "analytics" ? ' aria-current="page"' : ""}>آمار سایت</a>
    <a href="/blackhorse?view=pricing"${active === "pricing" ? ' aria-current="page"' : ""}>قیمت طرح‌ها</a>
    <a href="/blackhorse?view=qc"${active === "qc" ? ' aria-current="page"' : ""}>QC سایت</a>
    <a href="/blackhorse?view=collaboration"${active === "collaboration" ? ' aria-current="page"' : ""}>مدل همکاری و درآمد</a>
    <a href="/blackhorse?view=brandbook">برندبوک روماوا</a>
    <a href="/blackhorse?view=project-shares"${active === "project-shares" ? ' aria-current="page"' : ""}>ماشین‌حساب تقسیم درآمد</a>
    <a href="/blackhorse?view=culture-addendum"${active === "culture-addendum" ? ' aria-current="page"' : ""}>متمم فرهنگ‌نامه</a>
    <a href="/blackhorse?view=shoots"${active === "shoots" ? ' aria-current="page"' : ""}>چک‌لیست آفیش</a>
    <a href="/blackhorse?view=password">تغییر رمز</a>
    </nav>
  </div>`;
}

const accountTableStyles = `<style>
        .member-table-wrap{overflow-x:auto}
        .member-table{width:100%;border-collapse:collapse;text-align:right}
        .member-table :is(th,td){padding:10px;vertical-align:top;border-bottom:1px solid #e1e6ef}
        .member-table .account-actions>summary{list-style:none;display:grid;place-items:center;width:36px;height:36px;border:1px solid #e1e6ef;border-radius:10px;cursor:pointer;font-size:20px}
        .member-table .account-actions>summary::-webkit-details-marker{display:none}
        .member-table .account-actions-list{display:grid;gap:2px;margin-top:8px;min-width:190px;padding:4px;border:1px solid #e1e6ef;border-radius:12px;background:#fff}
        .member-table .account-actions-list>form{margin:0;min-width:0}
        .member-table .account-actions-list>details{margin:0}
        .member-table .account-actions-list>a,
        .member-table .account-actions-list>details>summary,
        .member-table .account-actions-list>form>button{
          box-sizing:border-box;display:flex;align-items:center;width:100%;min-height:40px;
          margin:0;padding:7px 10px;border:0;border-radius:7px;background:transparent;color:inherit;
          font:inherit;text-align:start;text-decoration:none;cursor:pointer;list-style:none;white-space:nowrap
        }
        .member-table .account-actions-list>details>summary::-webkit-details-marker{display:none}
        .member-table .account-actions-list>details>summary::after{content:"‹";margin-inline-start:auto;padding-inline-start:10px}
        .member-table .account-actions-list>details[open]>summary::after{transform:rotate(-90deg)}
        .member-table .account-actions-list>a:hover,
        .member-table .account-actions-list>details>summary:hover,
        .member-table .account-actions-list>form>button:hover{background:#f2f2ee}
        .member-table .account-actions-list>details>form{padding:8px 10px;border-top:1px solid #e1e6ef}
        .member-table details form{min-width:170px;margin-top:8px}
        .member-table details label{display:flex;align-items:flex-start;gap:8px}
        .member-table details input[type=checkbox]{width:auto;margin:5px 0 0}
        .member-table details button{margin-top:8px}
      </style>`;

async function teamPricing(request: Request, status = 200, message = "") {
  const navigation = await teamNavigation(request, "pricing");
  try {
    const { pricing, calculator } = await getStudioPricing();
    const plans = pricedPlans(pricing);
    const csrf = hash(readCookie(request, "romava_team_session") + ":pricing");
    const fields = plans.map(plan => `<fieldset class="card"><legend>طرح ${plan.name}</legend>
      <label>قیمت ماهانه (تومان)<input name="${plan.id}-price" type="text" dir="ltr" inputmode="numeric" maxlength="13" required value="${plan.priceToman}"></label>
      <label>تخفیف تمدید سه‌ماهه (درصد)<input name="${plan.id}-discount" type="text" dir="ltr" inputmode="numeric" maxlength="3" required value="${plan.discount}"></label>
    </fieldset>`).join("");
    return new Response(page(`${navigation}<main><h1>قیمت طرح‌ها</h1>
      <p>قیمت‌ها رو به تومان و تخفیف‌ها رو به درصد بنویس. این عددها توی صفحهٔ طرح‌ها و فرم تمدید نمایش داده می‌شن.</p>
      ${message ? `<p class="notice" role="${status >= 400 ? "alert" : "status"}">${escape(message)}</p>` : ""}
      <form method="post" action="/blackhorse?view=pricing">
        <input type="hidden" name="action" value="save-pricing"><input type="hidden" name="csrf" value="${csrf}">
        ${fields}<fieldset class="card"><legend>مبنای محاسبهٔ سهم</legend>
          <label>قیمت یک دلار (تومان)<input name="dollar-toman" type="text" inputmode="numeric" maxlength="13" required value="${calculator.dollarToman}"></label>
          <label>هزینهٔ ماهانه (تومان)<input name="monthly-expense-toman" type="text" inputmode="numeric" maxlength="13" required value="${calculator.monthlyExpenseToman}"></label>
        </fieldset><button type="submit">ذخیرهٔ قیمت‌ها</button>
      </form></main>`, "pricing"), { status, headers });
  } catch {
    return new Response(page(navigation + '<p class="notice" role="alert">تنظیمات قیمت فعلاً در دسترس نیست. دوباره تلاش کن.</p>', "pricing"), { status: 503, headers });
  }
}

async function websiteQc(request: Request) {
  const testMode = readCookie(request, analyticsTestCookie) === "1";
  const testModeCsrf = hash(readCookie(request, "romava_team_session") + ":analytics-test");
  return new Response(page(`${await teamNavigation(request, "qc")}<h1>QC سایت</h1>
    <section class="card">
      <h2>حالت تست گوگل</h2>
      <p role="status">${testMode ? "حالت تست گوگل روی همین مرورگر فعاله." : "حالت تست گوگل روی همین مرورگر خاموشه."}</p>
      <p>برای اینکه بازدیدها و تست فرم وارد آمار گوگل نشن، قبل از باز کردن سایت حالت تست رو روشن کن.</p>
  <form class="team-nav" method="post" action="/blackhorse">
    <input type="hidden" name="action" value="analytics-test">
    <input type="hidden" name="csrf" value="${testModeCsrf}">
    <input type="hidden" name="enabled" value="${testMode ? "0" : "1"}">
    <button class="logout">${testMode ? "خاموش کردن حالت تست گوگل" : "روشن کردن حالت تست گوگل"}</button>
    ${testMode ? '<a href="/">باز کردن سایت برای تست ↗</a>' : ""}
  </form>
    </section>`), { headers });
}

function contactDate(value: unknown) {
  if (typeof value !== "string" && !(value instanceof Date)) return "تاریخ ثبت نامشخص";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "تاریخ ثبت نامشخص" : new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran",
  }).format(date);
}

async function websiteRequests(request: Request, url: URL) {
  const navigation = await teamNavigation(request, "requests");
  const pageSize = 30;
  const requestedPage = Number(url.searchParams.get("page"));
  const current = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= Math.floor(Number.MAX_SAFE_INTEGER / pageSize) ? requestedPage : 1;
  try {
    const { default: clientPromise } = await import("@/lib/mongodb") as { default: Promise<MongoClient> | null };
    const client = await clientPromise;
    if (!client) throw new Error("Contact storage unavailable");
    const rows = await client.db("mydb").collection("contacts")
      .find({}, { projection: { name: 1, phone: 1, message: 1, instagram: 1, collaboration: 1, createdAt: 1 } })
      .sort({ createdAt: -1, _id: -1 }).skip((current - 1) * pageSize).limit(pageSize + 1).toArray();

    const cards = rows.slice(0, pageSize).map(row => `<details class="card">
      <summary>${escape(row.name) || "بدون نام"}<br><small>${escape(contactDate(row.createdAt))}</small></summary>
      <dl class="contact-meta">
        <div><dt>شماره تماس</dt><dd><bdi dir="ltr">${escape(row.phone) || "—"}</bdi></dd></div>
        ${row.instagram ? `<div><dt>اینستاگرام</dt><dd><bdi>${escape(row.instagram)}</bdi></dd></div>` : ""}
        ${row.collaboration ? `<div><dt>نوع همکاری</dt><dd>${escape(row.collaboration)}</dd></div>` : ""}
      </dl>
      <div class="answer"><h3>متن درخواست</h3><p>${escape(row.message) || "—"}</p></div>
    </details>`).join("");
    const previous = current > 1 ? `<a href="?view=requests&amp;page=${current - 1}">صفحه قبل</a>` : "";
    const next = rows.length > pageSize ? `<a href="?view=requests&amp;page=${current + 1}">صفحه بعد</a>` : "";
    const paging = previous || next ? `<nav class="paging" aria-label="صفحه‌های درخواست‌ها">${previous}${next}</nav>` : "";
    return new Response(page(`${navigation}<h1>درخواست‌های سایت</h1><p>درخواست‌های ثبت‌شده از جدیدترین به قدیمی‌ترین.</p>${cards || '<p class="card">درخواستی توی این صفحه نیست.</p>'}${paging}`), { headers });
  } catch {
    return new Response(page(`${navigation}<h1>درخواست‌های سایت</h1><p class="notice" role="alert">دریافت درخواست‌ها فعلاً ممکن نیست. دوباره تلاش کن.</p>`), { status: 503, headers });
  }
}

async function customerFeedback(request: Request, url: URL) {
  const title = "تیکت کلاینت‌ها";
  const navigation = await teamNavigation(request, "feedback");
  const heading = navigation.replace("</header>", () => `<h1>${title}</h1></header>`);
  const pageSize = 30;
  const requested = Number(url.searchParams.get("page"));
  const current = Number.isSafeInteger(requested) && requested > 0 && requested <= Math.floor(Number.MAX_SAFE_INTEGER / pageSize) ? requested : 1;
  try {
    const { default: connection } = await import("@/lib/mongodb") as { default: Promise<MongoClient> | null };
    if (!connection) throw new Error("Feedback storage unavailable");
    const rows = await (await connection).db("mydb").collection("client_feedback")
      .find({}, { projection: { clientName: 1, kind: 1, message: 1, createdAt: 1 } })
      .sort({ createdAt: -1, _id: -1 }).skip((current - 1) * pageSize).limit(pageSize + 1).toArray();
    const cards = rows.slice(0, pageSize).map(row => {
      const kind = isFeedbackKind(row.kind) ? feedbackKinds[row.kind] : row.kind === "idea" ? "ایده" : "بازخورد";
      return `<article class="card"><h2>${kind} · ${escape(row.clientName) || "بدون نام"}</h2><small>${escape(contactDate(row.createdAt))}</small><div class="answer"><p>${escape(row.message) || "—"}</p></div></article>`;
    }).join("");
    const previous = current > 1 ? `<a href="?view=feedback&amp;page=${current - 1}">صفحه قبل</a>` : "";
    const next = rows.length > pageSize ? `<a href="?view=feedback&amp;page=${current + 1}">صفحه بعد</a>` : "";
    const paging = previous || next ? `<nav class="paging" aria-label="صفحه‌های تیکت">${previous}${next}</nav>` : "";
    return new Response(page(heading + (cards || '<p class="card">تیکتی توی این صفحه نیست.</p>') + paging, "feedback"), { headers });
  } catch {
    return new Response(page(heading + '<p class="notice" role="alert">دریافت تیکت‌ها فعلاً ممکن نیست. دوباره تلاش کن.</p>', "feedback"), { status: 503, headers });
  }
}

async function websiteAnalytics(request: Request, url: URL) {
  const navigation = await teamNavigation(request, "analytics");
  const days = url.searchParams.get("days") === "7" ? 7 : 30;
  const rangeLinks = ([7, 30] as const).map(range =>
    `<a href="?view=analytics&amp;days=${range}"${days === range ? ' aria-current="true"' : ""}>${range === 7 ? "۷" : "۳۰"} روز گذشته</a>`
  ).join("");
  const heading = `${navigation}<h1>آمار سایت</h1><nav class="team-nav" aria-label="بازه آمار">${rangeLinks}</nav>`;
  const number = new Intl.NumberFormat("fa-IR");
  const channelLabels = new Map([
    ["Direct", "مستقیم"], ["Organic Search", "جست‌وجوی طبیعی"], ["Organic Social", "شبکه‌های اجتماعی"],
    ["Referral", "لینک از سایت‌های دیگه"], ["Paid Search", "تبلیغات جست‌وجو"], ["Paid Social", "تبلیغات شبکه‌های اجتماعی"],
    ["Email", "ایمیل"], ["Unassigned", "کانال نامشخص"],
  ]);
  try {
    const { siteAnalytics } = await import("@/lib/site-analytics");
    const data = await siteAnalytics(days);
    if (!data) return new Response(page(heading + '<p class="notice">اتصال به گوگل آنالیتیکس هنوز فعال نشده.</p>'), { headers });
    const list = (rows: { label: string; count: number }[], labels?: Map<string, string>) => rows.map(
      ({ label, count }) => `<li>${escape(labels?.get(label) ?? label)} <strong>${number.format(count)}</strong></li>`
    ).join("");
    return new Response(page(`${heading}
      <section class="card"><h2>از بازدید تا ثبت درخواست</h2>
        <p>تعداد کاربران هر مرحله، جداگانه شمرده شده. آمار تا پایان دیروزه.</p>
        <ol class="analytics-list">${list(data.stages)}</ol>
      </section>
      <section class="card"><h2>از کجا اومدن؟</h2>
        <p>تعداد نشست‌هایی که صفحهٔ اصلی رو دیدن، به تفکیک کانال ورود.</p>
        ${data.channels.length ? `<ul class="analytics-list">${list(data.channels, channelLabels)}</ul>` : '<p>توی این بازه، ورودی‌ای ثبت نشده.</p>'}
      </section>`), { headers });
  } catch {
    return new Response(page(heading + '<p class="notice" role="alert">آمار گوگل فعلاً در دسترس نیست. دوباره تلاش کن.</p>'), { status: 503, headers });
  }
}

async function cultureAddendum(request: Request) {
  const navigation = (await teamNavigation(request, "culture-addendum")).replace("</header>", "<h1>متمم فرهنگ‌نامه</h1></header>");
  return new Response(page(`${navigation}
    <style>
      .culture-sheet{position:fixed;inset:auto 0 0;width:min(100%,920px);height:94dvh;max-width:none;max-height:none;margin:0 auto;padding:0;border:1px solid #dce3f0;border-radius:22px 22px 0 0;background:#fff;color:#26324a;overflow:hidden}
      .culture-sheet[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
      .culture-sheet::backdrop{background:#17203d66}
      .culture-sheet-bar{display:flex;align-items:center;justify-content:space-between;padding:8px 16px;border-bottom:1px solid #e1e6ef}
      .culture-sheet-bar form{margin:0}.culture-sheet-bar button{font-size:24px}
      .culture-sheet iframe{width:100%;height:100%;border:0}
      html:has(.culture-sheet[open]){overflow:hidden}
      @media(prefers-reduced-motion:no-preference){.culture-sheet[open]{animation:culture-sheet-in .28s ease-out}@keyframes culture-sheet-in{from{transform:translateY(100%)}to{transform:translateY(0)}}}
    </style>
    <p><a href="/culture" id="open-culture" aria-haspopup="dialog">اول فرهنگ‌نامه رو توی سایت بخون ←</a></p>
    <dialog class="culture-sheet" id="culture-sheet" aria-labelledby="culture-sheet-title">
      <div class="culture-sheet-bar"><strong id="culture-sheet-title">فرهنگ‌نامه</strong><form method="dialog"><button class="app-button" type="submit" aria-label="بستن فرهنگ‌نامه" autofocus>×</button></form></div>
      <iframe id="culture-frame" title="فرهنگ‌نامه روماوا"></iframe>
    </dialog><script src="/team-culture-sheet.js" defer></script>
    <main class="card">${cultureAddendumCards}</main>`, "culture-addendum"), { headers: { ...headers, "Content-Security-Policy": headers["Content-Security-Policy"] + "; frame-src 'self'" } });
}

export async function GET(request: Request) {
  if (!teamConfigured()) return new Response("Team access unavailable", { status: 503, headers });
  const url = new URL(request.url);
  const view = url.searchParams.get("view");
  const account = await teamAccount(request).catch(() => undefined);
  const role = account?.role;
  if (account === undefined) return new Response("Team access unavailable", { status: 503, headers });
  if (account && role) {
    const destination = role === "manager" ? "/blackhorse" : "/blackhorse?view=shoots";
    if (view === "onboarding" || view === "password") return dashboardOnboarding(request, "team", account.id, readCookie(request, "romava_team_session"), destination, role === "manager" || role === "creator" ? teamPasswordHash(role)! : "", key => role === "manager" || role === "creator" ? teamCookie(request, false, role, key) : teamMemberCookie(request, account.id, key));
    const setup = view === "brandbook" ? null : await requireOnboarding("team", account.id);
    if (setup) return view === "notification-feed" && setup.status === 303 ? Response.json({ error: "onboarding_required" }, { status: 403, headers: { ...headers, "Content-Type": "application/json" } }) : setup;
  }
  if (view === "notification-feed") {
    const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { ...headers, "Content-Type": "application/json" } });
    if (role !== "manager") return json({ error: "unauthorized" }, role ? 403 : 401);
    try {
      const { teamNotifications } = await import("../../lib/team-notifications");
      return json({ items: await teamNotifications() });
    } catch {
      return json({ error: "storage_unavailable" }, 503);
    }
  }
  if (!role) return login(request);
  if (view === "concerns" && (role === "manager" || role === "discovery")) {
    const {renderBank}=await import("../../lib/concern-admin");
    const content=await renderBank(url.searchParams,hash(readCookie(request,"romava_team_session")+":concerns"),role==="manager");
    if(url.searchParams.has("services")&&role==="manager")return new Response(page(await teamNavigation(request,"concerns")+content,"concerns",["/blackhorse?view=client-accounts","حساب‌های کلاینت‌ها"]),{headers});
    const back=["client","manage","edit","new"].some(key=>url.searchParams.has(key));
    return new Response(page(await teamNavigation(request,"concerns")+content,"concerns",back?["/blackhorse?view=concerns","بانک بچه ایده‌ها"]:undefined),{headers});
  }
  if (role !== "manager") {
    if (!view) return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=shoots" } });
    if (!Object.hasOwn(memberDashboardSections, view)) {
      return new Response("Forbidden", { status: 403, headers });
    }
  }
  if (view === "onboarding-options") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":team-onboarding");
    return new Response(page(`${await teamNavigation(request, "onboarding-options")}<main class="card"><h1>آنبوردینگ تیم</h1>
      ${url.searchParams.has("saved") ? '<p role="status">آنبوردینگ برای ورود بعدی ریست شد.</p>' : ""}
      <form method="post" action="/blackhorse"><input type="hidden" name="csrf" value="${csrf}">
      <button name="action" value="team-onboarding-replay">مرور دوبارهٔ آنبوردینگ</button>
      <button name="action" value="team-onboarding-reset">ریست برای ورود بعدی</button></form></main>`), { headers });
  }
  if (view === "discovery" && role === "manager") {
    const { discoveryAdmin } = await import("../../lib/discovery");
    const content = await discoveryAdmin(url.searchParams, hash(readCookie(request,"romava_team_session")+":discovery"));
    return new Response(page(await teamNavigation(request, "discovery") + content, "discovery", url.searchParams.has("client") ? ["/blackhorse?view=discovery","همهٔ کلاینت‌ها"] : undefined), { headers });
  }
  if (view === "questionnaires" && role === "manager") {
    const { listClientAccounts } = await import("../../lib/client-accounts");
    const { listForms, responsePage, abdiTemplate, parseQuestions } = await import("../../lib/questionnaires");
    try {
      const client = (await listClientAccounts()).find(c => c.id === url.searchParams.get("client"));
      if (!client) return new Response("کلاینت پیدا نشد.", {status:404,headers});
      const forms = await listForms(client.id);
      const base = "/blackhorse?view=questionnaires&amp;client=" + encodeURIComponent(client.id);
      const selected = url.searchParams.has("form") ? forms.find(f => f._id === url.searchParams.get("form")) : forms[0];
      if (url.searchParams.has("form") && !selected) return new Response("فرم پیدا نشد.", {status:404,headers});
      const entries = selected ? await responsePage(selected._id,url.searchParams.get("before") ?? "") : [];
      const questions = selected?.questions ?? (client.name.includes("عبدی") ? parseQuestions(abdiTemplate)! : []);
      const { questionBuilder, answerTable } = await import("../../lib/questionnaire-editor");
      const share = selected ? new URL("/survey/"+selected._id,url.origin).href : "";
      const [qr, qrPng] = share ? await import("qrcode").then(qrcode => Promise.all([
        qrcode.toString(share, {type:"svg", width:192, margin:4, errorCorrectionLevel:"M"}),
        qrcode.toDataURL(share, {type:"image/png", width:1024, margin:4, errorCorrectionLevel:"M"})
      ])) : ["", ""];
      const navigation = await teamNavigation(request,"client-accounts");
      const csrf = hash(readCookie(request,"romava_team_session")+":survey");
      return new Response(page(`${navigation}<h1>پرسشنامه‌های ${escape(client.name)}</h1>

        <section class="card"><h2>${selected ? "ویرایش پرسشنامه" : "ساخت پرسشنامه"}</h2>
        ${url.searchParams.has("saved") ? '<p role="status">پرسشنامه ذخیره شد.</p>' : ""}
        <form method="post" action="/blackhorse"><input type="hidden" name="csrf" value="${csrf}"><input type="hidden" name="client" value="${escape(client.id)}"><input type="hidden" name="token" value="${selected?._id ?? ""}"><input type="hidden" name="revision" value="${selected?.revision ?? 0}">
        <label>گروه مخاطب<input name="group" maxlength="100" required value="${escape(selected?.group ?? (questions.length ? "مراجعان مطب" : ""))}"></label>
        ${questionBuilder(questions)}
        <button name="action" value="survey-save">ذخیرهٔ پرسشنامه</button></form></section>
        ${selected ? `<section class="card"><h2>لینک فرم مشتری</h2><p dir="ltr" style="overflow-wrap:anywhere"><a href="${escape(share)}">${escape(share)}</a></p><div role="img" aria-label="کد QR همین پرسشنامه">${qr}</div><p><a download="romava-survey-${escape(selected._id)}.png" href="${qrPng}">دانلود QR به‌صورت PNG</a></p><a download="romava-survey-qr.svg" href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr)}">ذخیرهٔ QR برای چاپ</a></section>
        <section class="card"><h2>پاسخ‌های ${escape(selected.group)}</h2>${answerTable(entries.slice(0,20),selected.questions)}${entries.length>20?`<a href="${base}&amp;form=${selected._id}&amp;before=${entries[19]._id}">پاسخ‌های قدیمی‌تر</a>`:""}</section>` : ""}`, "client-accounts", ["/blackhorse?view=client-accounts","برگشت به حساب‌های کلاینت‌ها"]),{headers});
    } catch { return new Response("دریافت پرسشنامه‌ها فعلاً ممکن نیست.",{status:503,headers}); }
  }
  if (view === "client-accounts" && role === "manager") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":client-account-create");
    try {
      const { listClientAccounts } = await import("../../lib/client-accounts");
      const [clients, navigation] = await Promise.all([listClientAccounts(true), teamNavigation(request, "client-accounts")]);
      const fields = (id: string) => `<input type="hidden" name="csrf" value="${csrf}"><input type="hidden" name="client-id" value="${escape(id)}">`;
      const visitFormat = new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" });
      const accessField = (value = "full") => `<label>سطح دسترسی<select name="client-access">
        <option value="full"${value === "full" ? " selected" : ""}>فول</option>
        <option value="demo"${value === "demo" ? " selected" : ""}>دمو</option>
      </select></label>`;
      const rows = clients.map(client => `<tr><th scope="row">${escape(client.name)}</th><td>${client.managed ? "بدون گزارش" : "گزارش دارد"}</td>
        <td>${client.access === "demo" ? "دمو" : "فول"}</td><td>${client.lastVisit ? visitFormat.format(client.lastVisit) : "—"}</td>
        <td>${client.onboardingDone ? "تکمیل شده" : "تکمیل نشده"}</td>
        <td><bdi>${escape(client.profile?.nationalId ?? "—")}</bdi></td><td>${escape(client.profile?.address ?? "—")}</td><td><bdi>${escape(client.profile?.email ?? "—")}</bdi></td><td><bdi>${escape(client.profile?.birthday ?? "—")}</bdi></td>
        <td><details class="account-actions"><summary aria-label="عملیات حساب ${escape(client.name)}">⋯</summary><div class="account-actions-list"><a href="/blackhorse?view=questionnaires&amp;client=${encodeURIComponent(client.id)}">پرسشنامه‌ها و پاسخ‌ها</a><a href="/blackhorse?view=discovery&amp;client=${encodeURIComponent(client.id)}">بوم‌های کشف</a><a href="/blackhorse?view=concerns&amp;services=1&amp;client=${encodeURIComponent(client.id)}">دسته‌های خدمات</a><form method="post" action="/blackhorse/activation"><input type="hidden" name="csrf" value="${hash(readCookie(request, "romava_team_session") + ":dashboard-activation")}"><button name="account" value="${escape(client.id)}">ساخت لینک فعال‌سازی</button></form><details><summary>تغییر سطح دسترسی</summary><form method="post" action="/blackhorse">${fields(client.id)}
          ${accessField(client.access)}<button name="action" value="client-account-access">ذخیرهٔ دسترسی</button></form></details><details><summary>تغییر رمز</summary><form method="post" action="/blackhorse">${fields(client.id)}
          <label>رمز موقت جدید<input name="temporary-password" type="password" autocomplete="new-password" minlength="8" maxlength="256" required></label>
          <button name="action" value="client-account-password">ذخیرهٔ رمز</button></form></details>
        <details><summary>حذف حساب</summary><form method="post" action="/blackhorse">${fields(client.id)}
          <label><input type="checkbox" name="confirm-delete" value="1" required>قطع دسترسی ${escape(client.name)} رو تأیید می‌کنم.</label>
          <button name="action" value="client-account-delete">حذف حساب</button></form></details></div></details></td></tr>`).join("");
      return new Response(page(`${navigation}<main class="card">
        <h1>حساب‌های کلاینت‌ها</h1>
        ${url.searchParams.has("access-saved") ? '<p role="status">سطح دسترسی ذخیره شد.</p>' : url.searchParams.has("saved") ? '<p role="status">حساب ساخته شد. از منوی عملیات همون حساب، لینک فعال‌سازی بساز.</p>' : url.searchParams.has("invalid") ? '<p role="alert">اسم و فامیل کامل وارد کن. اسم باید تکراری نباشه.</p>' : ""}
        ${url.searchParams.has("deleted") ? '<p role="status">حساب حذف شد و دسترسی کلاینت قطع شد.</p>' : url.searchParams.has("password-reset") ? '<p role="status">رمز موقت ذخیره شد. کلاینت در ورود بعدی باید رمز دلخواهش رو بذاره.</p>' : url.searchParams.has("not-found") ? '<p role="alert">حساب پیدا نشد.</p>' : url.searchParams.has("invalid-password") ? '<p role="alert">رمز موقت باید حداقل ۸ نویسه داشته باشه.</p>' : ""}
        <h2 id="existing-client-accounts">حساب‌های موجود</h2>
        ${accountTableStyles}
        ${rows ? `<div class="member-table-wrap"><table class="member-table" aria-labelledby="existing-client-accounts">
          <thead><tr><th scope="col">اسم و فامیل</th><th scope="col">وضعیت گزارش</th><th scope="col">سطح دسترسی</th><th scope="col">آخرین بازدید</th><th scope="col">آنبوردینگ</th><th scope="col">کد ملی</th><th scope="col">آدرس</th><th scope="col">ایمیل جلسات</th><th scope="col">تاریخ تولد (شمسی)</th><th scope="col">عملیات</th></tr></thead>
          <tbody>${rows}</tbody></table></div>` : "<p>هنوز حسابی برای کلاینت‌ها ثبت نشده.</p>"}
        <h2>ساخت حساب جدید</h2>
        <form method="post" action="/blackhorse"><input type="hidden" name="csrf" value="${csrf}">
          <label>اسم و فامیل<input name="client-name" maxlength="100" required></label>
          ${accessField()}

          <button name="action" value="client-account-create">ساخت حساب</button>
        </form></main>`, "client-accounts", ["/blackhorse","برگشت به داشبورد"]), { headers });
    } catch {
      return new Response(page('<main class="card"><p role="alert">فهرست حساب‌های کلاینت‌ها فعلاً در دسترس نیست.</p></main>'), { status: 503, headers });
    }
  }
  if (view === "team-members" && role === "manager") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":team-member-create");
    const percentField = '<label>درصد از سهم روماوا<input name="romava-percent" type="number" min="0" max="100" step="0.01" value="0" required></label>';
    let members;
    try {
      members = await listTeamMembers();
    } catch {
      return new Response(page('<main class="card"><p role="alert">فهرست حساب‌های تیم فعلاً در دسترس نیست.</p></main>'), { status: 503, headers });
    }
    const access = Object.values(memberDashboardSections).join("، ");
    const percent = new Intl.NumberFormat("fa-IR", { style: "percent", maximumFractionDigits: 2 });
    const managerRow = `<tr><th scope="row">روماوا</th><td>مدیر</td><td>مدیریت داشبورد</td><td>—</td><td>—</td>
      <td><details class="account-actions"><summary aria-label="عملیات حساب مدیر روماوا">⋯</summary>
      <div class="account-actions-list"><form method="post" action="/blackhorse/activation">
        <input type="hidden" name="csrf" value="${hash(readCookie(request, "romava_team_session") + ":dashboard-activation")}">
        <button name="account" value="team:manager">ساخت لینک فعال‌سازی</button>
      </form></div></details></td></tr>`;
    const rows = members.map(member => `<tr>
      <th scope="row">${escape(member.name)}</th><td>${escape(teamMemberRoles[member.role])}</td><td>${access}${member.role==="discovery"?"، بانک بچه ایده‌ها":""}</td><td>${percent.format((member.romavaPercent ?? 0) / 100)}</td>
      <td>${member.collaborationAccepted ? "موافقت کرده" : "ثبت نشده"}</td>
      <td><details class="account-actions"><summary aria-label="عملیات حساب ${escape(member.name)}">⋯</summary><div class="account-actions-list"><form method="post" action="/blackhorse/activation"><input type="hidden" name="csrf" value="${hash(readCookie(request, "romava_team_session") + ":dashboard-activation")}"><button name="account" value="${escape(member.id)}">ساخت لینک فعال‌سازی</button></form><details><summary aria-label="حذف حساب ${escape(member.name)}">حذف</summary>
        <form method="post" action="/blackhorse">
          <input type="hidden" name="csrf" value="${csrf}">
          <input type="hidden" name="member-name" value="${escape(member.name)}">
          <label><input type="checkbox" name="confirm-delete" value="1" required>حذف دائمی حساب ${escape(member.name)} رو تأیید می‌کنم.</label>
          <button name="action" value="team-member-delete">حذف حساب</button>
        </form>
      </details><details><summary>تغییر سهم روماوا</summary>
        <form method="post" action="/blackhorse">
          <input type="hidden" name="csrf" value="${csrf}">
          <input type="hidden" name="member-name" value="${escape(member.name)}">
          ${percentField.replace('value="0"', `value="${escape(member.romavaPercent ?? 0)}"`)}
          <button name="action" value="team-member-share">ذخیرهٔ سهم</button>
        </form>
      </details></div></details></td>
    </tr>`).join("");
    return new Response(page(`${await teamNavigation(request, "team-members")}<main class="card"><h1>حساب‌های تیم</h1>
      ${url.searchParams.has("deleted") ? '<p role="status">حساب حذف شد.</p>' : url.searchParams.has("not-found") ? '<p role="alert">حسابی با این اسم پیدا نشد.</p>' : url.searchParams.has("saved") ? '<p role="status">حساب ذخیره شد.</p>' : url.searchParams.has("invalid") ? '<p role="alert">اطلاعات رو چک کن. ممکنه این نام قبلاً ثبت شده باشه.</p>' : ""}
      <h2 id="active-team-accounts">حساب‌های فعال</h2>
      ${accountTableStyles}

      <div class="member-table-wrap"><table class="member-table" aria-labelledby="active-team-accounts">
        <thead><tr><th scope="col">اسم و فامیل</th><th scope="col">نقش</th><th scope="col">دسترسی‌ها</th><th scope="col">درصد از سهم روماوا</th><th scope="col">موافقت با شرایط همکاری</th><th scope="col">عملیات</th></tr></thead>
        <tbody>${managerRow}${rows}</tbody></table></div>
      <h2>ساخت حساب</h2>
      <form method="post" action="/blackhorse"><input type="hidden" name="csrf" value="${csrf}">
      <label>اسم و فامیل<input name="member-name" maxlength="100" required></label>
      <details><summary>نقش و سهم (اختیاری)</summary><label>نقش<select name="member-role">${Object.entries(teamMemberRoles).map(([id, name]) => `<option value="${id}">${name}</option>`).join("")}</select></label>

      ${percentField}</details>
      <button name="action" value="team-member-create">ساخت حساب</button></form>
</main>`), { headers });
  }
  if (view === "brandbook" || view === "brandbook-archive") {
    const assetName = url.searchParams.get("asset");
    if (view === "brandbook" && assetName !== null) {
      const asset = await teamBrandbookAsset(assetName);
      return asset
        ? new Response(new Uint8Array(asset.bytes), { headers: { ...headers, "Content-Type": asset.contentType } })
        : new Response("Not found", { status: 404, headers });
    }
    const book = view === "brandbook" ? teamBrandbook(url.searchParams.get("chapter") ?? "brandbook-review") : teamBrandbookArchive;
    if (!book) return new Response("Not found", { status: 404, headers });
    return new Response(book, { headers: { ...headers, ...(view === "brandbook" ? { "X-Frame-Options": "SAMEORIGIN" } : {}), "Content-Security-Policy": headers["Content-Security-Policy"].replace("frame-ancestors 'none'", "frame-ancestors 'self'").replace("style-src 'unsafe-inline'", "style-src 'self' 'unsafe-inline'") } });
  }
  if (view === "collaboration") {
    const navigation = (await teamNavigation(request, view)).replace("</header>", "<h1>مدل همکاری و درآمد</h1></header>");
    const roleSlug = url.searchParams.get("role");
    if (roleSlug !== null) {
      const detail = teamCollaborationRole(roleSlug);
      return new Response(page(navigation + (detail ?? '<p>این نقش پیدا نشد.</p>'), view, ["/blackhorse?view=collaboration#collaboration-share","برگشت به نقش‌ها"]), { headers, status: detail ? 200 : 404 });
    }
    try {
      const { pricing, calculator } = await getStudioPricing();
      return new Response(page(navigation + teamCollaboration(pricedPlans(pricing), calculator, false, account?.romavaPercent), view), { headers });
    } catch {
      return new Response(page(navigation + '<p role="alert">مدل همکاری فعلاً در دسترس نیست. دوباره تلاش کن.</p>', view), { status: 503, headers });
    }
  }
  if (view === "project-shares") {
    const navigation = (await teamNavigation(request, view)).replace("</header>", "<h1>ماشین‌حساب تقسیم درآمد</h1></header>");
    try {
      const { pricing, calculator } = await getStudioPricing();
      return new Response(page(navigation + projectCalculator(pricedPlans(pricing), false, calculator), view), { headers });
    } catch {
      return new Response(page(navigation + '<p class="notice" role="alert">قیمت طرح‌ها فعلاً در دسترس نیست. دوباره تلاش کن.</p>', view), { status: 503, headers });
    }
  }
  if (view === "card-games") {
    if (!account) return login(request);
    try {
      const lobby = await gameLobby(account.id);
      return new Response(teamCardGames(lobby, hash(readCookie(request,"romava_team_session")+":card-games")), {headers:{...headers,"Cache-Control":"private, no-store"}});
    } catch {
      return new Response("فعلاً دسترسی به حساب‌های بازی ممکن نیست.", {status:503,headers});
    }
  }
  if (view === "recording-rules") {
    const navigation = await teamNavigation(request, view);
    return new Response(page(navigation + `<main class="card"><h1>قوانین ضبط</h1>${recordingRules}</main>`, view), { headers });
  }
  if (view === "culture-addendum") return cultureAddendum(request);
  if (url.searchParams.get("view") === "shoots") {
    const navigation = await teamNavigation(request, "shoots");
    try {
      const { renderShootChecklists } = await import("@/lib/shoot-checklists");
      const csrf = hash(readCookie(request, "romava_team_session") + ":shoot-checklists");
      const body = await renderShootChecklists(url, { escape, csrf, newId: loginNonce().slice(0, 24), canDelete: role === "manager" });
      const heading = body.match(/<h1>([\s\S]*?)<\/h1>/);
      const header = heading ? navigation.replace("</header>", () => `<h1>${heading[1]}</h1></header>`) : navigation;
      const content = heading ? body.replace(heading[0], "") : body;
      return new Response(page(header + content, "shoots", url.searchParams.has("shoot") || url.searchParams.has("new") ? ["/blackhorse?view=shoots","برگشت به آفیش‌ها"] : undefined), { headers });
    } catch {
      return new Response(page(navigation + '<p class="notice" role="alert">دسترسی به چک‌لیست آفیش فعلاً ممکن نیست. دوباره تلاش کن.</p>'), { status: 503, headers });
    }
  }
  if (url.searchParams.get("view") === "pricing") {
    return teamPricing(request, 200, url.searchParams.has("saved") ? "قیمت‌ها ذخیره شدن." : "");
  }
  if (url.searchParams.get("view") === "qc") return websiteQc(request);
  if (url.searchParams.get("view") === "analytics") return websiteAnalytics(request, url);
  if (url.searchParams.get("view") === "feedback") return customerFeedback(request, url);
  if (url.searchParams.get("view") === "requests") return websiteRequests(request, url);
  try {
    const rows = await listMeetings();
    return new Response(page(`${await teamNavigation(request, "meetings")}<h1>فیدبک ماهانه</h1><p>آخرین پاسخ‌های ذخیره‌شده کلاینت‌ها؛ هر ماه جدا نگه داشته می‌شه.</p>${rows.length ? rows.map(row => `<details class="card"><summary>${escape(row.doctorName)} · ${escape(row.meetingTitle || row.cycle)}<br><small>آخرین ذخیره: ${escape(new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" }).format(new Date(row.updatedAt)))}</small></summary>${row.booking ? `<div class="answer"><h3>طرح، آفیش و پرداخت</h3><p>${escape(bookingLines(row.booking))}</p><small>زمان آفیش پیشنهادی است و نیاز به هماهنگی تیم دارد.</small></div>` : ""}${Object.entries(labels).map(([key,label])=>`<div class="answer"><h3>${label}</h3><p>${escape(row.notes[key]) || "بدون یادداشت"}</p></div>`).join("")}</details>`).join("") : '<div class="card">هنوز پاسخی ذخیره نشده.</div>'}`), { headers });
  } catch { return new Response(page(await teamNavigation(request, "meetings") + '<p class="notice" role="alert">دریافت پاسخ‌ها فعلاً ممکن نیست. دوباره تلاش کن.</p>'), { status: 503, headers }); }
}
export async function POST(request: Request) {
  if (!teamConfigured()) return new Response("Team access unavailable", { status: 503, headers });
  const account = await teamAccount(request).catch(() => undefined);
  const roleForSetup = account?.role;
  if (account === undefined) return new Response("Team access unavailable", { status: 503, headers });
  const view = new URL(request.url).searchParams.get("view");
  if (view === "onboarding" || view === "password") {
    if (!account || !roleForSetup) return login(request);
    return dashboardOnboarding(request, "team", account.id, readCookie(request, "romava_team_session"), roleForSetup === "manager" ? "/blackhorse" : "/blackhorse?view=shoots", roleForSetup === "manager" || roleForSetup === "creator" ? teamPasswordHash(roleForSetup)! : "", key => roleForSetup === "manager" || roleForSetup === "creator" ? teamCookie(request, false, roleForSetup, key) : teamMemberCookie(request, account.id, key));
  }
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return new Response("Unsupported form", { status: 415, headers });
  const form = await request.formData();
  const action = form.get("action");
  if (account && action && action !== "logout") {
    const setup = await requireOnboarding("team", account.id);
    if (setup) return setup;
  }
  if (action === "game-score") {
    if (!account || form.get("csrf") !== hash(readCookie(request,"romava_team_session")+":card-games")) return new Response(null,{status:403});
    try {
      return new Response(null,{status:await saveGame(account.id,form) ? 204 : 400});
    } catch { return new Response(null,{status:503}); }
  }
  if (action === "concern-save") {
    if ((roleForSetup!=="manager" && roleForSetup!=="discovery") || form.get("csrf")!==hash(readCookie(request,"romava_team_session")+":concerns"))
      return new Response("Forbidden",{status:403,headers});
    const {saveBank}=await import("../../lib/concern-admin");
    try {
      const location=await saveBank(form,roleForSetup==="manager",account!.id);
      if(location)return new Response(null,{status:303,headers:{...headers,Location:location+"&ok=1"}});
    } catch (e) {
      if (!(e instanceof RangeError) && (e as {code?:number}).code!==11000) throw e;
    }
    return new Response("ذخیره نشد. صفحه رو تازه کن و دوباره امتحان کن.",{status:409,headers});
  }
  if (action === "discovery-save" || action === "discovery-copy" || action === "discovery-draft") {
    if (roleForSetup !== "manager" || form.get("csrf") !== hash(readCookie(request,"romava_team_session")+":discovery")) return new Response("Forbidden",{status:403,headers});
    const { saveCanvas, boardForArea, copyDiscovery, saveDiscoveryDraft } = await import("../../lib/discovery");
    if (action === "discovery-draft") {
      const status = await saveDiscoveryDraft(form);
      if (status !== 200) return new Response("پیش‌نویس ذخیره نشد. صفحه رو تازه کن و دوباره امتحان کن.", { status, headers });
      const query = new URLSearchParams({ view: "discovery", client: String(form.get("client")), version: "original", "draft-saved": "1" });
      return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?" + query } });
    }
    if (action === "discovery-copy") {
      const client=String(form.get("client"));
      const version=await copyDiscovery(client,form);
      if (!version) return new Response("اسم نسخه تکراریه یا اطلاعات تغییر کرده. صفحه رو تازه کن.",{status:409,headers});
      const query=new URLSearchParams({view:"discovery",client,version,board:new URL(request.url).searchParams.get("board") || "vision"});
      return new Response(null,{status:303,headers:{...headers,Location:"/blackhorse?"+query}});
    }
    const status = await saveCanvas(form);
    if (status !== 200) return new Response(status === 409 ? "جواب‌ها تغییر کردن. صفحه رو تازه کن و دوباره ویرایش کن." : "جواب‌ها رو بررسی کن.", { status, headers });
    const query = new URLSearchParams({ view:"discovery", client:String(form.get("client")), version:String(form.get("version") ?? "original"), board:boardForArea(String(form.get("area"))) });
    return new Response(null,{status:303,headers:{...headers,Location:"/blackhorse?"+query+"#tile-"+form.get("area")}});
  }
  if (action === "survey-save") {
    if (roleForSetup !== "manager" || form.get("csrf") !== hash(readCookie(request,"romava_team_session")+":survey")) return new Response("Forbidden",{status:403,headers});
    const { listClientAccounts } = await import("../../lib/client-accounts");
    const { editorQuestions,saveForm } = await import("../../lib/questionnaires");
    const clientId = String(form.get("client") ?? "");
    const group = String(form.get("group") ?? "").trim();
    const questions = editorQuestions(form);
    if (!group || group.length>100 || !questions) return new Response("نام گروه و سؤال‌ها رو بررسی کن. برای سؤال چندانتخابی حداقل دو گزینه بنویس.",{status:422,headers});
    try {
      if (!(await listClientAccounts()).some(c=>c.id===clientId)) return new Response("کلاینت پیدا نشد.",{status:404,headers});
      const id = await saveForm(clientId,group,questions,String(form.get("token") ?? ""),Number(form.get("revision")));
      if (!id) return new Response("برای این کلاینت پرسشنامه ثبت شده یا هم‌زمان ویرایش شده. صفحه رو دوباره باز کن.",{status:409,headers});
      return new Response(null,{status:303,headers:{...headers,Location:"/blackhorse?"+new URLSearchParams({view:"questionnaires",client:clientId,form:id,saved:"1"})}});
    } catch { return new Response("ذخیره انجام نشد. دوباره تلاش کن.",{status:503,headers}); }
  }
  if (typeof action === "string" && action.startsWith("shoot-")) {
    const csrf = hash(readCookie(request, "romava_team_session") + ":shoot-checklists");
    if (!roleForSetup || form.get("csrf") !== csrf || (["shoot-remove", "shoot-action-save"].includes(action) && roleForSetup !== "manager")) return new Response("Forbidden", { status: 403, headers });
    try {
      const { changeShootChecklist } = await import("@/lib/shoot-checklists");
      const location = await changeShootChecklist(action, form, roleForSetup === "manager");
      if (location) return new Response(null, { status: 303, headers: { ...headers, Location: location } });
      return new Response(page(await teamNavigation(request, "shoots") + '<p role="alert">اطلاعات فرم رو چک کن.</p>', "shoots", ["/blackhorse?view=shoots","برگشت به آفیش‌ها"]), { status: 400, headers });
    } catch {
      return new Response(page(await teamNavigation(request, "shoots") + '<p role="alert">ذخیره انجام نشد. به فرم برگرد و دوباره تلاش کن.</p>'), { status: 503, headers });
    }
  }
  if (action === "team-onboarding-replay" || action === "team-onboarding-reset") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":team-onboarding");
    if (!account || form.get("csrf") !== csrf) return new Response("Forbidden", { status: 403, headers });
    const replay = action === "team-onboarding-replay";
    await (await dashboardSetup()).updateOne({ _id: account.id }, {
      $set: replay ? { teamStep: 0, restartTeamOnLogin: false } : { restartTeamOnLogin: true },
    });
    const location = replay ? "/blackhorse?view=onboarding" : "/blackhorse?view=onboarding-options&saved=1";
    return new Response(null, { status: 303, headers: { ...headers, Location: location } });
  }
  if (action === "client-account-create" || action === "client-account-password" || action === "client-account-delete" || action === "client-account-access") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":client-account-create");
    if (roleForSetup !== "manager" || form.get("csrf") !== csrf) return new Response("Forbidden", { status: 403, headers });
    try {
      if (action === "client-account-delete" && form.get("confirm-delete") !== "1") return new Response("Forbidden", { status: 403, headers });
      const access = form.get("client-access");
      if (action === "client-account-access") {
        if (access !== "full" && access !== "demo") return new Response("سطح دسترسی معتبر نیست.", { status: 400, headers });
        const { setClientAccess } = await import("../../lib/client-accounts");
        const saved = await setClientAccess(String(form.get("client-id") ?? ""), access);
        return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=client-accounts&" + (saved ? "access-saved" : "not-found") + "=1" } });
      }
      if (action !== "client-account-create") {
        const { manageClientAccount } = await import("../../lib/client-accounts");
        const result = await manageClientAccount(String(form.get("client-id") ?? ""), action === "client-account-delete" ? null : String(form.get("temporary-password") ?? ""));
        return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=client-accounts&" + (result === "invalid" ? "invalid-password" : result) + "=1" } });
      }
      const { createClientAccount } = await import("../../lib/client-accounts");
      const created = await createClientAccount(String(form.get("client-name") ?? ""), loginNonce(), access === "demo" ? "demo" : "full");
      return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=client-accounts&" + (created ? "saved=1" : "invalid=1") } });
    } catch {
      return new Response(page('<main class="card"><p role="alert">ذخیرهٔ حساب فعلاً ممکن نیست.</p><a href="/blackhorse?view=client-accounts">حساب‌های کلاینت‌ها</a></main>'), { status: 503, headers });
    }
  }
  if (action === "team-member-delete") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":team-member-create");
    if (roleForSetup !== "manager" || form.get("csrf") !== csrf || form.get("confirm-delete") !== "1") {
      return new Response("Forbidden", { status: 403, headers });
    }
    try {
      const name = String(form.get("member-name") ?? "");
      const deleted = name.length <= 100 && await deleteTeamMember(name);
      const location = "/blackhorse?view=team-members&" + (deleted ? "deleted=1" : "not-found=1");
      return new Response(null, { status: 303, headers: { ...headers, Location: location } });
    } catch {
      return new Response("Team account storage unavailable", { status: 503, headers });
    }
  }
  if (action === "team-member-create" || action === "team-member-share") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":team-member-create");
    if (roleForSetup !== "manager" || form.get("csrf") !== csrf) return new Response("Forbidden", { status: 403, headers });
    const name = String(form.get("member-name") ?? "");
    const percent = Number(form.get("romava-percent") ?? 0);
    const created = action === "team-member-create"
      ? await createTeamMember(name, String(form.get("member-role") ?? "discovery"), loginNonce(), percent)
      : await setTeamMemberRomavaPercent(name, percent);
    return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=team-members&" + (created ? "saved=1" : "invalid=1") } });
  }
  if (action === "save-pricing") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":pricing");
    if (roleForSetup !== "manager" || form.get("csrf") !== csrf) return new Response("Forbidden", { status: 403, headers });
    const pricing = pricingFromForm(form);
    const calculator = calculatorSettingsFromForm(form);
    if (!pricing || !calculator) return teamPricing(request, 400, "قیمت‌ها و نرخ دلار باید مثبت باشن، هزینهٔ ماهانه صفر یا بیشتر، و تخفیف بین ۰ تا ۱۰۰.");
    try {
      await savePricing(pricing, calculator);
      return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=pricing&saved=1" } });
    } catch {
      return teamPricing(request, 503, "ذخیرهٔ قیمت‌ها انجام نشد. دوباره تلاش کن.");
    }
  }
  if (action === "analytics-test") {
    const csrf = hash(readCookie(request, "romava_team_session") + ":analytics-test");
    const enabled = form.get("enabled");
    if (!roleForSetup || form.get("csrf") !== csrf || (enabled !== "0" && enabled !== "1")) {
      return new Response("Forbidden", { status: 403, headers });
    }
    const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
    const cookie = `${analyticsTestCookie}=${enabled}; Path=/; Max-Age=${enabled === "1" ? 31536000 : 0}; SameSite=Lax${secure}`;
    return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=qc", "Set-Cookie": cookie } });
  }
  if (action === "logout" && account && form.get("csrf") === hash(readCookie(request, "romava_team_session") + ":logout")) {
    const member = account.id.startsWith("team-member:") ? await (await dashboardSetup()).findOne(
      { _id: account.id }, { projection: { "passkey.id": 1 } },
    ).catch(() => null) : null;
    const destination = member?.passkey ? "/access?for=team" : "/blackhorse";
    return new Response(null, { status: 303, headers: { ...headers, Location: destination, "Set-Cookie": teamCookie(request, true) } });
  }
  const csrf = readCookie(request, "romava_team_csrf");
  if (!/^[a-f0-9]{48}$/.test(csrf) || form.get("csrf") !== csrf) return login(request, "فرم ورود منقضی شده. دوباره وارد شو.");
  const password = form.get("password");
  const username = String(form.get("username") || "").trim().toLowerCase();
  const role: TeamRole | null = (username === "romava" || username === "روماوا") ? "manager" : username === "creator" ? "creator" : null;
  if (typeof password !== "string" || password.length > 256) return login(request, "نام کاربری یا رمز عبور درست نیست.");
  try {
    if (!role) {
      const memberCookie = await signInTeamMember(request, username, password);
      if (!memberCookie) return login(request, "نام کاربری یا رمز عبور درست نیست.");
      return new Response(null, { status: 303, headers: { ...headers, Location: "/blackhorse?view=shoots", "Set-Cookie": memberCookie } });
    }
    const key = await teamLoginKey(role, password);
    if (!key) return login(request, "نام کاربری یا رمز عبور درست نیست.");
    await (await dashboardSetup()).updateOne({ _id: "team:" + role, restartTeamOnLogin: true }, { $set: { teamStep: 0, restartTeamOnLogin: false } });
    return new Response(null, { status: 303, headers: { ...headers, Location: role === "creator" ? "/blackhorse?view=shoots" : "/blackhorse", "Set-Cookie": teamCookie(request, false, role, key) } });
  } catch { return new Response("Team access unavailable", { status: 503, headers }); }
}
