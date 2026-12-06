import { randomBytes } from "node:crypto";
import { createDashboardPassword, dashboardSetup } from "./dashboard-password";
import { hash, normalize, reports, username } from "./report-auth";

export async function listClientAccounts() {
  const configured = Object.values(reports()).map(report => ({ name: username(report), managed: false }));
  const managed = await (await dashboardSetup()).find(
    { clientLogin: { $type: "string" } },
    { projection: { _id: 0, clientLogin: 1 } },
  ).toArray();
  return [...configured, ...managed.flatMap(row => row.clientLogin ? [{ name: row.clientLogin, managed: true }] : [])]
    .sort((a, b) => a.name.localeCompare(b.name, "fa"));
}

export async function createClientAccount(fullName: string, temporaryPassword: string) {
  const name = normalize(fullName);
  if (name.length > 100 || !name.includes(" ") || temporaryPassword.length < 8 || temporaryPassword.length > 256 ||
      Object.values(reports()).some(report => username(report) === name)) return false;
  const collection = await dashboardSetup();
  await collection.createIndex({ clientLogin: 1 }, { unique: true, partialFilterExpression: { clientLogin: { $type: "string" } } });
  const token = randomBytes(24).toString("hex");
  const password = await createDashboardPassword(temporaryPassword);
  try {
    await collection.insertOne({
      _id: "client:" + hash(token), clientLogin: name, clientToken: token, password, step: 0,
      requirePasswordChange: true, updatedAt: new Date(),
    });
    return true;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) return false;
    throw error;
  }
}
