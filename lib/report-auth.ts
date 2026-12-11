import { dashboardSetup, verifyDashboardPassword, type ClientAccess } from "./dashboard-password";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const reportHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};
export const htmlHeaders = { ...reportHeaders, "Content-Type": "text/html; charset=utf-8" };
export const lifetime = 30 * 24 * 60 * 60;
export type ReportData = { name: string; [key: string]: unknown };
export type Report = { token: string; passwordHash: string; data: ReportData; months?: Record<string, ReportData>; managed?: boolean; access?: ClientAccess };
export const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export const normalize = (value: string) => value.normalize("NFKC").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s\u200c]+/g, " ").trim().replace(/^دکتر\s+/, "");
const correctClientName = (name: string) =>
  name.replace(/نوشین[\s\u200c]+رضا[\s\u200c]*خوانی/u, "نوشین رضاخانی");

export function username(report: Report) {
  if (report.managed) return report.data.name;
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
  const [expiry, mac, token, ...extra] = cookie.split(".");
  if (extra.length || (report.managed ? token !== report.token : token !== undefined)) return false;
  const now = Math.floor(Date.now() / 1000);
  if (!/^\d{10}$/.test(expiry || "") || Number(expiry) <= now || Number(expiry) > now + lifetime || !/^[a-f0-9]{64}$/.test(mac || "")) return false;
  const collection = await dashboardSetup();
  const id = reportAccountId(report);
  const account = await collection.findOne({ _id: id });
  if (account?.clientDeleted) return false;
  const key = account?.password?.sessionKey ?? report.passwordHash;
  if (!key || !equal(mac, signature(report, expiry, key))) return false;
  report.access = account?.clientAccess ?? "full";
  const path = new URL(request.url).pathname;
  if (request.method === "GET" && request.headers.get("sec-fetch-dest") !== "iframe" &&
      path !== "/r/launch" && !path.startsWith("/r/meeting/data") &&
      (!account?.lastClientVisitAt || Date.now() - account.lastClientVisitAt.getTime() > 60_000)) {
    await collection.updateOne({ _id: id }, {
      $max: { lastClientVisitAt: new Date() },
      $setOnInsert: { step: 0, updatedAt: new Date() },
    }, { upsert: !account && !report.managed }).catch(() => undefined);
  }
  return true;
}

export function sessionCookie(request: Request, report: Report, value: string, maxAge: number) {
  return `${cookieName}=${value}; Path=/r; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}

export function createSession(request: Request, report: Report, key = report.passwordHash) {
  const expiry = String(Math.floor(Date.now() / 1000) + lifetime);
  return sessionCookie(request, report, `${expiry}.${signature(report, expiry, key)}${report.managed ? "." + report.token : ""}`, lifetime);
}

export function meetingCsrf(request: Request) {
  const session = (request.headers.get("cookie") || "").split(";").map(value => value.trim()).find(value => value.startsWith("romava_report_session=")) || "";
  return hash(session + ":meeting-submit-v1");
}


export const reportAccountId = (report: Report) => "client:" + hash(report.token);

type ManagedReportRecord = { clientLogin?: string; clientToken?: string };

function managedReport(row: ManagedReportRecord | null): Report | undefined {
  if (!row?.clientLogin || !row.clientToken) return;
  return { token: row.clientToken, passwordHash: "", data: { name: row.clientLogin }, managed: true };
}

export async function findReportByToken(token: string) {
  return reports()[hash(token)] ?? managedReport(await (await dashboardSetup()).findOne({ _id: "client:" + hash(token) }));
}

export async function findManagedReportByName(name: string) {
  return managedReport(await (await dashboardSetup()).findOne({ clientLogin: name }));
}

export async function activeReport(request: Request) {
  const cookie = (request.headers.get("cookie") ?? "").split(";").map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`));
  const token = cookie?.split(".")[2];
  if (token) {
    if (!/^[a-f0-9]{48}$/.test(token)) return;
    const report = await findReportByToken(token);
    return report?.managed && await authenticated(request, report) ? report : undefined;
  }
  for (const report of Object.values(reports())) {
    if (await authenticated(request, report)) return report;
  }
}

export async function reportLoginKey(report: Report, password: string) {
  const account = await (await dashboardSetup()).findOne({ _id: reportAccountId(report) });
  if (account?.clientDeleted) return null;
  const credential = account?.password;
  if (credential) return await verifyDashboardPassword(password, credential) ? credential.sessionKey : null;
  return !report.managed && equal(hash(password), report.passwordHash) ? report.passwordHash : null;
}
