import { createDashboardPassword, dashboardPassword, dashboardSetup, teamMemberRoles, verifyDashboardPassword, type TeamMemberRole } from "./dashboard-password";
import { createHmac, randomBytes } from "node:crypto";
import { equal, hash } from "@/lib/report-auth";
const cookieName = "romava_team_session";
const memberSessionLifetime = 30 * 24 * 60 * 60;

export type TeamRole = "manager" | "creator";
const roleSessionLifetime = { manager: 10 * 24 * 60 * 60, creator: 8 * 60 * 60 };

export function teamPasswordHash(role: TeamRole) {
  const managerHash = process.env.ROMAVA_TEAM_PASSWORD_HASH;
  const hash = role === "manager" ? managerHash : process.env.ROMAVA_CREATOR_PASSWORD_HASH;
  return hash && /^[a-f0-9]{64}$/.test(hash) && (role === "manager" || hash !== managerHash) ? hash : null;
}

const mac = (value: string, hash: string, role: TeamRole) =>
  createHmac("sha256", hash).update(`team-v1:${role === "creator" ? "creator:" : ""}${value}`).digest("hex");

export function teamConfigured() { return Boolean(teamPasswordHash("manager") || teamPasswordHash("creator")); }

type TeamAccount = { role: TeamRole | TeamMemberRole; id: string; romavaPercent?: number };
const accounts = new WeakMap<Request, Promise<TeamAccount | null>>();
const memberId = (username: string) => "team-member:" + hash(username);
const normalizeUsername = (username: string) => username.trim().replace(/\s+/g, " ").replace(/ي/g, "ی").replace(/ك/g, "ک").toLowerCase();

export function teamAccount(request: Request) {
  const existing = accounts.get(request);
  if (existing) return existing;
  const account = resolveTeamAccount(request);
  accounts.set(request, account);
  return account;
}

export async function teamRole(request: Request) {
  return (await teamAccount(request))?.role ?? null;
}

async function resolveTeamAccount(request: Request): Promise<TeamAccount | null> {
  const raw = readCookie(request, cookieName);
  const [kind, id, expires, signaturePart] = raw.split(".");
  if (kind === "member") {
    const now = Math.floor(Date.now() / 1000);
    if (!/^[a-f0-9]{64}$/.test(id ?? "") || !/^\d{10}$/.test(expires ?? "") ||
      Number(expires) <= now || Number(expires) > now + memberSessionLifetime ||
      !/^[a-f0-9]{64}$/.test(signaturePart ?? "") || raw.split(".").length !== 4) return null;
    const key = "team-member:" + id;
    const row = await (await dashboardSetup()).findOne({ _id: key });
    if (!row?.member || !row.password || !equal(signaturePart, memberSignature(id, expires, row.password.sessionKey))) return null;
    return { role: row.member.role, id: key, romavaPercent: row.member.romavaPercent ?? 0 };
  }
  const [expiry, signature, ...extra] = readCookie(request, cookieName).split(".");
  const now = Math.floor(Date.now() / 1000);
  if (extra.length || !/^\d{10}$/.test(expiry) || Number(expiry) <= now || !/^[a-f0-9]{64}$/.test(signature || "")) return null;
  for (const role of ["manager", "creator"] as const) {
    if (Number(expiry) > now + roleSessionLifetime[role]) continue;
    const initialKey = teamPasswordHash(role);
    if (!initialKey) continue;
    const key = (await dashboardPassword("team:" + role))?.sessionKey ?? initialKey;
    if (equal(signature, mac(expiry, key, role))) return { role, id: "team:" + role };
  }
  return null;
}

