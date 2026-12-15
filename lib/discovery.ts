import { dashboardSetup } from "./dashboard-password";
import { answerTable } from "./questionnaire-editor";
import { responsePage, gameQuestions } from "./questionnaires";

export type Discovery = {
  answers: Record<string, string>;
  revision: number;
  completedAt?: Date;
  label?: string;
};

export const sections = [
  ["هدف حضور در اینستاگرام", {
    goal: "یک سال دیگه چه اتفاقی بیفته می‌گی دقیقاً همون چیزی شد که می‌خواستم؟",
    revenue: "هدفت از نظر مالی چیه؟",
  }],
  ["خدمات و بازار", {
    experience: "چند ساله مجموعه‌ت فعاله؟",
    services: "مهم‌ترین خدماتت چیه؟",
    price: "بالاترین قیمتی که برای خدمات مشابه دیدی چقدر بوده؟",
    example: "موفق‌ترین نمونه توی حوزهٔ کارت کیه؟",
    reason: "به نظرت چرا موفق شده؟",
  }],
  ["مخاطب", {
    audience: "بیشتر مراجعه‌کننده‌هات از چه قشری هستن و با چه مشکلی میان؟",
    ideal: "مراجعه‌کنندهٔ ایده‌آلت کیه؟",
    channel: "الان بیشتر از چه راهی پیدات می‌کنن؟",
    fears: "قبل از مراجعه چه نگرانی‌هایی دارن؟",
    mistake: "رایج‌ترین اشتباهشون قبل از مراجعه چیه؟",
  }],
  ["دلیل انتخاب تو", {
    solution: "برای حل مشکلش دقیقاً چه کاری انجام می‌دی؟",
    proof: "چه تجربه، مدرک یا نتیجه‌ای داری که مخاطب بتونه بهت اعتماد کنه؟",
    steps: "از اولین تماس تا گرفتن خدمات، مشتری چه مراحلی رو طی می‌کنه؟",
    action: "بعد از دیدن پیج، اولین کاری که می‌خوای انجام بده چیه؟",
    cost: "اگه مشکلش حل نشه، چه چیزی رو از دست می‌ده؟",
    choice: "چرا باید تو رو انتخاب کنن؟",
    difference: "روش کارت چه فرقی با بقیه داره؟",
    result: "بعد از دریافت خدمات چه تغییر ملموسی توی زندگیشون اتفاق می‌افته؟",
    praise: "بعدش بیشتر از چی تعریف می‌کنن؟",
  }],
  ["هویت برند و نقطهٔ مطلوب", {
    character: "اگه برندت یه آدم بود، چه اخلاقی داشت؟ مثلاً خوش‌انرژی و شوخ بود یا آروم و جدی؟",
    signature: "چه کاری رو انجام می‌دی که اگه ادامه‌ش بدی، می‌تونه امضای کارت بشه و تو رو از بقیه متمایز کنه؟",
  }],
  ["هویت پیج", {
    brandName: "اسم برندت رو دقیقاً چطور بنویسیم؟",
    color: "الان برای پیج و برندت از چه رنگ‌ها، فونت‌ها و سبک تصویری‌ای استفاده می‌کنی؟",
    bio: "عنوان و بیوی فعلی پیجت چیه؟",
    followers: "پیجت فالوور فیک داره؟",
  }],
] as const;

export const escapeText = (s: string) => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");

function canvasIcon(area: string) {
  return `<svg aria-hidden="true" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><use href="/discovery-icons.svg#${area}"/></svg>`;
}

// Keep previously submitted topics available on older canvases.
const legacyTopics = {
    questions: "تقریباً همه چه سؤال‌هایی ازت می‌پرسن؟",
    myths: "سه باور غلط رایج توی حوزهٔ کارت چیه؟",
    errors: "سه اشتباهی که مراجعه‌کننده‌ها زیاد انجام می‌دن چیه؟",
    story: "یه تجربهٔ جالب از مراجعه‌کننده‌ها تعریف کن. اسم و مشخصاتشون رو ننویس.",
    turning: "نقطهٔ عطف زندگیت چی بوده؟",
    decision: "چه تصمیم متفاوتی توی زندگیت گرفتی؟",
    memory: "یه خاطرهٔ عجیب یا جالب از خودت تعریف کن.",
    identity: "مراجعه‌کننده قبل از کار با تو خودش رو چطور می‌بینه و بعدش دوست داره چه تصویری از خودش داشته باشه؟",
  };
