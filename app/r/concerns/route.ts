import { clientNavigation } from "@/lib/dashboard-navigation";
import { requireOnboarding } from "@/lib/onboarding";
import {
  activeReport,
  hash,
  htmlHeaders,
  meetingCsrf,
} from "@/lib/report-auth";
import {
  followUps,
  servicePicker,
  ideaTable,
  storage,
  questions,
  uid,
  hidden,
  field,
  esc,
  saveClient,
} from "@/lib/concerns";

const path = "/r/concerns";
const redirect = (Location: string) =>
  new Response(null, { status: 303, headers: { ...htmlHeaders, Location } });
const error = (status: number) =>
  new Response(`اطلاعات ثبت نشد. <a href="${path}">دوباره امتحان کن</a>`, {
    status,
    headers: htmlHeaders,
  });
async function handle(request: Request) {
  const report = await activeReport(request);
  if (report === null) return error(503);
  if (!report) return redirect("/admin");
  const client = "client:" + hash(report.token);
  const gate = await requireOnboarding("client", client);
  if (gate) return gate;
  const csrf = meetingCsrf(request);
  if (request.method === "POST") {
    if (
      !request.headers
        .get("content-type")
        ?.startsWith("application/x-www-form-urlencoded")
    )
      return error(415);
    if (Number(request.headers.get("content-length")) > 130000)
      return error(413);
    const form = await request.formData();
    if (form.get("csrf") !== csrf) return error(403);
    try {
      const next = await saveClient(client, form);
      return next ? redirect(path + next) : error(409);
    } catch (e) {
      if (e instanceof RangeError) return error(422);
      if ((e as { code?: number }).code === 11000) return error(409);
      throw e;
    }
  }
  const db = await storage(),
    params = new URL(request.url).searchParams;
  const edit = params.get("edit");
  const draft = params.get("draft");
  const services =
    edit || draft || params.has("free")
      ? (await db.services.findOne({ _id: client }))?.items || []
      : [];
  const form = (body: string, id = uid()) =>
    `<form method="post" action="${path}">${hidden("csrf", csrf) + hidden("id", id)}${body}</form>`;
  const selected = services.find((v) => v === params.get("service"));
  const chooseService = (
    id?: string,
  ) => `<small>دسته‌ی خدمات</small><h1>این سؤال مربوط به کدوم خدمته؟</h1>
    <div class="services">${services.map((v) => `<a href="?${id ? "draft=" + id + "&amp;finish=1" : "free=1"}&amp;service=${encodeURIComponent(v)}">${esc(v)}</a>`).join("")}</div>`;
  const example = (value?: string) =>
    esc(value ? "مثلاً " + value : "جوابت رو اینجا بنویس…");
  const final = (q = "", a = "", id?: string, rev = 0) =>
    form(
      `${hidden("revision", rev)}${field("question", "سؤال از زبون مخاطب", q, true, 2000)}${field("answer", "جواب تو", a, true, 4100)}${hidden("service", selected || "")}<button name="action" value="${id ? "finish" : "free"}">ثبت سؤال و جواب</button>`,
      id,
    );

  const bank = params.has("bank") || params.has("skip");
  let content = "";
  if (edit) {
    const row = await db.entries.findOne({
      _id: edit,
      client,
      done: true,
      source: "client",
    });
    if (!row) return redirect(path);
    content = `<h1>ویرایش بچه ایده</h1>${form(hidden("revision", row.revision) + field("question", "سؤال مخاطب", row.question, true, 2000) + field("answer", "جواب متخصص", row.answer, true, 4100) + followUps(row, true) + servicePicker(services, row.service) + '<button name="action" value="edit">ذخیره تغییرات</button>', edit)}`;
  } else if (draft) {
    const row = await db.entries.findOne({ _id: draft, client, done: false });
    if (!row?.prompt) return redirect(path);
    const n = row.replies.length;
    content =
      params.has("finish") || n >= 3
        ? services.length && !selected
          ? chooseService(draft)
          : `<small>جمع‌بندی</small><h1>مخاطبت چی می‌پرسه؟</h1>${final(row.replies[0], row.replies.slice(1).filter(Boolean).join("\n"), draft, row.revision)}`
        : `<small>سؤال اختیاری</small><h1>${esc(n === 1 ? row.prompt.first : row.prompt.second)}</h1>${form(hidden("revision", row.revision) + `<textarea required name="reply" aria-label="جواب" maxlength="2000" rows="4" placeholder="${example(row.prompt.examples?.[n])}"></textarea><div class="step-actions"><button class="light" name="action" value="skip" formnovalidate>رد کردن</button><button name="action" value="reply">ادامه</button></div>`, draft)}`;
  } else if (params.has("free"))
    content =
      services.length && !selected
        ? chooseService()
        : `<small>ثبت آزاد</small><h1>چی توی ذهنته؟</h1>${final()}`;
  else if (bank) {
    const prompts = (await questions(db)).filter((p) => p.active);
    const recent = await db.entries
      .find(
        { client, prompt: { $exists: true } },
        { projection: { "prompt._id": 1 } },
      )
      .sort({ created: -1 })
      .limit(prompts.length || 1)
      .toArray();
    const seen = new Set(recent.map((r) => r.prompt?._id));
    const passed = (params.get("skip") || "")
      .split(",")
      .filter((id) => prompts.some((p) => p._id === id))
      .slice(-50);
    const choices = prompts.filter((p) => !passed.includes(p._id));
    const fresh = choices.filter((p) => !seen.has(p._id));
    const pool = fresh.length
      ? fresh
      : choices.length
        ? choices
        : prompts.filter((p) => p._id !== passed.at(-1));
    const p = pool[Math.floor(Math.random() * pool.length)] ?? prompts[0];
    const skip = encodeURIComponent(
      [...(choices.length ? passed : []), p?._id].join(","),
    );
    content = p
      ? `<small>${esc(p.category)}</small><h1>${esc(p.question)}</h1>
      ${form(hidden("prompt", p._id) + hidden("version", p.revision) + `<textarea required name="reply" aria-label="جواب" rows="4" maxlength="2000" placeholder="${example(p.examples?.[0])}"></textarea><button name="action" value="begin">ذخیره و ادامه</button>`)}
      ${prompts.length > 1 ? `<a href="?skip=${skip}">↻ یه سؤال دیگه بپرس</a>` : ""}`
      : '<p>فعلاً سؤالی توی بانک نیست.</p><a href="?free=1">خودم یه چیزی ثبت کنم</a>';
  } else if (params.has("new")) {
    const pending = await db.entries
      .find({ client, done: false })
      .sort({ updated: -1 })
      .toArray();
    content =
      `<section class="start"><h1>چطور شروع کنیم؟</h1>
        <a href="?bank=1">از بانک سؤال‌ها استفاده کنم</a>
        <a href="?free=1">خودم یه چیزی ثبت کنم</a></section>` +
      (pending.length
        ? `<details><summary>نیمه‌کاره‌ها</summary>${pending.map((r) => `<a href="?draft=${r._id}">${esc(r.replies[0].slice(0, 75))} ←</a>`).join("")}</details>`
        : "");
  } else {
    const page = Math.min(
      100000,
      Math.max(0, Math.floor(Number(params.get("page")) || 0)),
    );
    const history = await db.entries
      .find({ client, done: true, source: "client" })
      .sort({ created: -1, _id: 1 })
      .skip(page * 20)
      .limit(21)
      .toArray();
    content =
      (params.has("edited") ? '<p role="status">تغییرات ذخیره شد.</p>' : "") +
      (params.has("saved") ? '<p role="status">سؤال و جوابت ثبت شد.</p>' : "") +
      '<a class="new-idea" href="?new=1">＋ ایده جدید</a>' +
      ideaTable(history, page, path);
  }
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${params.has("new") ? "ایده جدید" : "بانک بچه ایده‌ها"}</title>
  <style>@font-face{font-family:Yekan;src:url('/fonts/YekanBakh-Regular.ttf')}*{box-sizing:border-box}body{margin:0;font:16px/1.85 Yekan,sans-serif;background:#f8f7f3;color:#202734}.page{max-width:760px;margin:auto;padding:16px 16px 135px}
  .ask{margin:clamp(22px,6vh,68px) auto 0;max-width:510px;overflow-wrap:anywhere}.ask small{color:#59645b;font-size:14px}.ask h1{font-size:clamp(22px,4vw,29px);line-height:1.55;margin:16px 0 8px}.ask p{color:#525b62;white-space:pre-wrap;margin:6px 0 16px}.ask label{display:block;margin:12px 0}.ask textarea,.ask button{display:block;font:inherit;width:100%;padding:12px 16px;border-radius:17px;border:1px solid #dcded6;margin:8px 0 14px;resize:vertical}.ask button{background:#343e31;color:white;cursor:pointer}.ask a,.ask .light{display:block;text-align:center;padding:9px;color:#515d55;background:transparent;border:0;text-decoration:none;margin:0}.ask details{border-top:1px solid #ddd9d2;margin:16px 0;padding:12px 0}.ask summary{cursor:pointer}.ask details a{text-align:right}.ask [role=status]{color:#31593c;background:#e6eee4;padding:10px;border-radius:12px}
  .ask .step-actions{display:grid;grid-template-columns:1fr 2fr;align-items:center;gap:12px}.ask .step-actions button{margin:0;min-height:48px}
  .ask .services a{background:white;border:1px solid #deddd6;padding:14px;border-radius:15px;margin-top:12px;color:#343e31}
  .ask textarea::placeholder{font-weight:400;color:#71757b;opacity:1}
  .ask .follow,.bank .follow{border:0;padding:0;margin:16px 0;min-width:0}
  .ask .new-idea{width:fit-content;background:#343e31;color:white;border-radius:15px;padding:10px 20px;margin:0 0 20px auto}.ask:has(.ideas){max-width:720px;margin-top:22px}
  .ask .start{padding:1vh 0 12px;text-align:center}
  .ask .start h1{margin-bottom:26px}
  .ask .start a{background:#ffffffdb;color:#343e31;border:1px solid #343e3133;border-radius:18px;padding:15px 10px;margin:12px 0;font-size:17px}
  .ask .start a:first-of-type{background:#343e31;color:white}
  .ask .start a:hover{box-shadow:0 4px 14px #343e311c}
  </style></head>
  <body><div class="page"><header class="topbar"></header><main class="ask">${content}</main></div></body></html>`;
  return new Response(
    clientNavigation(
      html,
      report.token,
      params.has("new") ? path + "?new=1" : path,
      report.access === "demo",
      selected
        ? [
            draft
              ? path + "?draft=" + draft + "&amp;finish=1"
              : path + "?free=1",
            "بازگشت به دسته‌های خدمات",
          ]
        : draft || bank || params.has("free")
          ? [path + "?new=1", "بازگشت به شروع ایده جدید"]
          : edit || params.has("new")
            ? [path, "بازگشت به بانک بچه ایده‌ها"]
            : undefined,
    ),
    { headers: htmlHeaders },
  );
}
export { handle as GET, handle as POST };
