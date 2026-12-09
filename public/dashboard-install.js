const install = document.querySelector("#dashboard-install");
const button = install.querySelector("button");
const instructions = install.querySelector("p");
const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent)
  || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const storageKey = "romava-app-installed:" + install.dataset.audience;
let installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
try { installed ||= localStorage.getItem(storageKey) === "1"; } catch {}

const firstStep = install.hasAttribute("data-first-step");
const setupForm = firstStep ? document.querySelector("#setup-form") : null;

function showInstalled() {
  if (installed && install.hidden) return;
  installed = true;
  try { localStorage.setItem(storageKey, "1"); } catch {}
  install.hidden = true;
  setupForm?.requestSubmit();
}
if (installed) showInstalled();
let installPrompt;

if (!installed) {
  install.hidden = false;
  if (firstStep) instructions.hidden = true;
  if (!appleMobile) {
    instructions.textContent = "از منوی سه‌نقطهٔ Chrome، «افزودن به صفحهٔ اصلی» یا «نصب برنامه» رو انتخاب کن.";
  }
  if (appleMobile) {
    instructions.textContent = "از منوی اشتراک‌گذاری مرورگر، «Add to Home Screen» و بعد «Add» رو بزن.";
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    button.textContent = "نصب اپ روماوا";
    button.hidden = false;
    instructions.hidden = true;
  });
  button.addEventListener("click", async () => {
    const prompt = installPrompt;
    if (!prompt) {
      instructions.hidden = false;
      button.hidden = true;
      if (setupForm) setupForm.hidden = false;
      return;
    }
    installPrompt = null;
    button.hidden = true;
    instructions.hidden = false;
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") { showInstalled(); return; }
    } catch {}
    button.hidden = false;
    if (setupForm) setupForm.hidden = false;
  });
  window.addEventListener("appinstalled", showInstalled);
}
