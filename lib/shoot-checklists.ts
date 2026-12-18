import { recordingRules, rulesReminder } from "./recording-rules";
import { listClientAccounts } from "./client-accounts";
import type { MongoClient } from "mongodb";

const clients = { abdi: "عبدی", reza: "رضاخانی" } as const;
const clientPrefixes = { abdi: "drAbdi", reza: "drRezaKhani" } as const;
const recordingGeneralItems = [
  ["lighting", "شات پلن"],
  ["script", "چک کردن سناریو با مجری"],
  ["background", "بررسی پس‌زمینه و حذف عناصر مزاحم از کادر"],
  ["phones", "تحویل گرفتن گوشی‌ها و درخواست برای سایلنت کردن گوشی‌ها"],
  ["water", "قرار دادن آب ولرم کنار مجری"],
  ["doctor-honesty-letter", "گرفتن صداقت‌نامه"],
] as const;
const rulesItem = ["recording-rules", "رعایت قوانین ضبط"] as const;
const arrivalItems = [
  rulesItem,
  ["noise", "بررسی صداهای مزاحم"],
  ["presenter-appearance", "گریم اولیه مجری"],
  ["one-companion", "همراه صرفاً یک نفر"],
  ["clickup", "چک کردن کلیک‌اپ"],
  ["no-hard-feelings", "توضیح عدم دلخوری"],
] as const;
const equipmentGroups = [
  { name: "کیف دوربین", items: [
  ["camera", "دوربین"], ["camera-battery", "باتری دوربین"], ["memory-card", "کارت حافظه"],
  ["battery-charger", "شارژر باتری دوربین"], ["camera-mount", "نگهدارندهٔ دوربین روی سه‌پایه"],
  ["gimbal-mount", "نگهدارندهٔ گیمبال"], ["hub", "هاب"],
  ] },
  { name: "باکس تجهیزات میکروفون", items: [
  ["mic", "میکروفون"],
  ["mic-phone", "سیم اتصال میکروفون به گوشی"], ["mic-camera", "سیم اتصال میکروفون به دوربین"],
  ] },
  { name: null, items: [
  ["cob", "کوب"], ["cob-cable", "سیم کوب"], ["cob-screws", "پیچ‌های نگهدارندهٔ کوب"],
  ["light-remote", "کنترل نور"], ["gimbal", "گیمبال"],
  ["hair-clip", "گیرهٔ سر"], ["marker", "ماژیک"], ["power-strip", "سه‌راهی"], ["chocolate", "شکلات"],
  ] },
  { name: "بیرون چمدون", outsideSuitcase: true, items: [
  ["camera-tripod", "سه‌پایه دوربین"],
  ["cob-tripod", "سه‌پایه کوب"], ["fill-light", "نور پنلی"], ["soft-light", "لنترن"],
  ] },
] as const;
const equipmentChecklist = (direction: "in" | "out") => equipmentGroups.map(group => ({
  name: group.name,
  outsideSuitcase: "outsideSuitcase" in group,
  items: group.items.map(([id, label]) => [`equipment-${direction}-${id}`, label] as const),
}));
const incomingEquipment = equipmentChecklist("in");
const outgoingEquipment = equipmentChecklist("out");
const equipmentItems = incomingEquipment.flatMap(group => group.items);
const returnEquipmentItems = outgoingEquipment.flatMap(group => group.items);
const departureItems = [["packing", "چک کردن چک‌لیست وسایل"], ["file-transfer", "انتقال فایل‌ها"]] as const;
const notionScriptItem = ["notion-script-key-lines", "باز بودن مک و چک کردن سناریو نوشن و گرفتن جملات کلیدی"] as const;
const ambientLightItem = ["ambient-lights-off", "خاموش کردن نورهای محیطی"] as const;
const recordingItems = [
  ["framing", "کادربندی · تنفس یک‌پنجم بالایی"],
  ["safe-area", "کادربندی · رعایت Safe Zone اینستاگرام"],
  ["script-framing", "کادربندی بر اساس فرم اسکریپت"],
  ["osta-level", "اوستا تراز"],
  ambientLightItem,
  ["presenter-lighting", "نورپردازی بر اساس مجری"],
  ["camera", "تنظیمات دوربین (رزولوشن و فوکوس)"],
  ["microphone", "تست مایک - وصل بودن صدا"],
  ["microphone-tx-charge", "تست مایک - شارژ داشتن TX"],
  ["subject", "چک کردن مجری (لباس، آراستگی صورت، نحوهٔ نشستن و ایستادن)"],
  ["cover", "عکس کاور"],
  ["doctor-frame", "تأیید قاب (نشون دادن عکس کاور)"],
] as const;

type Checklist = { checked: string[]; revision: number };
type GeneralChecklist = Checklist & { arrivalTime?: string; departureTime?: string; departureNote?: string; lostMinutes?: number | null; lostTimeDetails?: string };
const beforePreparationItems = [
  ["before-presenter-warmup", "باز کردن یخ مجری"],
] as const;
const beforeItems = [
  ["before-photo", "عکس قبل با اکت Model Face"],
  ["before-act", "ویدئو اکت قبل"],
  ["before-interview", "ویدئو مصاحبه قبل"],
] as const;
const afterItems = [
  ["after-photo", "عکس بعد با رضایت"],
  ["after-act", "ویدئو اکت بعد"],
  ["after-interview", "ویدئو مصاحبه بعد"],
] as const;

const setupItems = [
  ...recordingItems.filter(([id]) => id !== "cover" && id !== "doctor-frame"),
  ["mark-camera-chair", "علامت زدن جای پایهٔ دوربین و صندلی"],
  notionScriptItem,
] as const;
const beforeDraftItems = [...setupItems, ...beforePreparationItems, ...beforeItems];
const captureItems = [...beforeItems, ...afterItems];

const blockReviewId = "blocks-reviewed";

const actionGroups = [
  { title: "نازک‌کاری", items: [
    ["quantify", "اگه قید کیفیه", "کمی‌اش کن"],
    ["story", "اگه داستانه", "وضوح"],
    ["spoken", "اگه رسمیه", "محاوره‌ای"],
    ["persian", "اگه پیچیده‌ست", "فارسی و ساده"],
    ["visual", "اگه گنگه", "تصویردار"],
    ["specific", "اگه شعاریه", "غیرشعاری"],
    ["concision", "اگه تودوئه", "فکت ایجاز"],
  ] },
  { title: "بلوک‌سازی", items: [
    ["example", "یه مثال براش می‌زنین؟"],
    ["connections", "مثال تو جاهای دیگه # اتصال"],
    ["if", "اگه‌های مختلف"],
    ["why", "چون و چرایی"],
    ["bridge", "جمله‌های پل بلوک‌ها"],
    ["summary", "جمع‌بندی"],
    [blockReviewId, "بلوک‌سازی رو کامل چک کردم"],
  ] },
] as const;

