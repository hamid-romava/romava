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
    const welcome = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1"><title>خانه | روماوا</title>
      <style>
        @font-face{font-family:Yekan;src:url('/fonts/YekanBakh-Regular.ttf');font-display:swap}
        @font-face{font-family:Yekan;src:url('/fonts/YekanBakh-Bold.ttf');font-weight:700;font-display:swap}
        @font-face{font-family:Lalezar;src:url('/fonts/Lalezar-Regular.ttf') format('truetype');font-weight:400;font-display:swap}
        *{box-sizing:border-box}
        body.welcome-page{margin:0;font:16px Yekan,sans-serif;background:
          radial-gradient(ellipse at 42% 42%,#fff5db 0%,transparent 55%),
          radial-gradient(ellipse at 85% 85%,#d1d6bd 0%,transparent 55%),#e9ddc9}
        .page{width:min(100%,760px);margin:auto;padding:16px}
        .welcome{display:grid;grid-template-columns:auto minmax(0,max-content);gap:clamp(14px,4vw,32px);width:min(100%,520px);margin:auto;align-content:center;justify-content:center;place-items:center;min-height:max(320px,calc(100svh - 172px));padding:24px 12px;text-align:center;color:#34382b}
        .welcome-page .app-header img.dashboard-mark{display:none}
        .welcome-art{width:100%;display:grid;justify-items:center}.welcome .welcome-symbol{width:clamp(62px,13vw,96px);height:auto;display:block}.welcome-copy{width:100%;min-width:0;justify-self:start;text-align:right}
        .welcome h1{margin:0;padding:0 .12em .2em;font:400 clamp(48px,8vw,84px)/1.28 Lalezar,Yekan,sans-serif;background:none;color:#803d30;text-shadow:1px 1px 0 #f6e1bb,2px 2px 0 #b87959}
        .welcome p{margin:16px 0 0;font-size:clamp(17px,4vw,25px);color:#655340}
        .welcome-tv{grid-column:1/-1;width:100%;max-width:330px;margin:0;padding:13px;display:grid;grid-template-columns:minmax(0,1fr) 31px;gap:9px;direction:ltr;align-items:center;border:1px solid #684d35;border-radius:22px;background:linear-gradient(145deg,#987351,#503827);box-shadow:inset 0 1px 3px #f7d1a063,0 12px 24px #49372135}
        .welcome-screen{margin:0;overflow:hidden;aspect-ratio:4/3;border:4px solid #2c261e;border-radius:17px;background:#1f2429;box-shadow:0 0 0 1px #e3c18b6e}
        .welcome-screen img{display:block;width:100%;height:100%;object-fit:cover}
        .welcome-tv-controls{display:grid;justify-items:center;gap:9px}
        .welcome-tv-controls i{width:16px;height:16px;border:1px solid #2b261f;border-radius:50%;background:linear-gradient(145deg,#c8af84,#66533c);box-shadow:1px 2px 2px #251d17}
        .welcome-tv-controls span{width:17px;height:21px;border-radius:3px;background:repeating-linear-gradient(to bottom,#3d2c20 0 2px,transparent 2px 5px)}
        @media(max-width:620px){.welcome{gap:12px;padding-inline:0}.welcome h1{font-size:clamp(29px,8vw,50px)}.welcome p{font-size:clamp(12px,3vw,17px);margin-top:8px}.welcome-tv{padding:7px;grid-template-columns:minmax(0,1fr) 19px;gap:5px;border-radius:14px}.welcome-screen{border-width:3px;border-radius:10px}.welcome-tv-controls{gap:5px}.welcome-tv-controls i{width:11px;height:11px}.welcome-tv-controls span{width:11px;height:14px}}
        @media(prefers-reduced-motion:no-preference){
          .welcome .welcome-symbol,.welcome h1,.welcome p,.welcome-tv{animation:welcome-reveal .8s cubic-bezier(.2,.65,.3,1) both}
          .welcome h1{animation:welcome-write 1.15s ease-out .12s both}.welcome p{animation-delay:.76s}
          @keyframes welcome-write{from{clip-path:inset(0 0 0 100%);opacity:.2}to{clip-path:inset(0);opacity:1}}
          @keyframes welcome-reveal{from{opacity:0;transform:translateY(9px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
        }
      </style></head>
      <body class="welcome-page"><div class="page"><header></header><main class="welcome">
      <div class="welcome-art">
        <img class="welcome-symbol" src="/brand/romava-symbol-focus.svg" alt="روماوا">
      </div>
      <div class="welcome-copy"><h1>خوش اومدی</h1><p>به سفر نور، با روماوا…</p></div>
        <figure class="welcome-tv" aria-label="تلویزیون قدیمی روماوا">
          <div class="welcome-screen"><img src="/studio/v4-assets/theatre-hero.png" alt="صندلی روی صحنه زیر نور با پرده‌های قرمز"></div>
          <div class="welcome-tv-controls" aria-hidden="true"><i></i><i></i><span></span></div>
        </figure>
      </main></div></body></html>`;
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