const questions = Object.assign({}, legacyTopics, ...sections.map(([, fields]) => fields)) as Record<string,string>;
const tiles: [string, string, string[]][] = [
  ["idea","One-Liner",[]],
  ["goal","هدف",["goal"]],
  ["money","هدف مالی",["revenue"]],
  ["subject","عنوان/موضوع",["bio","followers"]],
  ["who","پرسونا",["audience","ideal"]],
  ["pain","دردها",["questions","fears","mistake"]],
  ["guide","ارزش‌های پیشنهادی",["choice","difference","result","praise","proof","solution"]],
  ["win","Success",["result"]],
  ["risk","Failure",["cost"]],
  ["change","Identity Transformation",["identity"]],
  ["services","محصولات / خدمات",["services","experience"]],
  ["plan","Plan",["steps","action"]],
  ["name","اسم برند",["brandName"]],
  ["archetype","هویت برند / آرکتایپ",["character"]],
  ["stories","سوژه‌های محتوا",["turning","decision","memory","story","myths","errors"]],
  ["signature","نقطهٔ مطلوب (امضا)",["signature"]],
  ["visual","هویت بصری",["color"]],
  ["market","تحقیق کلی از بازار",["example","reason","price","channel"]],
];

const boards = [
  { id: "vision", title: "چشم‌انداز", areas: ["goal","money"] },
  { id: "strategy", title: "استراتژی", areas: ["idea","who","pain","guide","services","plan","win","risk","change","market","stories"] },
  { id: "identity", title: "هویت بصری", areas: ["name","subject","archetype","signature","visual"] },
];

export function boardForArea(area: string) {
  return boards.find(board => board.areas.includes(area))?.id ?? "vision";
}

function visualSample(label: string, value: string) {
  const colors = [...new Set(value.match(/#[a-fA-F0-9]{6}\b/g))].slice(0,8);
  return `<div><b>${label}</b><p>${escapeText(value.length > 200 ? value.slice(0,200)+"…" : value)}</p>
    ${colors.map(hex=>`<span class="swatch" style="background:${hex}" title="${hex}"></span>`).join("")}</div>`;
}

type VersionRow = { discovery?: Discovery; discoveryVersions?: Record<string,Discovery> };
export function selectVersion(row: VersionRow, requested: string | null) {
  const versions = row.discoveryVersions ?? {};
  const ids = ["original", ...Object.keys(versions).filter(k=>/^v[1-9]\d*$/.test(k)).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)))];
  const version = requested || ids[ids.length-1];
  if (!ids.includes(version)) return null;
  const data = version === "original" ? row.discovery : versions[version];
  return {version, data, ids, versions};
}
type Selection = NonNullable<ReturnType<typeof selectVersion>>;
export function versionControls(selection: Selection, csrf:string, url:string, client="") {
  const {version,data,ids,versions} = selection;
  if (!data?.completedAt) return "";
  const sep = url.includes("?") ? "&amp;" : "?";
  return `<div class="season"><nav aria-label="نسخه‌های کشف">${ids.map(key=>`<a href="${url}${sep}version=${key}" ${key===version?'aria-current="true"':""}>${key==="original"?"نسخهٔ اولیه":escapeText(versions[key].label || key)}</a>`).join("")}</nav>
    <details><summary>＋ نسخهٔ جدید</summary><form method="post">
    <input type="hidden" name="action" value="discovery-copy"><input type="hidden" name="csrf" value="${csrf}">
    <input type="hidden" name="client" value="${escapeText(client)}"><input type="hidden" name="version" value="${version}">
    <input type="hidden" name="revision" value="${data.revision}">
    <label>اسم نسخه<input name="label" required maxlength="60" placeholder="مثلاً بهار ۱۴۰۶"></label>
    <button type="submit">کپی از نسخهٔ انتخاب‌شده</button></form></details></div>
    <style>.season{display:flex;align-items:flex-start;flex-wrap:wrap;gap:8px;margin:12px 0}.season nav{display:flex;flex-wrap:wrap;gap:6px;margin:0}.season>details{padding:0;border:0}.season>details>summary{list-style:none;display:block;padding:5px 12px;border:1px solid #d6dacd;border-radius:20px;background:#fff;color:#384338}.season>details>summary::-webkit-details-marker{display:none}.season>details form{margin-top:8px}.season nav a{padding:5px 12px;border-radius:20px;background:#ecebe6;color:#384338;text-decoration:none}.season nav a[aria-current]{background:#37412f;color:white}.season summary{cursor:pointer}.season input,.season button{font:inherit;padding:8px;border:1px solid #ccc;border-radius:10px;margin:6px}</style>`;
}
export async function copyDiscovery(id:string, form:FormData | URLSearchParams) {
  const label=String(form.get("label") || "").trim();
  if (!label || label.length>60 || label==="نسخهٔ اولیه" || !/^client:[a-f0-9]{64}$/.test(id)) return null;
  const db=await dashboardSetup();
  const filter={_id:id,clientDeleted:{$ne:true}};
  const row=await db.findOne(filter,{projection:{discovery:1,discoveryVersions:1}});
  const source=row && selectVersion(row,String(form.get("version") || ""));
  if (!source?.data?.completedAt || form.get("revision")!==String(source.data.revision) ||
      Object.values(source.versions).some(v=>v.label===label)) return null;
  const version="v"+source.ids.length;
  const path="discoveryVersions."+version;
  const origin=source.version==="original"?"discovery":"discoveryVersions."+source.version;
  const saved=await db.updateOne({...filter,[path]:{$exists:false},[origin+".revision"]:source.data.revision},
    {$set:{[path]:{...source.data,label,revision:1}}});
  return saved.matchedCount ? version : null;
}