type RecordingType = "interview" | "before-after";
type Recording = Checklist & { id: string; name: string; type?: RecordingType; setupRequired?: boolean; generalRequired?: boolean; startTime?: string; startTimeRequired?: boolean; actionStartedAt?: Date; actionFinishedAt?: Date; actionChecked?: string[] };
type Shoot = {
  _id: string; name: string; client: string; clientName?: string; contract: string; number: string;
  createdAt: Date; equipmentRequired?: boolean; closedAt?: Date; general: GeneralChecklist; recordings: Recording[];
};

const optionalEquipment = new Set(
  ["in", "out"].flatMap(direction => ["gimbal", "marker", "chocolate"].map(item => `equipment-${direction}-${item}`)),
);
const isOptionalItem = (id: string) => optionalEquipment.has(id);
const allChecked = (items: ReadonlyArray<readonly [string, string]>, checked: readonly string[]) =>
  items.every(([id]) => isOptionalItem(id) || checked.includes(id));
const applicableArrivalItems = (shoot: Shoot) => [...arrivalItems, ...recordingGeneralItems.filter(([id]) => shoot.general.checked.includes(id))].filter(([id]) => {
  if (id === "recording-rules") return shoot.general.checked.includes(id) || (!shoot.closedAt && !shoot.general.arrivalTime);
  if (id === "one-companion") return Boolean(shoot.equipmentRequired) || shoot.general.checked.includes(id) || (!shoot.closedAt && !shoot.general.arrivalTime);
  return (id !== "no-hard-feelings" && id !== "doctor-honesty-letter") || !shoot.closedAt || shoot.general.checked.includes(id);
});
const equipmentComplete = (shoot: Shoot) => allChecked(equipmentItems, shoot.general.checked);
const arrivalComplete = (shoot: Shoot) => (!shoot.equipmentRequired || equipmentComplete(shoot)) &&
  Boolean(shoot.general.arrivalTime) && allChecked(applicableArrivalItems(shoot), shoot.general.checked);
const microphoneCharge = "microphone-tx-charge";
const microphoneHeadItem = ["microphone-head-clear", "آزاد بودن سری مایک"] as const;
const previousRecordingItems = recordingItems.filter(([id]) => id !== microphoneCharge && id !== ambientLightItem[0]);
const includeAmbientLights = (row: Recording) => !row.revision || row.checked.includes(ambientLightItem[0]);
const recordingTypeItems = (shoot: Shoot, row: Recording) => {
  const includeNotionScript = row.checked.includes(notionScriptItem[0]) || (!shoot.closedAt && !row.revision);
  if (row.type === "before-after") {
    if (!row.setupRequired && allChecked(captureItems, row.checked)) {
      return [...beforePreparationItems.filter(([id]) => row.checked.includes(id)),
        ...(includeNotionScript ? [notionScriptItem] : []), ...beforeItems, ...afterItems];
    }
    return [...beforeDraftItems, ...afterItems].filter(item => (item !== notionScriptItem || includeNotionScript) && (item !== ambientLightItem || includeAmbientLights(row)));
  }
  const needsCharge = row.checked.includes(microphoneCharge)
    || (!shoot.closedAt && !allChecked(previousRecordingItems, row.checked));
  const needsMicrophoneHead = row.checked.includes(microphoneHeadItem[0])
    || (!shoot.closedAt && !row.actionStartedAt && !allChecked(previousRecordingItems, row.checked));
  const interviewItems = recordingItems.flatMap((item): ReadonlyArray<readonly [string, string]> =>
    item[0] === microphoneCharge && needsMicrophoneHead ? [item, microphoneHeadItem] : [item]);
  if (includeNotionScript) interviewItems.push(notionScriptItem);
  return interviewItems.filter(([id]) =>
    (id !== "osta-level" || !shoot.closedAt || row.checked.includes(id))
    && (id !== microphoneCharge || needsCharge)
    && (id !== ambientLightItem[0] || includeAmbientLights(row)),
  );
};
const recordingNeedsGeneral = (shoot: Shoot, row: Recording) =>
  Boolean(row.generalRequired || (!shoot.closedAt && !row.revision));
const applicableRecordingItems = (shoot: Shoot, row: Recording) => [
  ...(!shoot.closedAt && !row.revision || row.checked.includes(rulesItem[0]) ? [rulesItem] : []),
  ...(recordingNeedsGeneral(shoot, row) ? recordingGeneralItems : []),
  ...recordingTypeItems(shoot, row),
];
const requiresRecordingStart = (shoot: Shoot, row: Recording) =>
  Boolean(row.startTimeRequired || (!shoot.closedAt && !row.revision) ||
    (shoot.recordings[0]?.id === row.id && recordingNeedsGeneral(shoot, row)));
const recordingComplete = (shoot: Shoot, row: Recording) => allChecked(applicableRecordingItems(shoot, row), row.checked) &&
  (!requiresRecordingStart(shoot, row) || Boolean(row.startTime));
const recordingDraft = (row: Recording) => row.type === "before-after" &&
  (!row.generalRequired || allChecked(recordingGeneralItems, row.checked)) && allChecked(beforeDraftItems.filter(item => (item !== notionScriptItem || row.checked.includes(notionScriptItem[0])) && (item !== ambientLightItem || includeAmbientLights(row))), row.checked);
const recordingFinished = (shoot: Shoot, row: Recording) =>
  recordingComplete(shoot, row) && (!row.actionStartedAt || Boolean(row.actionFinishedAt));
const firstBlockingRecording = (shoot: Shoot) => shoot.recordings.find(row => !recordingFinished(shoot, row) && (!recordingDraft(row) || Boolean(row.actionStartedAt)));
const afterRecording = (shoot: Shoot, id: string) => {
  const index = shoot.recordings.findIndex(row => row.id === id);
  const next = shoot.recordings.slice(index + 1).find(row => !recordingFinished(shoot, row));
  return next ? link(shoot._id, next.id) : link(shoot._id) + "&checklist=departure";
};
const shootClock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const applicableDepartureItems = (shoot: Shoot) => [
  ...departureItems.filter(([id]) => id === "packing" ? Boolean(shoot.closedAt && shoot.general.checked.includes(id)) : !shoot.closedAt || shoot.general.checked.includes(id)),
  ...returnEquipmentItems.filter(([id]) => !shoot.closedAt || shoot.general.checked.includes(id)),
];
const canLeave = (shoot: Shoot) => arrivalComplete(shoot) && shoot.recordings.length > 0 && shoot.recordings.every(row => recordingFinished(shoot, row));

