import { dashboardPassword, verifyDashboardPassword } from "./dashboard-password";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const reportHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};
export const htmlHeaders = { ...reportHeaders, "Content-Type": "text/html; charset=utf-8" };
export const lifetime = 8 * 60 * 60;
export type ReportData = { name: string; [key: string]: unknown };
export type Report = { token: string; passwordHash: string; data: ReportData; months?: Record<string, ReportData> };
export const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export const normalize = (value: string) => value.normalize("NFKC").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s\u200c]+/g, " ").trim().replace(/^دکتر\s+/, "");
const correctClientName = (name: string) =>
  name.replace(/نوشین[\s\u200c]+رضا[\s\u200c]*خوانی/u, "نوشین رضاخانی");

export function username(report: Report) {
  const loginNames = JSON.parse(process.env.ROMAVA_REPORT_LOGIN_NAMES || "{}");
  const loginName = loginNames[hash(report.token)];
  const name = normalize(typeof loginName === "string" && loginName.trim() ? loginName : report.data.name);
  return name === "کاربر آزمایشی" ? "کلاینت تست" : correctClientName(name);
}
export const reportDisplayName = (report: Report) => username(report) === "کلاینت تست" ? "کلاینت تست" : correctClientName(report.data.name);
export const equal = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const cookieName = "romava_report_session";
const signature = (report: Report, expiry: string, key: string) => createHmac("sha256", key).update(JSON.stringify(["report-session-v1", report.token, normalize(report.data.name), expiry])).digest("hex");

export function reports(): Record<string, Report> {
  const parsed = JSON.parse(process.env.ROMAVA_REPORTS_CONFIG || "{}");
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid report config");
  const testConfig = process.env.ROMAVA_TEST_REPORT_CONFIG;
  if (testConfig) {
    const { digest, report } = JSON.parse(testConfig);
    if (!Object.hasOwn(parsed, digest)) parsed[digest] = report;
  }
  for (const [digest, report] of Object.entries(parsed) as [string, Report][]) {
    if (!/^[a-f0-9]{64}$/.test(digest) || !report || !/^[a-f0-9]{48}$/.test(report.token) || hash(report.token) !== digest || !/^[a-f0-9]{64}$/.test(report.passwordHash) || typeof report.data?.name !== "string") throw new Error("Invalid report entry");
  }
  const monthlyConfig = process.env.ROMAVA_REPORT_MONTHS_CONFIG;
  if (monthlyConfig) {
    const { digest, months } = JSON.parse(monthlyConfig);
    if (/^[a-f0-9]{64}$/.test(digest) && Object.hasOwn(parsed, digest)) {
      parsed[digest].months = { ...parsed[digest].months, ...months };
    }
  }
  return parsed;
}

export async function authenticated(request: Request, report: Report) {
  const cookie = (request.headers.get("cookie") || "").split(";").map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`))?.split("=").slice(1).join("=") || "";
  const [expiry, mac] = cookie.split(".");
  const now = Math.floor(Date.now() / 1000);
  return /^\d{10}$/.test(expiry || "") && Number(expiry) > now && Number(expiry) <= now + lifetime && /^[a-f0-9]{64}$/.test(mac || "") && equal(mac, signature(report, expiry, (await dashboardPassword(reportAccountId(report)))?.sessionKey ?? report.passwordHash));
}

export function sessionCookie(request: Request, report: Report, value: string, maxAge: number) {
  return `${cookieName}=${value}; Path=/r; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}

export function createSession(request: Request, report: Report, key = report.passwordHash) {
  const expiry = String(Math.floor(Date.now() / 1000) + lifetime);
  return sessionCookie(request, report, `${expiry}.${signature(report, expiry, key)}`, lifetime);
}

export function meetingCsrf(request: Request) {
  const session = (request.headers.get("cookie") || "").split(";").map(value => value.trim()).find(value => value.startsWith("romava_report_session=")) || "";
  return hash(session + ":meeting-submit-v1");
}


export const reportAccountId = (report: Report) => "client:" + hash(report.token);

export async function activeReport(request: Request) {
  for (const report of Object.values(reports())) {
    if (await authenticated(request, report)) return report;
  }
}

export async function reportLoginKey(report: Report, password: string) {
  const credential = await dashboardPassword(reportAccountId(report));
  if (credential) return await verifyDashboardPassword(password, credential) ? credential.sessionKey : null;
  return equal(hash(password), report.passwordHash) ? report.passwordHash : null;
}
