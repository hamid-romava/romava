import { discoveryIntro } from "@/lib/discovery-intro";
import { randomBytes } from "node:crypto";
import { dashboardSetup } from "@/lib/dashboard-password";
import { clientNavigation } from "@/lib/dashboard-navigation";
import { selectVersion, versionControls, copyDiscovery, sections, escapeText, type Discovery } from "@/lib/discovery";
import { requireOnboarding } from "@/lib/onboarding";
import { activeReport, hash, htmlHeaders, meetingCsrf } from "@/lib/report-auth";

const path = "/r/discovery";
const redirect = (location: string) => new Response(null, {status:303,headers:{...htmlHeaders,Location:location}});
const error = (text: string, status: number) => new Response(text,{status,headers:htmlHeaders});
const fa = (n: number) => n.toLocaleString("fa-IR");

async function handle(request: Request) {
  const report = await activeReport(request);
  if (report === null) return error("دسترسی به حساب فعلاً ممکن نیست.",503);
  if (!report) return redirect("/admin");
  const id = "client:" + hash(report.token);
  const setup = await requireOnboarding("client",id);
  if (setup) return setup;
  const db = await dashboardSetup();
  const filter = { _id:id, clientDeleted:{ $ne:true } };
  const row = await db.findOne(filter,{projection:{discovery:1,discoveryVersions:1,analogyToken:1}});
  if (!row) return redirect("/admin");
  const selection=selectVersion(row,new URL(request.url).searchParams.get("version"));
  if (!selection) return error("نسخه پیدا نشد.",404);
  const {version,data}=selection;
  const keyPath=version==="original"?"discovery":"discoveryVersions."+version;
  const current=path+"?version="+version;
  const answers = data?.answers ?? {};
  const revision = data?.revision ?? 0;
  const url = new URL(request.url);
  const missing = sections.findIndex(([,fields]) => Object.keys(fields).some(key => !answers[key]));
  const complete = missing === -1;
  const step = Number(url.searchParams.get("step") ?? (complete ? 0 : missing + 1));
  if (!Number.isInteger(step) || step < (complete ? 0 : 1) || step > (complete ? sections.length : missing + 1)) return redirect(path);
  const csrf = meetingCsrf(request);
  if (request.method === "POST") {
    if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return error("فرم نامعتبره.",415);
    if (Number(request.headers.get("content-length")) > 130000) return error("پاسخ خیلی طولانیه.",413);
    const body = await request.text();
    if (body.length > 130000) return error("پاسخ خیلی طولانیه.",413);
    const form = new URLSearchParams(body);
    if (form.get("csrf") !== csrf) return error("صفحه رو دوباره باز کن.",403);
    if (form.get("action")==="discovery-copy") {
      const copy=await copyDiscovery(id,form);
      return copy ? redirect(path+"?version="+copy) : error("اسم نسخه تکراریه یا اطلاعات تغییر کرده. صفحه رو تازه کن.",409);
    }
    if (form.get("action") === "game") {
      await db.updateOne({...filter,analogyToken:{$exists:false}},{$set:{analogyToken:randomBytes(24).toString("hex")}});
      return redirect(current+"&step="+step+"#game");
    }
    if (form.get("version")!==version || !step || form.get("revision") !== String(revision)) return error("فرم تغییر کرده. <a href='/r/discovery'>آخرین نسخه رو ببین</a>",409);
    for (const key of Object.keys(sections[step-1][1])) {
      const value = form.get(key)?.trim();
      if (!value || value.length > 2000) return error("جواب هر سؤال باید بین ۱ تا ۲۰۰۰ نویسه باشه.",422);
      answers[key] = value;
    }
    const discovery: Discovery = { ...data, answers, revision:revision+1 };
    if (complete || step === sections.length) discovery.completedAt = data?.completedAt ?? new Date();
    const saved = await db.updateOne({...filter, [keyPath+".revision"]:data ? revision : {$exists:false}},{$set:{[keyPath]:discovery}});
    if (!saved.matchedCount) return error("فرم تغییر کرده. <a href='/r/discovery'>آخرین نسخه رو ببین</a>",409);
    return redirect(discovery.completedAt ? current+"&saved=1" : current+"&step="+(step+1));
  }
  const hidden = `<input type="hidden" name="csrf" value="${csrf}">`;
  const gameUrl = row.analogyToken ? new URL("/survey/"+row.analogyToken,url.origin).href : "";
  const game = `<section id="game"><h2>بازی تشبیه</h2><p>لینک رو برای اطرافیانت بفرست تا بگن تو رو شبیه چی می‌بینن و چرا. تیم روماوا از جواب‌هاشون برای شناخت شخصیت برند و پیشنهاد هویت بصری برندت کمک می‌گیره.</p>
    ${gameUrl ? `<a dir="ltr" href="${gameUrl}">${gameUrl}</a><button type="button" id="copy-game">کپی لینک</button>
    <script>document.getElementById("copy-game").onclick=async function(){try{await navigator.clipboard.writeText(document.querySelector("#game a").href);this.textContent="کپی شد"}catch{this.textContent="لینک بالا رو انتخاب و کپی کن"}}</script>`
    : `<form method="post">${hidden}<button name="action" value="game">ساخت لینک بازی</button></form>`}</section>`;
  const content = step === 0 ? `<section><h2>${url.searchParams.has("saved") ? "جواب‌هات ذخیره شد" : "پرسشنامه‌ت تکمیله"}</h2>
    ${sections.map(([title],i)=>`<a class="edit" href="${current}&amp;step=${i+1}">${title}<span>ویرایش</span></a>`).join("")}</section>`
    : `<form id="discovery-form" method="post"><small>بخش ${fa(step)} از ${fa(sections.length)}</small>
    <progress max="${sections.length}" value="${step}"></progress><h2>${sections[step-1][0]}</h2>${hidden}
    <input type="hidden" name="version" value="${version}"><input type="hidden" name="revision" value="${revision}">
    ${Object.entries(sections[step-1][1]).map(([key,label])=>`<label>${label}<textarea name="${key}" required maxlength="2000" rows="2">${escapeText(answers[key] || "")}</textarea></label>`).join("")}
    <button type="submit">${complete ? "ذخیرهٔ تغییرات" : step === sections.length ? "ثبت پرسشنامه" : "ذخیره و ادامه"}</button>
    ${complete ? `<a href="${current}">انصراف</a>` : step > 1 ? `<a href="${current}&amp;step=${step-1}">بخش قبلی</a>` : ""}</form><script src="/discovery.js" defer></script>`;
  const reviewDraft = !complete && request.method === "GET" && !url.searchParams.has("step") &&
    Object.values(answers).some(Boolean);
  const draftPreview = `<section><h2>نسخهٔ ۱</h2><p>پیش‌نویس پرسشنامهٔ کشف</p>
    <a class="edit" href="${current}&amp;step=${step}">ادامهٔ تکمیل پرسشنامه</a>
    ${sections.map(([title, fields]) => {
      const entries = Object.entries(fields).filter(([key]) => answers[key]);
      return entries.length ? `<details><summary>${title}</summary><dl>${entries.map(([key, label]) =>
        `<dt><strong>${label}</strong></dt><dd>${escapeText(answers[key])}</dd>`).join("")}</dl></details>` : "";
    }).join("")}</section>`;
  const intro = request.method === "GET" && !["version","step","saved"].some(key=>url.searchParams.has(key));
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>پرسشنامهٔ کشف</title>
  <style>@font-face{font-family:Yekan;src:url('/fonts/YekanBakh-Regular.ttf')}*{box-sizing:border-box}body{margin:0;font:16px/1.8 Yekan,sans-serif;background:#f7f6f2;color:#292e25}.page{max-width:760px;margin:auto;padding:16px 16px 125px}
  .discovery{max-width:580px;margin:auto}.discovery>form,.discovery section{margin:18px 0;padding:clamp(16px,4vw,28px);background:white;border:1px solid #e6e3da;border-radius:22px}
  .discovery h2{margin:0 0 16px;font-size:22px}.discovery progress{width:100%;height:6px;accent-color:#596449;margin:8px 0 18px}
  .discovery [hidden]{display:none}.discovery label{display:block;margin-bottom:18px;font-size:18px}.discovery textarea,.discovery button{display:block;font:inherit;width:100%;border-radius:12px;padding:10px 14px;margin-top:8px;border:1px solid #dcded6;resize:vertical}.discovery textarea{min-height:130px;font-size:16px}.discovery button[data-back]{background:transparent;color:inherit;border:0}
  .discovery button{cursor:pointer;background:#37412f;color:white}.discovery a{display:block;color:#734334;overflow-wrap:anywhere;padding:10px 0}.discovery .edit{display:flex;justify-content:space-between;border-top:1px solid #eee}.edit span{font-size:14px}
  </style></head><body><div class="page"><header class="topbar"></header><main class="discovery">${reviewDraft ? draftPreview + game : intro ? discoveryIntro(current+"&amp;step="+step,complete,revision>0) : (step===0?versionControls(selection,csrf,path):"")+content+game}</main></div></body></html>`;
  return new Response(clientNavigation(html,report.token,path,report.access==="demo"),{headers:htmlHeaders});
}

export { handle as GET, handle as POST };