export async function saveCanvas(form: FormData) {
  const tile = tiles.find(([area]) => area === form.get("area"));
  const id = String(form.get("client"));
  const revision = Number(form.get("revision"));
  if (!tile || !/^client:[a-f0-9]{64}$/.test(id) || !Number.isSafeInteger(revision) || revision < 1) return 422;
  const version = String(form.get("version") ?? "original");
  if (!/^(original|v[1-9]\d*)$/.test(version)) return 422;
  const path = version === "original" ? "discovery" : "discoveryVersions."+version;
  const changes: Record<string,string> = {};
  if (tile[0] === "idea") {
    const line = form.get("oneLiner");
    if (typeof line !== "string" || !line.trim() || line.length > 2000) return 422;
    changes[path+".answers.oneLiner"] = line.trim();
  }
  for (const key of tile[2]) {
    const value = form.get("answer-"+key);
    if (key in legacyTopics && value === null) continue;
    if (typeof value !== "string" || !value.trim() || value.length > 2000) return 422;
    changes[path+".answers."+key] = value.trim();
  }
  if (tile[0] === "visual" || tile[0] === "archetype") {
    const field = tile[0] + "Proposal";
    const proposal = form.get(field) ?? "";
    if (typeof proposal !== "string" || proposal.length > 2000) return 422;
    changes[path+".answers."+field] = proposal.trim();
  }
  const db = await dashboardSetup();
  const saved = await db.updateOne(
    { _id:id, clientDeleted:{$ne:true}, [path+".completedAt"]:{$type:"date"}, [path+".revision"]:revision },
    { $set:changes, $inc:{[path+".revision"]:1} },
  );
  return saved.matchedCount ? 200 : 409;
}

