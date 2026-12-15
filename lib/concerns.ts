import { randomBytes } from "node:crypto";
import type { MongoClient } from "mongodb";
import { defaults, type Prompt } from "./concern-prompts";

export type Entry = {
  _id: string;
  client: string;
  created: Date;
  updated: Date;
  revision: number;
  prompt?: Prompt;
  replies: string[];
  extensions?: string[];
  done: boolean;
  service?: string;
  author?: string;
  source: "client" | "team";
  question?: string;
  answer?: string;
  original?: { question: string; answer: string };
  concern?: string;
  assumption?: string;
  persona?: string;
};
export async function storage() {
  const { default: connection } = (await import("@/lib/mongodb")) as {
    default: Promise<MongoClient> | null;
  };
  if (!connection) throw Error("Storage unavailable");
  const db = (await connection).db("mydb");
  return {
    services: db.collection<{ _id: string; items: string[]; revision: number }>(
      "concern_services",
    ),
    entries: db.collection<Entry>("content_concerns"),
    prompts: db.collection<Prompt>("concern_prompts"),
  };
}
export const categoryName = (label: string) =>
  label === "بچه ایده" ? "باورهای رایج" : label;
export async function questions(db: Awaited<ReturnType<typeof storage>>) {
  const map = new Map(defaults.map((p) => [p._id, p]));
  for (const p of await db.prompts.find({}).toArray())
    map.set(p._id, { ...p, category: categoryName(p.category) });
  return [...map.values()];
}
export const uid = () => randomBytes(16).toString("hex");
export const esc = (s = "") =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const hidden = (key: string, value: string | number) =>
  `<input type="hidden" name="${key}" value="${esc(String(value))}">`;
export const field = (
  name: string,
  label: string,
  value = "",
  required = false,
  max = 2000,
) =>
  `<label>${label}<textarea name="${name}" rows="${max <= 300 ? 2 : 4}" maxlength="${max}" ${required ? "required" : ""}>${esc(value)}</textarea></label>`;
export function read(form: FormData, key: string, max = 2000) {
  const value = String(form.get(key) ?? "").trim();
  if (value.length > max) throw new RangeError("Field too long");
  return value;
}
export async function saveClient(client: string, form: FormData) {
  const db = await storage();
  const _id = read(form, "id", 32);
  if (!/^[a-f0-9]{32}$/.test(_id)) return;
  const now = new Date();
  const base = {
    _id,
    client,
    created: now,
    updated: now,
    source: "client" as const,
    revision: 0,
    replies: [] as string[],
  };
  const action = form.get("action");
  if (action === "begin") {
    const prompt = (await questions(db)).find(
      (p) =>
        p.active &&
        p._id === form.get("prompt") &&
        String(p.revision) === form.get("version"),
    );
    const reply = read(form, "reply");
    if (!prompt || !reply) return;
    await db.entries.insertOne({
      ...base,
      prompt,
      replies: [reply],
      done: false,
    });
    return "?draft=" + _id;
  }
  const filter = {
    _id,
    client,
    done: false,
    revision: Number(form.get("revision")),
  };
  if (action === "reply" || action === "skip") {
    const row = await db.entries.findOne(filter);
    if (!row?.prompt || row.replies.length > 2) return;
    const value = action === "skip" ? "" : read(form, "reply");
    if (action === "reply" && !value) return;
    const saved = await db.entries.updateOne(filter, {
      $push: { replies: value },
      $inc: { revision: 1 },
      $set: { updated: now },
    });
    if (saved.matchedCount) return "?draft=" + _id;
    return;
  }
  const question = read(form, "question", 2000),
    answer = read(form, "answer", 4100);
  if (!question || !answer) return;
  const service = await serviceValue(
    db,
    client,
    form,
    action === "edit" ? _id : undefined,
  );
  if (service === null) return;
  if (action === "edit") {
    const saved = await db.entries.updateOne(
      { ...filter, done: true, source: "client" },
      {
        $set: {
          question,
          answer,
          service,
          ...extensionChanges(form),
          updated: now,
        },
        $inc: { revision: 1 },
      },
    );
    return saved.matchedCount ? "?edited=1" : undefined;
  }
  const final = {
    service,
    done: true,
    question,
    answer,
    original: { question, answer },
    updated: now,
  };
  if (action === "free") await db.entries.insertOne({ ...base, ...final });
  else if (action === "finish") {
    const saved = await db.entries.updateOne(filter, {
      $set: final,
      $inc: { revision: 1 },
    });
    if (!saved.matchedCount) return;
  } else return;
  return "?saved=1";
}
export function transcript(row: Entry) {
  const p = row.prompt;
  return (
    (p
      ? [p.question, p.first, p.second]
          .map((q, i) =>
            row.replies[i]
              ? `<strong>${esc(q)}</strong><p>${esc(row.replies[i])}</p>`
              : "",
          )
          .join("")
      : "") +
    (row.original
      ? `<strong>${esc(row.original.question)}</strong><p>${esc(row.original.answer)}</p>`
      : "")
  );
}

