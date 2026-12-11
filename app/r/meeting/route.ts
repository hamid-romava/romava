import { requireOnboarding } from "@/lib/onboarding";
import { getPricing } from "../../../lib/pricing-store";
import { clientNavigation } from "../../../lib/dashboard-navigation";
import { reportMeetingMonth } from "@/lib/meeting-booking";
import { currentCycle } from "@/lib/meeting-store";
import { meetingTemplate } from "@/lib/meeting-template";
import { activeReport, hash, meetingCsrf, htmlHeaders } from "@/lib/report-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  let report;
  try { report = await activeReport(request); }
  catch { return new Response("Reports unavailable", { status: 503, headers: htmlHeaders }); }
  if (!report) return new Response(null, { status: 303, headers: { ...htmlHeaders, Location: "/admin" } });
  if (report.access === "demo") return new Response(null, { status: 303, headers: { ...htmlHeaders, Location: "/r/preparation" } });
  const setup = await requireOnboarding("client", "client:" + hash(report.token));
  if (setup) return setup;
  const pricing = await getPricing().catch(() => null);
  if (!pricing) return new Response("Pricing unavailable", { status: 503, headers: htmlHeaders });
  return new Response(clientNavigation(meetingTemplate(report.token, hash(`meeting-v1:${report.token}`), currentCycle(), meetingCsrf(request), reportMeetingMonth(report), pricing), report.token, "/r/meeting"), {
    headers: { ...htmlHeaders, "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; frame-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'" },
  });
}