const path = "/blackhorse?view=shoots";
const validId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{24}$/.test(id);
const validTime = (time: string) => time === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
const format = new Intl.NumberFormat("fa-IR");
const normalizeDigits = (value: string) => value.replace(/[۰-۹٠-٩]/g, digit =>
  String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10),
);
const shootName = (clientName: string, contract: string, number: string) =>
  `${clientName}C${normalizeDigits(contract)}O${normalizeDigits(number)}`;
const legacyClient = (id: string): id is keyof typeof clients => Object.hasOwn(clients, id);
const displayShootName = (shoot: Shoot) => legacyClient(shoot.client)
  ? shootName(clientPrefixes[shoot.client], shoot.contract, shoot.number)
  : shoot.name;
const blank = (): Checklist => ({ checked: [], revision: 0 });

async function shoots() {
  const { default: connection } = await import("@/lib/mongodb") as { default: Promise<MongoClient> | null };
  const client = await connection;
  if (!client) throw new Error("Shoot checklist storage unavailable");
  return client.db("mydb").collection<Shoot>("shootChecklists");
}

type Render = { escape: (value: unknown) => string; csrf: string; newId: string; canDelete?: boolean };
const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const hidden = (name: string, value: string | number) => `<input type="hidden" name="${name}" value="${value}">`;
const link = (id: string, recording?: string) => `${path}&shoot=${id}${recording ? `&recording=${recording}` : ""}`;

function identity(shoot: Shoot, escape: Render["escape"]) {
  return `${escape(shoot.clientName ?? (legacyClient(shoot.client) ? clients[shoot.client] : "کلاینت"))} · قرارداد ${escape(shoot.contract)} · آفیش ${escape(shoot.number)}`;
}

