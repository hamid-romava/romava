import { dashboardSetup } from "@/lib/dashboard-password";
import { requireOnboarding } from "@/lib/onboarding";
import { reportSheet } from "../../../lib/report-sheet";
import { reportOverview } from "../../../lib/report-trends";
import { clientNavigation } from "../../../lib/dashboard-navigation";
import { reportTemplate } from "@/lib/report-template";
import { reportDisplayName, authenticated, findReportByToken, hash, reportAccountId, htmlHeaders, reportHeaders, sessionCookie } from "@/lib/report-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ token: string }> };

async function findReport(token: string) {
  if (!/^[a-f0-9]{48}$/.test(token)) return new Response("Not found", { status: 404, headers: reportHeaders });
  try {
    const report = await findReportByToken(token);
    if (!report) return new Response("Not found", { status: 404, headers: reportHeaders });
    return report;
  } catch {
    return new Response("Reports unavailable", { status: 503, headers: reportHeaders });
  }
}
export async function GET(request: Request, { params }: Context) {
  const { token } = await params;
  const report = await findReport(token);
  if (report instanceof Response) return report;
  const authorized = await authenticated(request, report).catch(() => undefined);
  if (authorized === undefined) return new Response("Reports unavailable", { status: 503, headers: reportHeaders });
  if (!authorized) return new Response(null, { status: 303, headers: { ...reportHeaders, Location: "/admin" } });
  const setup = await requireOnboarding("client", "client:" + hash(report.token));
  if (setup) return setup;
  const query = new URL(request.url).searchParams;
  const path = `/r/${token}`;
  if (!query.has("view") && !query.has("month") && query.get("sheet") !== "1") {
    const name = reportDisplayName(report).replace(/[&<>]/g, character =>
      character === "&" ? "&amp;" : character === "<" ? "&lt;" : "&gt;");
    const welcome = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1"><title>خانه | روماوا</title>
      <style>@font-face{font-family:Yekan;src:url('/fonts/YekanBakh-Regular.ttf')}*{box-sizing:border-box}body{margin:0;font:16px Yekan,sans-serif}.page{width:min(100%,760px);margin:auto;padding:16px}.welcome{margin-top:24px;padding:clamp(22px,6vw,42px);border:1px solid #fff;border-radius:26px;background:#ffffffa8}.welcome h1{margin:0 0 8px;font-size:clamp(25px,6vw,38px)}.welcome p{line-height:1.9;margin:0}</style></head>
      <body><div class="page"><header></header><main class="welcome"><h1>${name ? `${name}، خوش اومدی!` : "خوش اومدی!"}</h1>
      <p>برای ثبت ایده، دکمه‌ی «+» کنار نوار پایین رو بزن.${report.access === "demo" ? "" : " گزارش‌هات هم از تب «گزارش‌ها» در دسترسن."}</p></main></div></body></html>`;
    return new Response(clientNavigation(welcome, token, path, report.access === "demo"), { headers: htmlHeaders });
  }
  if (report.access === "demo") return new Response(null, { status: 303, headers: { ...reportHeaders, Location: "/r/preparation" } });
  if (report.managed) {
    const empty = reportTemplate.replace(/<main\b[^>]*>[\s\S]*?<\/main>/, '<main><h1>گزارش عملکرد</h1><p>هنوز گزارشی برای این حساب ثبت نشده.</p></main>')
      .replace(/<script>[\s\S]*?<\/script>/, "").replace("__MONTH_PICKER__", "");
    return new Response(clientNavigation(empty, token, path + "?view=monthly"), { headers: htmlHeaders });
  }
  const months = Object.keys(report.months || {}).filter(key => /^[1-9]\d*$/.test(key)).sort((a, b) => Number(a) - Number(b));
  const embedded = query.get("sheet") === "1";
  const requested = query.get("month");
  const selected = requested ?? months.at(-1);
  if (requested !== null && !months.includes(requested)) return new Response("Month not found", { status: 404, headers: reportHeaders });
  const monthly = selected && report.months ? report.months[selected] : report.data;
  const data = JSON.stringify({ ...monthly, name: reportDisplayName(report) }).replace(/</g, "\\u003c");
  const labels: Record<string, string> = { "1": "ماه اول", "2": "ماه دوم", "3": "ماه سوم", "4": "ماه چهارم", "5": "ماه پنجم", "6": "ماه ششم", "7": "ماه هفتم", "8": "ماه هشتم", "9": "ماه نهم", "10": "ماه دهم", "11": "ماه یازدهم", "12": "ماه دوازدهم" };
  const monthPicker = months.length ? `<form class="month-picker" method="get"><div class="month-controls"><select id="report-month" name="month" aria-label="انتخاب ماه گزارش">${months.map(month => `<option value="${month}"${month === selected ? " selected" : ""}>${labels[month] || `ماه ${new Intl.NumberFormat("fa-IR").format(Number(month))}`}</option>`).join("")}</select><button type="submit">نمایش</button></div></form>` : "";
  const monthHistory = months.map(month => ({
    id: month,
    label: labels[month] ?? `ماه ${new Intl.NumberFormat("fa-IR").format(Number(month))}`,
    stats: report.months![month],
  }));
  if (embedded) {
    const html = requested === null && months.length
      ? reportOverview(monthHistory, query.get("view") === "monthly")
      : reportTemplate.replace("__REPORT_DATA__", () => data).replace("__MONTH_PICKER__", "");
    return new Response(reportSheet(html), {
      headers: { ...htmlHeaders, "X-Frame-Options": "SAMEORIGIN", "Content-Security-Policy": "frame-ancestors 'self'" },
    });
  }
  const dashboard = (html: string, current: string) => {
    const page = clientNavigation(html, token, current);
    return new Response(query.get("feedback") === "sent"
      ? page.replace(/<main(?:\s[^>]*)?>/, main => main + '<p role="status" style="margin:0 0 16px;padding:10px 14px;border-radius:12px;background:#e8f6ee;color:#087452">پیامت ثبت شد.</p>')
      : page, { headers: htmlHeaders });
  };
  if (requested === null && query.get("view") === "reports") return dashboard(reportOverview(monthHistory, "menu"), path + "?view=reports");
  if (requested === null && months.length) {
    const chooseMonth = query.get("view") === "monthly";
    return dashboard(reportOverview(monthHistory, chooseMonth), chooseMonth ? path + "?view=monthly" : path + "?view=full");
  }
  const html = reportTemplate.replace("__REPORT_DATA__", () => data).replace("__MONTH_PICKER__", () => monthPicker);
  return dashboard(html, requested !== null || query.get("view") === "monthly" ? path + "?view=monthly" : path + "?view=full");
}

export async function POST(request: Request, { params }: Context) {
  const { token } = await params;
  const report = await findReport(token);
  if (report instanceof Response) return report;
  const authorized = await authenticated(request, report).catch(() => undefined);
  if (authorized === undefined) return new Response("Reports unavailable", { status: 503, headers: reportHeaders });
  if (!authorized) return new Response(null, { status: 303, headers: { ...reportHeaders, Location: "/admin" } });
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return new Response("Unsupported form", { status: 415, headers: reportHeaders });
  const form = await request.formData().catch(() => null);
  if (form?.get("action") !== "logout") return new Response("Bad request", { status: 400, headers: reportHeaders });
  const account = await (await dashboardSetup()).findOne({ _id: reportAccountId(report) }, { projection: { "passkey.id": 1 } }).catch(() => null);
  const destination = account?.passkey ? "/access?for=client" : "/admin";
  return new Response(null, { status: 303, headers: { ...reportHeaders, Location: destination, "Set-Cookie": sessionCookie(request, report, "", 0) } });
}
