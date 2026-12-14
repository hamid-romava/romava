import { listClientAccounts } from "./client-accounts";
import { dashboardSetup } from "./dashboard-password";
import { selectVersion } from "./discovery";
import {
  esc,
  field,
  hidden,
  questions,
  read,
  storage,
  transcript,
  uid,
} from "./concerns";

const path = "/blackhorse?view=concerns";
const clientPath = (id: string) => path + "&client=" + encodeURIComponent(id);
export async function saveBank(form: FormData, manager: boolean) {
  const db = await storage();
  const id = read(form, "id", 40),
    revision = Number(form.get("revision"));
  const question = read(form, "question", form.get("mode") === "prompt" ? 300 : 2000);
  if (!question || !Number.isSafeInteger(revision) || revision < 0) return;
  if (form.get("mode") === "prompt") {
    if (!manager) return;
    const category = read(form, "category", 60),
      first = read(form, "first", 300),
      second = read(form, "second", 300);
    if (!category || !first || !second) return;
    const current = (await questions(db)).find((p) => p._id === id);
    if (id && current?.revision !== revision) return;
    const data = {
      question,
      category,
      first,
      second,
      active: form.has("active"),
      revision: revision + 1,
    };
    if (id && revision) {
      const res = await db.prompts.updateOne(
        { _id: id, revision },
        { $set: data },
      );
      if (!res.matchedCount) return;
    } else await db.prompts.insertOne({ _id: id || uid(), ...data });
    return path + "&manage=1";
  }
  const client = read(form, "client", 80);
  if (!(await listClientAccounts()).some((c) => c.id === client)) return;
  const answer = read(form, "answer", 4100);
  if (!answer) return;
  const data = {
    question,
    answer,
    concern: read(form, "concern"),
    assumption: read(form, "assumption"),
    persona: read(form, "persona"),
    updated: new Date(),
  };
  if (id) {
    const res = await db.entries.updateOne(
      { _id: id, client, done: true, revision },
      { $set: data, $inc: { revision: 1 } },
    );
    if (!res.matchedCount) return;
  } else
    await db.entries.insertOne({
      ...data,
      _id: uid(),
      client,
      done: true,
      source: "team",
      revision: 0,
      created: new Date(),
      replies: [],
      original: { question, answer },
    });
  return clientPath(client);
}