export function readCookie(request: Request, name: string) { return (request.headers.get("cookie") || "").split(";").map(x => x.trim()).find(x => x.startsWith(name + "="))?.slice(name.length + 1) || ""; }
export function teamCookie(request: Request, logout = false, role: TeamRole = "manager", key = teamPasswordHash(role)) {
  const expiry = String(Math.floor(Date.now() / 1000) + roleSessionLifetime[role]);
  if (!logout && !key) throw new Error("Team role unavailable");
  return `${cookieName}=${logout ? "" : `${expiry}.${mac(expiry, key!, role)}`}; Path=/blackhorse; HttpOnly; SameSite=Strict; Max-Age=${logout ? 0 : roleSessionLifetime[role]}${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}
export function loginNonce() { return randomBytes(24).toString("hex"); }


export async function teamLoginKey(role: TeamRole, password: string) {
  const initialKey = teamPasswordHash(role);
  if (!initialKey) return null;
  const credential = await dashboardPassword("team:" + role);
  if (credential) return await verifyDashboardPassword(password, credential) ? credential.sessionKey : null;
  return equal(hash(password), initialKey) ? initialKey : null;
}

function memberSignature(id: string, expiry: string, key: string) {
  return createHmac("sha256", key).update(`team-member-v1:${id}:${expiry}`).digest("hex");
}

export function teamMemberCookie(request: Request, accountId: string, key: string) {
  const id = accountId.slice("team-member:".length);
  const expiry = String(Math.floor(Date.now() / 1000) + memberSessionLifetime);
  return `${cookieName}=member.${id}.${expiry}.${memberSignature(id, expiry, key)}; Path=/blackhorse; HttpOnly; SameSite=Strict; Max-Age=${memberSessionLifetime}${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}

export async function signInTeamMember(request: Request, username: string, password: string) {
  const id = memberId(normalizeUsername(username));
  const row = await (await dashboardSetup()).findOne({ _id: id });
  if (!row?.member || !row.password || !await verifyDashboardPassword(password, row.password)) return null;
  if (row.restartTeamOnLogin) await (await dashboardSetup()).updateOne({ _id: id, restartTeamOnLogin: true }, { $set: { teamStep: 0, restartTeamOnLogin: false } });
  return teamMemberCookie(request, id, row.password.sessionKey);
}

export async function createTeamMember(name: string, role: string, temporaryPassword: string, romavaPercent = 0) {
  name = normalizeUsername(name);
  if (!name || name.length > 100 || ["romava", "creator"].includes(name) ||
    !validRomavaPercent(romavaPercent) || !Object.hasOwn(teamMemberRoles, role) || temporaryPassword.length < 7 || temporaryPassword.length > 256) return false;
  const password = await createDashboardPassword(temporaryPassword);
  const result = await (await dashboardSetup()).updateOne({ _id: memberId(name) }, {
    $setOnInsert: { member: { name, role: role as TeamMemberRole, romavaPercent }, password, step: 0, teamStep: 0, requirePasswordChange: true, updatedAt: new Date() },
  }, { upsert: true });
  return result.upsertedCount === 1;
}

function validRomavaPercent(value: number) {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

export async function setTeamMemberRomavaPercent(name: string, value: number) {
  if (!validRomavaPercent(value)) return false;
  const result = await (await dashboardSetup()).updateOne(
    { _id: memberId(normalizeUsername(name)), member: { $exists: true } },
    { $set: { "member.romavaPercent": value, updatedAt: new Date() } },
  );
  return result.matchedCount === 1;
}

export async function deleteTeamMember(name: string) {
  const result = await (await dashboardSetup()).deleteOne({
    _id: memberId(normalizeUsername(name)),
    member: { $exists: true },
  });
  return result.deletedCount === 1;
}

export const memberDashboardSections = {
  qc: "QC سایت",
  collaboration: "مدل همکاری و درآمد",
  brandbook: "برندبوک",
  "recording-rules": "قوانین ضبط",
  "culture-addendum": "متمم فرهنگ‌نامه",
  "card-games": "بازی‌های کارتی",
  password: "تغییر رمز",
  shoots: "چک‌لیست آفیش",
  "onboarding-options": "آنبوردینگ",
} as const;

export async function listTeamMembers() {
  const rows = await (await dashboardSetup()).find(
    { _id: /^team-member:/, member: { $exists: true }, password: { $exists: true } },
    { projection: { member: 1, "collaborationAcceptance.acceptedAt": 1 } },
  ).toArray();
  return rows.flatMap(row => row.member ? [{ ...row.member, id: row._id, collaborationAccepted: Boolean(row.collaborationAcceptance?.acceptedAt) }] : [])
    .sort((a, b) => a.name.localeCompare(b.name, "fa"));
}
