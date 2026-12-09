import { activeReport, reportHeaders } from "@/lib/report-auth";

export async function GET(request: Request) {
  const report = await activeReport(request).catch(() => undefined);
  const destination = report ? `/r/${report.token}?view=monthly` : "/admin";
  return new Response(null, { status: 303, headers: { ...reportHeaders, Location: destination } });
}
