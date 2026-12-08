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
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!window.PublicKeyCredential?.parseCreationOptionsFromJSON ||
        !window.PublicKeyCredential?.parseRequestOptionsFromJSON) {
      status.textContent = "برای ورود با گوشی، صفحه رو در نسخهٔ به‌روز Safari یا Chrome باز کن.";
      return;
    }
    button.disabled = true;
    status.textContent = "";
    try {
      const options = await send({ action: "options" });
      const credential = token
        ? await navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options) })
        : await navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options) });
      const data = new FormData(form);
      const phone = String(data.get("phone") ?? "").replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) - (digit >= "۰" ? 1776 : 1632))).replace(/[\s-]/g, "");
      const result = await send({ action: "verify", response: credential.toJSON(), name: data.get("name"), phone });
      location.replace(result.destination);
    } catch (error) {
      status.textContent = error.name === "NotAllowedError" ? "درخواست لغو شد. دوباره امتحان کن." : error.message;
    } finally { button.disabled = false; }
  });
})();