function oneLinerEditor(answers: Discovery["answers"]) {
  const sources = [
    ["مشکل مخاطب", ["audience","fears","mistake","questions"]],
    ["راه‌حل برند", ["solution","services","difference","choice"]],
    ["نتیجه برای مخاطب", ["result"]],
  ] as const;
  return `<div class="pitch-sources">${sources.map(([label, fields], i) => {
    const values = fields.map(key => answers[key]).filter(Boolean);
    return `<section><strong>${["۱","۲","۳"][i]} · ${label}</strong>
      <p>${escapeText(values[0] || "هنوز جوابی ثبت نشده")}</p>
      ${values.length > 1 ? `<details><summary>بقیه‌ی جواب‌ها</summary>${values.slice(1).map(value => `<p>${escapeText(value)}</p>`).join("")}</details>` : ""}
    </section>`;
  }).join("")}</div>
  <label><strong>متن نهایی One-Liner</strong>
    <textarea name="oneLiner" rows="4" required maxlength="2000" placeholder="خیلی‌ها …، ما با … کمکشون می‌کنیم تا …">${escapeText(answers.oneLiner || "")}</textarea>
  </label>`;
}

function renderTile([area,title,keys]: typeof tiles[number], data: Discovery, id: string, csrf: string, game: string, version:string) {
  const visibleKeys = keys.filter(key => !(key in legacyTopics) || data.answers[key]);
  if (!visibleKeys.length && area === "stories") return "";
  const summary = (area === "archetype" && data.answers.archetypeProposal) || visibleKeys.map(key=>data.answers[key]).filter(Boolean).slice(0,["subject","archetype","services"].includes(area) ? 1 : 2).join(" · ");
  const needsCompletion = !data.completedAt && visibleKeys.some(key => !data.answers[key]);
  const short = area === "idea" ? (data.answers.oneLiner || "مشکل مخاطب، راه‌حل برند و نتیجه رو توی یه جمله بنویس.") : summary.length > 145 ? summary.slice(0,145)+"…" : summary;
  return `<article id="tile-${area}" class="${area}" style="grid-area:${area}">
    <h3><button type="button" class="tile-open" popovertarget="edit-${area}" aria-label="${data.completedAt ? "مشاهده و ویرایش" : "مشاهده"} ${title}">${canvasIcon(area)}${title}${data.completedAt ? canvasIcon("edit") : ""}</button></h3>
    ${needsCompletion ? '<span class="draft-needed">نیاز به تکمیل</span>' : ""}
    ${area === "visual" ? `<div class="visual-pair">
      ${visualSample("هویت فعلی",data.answers.color || "—")}
      ${visualSample("پیشنهاد روماوا",data.answers.visualProposal || "هنوز پیشنهادی ثبت نشده")}
      </div>`
      : `<p>${escapeText(short || "—")}</p>`}
    <div popover class="tile-editor" id="edit-${area}" aria-label="${title}">
      <div class="tile-heading"><strong>${title}</strong><button type="button" aria-label="بستن" popovertarget="edit-${area}" popovertargetaction="hide">×</button></div>
      ${!data.completedAt ? visibleKeys.map(key => `<p><strong>${questions[key]}</strong><br>${data.answers[key] ? escapeText(data.answers[key]) : '<span class="draft-needed">نیاز به تکمیل</span>'}</p>`).join("") : `<form method="post" action="/blackhorse?view=discovery">
        <input type="hidden" name="action" value="discovery-save">
        <input type="hidden" name="area" value="${area}"><input type="hidden" name="version" value="${version}">
        <input type="hidden" name="client" value="${id}">
        <input type="hidden" name="revision" value="${data.revision}">
        <input type="hidden" name="csrf" value="${csrf}">
        ${area === "visual" ? "<h4>هویت بصری فعلی</h4>" : ""}
        ${area === "idea" ? oneLinerEditor(data.answers) : ""}
        ${visibleKeys.map(key=>`<label>${questions[key]}<textarea name="answer-${key}" required rows="4" maxlength="2000">${escapeText(data.answers[key] || "")}</textarea></label>`).join("")}
        ${area === "archetype" ? `${game.replace("&amp;before=", "&amp;editor=archetype&amp;before=")}
          <label><strong>آرکتایپ پیشنهادی روماوا</strong>
          <textarea name="archetypeProposal" rows="4" maxlength="2000" placeholder="از جواب‌ها و تشبیه‌ها چه ویژگی مشترکی برداشت کردی؟ کدوم آرکتایپ بهش نزدیکه و چرا؟">${escapeText(data.answers.archetypeProposal || "")}</textarea></label>` : ""}
        ${area === "visual" ? `${game}
          <label><strong>هویت بصری پیشنهادی</strong>
          <textarea name="visualProposal" rows="5" maxlength="2000" placeholder="رنگ‌ها، فونت و سبک تصویر پیشنهادی بر اساس تشبیه‌ها. برای نمایش رنگ، کدش رو هم بنویس، مثلاً #667052">${escapeText(data.answers.visualProposal || "")}</textarea></label>` : ""}
        <button type="submit">ذخیرهٔ تغییرات</button>
      </form>`}
    </div>
  </article>`;
}

