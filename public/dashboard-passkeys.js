(() => {
  const form = document.querySelector("#device-login");
  const fields = form.querySelector("fieldset");
  const button = form.querySelector("button");
  const status = document.querySelector("[role=status]");
  const token = new URLSearchParams(location.hash.slice(1)).get("invite");
  const audience = new URLSearchParams(location.search).get("for") || "client";
  if (token) {
    fields.hidden = fields.disabled = false;
    document.querySelector("#access-title").textContent = "فعال‌سازی حساب روماوا";
    button.textContent = "فعال‌کردن ورود با گوشی";
  }
  async function send(body) {
    const response = await fetch("/access", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, audience, token }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    return result;
  }
  function decode(value) {
    return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0));
  }
  function encode(value) {
    return btoa(Array.from(new Uint8Array(value), byte => String.fromCharCode(byte)).join(""))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function publicKeyOptions(options) {
    const nativeParser = token ? PublicKeyCredential.parseCreationOptionsFromJSON
      : PublicKeyCredential.parseRequestOptionsFromJSON;
    if (nativeParser) return nativeParser.call(PublicKeyCredential, options);
    const publicKey = { ...options, challenge: decode(options.challenge) };
    if (options.user) publicKey.user = { ...options.user, id: decode(options.user.id) };
    for (const field of ["allowCredentials", "excludeCredentials"]) {
      if (options[field]) publicKey[field] = options[field].map(item => ({ ...item, id: decode(item.id) }));
    }
    return publicKey;
  }
  function credentialJSON(credential) {
    if (credential.toJSON) return credential.toJSON();
    const source = credential.response;
    const response = { clientDataJSON: encode(source.clientDataJSON) };
    for (const field of ["attestationObject", "authenticatorData", "signature", "userHandle"]) {
      if (source[field]) response[field] = encode(source[field]);
    }
    if (source.getTransports) response.transports = source.getTransports();
    return { id: credential.id, rawId: encode(credential.rawId), type: credential.type,
      authenticatorAttachment: credential.authenticatorAttachment ?? undefined,
      clientExtensionResults: credential.getClientExtensionResults(), response };
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!window.PublicKeyCredential || !navigator.credentials) {
      status.textContent = "برای ورود با گوشی، صفحه رو در نسخهٔ به‌روز Safari یا Chrome باز کن.";
      return;
    }
    button.disabled = true;
    status.textContent = "";
    try {
      const data = new FormData(form);
      const phone = String(data.get("phone") ?? "").replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) - (digit >= "۰" ? 1776 : 1632))).replace(/[\s-]/g, "");
      const options = await send({ action: "options", name: data.get("name"), phone });
      const credential = token
        ? await navigator.credentials.create({ publicKey: publicKeyOptions(options) })
        : await navigator.credentials.get({ publicKey: publicKeyOptions(options) });
      const result = await send({ action: "verify", response: credentialJSON(credential), name: data.get("name"), phone });
      location.replace(result.destination);
    } catch (error) {
      status.textContent = error.name === "NotAllowedError" ? "گوشی تأیید ورود رو کامل نکرد. قفل صفحه رو چک کن و دوباره امتحان کن." : error.message;
    } finally { button.disabled = false; }
  });
})();
