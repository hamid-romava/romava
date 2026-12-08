import { randomBytes } from "node:crypto";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, RegistrationResponseJSON, WebAuthnCredential } from "@simplewebauthn/server";
import { createDashboardPassword, dashboardSetup, type DashboardSetup } from "./dashboard-password";
import { hash, normalize, reports, username } from "./report-auth";

export type DashboardPasskey = Omit<WebAuthnCredential, "publicKey"> & { publicKey: string };
export type DashboardActivation = { digest: string; expiresAt: Date };
type Audience = "team" | "client";

export async function issueDashboardActivation(accountId: string) {
  const collection = await dashboardSetup();
  const account = await collection.findOne({ _id: accountId });
  const configuredClient = Boolean(reports()[accountId.slice("client:".length)]) && accountId.startsWith("client:");
  if (account?.clientDeleted || !(configuredClient || account?.clientToken || account?.member)) return null;

  const token = randomBytes(32).toString("base64url");
  const activation = { digest: hash(token), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) };
  await collection.updateOne({ _id: accountId, clientDeleted: { $ne: true } }, {
    $set: { activation, updatedAt: new Date() }, $setOnInsert: { step: 0 },
  }, { upsert: configuredClient && !account });
  return token;
}

function activeInvite(token: string) {
  return { "activation.digest": hash(token), "activation.expiresAt": { $gt: new Date() }, clientDeleted: { $ne: true } };
}

export class ActivationInputError extends Error {}

function validateActivationProfile(account: DashboardSetup, name: string, phone: string) {
  const report = account._id.startsWith("client:") ? reports()[account._id.slice("client:".length)] : undefined;
  const configuredName = report ? username(report) : undefined;
  const expectedName = account.member?.name ?? account.clientLogin ?? configuredName;
  if (!expectedName || normalize(expectedName) !== normalize(name)) {
    throw new ActivationInputError("اسم و فامیل رو دقیقاً مثل اسم حساب در جدول مدیر وارد کن.");
  }
  if (!/^09[0-9]{9}$/.test(phone)) throw new ActivationInputError("شمارهٔ موبایل رو ۱۱ رقمی و با ۰۹ وارد کن.");
}

export async function activationProfile(token: string, name: string, phone: string) {
  const account = await (await dashboardSetup()).findOne(activeInvite(token));
  if (!account) return null;
  validateActivationProfile(account, name, phone);
  return account;
}

export async function registrationOptions(token: string, rpID: string, name: string, phone: string) {
  const account = await activationProfile(token, name, phone);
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

export async function registerPasskey(token: string, name: string, phone: string, response: RegistrationResponseJSON, challenge: string, origin: string) {
  const collection = await dashboardSetup();
  const account = await collection.findOne(activeInvite(token));
  if (!account) return null;
  validateActivationProfile(account, name, phone);
  const result = await verifyRegistrationResponse({
    response, expectedChallenge: challenge, expectedOrigin: origin,
    expectedRPID: new URL(origin).hostname, requireUserVerification: true,
  });
  if (!result.verified) return null;
  const credential = result.registrationInfo.credential;
  const password = await createDashboardPassword(randomBytes(32).toString("hex"));
  return collection.findOneAndUpdate({ _id: account._id, ...activeInvite(token) }, {
    $set: {
      passkey: { ...credential, publicKey: Buffer.from(credential.publicKey).toString("base64url") },
      activationPhone: phone, password, requirePasswordChange: false, updatedAt: new Date(),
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
  const prefix = audience === "team" ? /^team-member:/ : /^client:/;
  const account = await collection.findOne({ _id: prefix, "passkey.id": response.id, clientDeleted: { $ne: true } });
  const passkey = account?.passkey;
  if (!account || !passkey || !account.password) return null;
  const result = await verifyAuthenticationResponse({
    response, expectedChallenge: challenge, expectedOrigin: origin,
    expectedRPID: new URL(origin).hostname, requireUserVerification: true,
    credential: { ...passkey, publicKey: Buffer.from(passkey.publicKey, "base64url") },
  });
  if (!result.verified) return null;
  return collection.findOneAndUpdate({
    _id: account._id, "passkey.id": passkey.id, "passkey.counter": passkey.counter,
    "password.sessionKey": account.password.sessionKey, clientDeleted: { $ne: true },
  }, { $set: { "passkey.counter": result.authenticationInfo.newCounter,
    ...(account.restartTeamOnLogin && audience === "team" ? { teamStep: 0, restartTeamOnLogin: false } : {}),
  } }, { returnDocument: "after" });
}