export async function renderShootChecklists(url: URL, { escape, csrf, newId, canDelete }: Render) {
  const collection = await shoots();
  const form = (action: string, body: string) => `<form method="post" action="/blackhorse">${hidden("action", action)}${hidden("csrf", csrf)}${body}</form>`;
  const shootId = url.searchParams.get("shoot");
  if (url.searchParams.has("new")) {
    const accounts = await listClientAccounts();
    return `<h1>آفیش جدید</h1><section class="card">${form("shoot-create", `
    ${hidden("shoot", newId)}
    <label>کلاینت<select name="client" required><option value="">انتخاب کن</option>
      ${accounts.map(({ id, name }) => `<option value="${escape(id)}">${escape(name)}</option>`).join("")}
    </select></label>
    <label>شماره قرارداد<input name="contract" required maxlength="40" dir="auto"></label>
    <label>شماره آفیش<input name="number" required maxlength="12" inputmode="numeric"></label>
    <p>اسم آفیش از اسم کلاینت، شمارهٔ قرارداد و شمارهٔ آفیش ساخته می‌شه.</p>
    <button>ایجاد آفیش</button>`)}</section>`;

  }
  if (validId(shootId)) {
    const shoot = await collection.findOne({ _id: shootId });
    if (!shoot) return `<h1>آفیش پیدا نشد</h1>`;
    const arrivalDone = arrivalComplete(shoot);
    const pendingRecording = firstBlockingRecording(shoot);
    const pendingIndex = pendingRecording ? shoot.recordings.indexOf(pendingRecording) : shoot.recordings.length;
    const requestedRecording = url.searchParams.get("recording");
    const requestedIndex = shoot.recordings.findIndex(row => row.id === requestedRecording);
    const wantsNew = requestedRecording === "new";
    const wantsDeparture = url.searchParams.get("checklist") === "departure";
    const locked = (requestedIndex >= 0 && (!arrivalDone || requestedIndex > pendingIndex))
      || (wantsNew && (Boolean(shoot.closedAt) || !arrivalDone || Boolean(pendingRecording)))
      || (wantsDeparture && !canLeave(shoot));
    const selected = locked && arrivalDone ? pendingRecording : !locked ? shoot.recordings[requestedIndex] : undefined;
    const checklist: Checklist = selected ?? shoot.general;
    const newRecording = !locked && wantsNew;
    const departure = !locked && !selected && wantsDeparture;
    const equipmentStep = !locked && !selected && !newRecording && !departure &&
      (url.searchParams.get("checklist") === "equipment" || Boolean(shoot.equipmentRequired && !equipmentComplete(shoot)));
    const section = equipmentStep ? "equipment" : departure ? "departure" : "arrival";
    const items = selected ? applicableRecordingItems(shoot, selected) : equipmentStep ? equipmentItems : departure ? applicableDepartureItems(shoot) : applicableArrivalItems(shoot);
    const title = equipmentStep ? "چک‌لیست تجهیزات" : departure ? "چک‌لیست خروج" : "چک‌لیست ورود";
    const checked = new Set(checklist.checked);
    const status = url.searchParams.get("status");
    const renderItems = (group: ReadonlyArray<readonly [string, string]>) =>
      group.map(([id, label]) => `<label><input type="checkbox" name="checked"${shoot.closedAt ? " disabled" : (selected?.type === "before-after" && id !== rulesItem[0]) || isOptionalItem(id) ? "" : " required"} value="${id}"${checked.has(id) ? " checked" : ""}> ${label}</label>`).join("");
    const renderEquipment = (groups: typeof incomingEquipment) => {
      const renderGroup = (group: typeof groups[number]) => {
        const visibleItems = group.items.filter(([id]) => !optionalEquipment.has(id) && items.some(([itemId]) => itemId === id));
        if (!visibleItems.length) return "";
        const checklist = `<div class="shoot-items">${renderItems(visibleItems)}</div>`;
        return group.name ? `<fieldset><legend>${group.name}</legend>${checklist}</fieldset>` : checklist;
      };
      const inside = groups.filter(group => !group.outsideSuitcase).map(renderGroup).join("");
      const outside = groups.filter(group => group.outsideSuitcase).map(renderGroup).join("");
      const optional = groups.flatMap(group => [...group.items]).filter(([id]) =>
        optionalEquipment.has(id) && items.some(([itemId]) => itemId === id));
      return (inside ? `<fieldset><legend>چمدون</legend>${inside}</fieldset>` : "") + outside +
        (optional.length ? `<fieldset><legend>اختیاری‌ها</legend><div class="shoot-items">${renderItems(optional)}</div></fieldset>` : "");
    };
    const visibleSetupItems = setupItems.filter(([id]) => items.some(([itemId]) => itemId === id));
    const rules = items.filter(([id]) => id === "recording-rules");
    const rulesDetails = rules.length ? `
      <style>
        .shoot-rules-card{margin:12px 0 16px;padding:10px 14px;border:1px solid #e6c5a2;border-radius:14px;background:#fff5e7}
        .shoot-rules-card>label{margin:0;font-weight:700}
        .shoot-rules{margin-inline-start:24px;color:#542915}
        .shoot-rules .rule-sketches{display:flex;gap:8px;inline-size:100%;contain:inline-size;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;margin:8px 0 10px;padding:3px 0 8px;text-align:center;font-size:13px;line-height:1.45;font-weight:600;text-wrap:balance;scrollbar-width:thin;scrollbar-color:#c28552 transparent}
        .shoot-rules .rule-sketches>span{flex:0 0 68%;scroll-snap-align:start;display:grid;justify-items:center;align-content:center;min-height:76px;padding:6px 10px;border-radius:12px;background:#ffffff60}
        .shoot-rules .rule-sketches svg{display:block;width:44px;height:44px;margin:0 auto 3px}
        .shoot-rules .rule-sketches:focus-visible{outline:2px solid #863408;outline-offset:2px}
        .shoot-rules summary{cursor:pointer;color:#863408;font-size:12px;padding-top:3px}
        .shoot-rules .recording-rules{margin:0 auto}
      </style>
      <div class="shoot-rules">
        ${rulesReminder}
        <details><summary>متن کامل قوانین ضبط</summary>${recordingRules}</details>
      </div>` : "";
    const checklistItems = equipmentStep ? renderEquipment(incomingEquipment)
      : departure ? `<div class="shoot-items">${renderItems(items.filter(([id]) => !id.startsWith("equipment-out-")))}</div>${renderEquipment(outgoingEquipment)}`
      : selected?.type === "before-after"
      ? `${visibleSetupItems.length ? `<fieldset><legend>ستاپ اولیه</legend><div class="shoot-items">${renderItems(visibleSetupItems)}</div></fieldset>` : ""}<fieldset><legend>قبل</legend><div class="shoot-items">${renderItems(items.filter(([id]) => id.startsWith("before-")))}</div></fieldset>
         <fieldset><legend>بعد</legend><div class="shoot-items">${renderItems(afterItems)}</div></fieldset>`
      : `<div class="shoot-items">${renderItems(selected ? recordingTypeItems(shoot, selected) : items.filter(([id]) => id !== rulesItem[0]))}</div>`;
    const generalItems = selected ? [
      ...(recordingNeedsGeneral(shoot, selected) ? recordingGeneralItems : []),
    ] : [];
    const generalRecordingFields = generalItems.length
      ? `<fieldset><legend>عمومی</legend><div class="shoot-items">${renderItems(generalItems)}</div></fieldset>`
      : "";
    const timeInput = selected || equipmentStep || departure ? "" : `<label>ساعت ورود<input type="time" name="arrivalTime"${shoot.closedAt ? " disabled" : " required"} value="${escape(shoot.general.arrivalTime)}"></label>`;
    const noteInput = departure ? `<label>یادداشت (اختیاری)<textarea name="departureNote" rows="4" maxlength="2000"${shoot.closedAt ? " readonly" : ""}>${escape(shoot.general.departureNote)}</textarea></label>` : "";
    const lostTimeInput = departure ? `<fieldset><legend>تایم پرتی ضبط (اختیاری)</legend>
      <label>میزان تایم پرتی (دقیقه)<input name="lostMinutes" inputmode="numeric" maxlength="4" value="${escape(shoot.general.lostMinutes)}"${shoot.closedAt ? " readonly" : ""}></label>
      <label>پرتی‌ها چی بودن؟<textarea name="lostTimeDetails" rows="3" maxlength="2000"${shoot.closedAt ? " readonly" : ""}>${escape(shoot.general.lostTimeDetails)}</textarea></label>
    </fieldset>` : "";
    const sectionFields = selected ? "" : hidden("section", section);
    const completed = items.filter(([id]) => checked.has(id)).length;

    const progress = `${format.format(completed)} از ${format.format(items.length)} مورد ثبت شده`;
    const feedback = locked || status === "locked"
      ? '<p class="notice" role="alert">اول چک‌لیست مرحلهٔ قبلی رو کامل و ذخیره کن.</p>'
      : status === "incomplete"
        ? '<p class="notice" role="alert">برای ذخیره، همهٔ موارد این مرحله رو تکمیل کن.</p>'
        : status === "saved"
      ? '<p role="status">چک‌لیست ذخیره شد.</p>'
      : status === "conflict"
        ? '<p class="notice" role="alert">این چک‌لیست هم‌زمان تغییر کرده. آخرین تیک‌ها رو چک کن و دوباره ذخیره کن.</p>'
        : "";
    const beforeAfter = selected?.type === "before-after";
    const showDraft = beforeAfter && items.some(([id]) => id === "mark-camera-chair");
    const finishButton = `<footer class="shoot-hold-footer">
      <style>
        .shoot-hold-footer button.shoot-save-button{display:block;width:100%;background:#e5e7eb;color:#243041;touch-action:pan-y;user-select:none;-webkit-touch-callout:none}
        .shoot-hold-footer button.shoot-save-button[data-holding]{background:linear-gradient(to left,#aeb6c2 var(--hold-progress,0%),#e5e7eb 0)}
      </style>
      <button type="button" class="shoot-save-button" data-hold-finish aria-label="اتمام ضبط، دکمه رو نگه دار" disabled>اتمام ضبط</button>
    </footer>`;
    const holdScript = '<script src="/shoot-hold-finish.js" defer></script>';
    const preRecordingButton = shoot.closedAt || selected?.actionFinishedAt ? ""
      : selected?.actionStartedAt
        ? canDelete
          ? beforeAfter && selected.actionChecked ? '<button class="shoot-save-button">ذخیرهٔ بعد</button>' : ""
          : finishButton
        : `<button class="shoot-save-button">${departure ? "به پایان آمد این آفیش" : selected ? "شروع ضبط" : "ذخیره"}</button>`;
    const checklistForm = form("shoot-save", `${hidden("shoot", shoot._id)}${hidden("recording", selected?.id ?? "")}${hidden("revision", checklist.revision)}
      ${sectionFields}${timeInput}
      ${showDraft && !selected?.name ? '<label>عنوان ضبط<input name="name" required maxlength="100"></label>' : ""}
      ${rules.length ? `<section class="shoot-items shoot-rules-card" aria-label="قوانین ضبط">${renderItems(rules)}${rulesDetails}</section>` : ""}
      ${generalRecordingFields}${checklistItems}${lostTimeInput}${noteInput}
      <p>${progress}</p>
      ${preRecordingButton}`) + (preRecordingButton === finishButton ? holdScript : "");
    const timerPanel = canDelete && selected?.actionStartedAt && !selected.actionFinishedAt && !shoot.closedAt ? `
      <style>
        .shoot-timer{position:sticky;top:calc(8px + env(safe-area-inset-top,0px));z-index:20;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;justify-items:center;gap:4px 8px;margin:10px 0;padding:6px 10px;border:1px solid #fff9;border-radius:16px;background:#fff9;color:#292624;backdrop-filter:blur(16px) saturate(1.2);-webkit-backdrop-filter:blur(16px) saturate(1.2);box-shadow:inset 0 1px 0 #fff, inset 0 -1px 0 #71634c24, 0 4px 14px #3528141a}
        .shoot-timer-dial{--timer-progress:100%;display:grid;place-items:center;width:clamp(76px,20vw,88px);aspect-ratio:1;border-radius:50%;padding:2px;background:conic-gradient(#ffb268 var(--timer-progress),#82715c45 0)}
        .shoot-timer-face{display:grid;place-content:center;text-align:center;width:100%;height:100%;border-radius:50%;background:#101010;color:#fff}
        .shoot-timer [role=timer]{display:block;color:inherit;font:500 clamp(18px,4.5vw,22px)/1.1 system-ui,sans-serif;font-variant-numeric:tabular-nums}
        .shoot-timer button{width:100%;min-height:40px;margin:0;padding:6px 13px;border:0;border-radius:999px;background:#efe8dcc9;color:#292624}
        .shoot-timer [data-timer-toggle]{background:#e8dfd1;color:#342b25;font-weight:600}
        .shoot-timer button:disabled{opacity:.45}
        .shoot-timer button:focus-visible{outline:2px solid #664327;outline-offset:2px}
        .shoot-timer[data-expired] [role=timer]{color:#ffb6a9}
        .shoot-timer [role=status]{grid-column:1/-1}
        .shoot-timer [role=status]:empty{display:none}
      </style>
      <section class="shoot-timer" aria-label="تایمر یک‌ساعتهٔ ضبط" data-recording-timer="${escape(shoot._id + ":" + selected.id)}" data-timer-started="${new Date(selected.actionStartedAt).getTime()}">
        <button type="button" data-timer-toggle>شروع</button>
        <div class="shoot-timer-dial" data-timer-dial><div class="shoot-timer-face"><time role="timer" aria-live="off" dir="ltr">1:00:00</time></div></div>
        <button type="button" data-timer-reset disabled>از اول</button>
        <span role="status"></span>
      </section><script src="/shoot-timer.js" defer></script>` : "";
    const checklistCard = `<section class="card shoot-checklist-card">
      <style>.shoot-checklist-card form button{display:block;width:100%;box-sizing:border-box}</style>
      ${canDelete && selected?.actionStartedAt && !selected.actionFinishedAt && !shoot.closedAt ? `<p><a href="${escape(link(shoot._id, selected.id) + "&phase=action")}">باز کردن حین ضبط</a></p>` : ""}
      ${feedback}${checklistForm}
      ${selected && !shoot.closedAt ? `<details><summary>حذف ضبط</summary>${form("shoot-delete", `
        ${hidden("shoot", shoot._id)}${hidden("recording", selected.id)}${hidden("revision", selected.revision)}
        <label><input type="checkbox" name="confirmed" value="yes" required> حذف این ضبط رو تأیید می‌کنم.</label>
        <button>حذف ضبط</button>`)}</details>` : ""}
    </section>`;

    const departureDone = Boolean(shoot.general.departureTime) && allChecked(applicableDepartureItems(shoot), shoot.general.checked);
    const recordings = shoot.recordings.map((row, index) => ({
      url: link(shoot._id, row.id),
      label: (row.name || `ضبط ${format.format(index + 1)}`) + (recordingDraft(row) && !recordingComplete(shoot, row) ? " · پیش‌نویس" : ""),
      active: selected?.id === row.id,
      done: recordingFinished(shoot, row),
      locked: !arrivalDone || index > pendingIndex,
    }));
    const equipmentStage = { url: link(shoot._id) + "&checklist=equipment", label: "چک‌لیست تجهیزات", active: equipmentStep, done: equipmentComplete(shoot), locked: false };
    const arrival = { url: link(shoot._id), label: "چک‌لیست ورود", active: !selected && !departure && !newRecording && !equipmentStep, done: arrivalDone, locked: Boolean(shoot.equipmentRequired && !equipmentComplete(shoot)) };
    const exit = { url: link(shoot._id) + "&checklist=departure", label: "چک‌لیست خروج", active: departure && !newRecording, done: departureDone, locked: !canLeave(shoot) };
    const stages = [equipmentStage, arrival, ...recordings, exit];
    const finished = stages.filter(stage => stage.done).length;
    const focusAdd = newRecording && (status === "arrival-saved" || status === "recording-saved");
    const disabledStage = (label: string) => `<span class="stage-locked" aria-disabled="true">${escape(label)}<span class="sr-only">، مرحله قفل است</span></span>`;
    const stageLink = (stage: typeof arrival) => stage.locked ? disabledStage(stage.label) :
      `<a href="${escape(stage.url)}"${stage.active ? ' aria-current="step"' : ""}${stage.done ? ' class="stage-complete"' : ""}${(status === "arrival-saved" && stage.active) ? " autofocus" : ""}>
        <span class="stage-mark" aria-hidden="true">${stage.done ? "✓" : "○"}</span>${escape(stage.label)}
        ${stage.done ? '<span class="sr-only">، تکمیل شده</span>' : ""}
      </a>`;

    if (canDelete && selected?.actionStartedAt && !selected.actionFinishedAt && !shoot.closedAt && requestedRecording === selected.id && url.searchParams.get("phase") === "action") {
      const actionUrl = link(shoot._id, selected.id);
      return `<style>
        .shoot-action{position:fixed;inset:0;z-index:100;overflow:auto;background:#f7f3eb;padding:16px max(14px,calc((100% - 620px)/2)) max(24px,env(safe-area-inset-bottom,0px));overscroll-behavior:contain}
        .shoot-action-header{position:sticky;top:0;z-index:21;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;min-height:50px;padding:4px 8px;border:1px solid #fff9;border-radius:18px;background:#f8f5edeb;backdrop-filter:blur(14px)}
        .shoot-action-header h1{margin:0;text-align:center;font-size:18px;background:none}
        .shoot-action-header a{display:grid;place-items:center;min-height:36px;font-size:22px;color:inherit;text-decoration:none}
        .shoot-action-clapper{justify-self:center;color:#804239}
        .shoot-action-reminder{margin:0;padding:12px 14px;border:1px solid #d9b79e;border-inline-start:4px solid #804239;border-radius:14px;background:#f6e8d9;color:#3d271f;font-weight:700}
        .shoot-action-reminder li{display:flex;align-items:center;gap:10px}
        .shoot-action-reminder li+li{margin-block-start:8px}
        .shoot-action-reminder svg{flex:none;color:#804239}
        .shoot-action .shoot-timer{top:58px}
        .shoot-action-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#ede6d9}
        .shoot-action-tabs label{justify-content:center;border-radius:10px;cursor:pointer}
        .shoot-action-tabs label:has(input:checked){background:#fff;color:#402822;font-weight:700;box-shadow:0 1px 5px #39251b15}
        .shoot-action-tabs label:has(input:focus-visible){outline:2px solid #527260}
        .shoot-action form:has(#action-tab-0:checked) [data-action-panel="1"],
        .shoot-action form:has(#action-tab-1:checked) [data-action-panel="0"]{display:none}
        .shoot-action fieldset{min-inline-size:0;margin:12px 0;padding:10px 14px;border:1px solid #d5c9b9;border-radius:14px;background:#fffdf9;box-shadow:0 3px 12px #39251b0d}
        .shoot-action label{display:flex;align-items:center;gap:8px;padding:8px 0}.shoot-action label input{width:auto;margin:0}
        .shoot-action label.action-cue{display:grid;grid-template-columns:auto minmax(0,1fr) auto minmax(0,1fr);gap:clamp(4px,1.4vw,8px);padding:4px 0;cursor:pointer}
        .action-cue-condition,.action-cue-fix{align-self:stretch;display:grid;align-content:center;padding:6px clamp(4px,1.8vw,10px);border-radius:8px;line-height:1.55;overflow-wrap:anywhere}
        .action-cue-condition{background:#f9e8e4;color:#79372d}
        .action-cue-fix{background:#e8efe5;color:#32462f;font-weight:700}
        .action-cue-arrow{color:#665747}
        .shoot-action label.action-review{margin-block-start:6px;border-block-start:1px solid #d5c9b9;font-weight:700}
        .shoot-action button[data-hold-finish]:disabled{opacity:.55;cursor:not-allowed}
        .shoot-action{display:flex;flex-direction:column}
        .shoot-action form{display:flex;flex:1;flex-direction:column}
        .shoot-action footer{margin-block-start:auto;padding-block:20px 8px}
        .shoot-action footer button{display:block;width:100%;box-sizing:border-box;touch-action:pan-y;user-select:none;-webkit-touch-callout:none}
      </style><main class="shoot-action" aria-labelledby="shoot-action-title">
        <div class="shoot-action-header"><a href="${escape(actionUrl)}" aria-label="برگشت به مراحل ضبط">‹</a><h1 id="shoot-action-title">چک‌لیست حین ضبط</h1>
          <svg class="shoot-action-clapper" role="img" aria-label="ضبط شروع شده" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="15" rx="2"/>
            <path d="M3 10h18M7 5l3 5m3-5 3 5m3-5 2 3M7 15h10"/>
          </svg>
        </div>
        ${timerPanel}
        ${status === "action-saved" ? '<p role="status">چک‌لیست حین ضبط ذخیره شد.</p>' : status === "conflict" ? '<p role="alert">چک‌لیست تغییر کرده. دوباره ذخیره کن.</p>' : status === "blocks-required" ? '<p role="alert">اول تیک «بلوک‌سازی رو کامل چک کردم» رو بزن.</p>' : ""}
        ${form("shoot-action-save", `${hidden("shoot", shoot._id)}${hidden("recording", selected.id)}${hidden("revision", selected.revision)}
          <div class="shoot-action-tabs" role="group" aria-label="بخش‌های چک‌لیست حین ضبط">
            ${actionGroups.map((group, index) => `<label><input class="sr-only" type="radio" name="actionTab" id="action-tab-${index}" value="${index}"${index === 0 ? " checked" : ""} aria-controls="action-panel-${index}"> ${group.title}</label>`).join("")}
          </div>
          ${actionGroups.map((group, index) => `<fieldset id="action-panel-${index}" data-action-panel="${index}"><legend class="sr-only">${group.title}</legend>${group.items.map(([id, label, fix]) =>
            `<label${fix ? ' class="action-cue"' : id === blockReviewId ? ' class="action-review"' : ""}><input type="checkbox" name="checked" value="${id}"${id === blockReviewId ? " data-hold-required" : ""}${selected.actionChecked?.includes(id) ? " checked" : ""}>${fix
              ? `<span class="action-cue-condition">${label}</span><span class="action-cue-arrow" aria-hidden="true">←</span><strong class="action-cue-fix">${fix}</strong>`
              : `<span>${label}</span>`}</label>`).join("")}</fieldset>`).join("")}
          <ul class="shoot-action-reminder">
            <li>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10l-5 4v-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="m9 8 6 6m0-6-6 6"/></svg>
              <span>نپرررر وسط حرف!</span>
            </li>
            <li>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>
              <span>حواست به <bdi dir="ltr">eye contact</bdi> باشه.</span>
            </li>
            <li>
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 0 0 8 0M9 10h.01M15 10h.01"/></svg>
              <span>حواست به ری‌اکشن باشه.</span>
            </li>
          </ul>
          ${finishButton}`)}
      </main>${holdScript}`;
    }

    const stageTitle = selected ? `ضبط ${format.format(shoot.recordings.indexOf(selected) + 1)} - پیشا Action` : newRecording ? "ضبط جدید" : title;
    return `<h1><bdi dir="ltr">${escape(displayShootName(shoot))}</bdi><span class="shoot-nav-subtitle">${escape(stageTitle)}</span></h1>
      <style>.shoot-nav-subtitle{display:block;font-size:11px;font-weight:400;line-height:1.45;color:#655b50}.shoot-progress .shoot-stages{display:flex;flex-wrap:nowrap;gap:6px;inline-size:100%;contain:inline-size;overflow-x:auto;padding-block:4px 8px;overscroll-behavior-inline:contain}.shoot-stages>*{flex:0 0 auto;max-inline-size:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>
      ${shoot.closedAt ? "<p>آفیش بسته‌شده</p>" : ""}
      <section class="shoot-progress" aria-label="پیشرفت آفیش">
        <div class="shoot-progress-label"><strong>پیشرفت آفیش</strong><span>${format.format(finished)} از ${format.format(stages.length)} مرحله تکمیل شده</span></div>
        <progress aria-label="پیشرفت آفیش" value="${finished}" max="${stages.length}"></progress>
        <nav class="team-nav shoot-stages" aria-label="چک‌لیست‌های آفیش" tabindex="0">
          ${stageLink(equipmentStage)}
          ${stageLink(arrival)}
          ${recordings.map(stageLink).join("")}
          ${shoot.closedAt ? "" : arrivalDone && !pendingRecording ? `<a class="stage-add" href="${escape(link(shoot._id, "new"))}"${newRecording ? ' aria-current="step"' : ""}${focusAdd ? " autofocus" : ""}>ضبط جدید +</a>` : disabledStage("ضبط جدید +")}
          ${stageLink(exit)}
        </nav>
      </section>
      ${status === "draft-saved" ? '<p role="status">پیش‌نویس ذخیره شد. از نوار بالا می‌تونی ضبط تازه بسازی یا بعداً برگردی و بخش «بعد» رو کامل کنی.</p>' : ""}
      ${status === "recording-deleted" ? '<p role="status">ضبط حذف شد.</p>' : ""}
      ${status === "name-required" ? '<p role="alert">برای ضبط «قبل و بعد» عنوان وارد کن.</p>' : ""}
      ${status === "recording-saved" ? '<p role="status">ضبط ذخیره شد. می‌تونی ضبط جدید بسازی یا بری سراغ چک‌لیست خروج.</p>' : ""}
      ${status === "closed" && shoot.closedAt ? '<p role="status">آفیش بسته شد.</p>' : ""}
      ${status === "action-started" ? '<p role="status">ضبط شروع شد.</p>' : status === "action-saved" ? '<p role="status">چک‌لیست حین ضبط ذخیره شد. حالا موارد «بعد» رو تکمیل کن.</p>' : ""}
      ${status === "arrival-saved" ? '<p role="status">چک‌لیست ورود ذخیره شد.</p>' : ""}
      ${newRecording ? `<section class="card"><h2>ضبط جدید</h2>${form("shoot-recording", `${hidden("shoot", shoot._id)}${hidden("recording", newId)}
        <label>عنوان ضبط (برای «قبل و بعد» لازمه)<input name="name" maxlength="100" placeholder="مثلاً معرفی خدمات"></label>
        <label>نوع ضبط<select name="recordingType" required><option value="interview">مصاحبه</option><option value="before-after">قبل و بعد</option></select></label><button>اضافه کردن ضبط</button>`)}<script src="/shoot-recording-form.js" defer></script></section>` : checklistCard}`;
  }
  const rows = await collection.find({}, { projection: { general: 0 } }).sort({ createdAt: -1, _id: -1 }).toArray();
  return `<h1>چک‌لیست آفیش</h1>
    ${url.searchParams.get("status") === "shoot-deleted" ? '<p role="status">آفیش حذف شد.</p>' : ""}
    ${url.searchParams.get("status") === "closed" ? '<p role="status">آفیش بسته شد.</p>' : ""}
    <nav class="team-nav"><a href="${path}&amp;new=1">آفیش جدید +</a></nav>
    ${rows.length ? rows.map(shoot => `<article class="card"><h2><a href="${link(shoot._id)}"><bdi dir="ltr">${escape(displayShootName(shoot))}</bdi></a></h2><p>${identity(shoot, escape)} · ${format.format(shoot.recordings.length)} ضبط · ${shoot.closedAt ? "بسته‌شده" : "باز"}</p>${canDelete ? `<details><summary>حذف آفیش</summary>${form("shoot-remove", `${hidden("shoot", shoot._id)}
      <label><input type="checkbox" name="confirm-delete" value="1" required>حذف این آفیش و همهٔ ضبط‌هاش رو تأیید می‌کنم.</label>
      <button>حذف آفیش</button>`)}</details>` : ""}</article>`).join("") : '<p>هنوز آفیشی ثبت نشده.</p>'}`;
}