export async function renderBank(
  params: URLSearchParams,
  csrf: string,
  manager: boolean,
) {
  const db = await storage();
  const layout = (
    body: string,
  ) => `<main class="card bank"><h1>بانک محتوای اولیه</h1>
    <style>.bank{overflow-wrap:anywhere}.bank details{border-top:1px solid #deded8;padding:14px 0}.bank summary{cursor:pointer;line-height:1.9}.bank small{color:#586052}.bank p{white-space:pre-wrap}.bank label{display:block;margin:10px 0}.bank textarea{font:inherit;width:100%;display:block;padding:10px;border:1px solid #ddd;border-radius:12px}.bank a{display:block;padding:10px 0}.bank .line{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #e6e3dc}.bank .line span{white-space:nowrap}.bank .note{background:#f5f4ed;padding:14px;border-radius:16px;margin:12px 0}.bank input[type=checkbox]{width:20px;height:20px}</style>
    ${params.has("ok") ? "<p role='status'>ذخیره شد.</p>" : ""}${body}</main>`;
  const form = (body: string, id = "", revision = 0) =>
    `<form method="post" action="/blackhorse">${hidden("action", "concern-save") + hidden("csrf", csrf) + hidden("id", id) + hidden("revision", revision)}${body}<button>ذخیره</button></form>`;
  if (manager && params.has("manage")) {
    const prompts = await questions(db);
    const editor = (p?: (typeof prompts)[number]) =>
      form(
        hidden("mode", "prompt") +
          field("category", "دسته", p?.category, true, 60) +
          field("question", "سؤال اصلی", p?.question, true, 300) +
          field("first", "پیگیری اول", p?.first, true, 300) +
          field("second", "پیگیری دوم", p?.second, true, 300) +
          `<label><input type="checkbox" name="active" ${p?.active === false ? "" : "checked"}> فعال برای کلاینت‌ها</label>`,
        p?._id,
        p?.revision,
      );
    return layout(
      `<h2>مدیریت سؤال‌ها</h2><details><summary>＋ سؤال جدید</summary>${editor()}</details>` +
        prompts
          .map(
            (p) =>
              `<details><summary><small>${esc(p.category)} ${p.active ? "" : "· غیرفعال"}</small> · ${esc(p.question)}</summary>${editor(p)}</details>`,
          )
          .join(""),
    );
  }
  const clients = await listClientAccounts();
  const client = clients.find((c) => c.id === params.get("client"));
  if (!client) {
    const counts = await db.entries
      .aggregate([
        { $match: { done: true } },
        { $group: { _id: "$client", count: { $sum: 1 } } },
      ])
      .toArray();
    return layout(
      (manager
        ? `<a href="${path}&amp;manage=1">مدیریت سؤال‌ها و پیگیری‌ها ←</a>`
        : "") +
        `<h2>کلاینت‌ها</h2>` +
        clients
          .map(
            (c) =>
              `<a class="line" href="${clientPath(c.id)}">${esc(c.name)}<span>${(counts.find((r) => r._id === c.id)?.count || 0).toLocaleString("fa-IR")} مورد ←</span></a>`,
          )
          .join(""),
    );
  }
  const page = Math.max(
    0,
    Math.min(100000, Math.floor(Number(params.get("page")) || 0)),
  );
  const rows = await db.entries
    .find({ client: client.id, done: true })
    .sort({ created: -1, _id: 1 })
    .skip(page * 20)
    .limit(21)
    .toArray();
  const setup = await (
    await dashboardSetup()
  ).findOne(
    { _id: client.id },
    { projection: { discovery: 1, discoveryVersions: 1 } },
  );
  const selected = selectVersion(setup ?? {}, null);
  const a = selected?.data?.answers;
  const personas = [a?.audience, a?.ideal].filter(Boolean).join("\n");
  const editor = (r?: (typeof rows)[number]) =>
    form(
      hidden("client", client.id) +
        field("question", "سؤال مخاطب", r?.question, true, 2000) +
        field("answer", "پاسخ متخصص", r?.answer, true, 4100) +
        field("concern", "دغدغه", r?.concern) +
        field("assumption", "بچه ایده", r?.assumption) +
        field("persona", "پرسونا", r?.persona),
      r?._id,
      r?.revision,
    );
  const url = clientPath(client.id);
  return layout(`<h2>${esc(client.name)}</h2>
    ${personas ? `<details><summary>پرسونا در آخرین بوم استراتژی</summary><p>${esc(personas)}</p></details>` : ""}
    <details><summary>＋ ثبت دستی سؤال و جواب</summary>${editor()}</details>
    ${rows.length ? "" : "<p>هنوز سؤال و جوابی ثبت نشده.</p>"}
    ${rows
      .slice(0, 20)
      .map(
        (
          r,
        ) => `<details><summary><strong>${esc(r.question)}</strong><br><small>${esc(r.prompt?.category || "ثبت آزاد")} · ${r.source === "client" ? "متخصص" : "تیم"} · ${r.created.toLocaleDateString("fa-IR")}</small></summary>
      <p>${esc(r.answer)}</p>${[r.concern, r.assumption, r.persona].map((v, i) => (v ? `<p><b>${["دغدغه", "بچه ایده", "پرسونا"][i]}</b> · ${esc(v)}</p>` : "")).join("")}
      <details class="note"><summary>متن اصلی پاسخ‌ها</summary>${transcript(r)}</details><details><summary>ویرایش و تکمیل</summary>${editor(r)}</details></details>`,
      )
      .join("")}
    ${page ? `<a href="${url}&amp;page=${page - 1}">جدیدتر</a>` : ""}${rows.length > 20 ? `<a href="${url}&amp;page=${page + 1}">قدیمی‌تر</a>` : ""}`);
}
