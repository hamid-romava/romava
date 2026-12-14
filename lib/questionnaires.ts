import { randomBytes } from "node:crypto";
import { ObjectId, type MongoClient } from "mongodb";
import { dashboardSetup } from "./dashboard-password";

export type Question = { placeholder?: string; type?: "text" | "single" | "multiple"; label: string; options: string[] };
export type Survey = { _id: string; clientId: string; owner?: string; group: string; revision: number; questions: Question[] };
type Submission = { _id: ObjectId; token: string; requestId: string; revision: number; created: Date; answers: { label: string; value: string | string[] }[] };

export const abdiTemplate = [
  "کدوم یکی از عمل های زیر رو میخوای انجام بدی ؟ | فیلر | بوتاکس | زاویه فک",
  "چی باعث شد در نهایت تصمیم بگیری این کار رو انجام بدی؟",
  "اگر این تغییر رو انجام نمی‌دادی، چه چیزی در وضعیت فعلی برات حل‌نشده باقی میموند و مدام میرفت روی مخت ؟",
  "قبل از تصمیم نهایی، چه حرف ها/چیزهایی باعث میشد مردد بشی یا تصمیم رو عقب بندازی؟",
  "اوایل و زمانی که مردد بودی چه تصوری از این کار یا نتیجه‌اش داشتی؟",
  "چطور با دکتر اشنا شدی ؟ | اینستا | دوستان / آشنایان | سایت های نوبت دهی ( پذیرش ۲۴ و ... )",
].join("\n");

export function parseQuestions(source: string): Question[] | null {
  const lines = source.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!lines.length || lines.length > 30) return null;
  const questions = lines.map(line => {
    const [label, ...options] = line.split("|").map(part => part.trim());
    return { label, options };
  });
  return questions.every(q => q.label && q.label.length <= 400 && q.options.length !== 1 && q.options.length <= 20 &&
    q.options.every(o => o && o.length <= 120) && new Set(q.options).size === q.options.length) ? questions : null;
}

export function editorQuestions(form: FormData): Question[] | null {
  const keys = form.getAll("questionKey");
  if (!keys.length || keys.length > 30 || new Set(keys).size !== keys.length) return null;
  const questions: Question[] = [];
  for (const key of keys) {
    if (typeof key !== "string" || !/^\d+$/.test(key)) return null;
    const label = String(form.get("label-" + key) ?? "").trim();
    const type = form.get("type-" + key);
    if (!label || label.length > 400 || (type !== "text" && type !== "single" && type !== "multiple")) return null;
    const options = type === "text" ? [] : form.getAll("option-" + key).map(o => String(o).trim());
    if (type !== "text" && (options.length < 2 || options.length > 20 || options.some(o => !o || o.length > 120) || new Set(options).size !== options.length)) return null;
    const placeholder = type === "text" ? String(form.get("placeholder-" + key) ?? "").trim() : "";
    if (placeholder.length > 400) return null;
    questions.push({type,label,options,...(placeholder ? {placeholder} : {})});
  }
  return questions;
}

async function collections() {
  const { default: connection } = await import("@/lib/mongodb") as { default: Promise<MongoClient> | null };
  if (!connection) throw Error("Storage unavailable");
  const db = (await connection).db("mydb");
  return { forms: db.collection<Survey>("client_questionnaires"), responses: db.collection<Submission>("client_questionnaire_responses") };
}

export async function listForms(clientId: string) {
  return (await collections()).forms.find({ clientId }).sort({group:1}).toArray();
}

export async function saveForm(clientId: string, group: string, questions: Question[], token: string, revision: number) {
  const { forms } = await collections();
  await forms.createIndex({clientId:1,group:1}, {unique:true});
  try {
    if (token) return (await forms.updateOne({_id:token, clientId, revision}, {$set:{group,questions},$inc:{revision:1}})).matchedCount ? token : null;
    if (await forms.findOne({clientId},{projection:{_id:1}})) return null;
    await forms.createIndex({owner:1},{unique:true,partialFilterExpression:{owner:{$type:"string"}}});
    const id = randomBytes(24).toString("hex");
    await forms.insertOne({_id:id,clientId,owner:clientId,group,revision:1,questions});
    return id;
  } catch (e) {
    if ((e as {code?:number}).code === 11000) return null;
    throw e;
  }
}

export const gameQuestions = [
  "اگه دور از جونم یه حیوون بودم، چی بودم و چرا؟",
  "اگه یه عنصر از طبیعت بودم، چی بودم و چرا؟",
  "اگه نوشیدنی یا غذا بودم، چی بودم و چرا؟",
  "اگه آهنگ بودم، کدوم آهنگ بودم و چرا؟",
].map(label => ({ label, options: [] }));

export async function publicForm(token: string) {
  if (!/^[0-9a-f]{48}$/.test(token)) return null;
  const form = await (await collections()).forms.findOne({_id:token});
  if (!form) {
    const owner = await (await dashboardSetup()).findOne(
      { analogyToken: token, clientDeleted: { $ne: true } }, { projection: { _id: 1 } },
    );
    return owner ? { _id: token, clientId: owner._id, group: "بازی تشبیه", revision: 1, questions: gameQuestions as Question[] } : null;
  }
  if (await (await dashboardSetup()).findOne({_id:form.clientId,clientDeleted:true}, {projection:{_id:1}})) return null;
  return form;
}

export function normalizeAnswers(questions: Question[], input: unknown): Submission["answers"] | null {
  if (!Array.isArray(input) || input.length !== questions.length) return null;
  const answers: Submission["answers"] = [];
  for (const [i,q] of questions.entries()) {
    const value = input[i];
    if (q.options.length) {
      if (q.type === "single" && (!Array.isArray(value) || value.length !== 1)) return null;
      if (!Array.isArray(value) || !value.length || value.length > q.options.length || new Set(value).size !== value.length || !value.every(v => q.options.includes(v))) return null;
      answers.push({label:q.label,value:q.options.filter(o=>value.includes(o))});
    } else {
      if (typeof value !== "string" || !value.trim() || value.length > 2000) return null;
      answers.push({label:q.label,value:value.trim()});
    }
  }
  return answers;
}

export async function submitForm(form: Survey, data: {requestId?: unknown; revision?: unknown; answers?: unknown}) {
  if (typeof data.requestId !== "string" || !/^[0-9a-f-]{36}$/i.test(data.requestId)) return 422;
  const {responses} = await collections();
  const key = {token:form._id,requestId:data.requestId};
  if (await responses.findOne(key,{projection:{_id:1}})) return 200;
  if (data.revision !== form.revision) return 409;
  const answers = normalizeAnswers(form.questions,data.answers);
  if (!answers) return 422;
  await responses.createIndex({token:1,requestId:1},{unique:true});
  try {
    await responses.insertOne({...key,_id:new ObjectId(),revision:form.revision,created:new Date(),answers});
    return 201;
  } catch(e) {
    if ((e as {code?:number}).code === 11000) return 200;
    throw e;
  }
}

export async function responsePage(token: string, before: string) {
  const { responses } = await collections();
  return responses.find({token,...(/^[a-f0-9]{24}$/.test(before) ? {_id:{$lt:new ObjectId(before)}} : {})}).sort({_id:-1}).limit(21).toArray();
}
