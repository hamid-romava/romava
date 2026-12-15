(() => {
  const form = document.querySelector("#device-login, [data-dashboard-login]");
  if (!form) return;
  const loginPassword = form.matches("[data-dashboard-login]") ? form.elements.password : null;
  const passwordChoice = form.querySelector("#password-choice");
  const passwordField = form.querySelector("#new-password-field");
  const newPassword = form.elements.newPassword;
  let usingPassword = false;
  passwordChoice?.addEventListener("click", () => {
    usingPassword = !usingPassword;
    passwordField.hidden = newPassword.disabled = !usingPassword;
    newPassword.required = usingPassword;
    button.textContent = usingPassword ? "ذخیره رمز و ادامه" : "ورود با اثر انگشت / Face ID";
    passwordChoice.textContent = usingPassword ? "ورود با اثر انگشت / Face ID" : "تعیین رمز";
    status.textContent = "";
    (usingPassword ? newPassword : button).focus();
  });
  const fields = form.querySelector("fieldset");
  const button = form.querySelector("[data-biometric-login]") || form.querySelector("button[type=submit], button:not([type])");
  const status = form.querySelector("[role=status]") || document.querySelector("[role=status]");
  const token = new URLSearchParams(location.hash.slice(1)).get("invite");
  const audience = new URLSearchParams(location.search).get("for") || form.dataset.dashboardLogin || "client";
  let profile;
  if (token) {
    fields.hidden = fields.disabled = false;
    document.querySelector("#access-title").textContent = "فعال‌سازی حساب روماوا";
    button.textContent = "ادامه";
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
  if (loginPassword) {
    const passwordFields = form.querySelector("[data-password-fields]");
    const toggle = form.querySelector("[data-password-toggle]");
    const back = form.querySelector("[data-login-back]");
    const showPassword = (show) => {
      button.hidden = toggle.hidden = show;
      back.hidden = !show;
      passwordFields.hidden = passwordFields.disabled = !show;
      toggle.setAttribute("aria-expanded", String(show));
    };
    button.hidden = toggle.hidden = false;
    loginPassword.required = true;
    showPassword(Boolean(form.querySelector("[role=alert]")));
    toggle.addEventListener("click", () => {
      showPassword(true);
      form.elements.username.focus();
    });
    back.addEventListener("click", () => {
      showPassword(false);
      toggle.focus();
    });
    button.addEventListener("click", startDeviceLogin);
  } else {
    form.addEventListener("submit", startDeviceLogin);
  }

  async function startDeviceLogin(event) {
    event.preventDefault();
    const collectingProfile = token && !profile;
    if (!collectingProfile && !usingPassword && (!window.PublicKeyCredential || !navigator.credentials)) {
      status.textContent = "برای ورود با اثر انگشت یا Face ID، صفحه رو مستقیم در Safari یا Chrome باز کن.";
      return;
    }
    button.disabled = true;
    status.textContent = "";
    try {
      if (collectingProfile) {
        const data = new FormData(form);
        const details = { name: data.get("name") };
        await send({ action: "profile", ...details });
        profile = details;
        fields.hidden = fields.disabled = true;
        document.querySelector("#access-title").textContent = "روش ورودت رو انتخاب کن";
        button.textContent = "ورود با اثر انگشت / Face ID";
        passwordChoice.hidden = false;
        button.focus();
        return;
      }
      if (usingPassword) {
        const result = await send({ action: "password", password: newPassword.value, ...profile });
        location.replace(result.destination);
        return;
      }
      const options = await send({ action: "options", ...profile });
      const credential = token
        ? await navigator.credentials.create({ publicKey: publicKeyOptions(options) })
        : await navigator.credentials.get({ publicKey: publicKeyOptions(options) });
      const result = await send({ action: "verify", response: credentialJSON(credential), ...profile });
      location.replace(result.destination);
    } catch (error) {
      status.textContent = error.name === "NotAllowedError" ? "گوشی تأیید ورود رو کامل نکرد. قفل صفحه رو چک کن و دوباره امتحان کن." : error.message;
    } finally { button.disabled = false; }
  }
})();