export async function changeShootChecklist(action: string, form: FormData, manager = false) {
  const shoot = field(form, "shoot");
  const recording = field(form, "recording");
  const name = field(form, "name");
  if (!validId(shoot) || (recording && !validId(recording)) || name.length > 100) return null;
  if (action === "shoot-remove") {
    if (field(form, "confirm-delete") !== "1") return null;
    await (await shoots()).deleteOne({ _id: shoot });
    return path + "&status=shoot-deleted";
  }
  if (action === "shoot-create") {
    const client = field(form, "client");
    const contract = normalizeDigits(field(form, "contract"));
    const number = normalizeDigits(field(form, "number"));
    if (!/^client:[a-f0-9]{64}$/.test(client) || !contract || contract.length > 40 || !/^\d{1,12}$/.test(number)) return null;
    const account = (await listClientAccounts()).find(entry => entry.id === client);
    if (!account) return null;
    const collection = await shoots();
    await collection.updateOne({ _id: shoot }, { $setOnInsert: {
      name: shootName(account.name, contract, number), client: account.id, clientName: account.name, contract, number, createdAt: new Date(), equipmentRequired: true, general: blank(), recordings: [],
    } }, { upsert: true });
    return link(shoot);
  }
  if (action === "shoot-recording" && validId(recording)) {
    const type = field(form, "recordingType") || "interview";
    if (type !== "interview" && type !== "before-after") return null;
    if (type === "before-after" && !name) return link(shoot, "new") + "&status=name-required";
    const collection = await shoots();
    const current = await collection.findOne({ _id: shoot });
    if (!current) return null;
    if (current.recordings.some(row => row.id === recording)) return link(shoot, recording);
    if (current.closedAt) return link(shoot) + "&status=closed";
    const pending = firstBlockingRecording(current);
    if (!arrivalComplete(current) || pending) return `${link(shoot, pending?.id)}&status=locked`;
    const result = await collection.updateOne({
      _id: shoot, closedAt: { $exists: false }, "general.revision": current.general.revision,
      recordings: { $size: current.recordings.length }, "recordings.id": { $ne: recording },
    }, { $push: { recordings: { id: recording, name, type, generalRequired: true, startTimeRequired: true, ...(type === "before-after" ? { setupRequired: true } : {}), ...blank() } } });
    return result.matchedCount ? link(shoot, recording) : link(shoot, "new") + "&status=conflict";
  }
  if ((action !== "shoot-save" && action !== "shoot-delete" && action !== "shoot-action-save") || !/^\d{1,10}$/.test(field(form, "revision"))) return null;
  const revision = Number(field(form, "revision"));
  if (action === "shoot-delete") {
    if (!recording || field(form, "confirmed") !== "yes") return null;
    const result = await (await shoots()).updateOne({
      _id: shoot, closedAt: { $exists: false }, recordings: { $elemMatch: { id: recording, revision } },
    }, { $pull: { recordings: { id: recording, revision } } });
    return link(shoot) + (result.matchedCount ? "&status=recording-deleted" : "&status=conflict");
  }
  const requested = new Set(form.getAll("checked"));
  if (action === "shoot-action-save") {
    if (!manager || !recording) return null;
    if (!requested.has(blockReviewId)) return link(shoot, recording) + "&phase=action&status=blocks-required";
    const current = await (await shoots()).findOne({ _id: shoot });
    const row = current?.recordings.find(item => item.id === recording);
    if (!current || !row?.actionStartedAt || row.actionFinishedAt || current.closedAt) return null;
    const complete = recordingComplete(current, row);
    const checked = actionGroups.flatMap(group => group.items.map(([id]) => id)).filter(id => requested.has(id));
    const result = await (await shoots()).updateOne({
      _id: shoot, closedAt: { $exists: false },
      recordings: { $elemMatch: { id: recording, revision, actionStartedAt: { $type: "date" }, actionFinishedAt: { $exists: false } } },
    }, { $set: { "recordings.$.actionChecked": checked, ...(complete ? { "recordings.$.actionFinishedAt": new Date() } : {}) }, $inc: { "recordings.$.revision": 1 } });
    if (!result.matchedCount) return link(shoot, recording) + "&phase=action&status=conflict";
    return complete ? afterRecording(current, recording) : link(shoot, recording) + "&status=action-saved";
  }
  if (recording) {
    const collection = await shoots();
    const current = await collection.findOne({ _id: shoot });
    if (!current) return null;
    if (current.closedAt) return link(shoot, recording) + "&status=closed";
    const index = current.recordings.findIndex(row => row.id === recording);
    if (index < 0) return null;
    const row = current.recordings[index];
    if (row.actionFinishedAt) return link(shoot, recording);
    if (manager && row.actionStartedAt && !(row.type === "before-after" && row.actionChecked)) {
      return link(shoot, recording) + "&phase=action";
    }
    const items = applicableRecordingItems(current, row);
    const now = new Date();
    const startTime = row.actionStartedAt && row.startTime ? row.startTime : shootClock.format(now);
    const setupRequired = row.type === "before-after" && items.some(([id]) => id === "mark-camera-chair");

    if (setupRequired && !(row.name || name)) return link(shoot, recording) + "&status=name-required";
    const checked = items.map(([id]) => id).filter(id => requested.has(id));
    const startingBeforeAfter = setupRequired && !row.actionStartedAt;
    const requiredItems = startingBeforeAfter ? items.filter(([id]) => !id.startsWith("after-")) : items;
    if (!allChecked(requiredItems, checked)) return link(shoot, recording) + "&status=incomplete";
    if (!arrivalComplete(current) || current.recordings.slice(0, index).some(row => !recordingComplete(current, row) && !recordingDraft(row))) {
      return link(shoot, recording) + "&status=locked";
    }
    const result = await collection.updateOne({ _id: shoot, closedAt: { $exists: false }, "general.revision": current.general.revision, recordings: { $elemMatch: { id: recording, revision } } }, {
      $set: { "recordings.$.checked": checked, ...(!row.actionStartedAt ? { "recordings.$.actionStartedAt": now } : { "recordings.$.actionFinishedAt": now }), ...(recordingNeedsGeneral(current, row) ? { "recordings.$.generalRequired": true } : {}), "recordings.$.startTime": startTime, ...(requiresRecordingStart(current, row) ? { "recordings.$.startTimeRequired": true } : {}), ...(setupRequired ? { "recordings.$.setupRequired": true, "recordings.$.name": row.name || name } : {}) }, $inc: { "recordings.$.revision": 1 },
    });
    if (!result.matchedCount) return link(shoot, recording) + "&status=conflict";
    if (row.actionStartedAt) return afterRecording(current, recording);
    return link(shoot, recording) + (manager ? "&phase=action" : "&status=action-started");
  }
  const section = field(form, "section");
  if (section !== "arrival" && section !== "departure" && section !== "equipment") return null;
  const departure = section === "departure";
  const timeField = departure ? "departureTime" : "arrivalTime";
  const closedAt = new Date();
  const time = departure ? shootClock.format(closedAt) : field(form, timeField);
  const departureNote = departure ? field(form, "departureNote") : "";
  const lostMinutes = departure ? normalizeDigits(field(form, "lostMinutes")) : "";
  const lostTimeDetails = departure ? field(form, "lostTimeDetails") : "";
  if (!validTime(time) || departureNote.length > 2000 || lostTimeDetails.length > 2000
    || (lostMinutes && !/^\d{1,4}$/.test(lostMinutes))) return null;
  const collection = await shoots();
  const current = await collection.findOne({ _id: shoot });
  const equipmentStep = section === "equipment";
  const sectionUrl = link(shoot) + (section === "arrival" ? "" : "&checklist=" + section);
  if (current?.closedAt) return sectionUrl + "&status=closed";
  if (!current || current.general.revision !== revision) return sectionUrl + "&status=conflict";
  if (departure && !canLeave(current)) return sectionUrl + "&status=locked";
  if (section === "arrival" && current.equipmentRequired && !equipmentComplete(current)) return link(shoot) + "&checklist=equipment&status=locked";
  const own = new Set<string>((equipmentStep ? equipmentItems : departure ? applicableDepartureItems(current) : applicableArrivalItems(current)).map(([id]) => id));
  if ((!equipmentStep && !time) || [...own].some(id => !optionalEquipment.has(id) && !requested.has(id))) return sectionUrl + "&status=incomplete";
  const checked = current.general.checked.filter(id => !own.has(id));
  checked.push(...[...own].filter(id => requested.has(id)));
  const result = await collection.updateOne({
    _id: shoot, closedAt: { $exists: false }, "general.revision": revision,
    ...(departure ? { recordings: current.recordings } : {}),
  }, {
    $set: { "general.checked": checked, ...(!equipmentStep ? { [`general.${timeField}`]: time } : {}), ...(departure ? { closedAt, "general.departureNote": departureNote, "general.lostMinutes": lostMinutes === "" ? null : Number(lostMinutes), "general.lostTimeDetails": lostTimeDetails } : {}) },
    $inc: { "general.revision": 1 },
  });
  if (result.matchedCount && equipmentStep) return link(shoot) + "&status=saved";
  if (result.matchedCount && departure) return path + "&status=closed";
  if (result.matchedCount && !departure) {
    const next = firstBlockingRecording(current);
    return `${link(shoot, next?.id ?? "new")}&status=arrival-saved`;
  }
  return `${sectionUrl}&status=${result.matchedCount ? "saved" : "conflict"}`;
}
