import { applyDashboardBrand } from "@/lib/dashboard-brand";
import { recordClientSignIn } from "@/lib/team-notifications";
import type { MongoClient } from "mongodb";
import { randomBytes } from "node:crypto";
import { activateWithPassword, activationProfile, ActivationInputError, authenticatePasskey, authenticationOptions, registrationOptions, registerPasskey } from "@/lib/dashboard-passkeys";
import { createSession, findReportByToken, reports } from "@/lib/report-auth";
import { readCookie, teamCookie, teamPasswordHash, teamMemberCookie } from "@/lib/team-auth";
import type { DashboardSetup } from "@/lib/dashboard-password";

const headers = { "Cache-Control": "no-store", "Referrer-Policy": "same-origin", "X-Content-Type-Options": "nosniff" };
const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
const invalid = () => json({ error: "ورود انجام نشد. دوباره تلاش کن یا از مدیر لینک تازه بگیر." }, 400);
const cookieName = "romava_passkey_challenge";

async function challenges() {
  const { default: client } = await import("@/lib/mongodb") as { default: Promise<MongoClient> | null };
  if (!client) throw new Error("Storage unavailable");
  const collection = (await client).db("mydb").collection<{
    _id: string; challenge: string; scope: string; expiresAt: Date;
  }>("dashboard_passkey_challenges");
  await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  return collection;
}

export async function GET() {
  return new Response(applyDashboardBrand(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ورود روماوا</title>
  <style>@font-face{font-family:Yekan;src:url(/fonts/YekanBakh-Regular.ttf)}body{margin:0;display:grid;min-height:100dvh;place-items:center;background:#f4f4ef;color:#161a25;font:16px Yekan,system-ui}main{width:min(85vw,380px)}fieldset{border:0;padding:0;margin:0;min-width:0}form,label{display:grid;gap:12px}input,button{box-sizing:border-box;width:100%;padding:12px;border:1px solid #b9bcae;border-radius:12px;font:inherit}button{background:#373d30;color:white;cursor:pointer}button:disabled{opacity:.55} [hidden]{display:none}</style>
  </head><body class="dashboard-sign-in"><main class="login"><header><img class="brand" src="/brand/romava-logo-focus.svg" alt="روماوا"></header><h1 id="access-title">ورود به روماوا</h1><form id="device-login"><fieldset hidden disabled><input name="name" aria-label="اسم و فامیلت به فارسی" placeholder="اسم و فامیلت به فارسی" maxlength="100" autocomplete="name" required></fieldset><label id="new-password-field" hidden>رمز دلخواه<input name="newPassword" disabled type="password" dir="ltr" autocomplete="new-password" minlength="8" maxlength="256" placeholder="حداقل ۸ نویسه، ترکیب حرف و عدد"></label><button>ورود با اثر انگشت / Face ID</button><button type="button" id="password-choice" hidden>تعیین رمز</button></form><p role="status"></p></main><script src="/dashboard-passkeys.js?v=5" defer></script></body></html>`),
  { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}

async function session(request: Request, account: DashboardSetup, activating: boolean) {
  const showInstall = activating && !account.installStepSeen;
  const teamDestination = showInstall ? "/blackhorse?view=onboarding" : "/blackhorse";
  if (account._id === "team:manager") {
    const initialKey = teamPasswordHash("manager");
    if (!initialKey) return invalid();
    return new Response(JSON.stringify({ destination: teamDestination }), {
      headers: { ...headers, "Content-Type": "application/json",
        "Set-Cookie": teamCookie(request, false, "manager", account.password?.sessionKey ?? initialKey) },
    });
  }
  if (!account.password) return invalid();
  const key = account.password.sessionKey;
  if (account.member) return new Response(JSON.stringify({ destination: teamDestination }), {
    headers: { ...headers, "Content-Type": "application/json", "Set-Cookie": teamMemberCookie(request, account._id, key) },
  });
  const report = account.clientToken ? await findReportByToken(account.clientToken) : reports()[account._id.slice("client:".length)];
  if (!report) return invalid();
  await recordClientSignIn(report);
  return new Response(JSON.stringify({ destination: showInstall ? "/r/onboarding" : "/r/" + report.token + "?view=monthly" }), {
    headers: { ...headers, "Content-Type": "application/json", "Set-Cookie": createSession(request, report, key) },
  });
}

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  if (!["https://www.romavastudio.ir", "http://localhost:3000"].includes(origin) ||
      request.headers.get("origin") !== origin || !request.headers.get("content-type")?.startsWith("application/json")) return invalid();
  try {
    const { action, audience, token, name, response, password } = await request.json();
    if (!["profile", "password", "options", "verify"].includes(action) || (["profile", "password"].includes(action) && !token) ||
        (token ? typeof token !== "string" || !/^[\w-]{43}$/.test(token) : !["team", "client"].includes(audience))) return invalid();
    if (token && (typeof name !== "string" || name.length > 100)) return invalid();
    if (action === "profile") {
      return await activationProfile(token, name) ? json({ ok: true })
        : json({ error: "لینک فعال‌سازی منقضی یا مصرف شده. از مدیر لینک تازه بگیر." }, 400);
    }
    if (action === "password") {
      const account = await activateWithPassword(token, name, password);
      return account ? session(request, account, true) : invalid();
    }
    const scope = token || audience;
    const collection = await challenges();
    if (action === "options") {
      const rpID = new URL(origin).hostname;
      const options = token ? await registrationOptions(token, rpID, name) : await authenticationOptions(rpID);
      if (!options) return json({ error: "لینک فعال‌سازی منقضی یا مصرف شده. از مدیر لینک تازه بگیر." }, 400);
      const id = randomBytes(32).toString("hex");
      await collection.insertOne({ _id: id, challenge: options.challenge, scope, expiresAt: new Date(Date.now() + 180_000) });
      return Response.json(options, { headers: { ...headers,
        "Set-Cookie": `${cookieName}=${id}; Path=/access; HttpOnly; SameSite=Strict; Max-Age=180${origin.startsWith("https:") ? "; Secure" : ""}` } });
    }
    const challenge = await collection.findOneAndDelete({ _id: readCookie(request, cookieName), scope, expiresAt: { $gt: new Date() } });
    if (!challenge) return json({ error: "زمان تأیید تموم شده یا مرورگر نشست رو نگه نداشته. همین صفحه رو رفرش کن و دوباره امتحان کن." }, 400);
    const account = token ? await registerPasskey(token, name, response, challenge.challenge, origin)
      : await authenticatePasskey(audience, response, challenge.challenge, origin);
    return account ? session(request, account, Boolean(token)) : invalid();
  } catch (error) {
    if (error instanceof ActivationInputError) return json({ error: error.message }, 400);
    return invalid();
  }
}
