import { issueDashboardActivation } from "@/lib/dashboard-passkeys";
import { teamRole } from "@/lib/team-auth";

const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  if (!["https://www.romavastudio.ir", "http://localhost:3000"].includes(origin) ||
      request.headers.get("origin") !== origin || await teamRole(request) !== "manager") {
    return new Response("دسترسی مجاز نیست.", { status: 403, headers });
  }
  const id = (await request.formData()).get("account");
  if (typeof id !== "string" || !/^(client|team-member):[a-f0-9]{64}$/.test(id)) {
    return new Response("حساب معتبر نیست.", { status: 400, headers });
  }
  const token = await issueDashboardActivation(id);
  if (!token) return new Response("حساب پیدا نشد.", { status: 404, headers });
  const link = origin + "/access#invite=" + token;
  return new Response(`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لینک فعال‌سازی روماوا</title><main>
  <h1>لینک یک‌بارمصرف فعال‌سازی</h1><p>این لینک تا ۲۴ ساعت اعتبار داره. فقط برای صاحب همین حساب بفرست.</p>
  <label>لینک فعال‌سازی <input dir="ltr" size="60" readonly value="${link}"></label>
  <p><a href="/blackhorse?view=${id.startsWith("client:") ? "client-accounts" : "team-members"}">برگشت به حساب‌ها</a></p></main></html>`,
  { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