export async function saveDiscoveryDraft(form: FormData) {
  const { listClientAccounts } = await import("./client-accounts");
  const id = form.get("client");
  if (typeof id !== "string" || !(await listClientAccounts()).some(account => account.id === id)) return 404;
  const db = await dashboardSetup();
  const account = await db.findOne({ _id: id }, { projection: { discovery: 1, clientDeleted: 1 } });
  if (account?.clientDeleted) return 404;
  const draft = account?.discovery;
  if (String(draft?.revision ?? 0) !== form.get("revision") || draft?.completedAt) return 409;
  const updates: Record<string, string> = {};
  for (const [, fields] of sections) {
    for (const key of Object.keys(fields)) {
      if (draft?.answers[key]) continue;
      const value = form.get("answer-" + key);
      if (typeof value !== "string" || value.length > 2000) return 422;
      if (value.trim()) updates["discovery.answers." + key] = value.trim();
    }
  }
  if (!Object.keys(updates).length) return 200;
  try {
    const saved = await db.updateOne({
      _id: id, clientDeleted: { $ne: true },
      "discovery.completedAt": { $exists: false },
      "discovery.revision": draft?.revision ?? { $exists: false },
    }, { $set: updates, $inc: { "discovery.revision": 1 } }, { upsert: !account });
    return saved.matchedCount || saved.upsertedCount ? 200 : 409;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return 409;
    throw error;
  }
}