export function ideaTable(
  rows: Entry[],
  page: number,
  url: string,
  names?: Map<string, string>,
) {
  const href = (n: number) =>
    url + (url.includes("?") ? "&amp;" : "?") + "page=" + n;
  if (!rows.length && !page) return "<p>هنوز بچه ایده‌ای ثبت نشده.</p>";
  return `<style>
  .ideas table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px}
  .ideas th,.ideas td{padding:12px 6px;text-align:right;white-space:pre-wrap;overflow-wrap:anywhere;vertical-align:top;border-bottom:1px solid #deddd6}
  .ideas th{color:#52594d;font-size:14px;background:#f6f5f0}
  .ideas .by{width:23%}.ideas .edit{width:65px}
  .ideas td:last-child a{white-space:nowrap;overflow-wrap:normal;word-break:normal;padding:5px 0}.ideas .follow{white-space:normal;margin:6px 0 0;padding:0;border:0}.ideas .follow summary{color:#714735;font-size:13px;cursor:pointer}.ideas .follow div{margin-top:8px;white-space:pre-wrap}.ideas td a{color:#78422f;font-size:14px;padding:0;text-decoration:underline}
  .ideas .by span{display:block;color:#656965;font-size:13px}
  .ideas .service{display:block;color:#6b4935;font-size:13px;margin-top:5px}.ideas nav{display:flex;justify-content:space-between}
  @media(max-width:500px){.ideas td,.ideas th{padding:10px 3px;font-size:13px}}
  </style><section class="ideas"><table aria-label="بچه ایده‌ها"><thead><tr><th>سؤال مخاطب</th><th>جواب متخصص</th>${names ? '<th class="by">ثبت‌کننده</th>' : ""}<th class="edit" aria-label="ویرایش"></th></tr></thead><tbody>
  ${rows
    .slice(0, 20)
    .map((r) => {
      const owner = names?.get(r.client) || "کلاینت";
      const author = r.source === "client" ? owner : r.author || "تیم";
      return `<tr><td>${esc(r.question)}${r.service ? `<span class="service">${esc(r.service)}</span>` : ""}</td><td>${esc(r.answer)}${followUps(r)}</td>${names ? `<td class="by">${esc(author)}${r.source === "team" ? `<span>برای ${esc(owner)}</span>` : ""}</td>` : ""}<td><a href="${href(page)}&amp;edit=${r._id}">ویرایش</a></td></tr>`;
    })
    .join(
      "",
    )}</tbody></table><nav>${page ? `<a href="${href(page - 1)}">جدیدتر</a>` : ""}${rows.length > 20 ? `<a href="${href(page + 1)}">قدیمی‌تر</a>` : ""}</nav></section>`;
}

export function servicePicker(list: string[], current = "") {
  if (!list.length) return hidden("service", current);
  return `<label>این سؤال مربوط به کدوم خدمته؟
  <select name="service" required style="width:100%;font:inherit;padding:12px;border:1px solid #dcded6;border-radius:14px;background:white;color:inherit">
  <option value="">انتخاب خدمت</option>${list.map((item) => `<option ${current === item ? "selected" : ""} value="${esc(item)}">${esc(item)}</option>`).join("")}</select></label>`;
}
export async function serviceValue(
  db: Awaited<ReturnType<typeof storage>>,
  client: string,
  form: FormData,
  id?: string,
) {
  const list = (await db.services.findOne({ _id: client }))?.items || [];
  if (!list.length)
    return id
      ? (await db.entries.findOne({ _id: id, client, done: true }))?.service ||
          ""
      : "";
  const value = read(form, "service", 64);
  return list.includes(value) ? value : null;
}

export function followUps(row?: Entry, editing = false) {
  if (!row?.prompt) return "";
  const parts = [row.prompt.first, row.prompt.second]
    .map((q, i) => {
      const value = row.extensions?.[i] ?? row.replies[i + 1] ?? "";
      return editing
        ? field("follow" + i, esc(q), value)
        : `<div><b>${esc(q)}</b><br>${esc(value) || "بدون پاسخ"}</div>`;
    })
    .join("");
  return editing
    ? `<fieldset class="follow"><legend>سؤال‌های پیگیری</legend>${parts}</fieldset>`
    : `<details class="follow"><summary>سؤال‌های پیگیری</summary>${parts}</details>`;
}
export function extensionChanges(form: FormData) {
  return form.has("follow0") && form.has("follow1")
    ? { extensions: [read(form, "follow0"), read(form, "follow1")] }
    : {};
}
