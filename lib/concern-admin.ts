import { listClientAccounts } from "./client-accounts";
import { dashboardSetup } from "./dashboard-password";
import { selectVersion } from "./discovery";
import {
  esc,
  field,
  hidden,
  questions,
  followUps,
  extensionChanges,
  servicePicker,
  serviceValue,
  ideaTable,
  read,
  storage,
  transcript,
  uid,
} from "./concerns";

const path = "/blackhorse?view=concerns";
const clientPath = (id: string) => path + "&client=" + encodeURIComponent(id);
export async function saveBank(
  form: FormData,
  manager: boolean,
  accountId: string,
) {
  const db = await storage();
  const id = read(form, "id", 40),
    revision = Number(form.get("revision"));
  if (form.get("mode") === "services") {
    if (!manager || !Number.isSafeInteger(revision) || revision < 0) return;
    const client = read(form, "client", 80);
    if (!(await listClientAccounts()).some((c) => c.id === client)) return;
    const items = [
      ...new Set(
        read(form, "services", 3000)
          .split(/[،,\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    ];
    if (items.length > 40 || items.some((s) => s.length > 64)) return;
    if (!revision)
      await db.services.insertOne({ _id: client, items, revision: 1 });
    else if (
      !(
        await db.services.updateOne(
          { _id: client, revision },
          { $set: { items, revision: revision + 1 } },
        )
      ).matchedCount
    )
      return;
    return clientPath(client) + "&services=1";
  }
  const question = read(
    form,
    "question",
    form.get("mode") === "prompt" ? 300 : 2000,
  );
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
      examples: [0, 1, 2].map((i) => read(form, "example" + i, 300)),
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
  const service = await serviceValue(db, client, form, id);
  if (service === null) return;
  const data = {
    service,
    question,
    answer,
    ...extensionChanges(form),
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
      author: manager
        ? "مدیر روماوا"
        : (
            await (
              await dashboardSetup()
            ).findOne({ _id: accountId }, { projection: { member: 1 } })
          )?.member?.name || "تیم",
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
  ) => `<main class="card bank"><h1>بانک بچه ایده‌ها</h1>
    <style>.bank{overflow-wrap:anywhere}.bank details{border-top:1px solid #deded8;padding:14px 0}.bank summary{cursor:pointer;line-height:1.9}.bank small{color:#586052}.bank p{white-space:pre-wrap}.bank label{display:block;margin:10px 0}.bank textarea{font:inherit;width:100%;display:block;padding:10px;border:1px solid #ddd;border-radius:12px}.bank a{display:block;padding:10px 0}.bank .line{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #e6e3dc}.bank .line span{white-space:nowrap}.bank .note{background:#f5f4ed;padding:14px;border-radius:16px;margin:12px 0}.bank input[type=checkbox]{width:20px;height:20px}
    .bank .bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
    .bank .bar h2{margin:0;font-size:19px}
    .bank .bar a{font-size:14px;color:#76412f;padding:9px 0}
    </style>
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
          field("example0", "نمونه جواب", p?.examples?.[0], false, 300) +
          field("first", "پیگیری اول", p?.first, true, 300) +
          field("example1", "نمونه جواب", p?.examples?.[1], false, 300) +
          field("second", "پیگیری دوم", p?.second, true, 300) +
          field("example2", "نمونه جواب", p?.examples?.[2], false, 300) +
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
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const options = clients
    .map(
      (c) =>
        `<option value="${esc(c.id)}" ${client?.id === c.id ? "selected" : ""}>${esc(c.name)}</option>`,
    )
    .join("");
  if (manager && client && params.has("services")) {
    const saved = await db.services.findOne({ _id: client.id });
    return layout(`<h2>دسته‌های خدمات · ${esc(client.name)}</h2><p>هر خدمت رو توی یه خط بنویس یا با ویرگول جدا کن. مثلاً پوست، مو، لب، صورت، بادی</p>
    ${form(hidden("mode", "services") + hidden("client", client.id) + field("services", "خدمات", saved?.items.join("\n"), false, 3000), "", saved?.revision)}
    <p>تا ۴۰ دسته، هر کدوم حداکثر ۶۴ حرف. تغییر این لیست روی بچه ایده‌های قبلی اثری نداره.</p>`);
  }
  const filter = {
    client: client?.id ?? { $in: [...names.keys()] },
    done: true,
  };
  const url = client ? clientPath(client.id) : path;
  const edit = params.get("edit");
  const page = Math.max(
    0,
    Math.min(100000, Math.floor(Number(params.get("page")) || 0)),
  );
  if (!edit && !params.has("new")) {
    const rows = await db.entries
      .find(filter)
      .sort({ created: -1, _id: 1 })
      .skip(page * 20)
      .limit(21)
      .toArray();
    return layout(`<style>.bank .filter{display:flex;gap:8px;align-items:center;margin-bottom:16px}.bank .filter select{flex:1;min-width:0;font:inherit;padding:10px;border:1px solid #ddd;border-radius:12px}.bank .filter button{margin:0;width:auto}</style>
    <div class="bar"><a href="${url}&amp;new=1">＋ بچه ایده</a>${manager ? `<a href="${path}&amp;manage=1">مدیریت سؤال‌ها</a>` : ""}</div>
    <form class="filter" method="get" action="/blackhorse">${hidden("view", "concerns")}<select name="client" aria-label="کلاینت"><option value="">همه‌ی کلاینت‌ها</option>${options}</select><button>نمایش</button></form>
    ${ideaTable(rows, page, url, names)}`);
  }
  const r = edit ? await db.entries.findOne({ ...filter, _id: edit }) : null;
  if (edit && !r) return layout("<p>بچه ایده پیدا نشد.</p>");
  const owner = r?.client || client?.id;
  if (!owner)
    return layout(
      `<form method="get" action="/blackhorse">${hidden("view", "concerns")}${hidden("new", 1)}<label>کلاینت<select required name="client"><option value="">انتخاب کلاینت</option>${options}</select></label><button>ادامه</button></form>`,
    );
  const services = (await db.services.findOne({ _id: owner }))?.items || [];
  const setup =
    owner &&
    (await (
      await dashboardSetup()
    ).findOne(
      { _id: owner },
      { projection: { discovery: 1, discoveryVersions: 1 } },
    ));
  const selected = selectVersion(setup || {}, null);
  const a = selected?.data?.answers;
  const personas = [a?.audience, a?.ideal].filter(Boolean).join("\n");
  return layout(`<h2>${r ? "ویرایش" : "ثبت"} بچه ایده</h2>
  ${personas ? `<details><summary>پرسونای بوم استراتژی</summary><p>${esc(personas)}</p></details>` : ""}
  ${r ? `<details><summary>پاسخ‌های اصلی</summary>${transcript(r)}</details>` : ""}
  ${form(
    hidden("client", owner) +
      `<p>${esc(names.get(owner))}</p>` +
      field("question", "سؤال مخاطب", r?.question, true, 2000) +
      field("answer", "جواب متخصص", r?.answer, true, 4100) +
      followUps(r ?? undefined, true) +
      servicePicker(services, r?.service) +
      `<details><summary>جزئیات بیشتر</summary>${field("concern", "دغدغه", r?.concern) + field("assumption", "پیش‌فرض", r?.assumption) + field("persona", "پرسونا", r?.persona)}</details>`,
    r?._id,
    r?.revision,
  )}`);
}
