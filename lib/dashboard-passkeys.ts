import { randomBytes } from "node:crypto";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, RegistrationResponseJSON, WebAuthnCredential } from "@simplewebauthn/server";
import { createDashboardPassword, dashboardSetup, type DashboardSetup } from "./dashboard-password";
import { teamPasswordHash } from "./team-auth";
import { hash, normalize, reports, username } from "./report-auth";

export type DashboardPasskey = Omit<WebAuthnCredential, "publicKey"> & { publicKey: string };
const hour = 60 * 60 * 1000;
const activationLifetimeHours = 72;

export type DashboardActivation = { digest: string; expiresAt: Date; lifetimeHours?: 72 };
type Audience = "team" | "client";

export async function issueDashboardActivation(accountId: string) {
  const collection = await dashboardSetup();
  const account = await collection.findOne({ _id: accountId });
  const configuredClient = Boolean(reports()[accountId.slice("client:".length)]) && accountId.startsWith("client:");
  const manager = accountId === "team:manager" && Boolean(teamPasswordHash("manager"));
  if (account?.clientDeleted || !(manager || configuredClient || account?.clientToken || account?.member)) return null;

  const token = randomBytes(32).toString("base64url");
  const activation: DashboardActivation = {
    digest: hash(token),
    expiresAt: new Date(Date.now() + activationLifetimeHours * hour),
    lifetimeHours: activationLifetimeHours,
  };
  await collection.updateOne({ _id: accountId, clientDeleted: { $ne: true } }, {
    $set: { activation, updatedAt: new Date() }, $setOnInsert: { step: 0 },
  }, { upsert: (manager || configuredClient) && !account });
  return token;
}

function activeInvite(token: string) {
  const now = Date.now();
  return {
    "activation.digest": hash(token),
    clientDeleted: { $ne: true },
    $or: [
      { "activation.expiresAt": { $gt: new Date(now) } },
      // Older links stored their 24-hour expiration without a lifetime marker.
      { "activation.lifetimeHours": { $exists: false },
        "activation.expiresAt": { $gt: new Date(now - (activationLifetimeHours - 24) * hour) } },
    ],
  };
}

export class ActivationInputError extends Error {}

function validateActivationProfile(account: DashboardSetup, name: string) {
  const report = account._id.startsWith("client:") ? reports()[account._id.slice("client:".length)] : undefined;
  const configuredName = report ? username(report) : undefined;
  const expectedName = account._id === "team:manager" ? "روماوا" : account.member?.name ?? account.clientLogin ?? configuredName;
  if (!expectedName || normalize(expectedName) !== normalize(name)) {
    throw new ActivationInputError("اسم و فامیل رو دقیقاً مثل اسم حساب در جدول مدیر وارد کن.");
  }
}

export async function activationProfile(token: string, name: string) {
  const account = await (await dashboardSetup()).findOne(activeInvite(token));
  if (!account) return null;
  validateActivationProfile(account, name);
  return account;
}

export async function activateWithPassword(token: string, name: string, password: unknown) {
  if (typeof password !== "string" || password.trim().length < 8 || password.length > 256 ||
      !/\p{L}/u.test(password) || !/\p{Nd}/u.test(password)) {
    throw new ActivationInputError("رمز باید حداقل ۸ نویسه و ترکیبی از حرف و عدد باشه.");
  }
  const account = await activationProfile(token, name);
  if (!account) return null;
  const credential = await createDashboardPassword(password);
  return (await dashboardSetup()).findOneAndUpdate({ _id: account._id, ...activeInvite(token) }, {
    $set: { password: credential, requirePasswordChange: false, updatedAt: new Date() },
    $unset: { activation: "" },
  }, { returnDocument: "after" });
}

export async function registrationOptions(token: string, rpID: string, name: string) {
  const account = await activationProfile(token, name);
  if (!account) return null;
  return generateRegistrationOptions({
    rpName: "Romava", rpID, userID: Buffer.from(hash(account._id), "hex"),
    userName: account._id,
    userDisplayName: account.member?.name ?? account.clientLogin ?? "روماوا",
    attestationType: "none",
    preferredAuthenticatorType: "localDevice",
    authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "required", userVerification: "required" },
  });
}

export async function registerPasskey(token: string, name: string, response: RegistrationResponseJSON, challenge: string, origin: string) {
  const collection = await dashboardSetup();
  const account = await collection.findOne(activeInvite(token));
  if (!account) return null;
  validateActivationProfile(account, name);
  const result = await verifyRegistrationResponse({
    response, expectedChallenge: challenge, expectedOrigin: origin,
    expectedRPID: new URL(origin).hostname, requireUserVerification: true,
  });
  if (!result.verified) return null;
  const credential = result.registrationInfo.credential;
  const manager = account._id === "team:manager";
  const password = manager ? undefined : await createDashboardPassword(randomBytes(32).toString("hex"));
  return collection.findOneAndUpdate({ _id: account._id, ...activeInvite(token) }, {
    $set: {
      passkey: { ...credential, publicKey: Buffer.from(credential.publicKey).toString("base64url") },
      ...(password ? { password, requirePasswordChange: false } : {}), updatedAt: new Date(),
    },
    $unset: { activation: "" },
  }, { returnDocument: "after" });
}

export async function authenticationOptions(rpID: string) {
  const options = await generateAuthenticationOptions({ rpID, userVerification: "required" });
  return { ...options, hints: ["client-device"] };
}

export async function authenticatePasskey(audience: Audience, response: AuthenticationResponseJSON, challenge: string, origin: string) {
  const collection = await dashboardSetup();
  const prefix = audience === "team" ? /^(team-member:|team:manager$)/ : /^client:/;
  const account = await collection.findOne({ _id: prefix, "passkey.id": response.id, clientDeleted: { $ne: true } });
  const passkey = account?.passkey;
  if (!account || !passkey || (!account.password && account._id !== "team:manager")) return null;
  const result = await verifyAuthenticationResponse({
    response, expectedChallenge: challenge, expectedOrigin: origin,
    expectedRPID: new URL(origin).hostname, requireUserVerification: true,
    credential: { ...passkey, publicKey: Buffer.from(passkey.publicKey, "base64url") },
  });
  if (!result.verified) return null;
  return collection.findOneAndUpdate({
    _id: account._id, "passkey.id": passkey.id, "passkey.counter": passkey.counter,
    "passkey.publicKey": passkey.publicKey,
    "password.sessionKey": account.password?.sessionKey ?? { $exists: false }, clientDeleted: { $ne: true },
  }, { $set: { "passkey.counter": result.authenticationInfo.newCounter,
    ...(account.restartTeamOnLogin && audience === "team" ? { teamStep: 0, restartTeamOnLogin: false } : {}),
  } }, { returnDocument: "after" });
}
