import { recordClientSignIn } from "@/lib/team-notifications";
import { recoverTestClient, resetTestOnboardingOnce } from "@/lib/dashboard-password";
import { loginTemplate } from "@/lib/report-login";
import { randomBytes } from "node:crypto";
import { createSession, equal, findManagedReportByName, reportLoginKey, reportAccountId, htmlHeaders, normalize, reportHeaders, reports, username } from "@/lib/report-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const csrfCookieName = "romava_report_login_csrf";
function csrfCookie(request: Request, token: string) {
  return `${csrfCookieName}=${token}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=600${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}
function newCsrfToken() { return randomBytes(24).toString("hex"); }

function freshLogin(request: Request, expired = false) {
  const csrf = newCsrfToken();
  return new Response(loginTemplate(csrf, expired ? "expired" : false), { status: expired ? 403 : 200, headers: { ...htmlHeaders, "Set-Cookie": csrfCookie(request, csrf) } });
}

export async function GET(request: Request) {
  return freshLogin(request);
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return new Response("Unsupported form", { status: 415, headers: reportHeaders });
  const form = await request.formData().catch(() => null);
  if (!form) return new Response("Invalid form", { status: 400, headers: reportHeaders });
  const submittedCsrf = form.get("csrf");
  const storedCsrf = (request.headers.get("cookie") || "").split(";").map(part => part.trim()).find(part => part.startsWith(`${csrfCookieName}=`))?.slice(csrfCookieName.length + 1) || "";
  if (typeof submittedCsrf !== "string" || !/^[a-f0-9]{48}$/.test(storedCsrf) || !equal(submittedCsrf, storedCsrf)) return freshLogin(request, true);
  const name = form.get("username"), password = form.get("password");
  if (typeof name !== "string" || typeof password !== "string" || password.length > 256) return new Response(loginTemplate(storedCsrf, true), { status: 401, headers: htmlHeaders });
  try {
    const normalizedName = normalize(name);
    const configured = Object.values(reports()).filter(report => normalizedName === username(report));
    const managed = configured.length === 0 ? await findManagedReportByName(normalizedName) : undefined;
    for (const report of managed ? [managed] : configured) {
      const key = await reportLoginKey(report, password) ?? (normalizedName === "کلاینت تست" ? await recoverTestClient(reportAccountId(report), password) : null);
      if (!key) continue;
      if (normalizedName === "کلاینت تست") await resetTestOnboardingOnce(reportAccountId(report));
      await recordClientSignIn(report);
      return new Response(null, { status: 303, headers: { ...reportHeaders, Location: `/r/${report.token}?view=monthly`, "Set-Cookie": createSession(request, report, key) } });
    }
    return new Response(loginTemplate(storedCsrf, true), { status: 401, headers: htmlHeaders });
  } catch { return new Response("Reports unavailable", { status: 503, headers: reportHeaders }); }
}
