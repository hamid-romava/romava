import { randomBytes } from "node:crypto";
import { createDashboardPassword, dashboardSetup, type ClientAccess } from "./dashboard-password";
import { onboardingComplete } from "./onboarding";
import { hash, normalize, reports, username } from "./report-auth";

export async function listClientAccounts(includeProfile = false) {
  const configured = Object.values(reports()).map(report => ({ id: "client:" + hash(report.token), name: username(report), managed: false }));
  const rows = await (await dashboardSetup()).find(
    { $or: [{ _id: { $in: configured.map(client => client.id) } }, { clientLogin: { $type: "string" } }] },
    { projection: { clientProfile: 1, clientToken: 1, "passkey.id": 1, _id: 1, clientLogin: 1, clientDeleted: 1, step: 1, demoStep: 1, clientAccess: 1, lastClientVisitAt: 1, requirePasswordChange: 1, "password.sessionKey": 1 } },
  ).toArray();
  const deleted = new Set(rows.filter(row => row.clientDeleted).map(row => row._id));
  const managed = rows.flatMap(row => row.clientLogin && !row.clientDeleted
    ? [{ id: row._id, name: row.clientLogin, managed: true }] : []);
  const accounts = new Map(rows.map(row => [row._id, row]));
  const profiles = new Map(rows.map(row => [row._id,row.clientProfile]));
  const progress = new Map(rows.map(row => [row._id, onboardingComplete("client", row)]));
  return [...configured.filter(client => !deleted.has(client.id)), ...managed]
    .map(client => ({ ...client, profile: includeProfile ? profiles.get(client.id) : undefined, onboardingDone: progress.get(client.id) ?? false, access: accounts.get(client.id)?.clientAccess ?? "full", lastVisit: accounts.get(client.id)?.lastClientVisitAt }))
    .sort((a, b) => a.name.localeCompare(b.name, "fa"));
}

export async function createClientAccount(fullName: string, temporaryPassword: string, clientAccess: ClientAccess = "full") {
  const name = normalize(fullName);
  if (name.length > 100 || !name.includes(" ") || temporaryPassword.length < 8 || temporaryPassword.length > 256 ||
      Object.values(reports()).some(report => username(report) === name)) return false;
  const collection = await dashboardSetup();
  await collection.createIndex({ clientLogin: 1 }, { unique: true, partialFilterExpression: { clientLogin: { $type: "string" } } });
  const token = randomBytes(24).toString("hex");
  const password = await createDashboardPassword(temporaryPassword);
  try {
    await collection.insertOne({
      _id: "client:" + hash(token), clientLogin: name, clientToken: token, password, step: 0, clientAccess,
      requirePasswordChange: true, updatedAt: new Date(),
    });
    return true;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) return false;
    throw error;
  }
}

export async function manageClientAccount(id: string, temporaryPassword: string | null) {
  if (!/^client:[a-f0-9]{64}$/.test(id)) return "not-found";
  if (temporaryPassword !== null && (temporaryPassword.trim().length < 8 || temporaryPassword.length > 256)) return "invalid";
  const configured = Object.hasOwn(reports(), id.slice("client:".length));
  const collection = await dashboardSetup();
  const existing = await collection.findOne({ _id: id });
  if (existing?.clientDeleted || (!configured && !existing?.clientLogin)) return "not-found";
  const updatedAt = new Date();
  const update = temporaryPassword === null
    ? { $set: { clientDeleted: true, updatedAt }, $unset: { clientLogin: "", clientToken: "", password: "" } as const }
    : { $set: { password: await createDashboardPassword(temporaryPassword), requirePasswordChange: true, updatedAt } };
  const result = await collection.updateOne(
    { _id: id, clientDeleted: { $ne: true } },
    { ...update, $setOnInsert: { step: 0 } },
    { upsert: configured && !existing },
  );
  if (!result.matchedCount && !result.upsertedCount) return "not-found";
  return temporaryPassword === null ? "deleted" : "password-reset";
}


export async function setClientAccess(id: string, access: ClientAccess) {
  if (!/^client:[a-f0-9]{64}$/.test(id)) return false;
  const configured = Object.hasOwn(reports(), id.slice("client:".length));
  const collection = await dashboardSetup();
  const existing = await collection.findOne({ _id: id });
  if (existing?.clientDeleted || (!configured && !existing?.clientLogin)) return false;
  const result = await collection.updateOne({ _id: id, clientDeleted: { $ne: true } }, {
    $set: { clientAccess: access, updatedAt: new Date() },
    $setOnInsert: { step: 0 },
  }, { upsert: configured && !existing });
  return Boolean(result.matchedCount || result.upsertedCount);
}
