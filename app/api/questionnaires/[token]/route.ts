import { publicForm, submitForm } from "@/lib/questionnaires";

type Context = { params: Promise<{token:string}> };
const reply = (data: object,status=200) => Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});

export async function GET(_: Request, context: Context) {
  try {
    const form = await publicForm((await context.params).token);
    return form ? reply({group:form.group,revision:form.revision,questions:form.questions.map(q=>({...q,type:q.type ?? (q.options.length ? "multiple" : "text")}))}) : reply({error:"not_found"},404);
  } catch { return reply({error:"unavailable"},503); }
}

export async function POST(request: Request, context: Context) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return reply({error:"expected_json"},415);
  if (Number(request.headers.get("content-length")) > 256000) return reply({error:"too_large"},413);
  let data;
  try {
    const text = await request.text();
    if (text.length > 128000) return reply({error:"too_large"},413);
    data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) return reply({error:"invalid"},422);
  } catch { return reply({error:"invalid_json"},400); }
  try {
    const form = await publicForm((await context.params).token);
    if (!form) return reply({error:"not_found"},404);
    const status = await submitForm(form,data);
    return reply(status < 300 ? {saved:true} : {error:status === 409 ? "form_changed" : "invalid"},status);
  } catch { return reply({error:"unavailable"},503); }
}
