import { dashboardBackIcon } from "@/lib/dashboard-navigation";
import { issueDashboardActivation } from "@/lib/dashboard-passkeys";
import { equal, hash } from "@/lib/report-auth";
import { readCookie, teamRole } from "@/lib/team-auth";

const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  if (!["https://www.romavastudio.ir", "http://localhost:3000"].includes(origin) ||
      await teamRole(request) !== "manager") {
    return new Response("دسترسی مجاز نیست.", { status: 403, headers });
  }
  const form = await request.formData().catch(() => null);
  const csrf = form?.get("csrf");
  const expected = hash(readCookie(request, "romava_team_session") + ":dashboard-activation");
  if (typeof csrf !== "string" || !/^[a-f0-9]{64}$/.test(csrf) || !equal(csrf, expected)) {
    return new Response("صفحهٔ حساب‌ها رو تازه کن و دوباره لینک بساز.", { status: 403, headers });
  }
  const id = form?.get("account");
  if (typeof id !== "string" || (id !== "team:manager" && !/^(client|team-member):[a-f0-9]{64}$/.test(id))) {
    return new Response("حساب معتبر نیست.", { status: 400, headers });
  }
  const token = await issueDashboardActivation(id);
  if (!token) return new Response("حساب پیدا نشد.", { status: 404, headers });
  const link = origin + "/access#invite=" + token;
  return new Response(`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لینک فعال‌سازی روماوا</title><main>
  <header style="display:flex;align-items:center;justify-content:space-between"><h1>لینک یک‌بارمصرف فعال‌سازی</h1><a style="display:grid;place-items:center;min-width:44px;height:44px;color:inherit" aria-label="برگشت به حساب‌ها" href="/blackhorse?view=${id.startsWith("client:") ? "client-accounts" : "team-members"}">${dashboardBackIcon}</a></header><p>این لینک تا ۷۲ ساعت اعتبار داره. فقط برای صاحب همین حساب بفرست.</p>
  ${id === "team:manager" ? "<p>در فرم فعال‌سازی، اسم حساب «روماوا» است.</p>" : ""}
  <label>لینک فعال‌سازی <input dir="ltr" style="max-width:100%" size="60" readonly value="${link}"></label>
</main></html>`,
  { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
