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
  done: boolean;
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
  const final = {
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