export async function discoveryAdmin(params: URLSearchParams, csrf: string) {
  const { listClientAccounts } = await import("./client-accounts");
  const clients = await listClientAccounts();
  const db = await dashboardSetup();
  const rows = await db.find({ _id: { $in: clients.map(c => c.id) } },
    { projection: { "discovery.completedAt": 1, "discovery.revision": 1 } }).toArray();
  const statuses = new Map(rows.map(r => [r._id, r.discovery]));
  const base = "/blackhorse?view=discovery";
  const selected = clients.find(c => c.id === params.get("client"));
  if (!selected) return `<main class="card"><h1>پرسشنامهٔ کشف</h1>${clients.map(c => {
    const data = statuses.get(c.id);
    return `<p><a href="${base}&amp;client=${encodeURIComponent(c.id)}">${escapeText(c.name)}</a> · ${data?.completedAt ? "مشاهدهٔ بوم‌ها" : data ? "مشاهدهٔ بوم پیش‌نویس" : "شروع نشده"}</p>`;
  }).join("") || "هنوز کلاینتی ثبت نشده."}</main>`;

  const row = await db.findOne({ _id: selected.id, clientDeleted: { $ne: true } },
    { projection: { discovery: 1, discoveryVersions:1, analogyToken: 1 } });
  const selection = selectVersion(row ?? {},params.get("version"));
  if (!selection) return "نسخه پیدا نشد.";
  const {version,data}=selection;
  const boardId = params.has("before") ? "identity" : params.get("board");
  const board = boards.find(item => item.id === boardId) ?? boards[0];
  const rootUrl = base + "&amp;client=" + encodeURIComponent(selected.id);
  const clientUrl=rootUrl+"&amp;version="+version;
  const entries = row?.analogyToken && (board.id === "identity" || !data?.completedAt) ? await responsePage(row.analogyToken, params.get("before") || "") : [];
  const game = `    <details class="game-answers"${params.has("before")?" open":""}><summary>پاسخ‌های بازی تشبیه</summary><div class="answers">${answerTable(entries.slice(0,20), gameQuestions)}</div>
    ${entries.length > 20 ? `<a href="${clientUrl}&amp;board=identity&amp;before=${entries[19]._id}">پاسخ‌های قبلی</a>` : ""}</details>`;
  const canvas = data && Object.values(data.answers).some(Boolean) ? `
    <style>
    .draft-needed{display:inline-block;margin-block:4px;padding:2px 8px;border-radius:8px;background:#fff0d4;color:#694807;font-size:.8rem}
    .board-tabs{display:flex;gap:4px;padding:5px;border-radius:18px;background:#ebe8e1;margin:20px 0}
    .strategy .board-tabs a{flex:1;text-align:center;padding:10px 0;border-radius:14px;color:#534f47;font-weight:600;text-decoration:none;font-size:clamp(13px,3vw,16px)}
    .strategy .board-tabs a[aria-current]{background:white;color:#733e33;box-shadow:0 2px 6px #48372913}
    .brand-map{display:grid;gap:1px;background:#d5cdbf;border:1px solid #d5cdbf;border-radius:20px;overflow:hidden;margin:18px 0 32px;grid-template-columns:repeat(2,minmax(0,1fr))}
    .brand-map.vision{grid-template-areas:"goal money";grid-template-columns:3fr 2fr}
    .vision article:is(.goal,.money){padding:clamp(22px,4vw,48px);min-height:180px}
    .vision article.goal{background:#323c32;color:#fffaf0}
    .vision article.goal h3{color:#e8cfaa;border-color:#ffffff30}
    .vision article.money{background:#faf1df}
    .vision article:is(.goal,.money)>p{font-size:clamp(21px,3vw,30px);margin-top:24px;font-weight:600}
    .strategy-board:not(:has(.stories)) .market{grid-column:1/-1!important}
    .brand-map.strategy-board{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-areas:"idea idea idea idea" "who pain guide win" "services pain guide risk" "plan plan change change" "market market stories stories"}
    .brand-map.identity{grid-template-areas:"name subject" "archetype signature" "visual visual"}
    .identity article.name,.identity article.subject{background:#f8f1e7}
    .identity .name>p{font-size:24px;font-weight:bold}
    .visual-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
    .visual-pair>div{padding:10px 16px 18px;background:#f5f3ee;border-radius:14px}
    .visual-pair>div+div{background:#edf1e8}
    .visual-pair .swatch{display:inline-block;width:36px;height:36px;border-radius:50%;margin:12px 0 0 6px;border:1px solid #0001}
    .brand-map article{background:#fffefa;padding:clamp(12px,1.6vw,24px);min-width:0;overflow-wrap:anywhere}
    .brand-map h3 svg{flex:none;background:#8b503b10;border:1px solid #8b503b22;border-radius:50%;padding:5px;box-sizing:border-box}
    .brand-map .idea svg{background:#ffffff14;border-color:#ffffff30}
    .brand-map .win h3{color:#3e6343}
    .brand-map article h3{display:flex;align-items:center;gap:8px;margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid #47342020;color:#71392f;font-size:17px}
    .brand-map article b{display:block;color:#736c61;font-size:13px;margin-top:12px}
    .brand-map article p{margin:4px 0;font-size:15px;line-height:1.85}
    .brand-map article.idea{background:#323c32;color:#fffaf0;display:flex;align-items:center;gap:22px;flex-wrap:wrap}
    .brand-map .idea h3{color:#e8cfaa;margin:0;padding:0;border:0}
    .pitch-sources section{padding:12px 0;border-bottom:1px solid #dedbd4}.pitch-sources{margin-bottom:20px}.pitch-sources p{margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere}.pitch-sources summary{cursor:pointer;color:#63513d;font-size:14px}
    .brand-map .idea > p{flex:1 1 270px;font-size:18px}
    .brand-map .win{background:#edf1e8}.brand-map .risk{background:#faf0eb}.brand-map .change{background:#f6efe0}
    @media(max-width:850px){.brand-map.strategy-board{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"idea idea" "who services" "pain guide" "plan plan" "win risk" "change change" "market stories"}}
    @media(max-width:540px){.brand-map,.visual-pair{display:flex;flex-direction:column}.brand-map article.idea{gap:4px}.vision article:is(.goal,.money){min-height:0}}
    </style>
    <style>
    .brand-map article{position:relative}
    .brand-map h3{min-width:0}
    .brand-map .tile-open{display:flex;align-items:center;gap:8px;width:100%;text-align:right;background:transparent;color:inherit;padding:0;border:0;font:inherit;cursor:pointer}
    .tile-open::after{content:"";position:absolute;inset:0}
    .brand-map article:hover{box-shadow:inset 0 0 0 2px #b69a79}
    .brand-map .tile-open svg:last-child{margin-inline-start:auto;border:0;background:none;width:26px;height:26px;opacity:.72}
    .tile-editor{width:min(560px,96vw);max-height:85dvh;margin:auto auto 0;padding:0 22px 24px;border:0;border-radius:24px 24px 0 0;background:#fffdf9;color:#262823;box-sizing:border-box;overflow:auto;overscroll-behavior:contain}
    .tile-editor::backdrop{background:#15192866;backdrop-filter:blur(4px)}
    .tile-heading{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;padding:12px 0;background:#fffdf9;font-size:19px}
    .tile-heading button{background:transparent;color:inherit;font-size:24px;border:0;cursor:pointer}
    .tile-editor label,.tile-editor textarea,.tile-editor button[type=submit]{display:block;width:100%;box-sizing:border-box;font:inherit}
    .tile-editor textarea{margin:8px 0 18px;padding:12px;border:1px solid #d5cdbf;border-radius:12px;resize:vertical;min-height:110px;field-sizing:content}
    .tile-editor button[type=submit]{background:#323c32;color:white;padding:12px;border-radius:12px;border:0;cursor:pointer}
    </style>
    ${!data.completedAt ? "<p>نسخهٔ ۱ · پیش‌نویس</p>" : ""}
    ${versionControls(selection,csrf,rootUrl+"&amp;board="+board.id,selected.id)}
    <nav class="board-tabs" aria-label="بوم‌های کشف">${boards.map(item=>`<a href="${clientUrl}&amp;board=${item.id}"${item === board ? ' aria-current="page"' : ""}>${item.title}</a>`).join("")}</nav>
    <div class="brand-map ${board.id === "strategy" ? "strategy-board" : board.id}">${board.areas.map(area=>{
      const tile = tiles.find(item=>item[0] === area)!;
      return renderTile(tile,data,selected.id,csrf,game,version);
    }).join("")}</div>`
    : "";
  const draftEditor = !data?.completedAt ? `<p class="card">پرسشنامه هنوز کامل نشده.</p>
    ${params.has("draft-saved") ? '<p role="status">پیش‌نویس ذخیره شد.</p>' : ''}
    <details class="card"><summary>ثبت جواب‌های نسخهٔ اولیه</summary>
      <form method="post" action="${rootUrl}">
        <input type="hidden" name="action" value="discovery-draft">
        <input type="hidden" name="client" value="${selected.id}">
        <input type="hidden" name="csrf" value="${csrf}">
        <input type="hidden" name="revision" value="${data?.revision ?? 0}">
        ${sections.map(([title, fields]) => `<fieldset><legend>${title}</legend>${Object.entries(fields).map(([key, label]) => {
          const value = data?.answers[key] ?? "";
          return `<label>${label}<textarea name="answer-${key}" maxlength="2000"${value ? " readonly" : ""}>${escapeText(value)}</textarea></label>`;
        }).join("")}</fieldset>`).join("")}
        <button type="submit">ذخیرهٔ پیش‌نویس</button>
      </form>
    </details>${game}` : "";
  return `<main class="strategy"><h1>بوم‌های کشف</h1>
    <style>.strategy .card{min-width:0;margin:12px 0;overflow-wrap:anywhere}.strategy details{padding:10px 0;border-top:1px solid #dedbd4}.strategy summary{cursor:pointer}.strategy p{white-space:pre-wrap}.strategy .answers{overflow:auto;max-height:36dvh}.game-answers table{min-width:650px}.game-answers td{white-space:pre-wrap}.game-answers{margin-bottom:16px}</style>
    <h2>${escapeText(selected.name)}</h2>${canvas}${draftEditor}
    ${params.has("before") && data?.completedAt ? '<script src="/discovery-game.js" defer></script>' : ""}</main>`;
}
