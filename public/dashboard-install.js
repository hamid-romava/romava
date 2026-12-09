const install = document.querySelector("#dashboard-install");
const button = install.querySelector("button");
const instructions = install.querySelector("p");
const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent)
  || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const storageKey = "romava-app-installed:" + install.dataset.audience;
let installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
try { installed ||= localStorage.getItem(storageKey) === "1"; } catch {}

function showInstalled() {
  try { localStorage.setItem(storageKey, "1"); } catch {}
  if (install.hasAttribute("data-first-step")) {
    button.hidden = true;
    instructions.hidden = false;
    instructions.textContent = "اپ روماوا نصبه. می‌تونی ادامه بدی.";
  } else install.hidden = true;
}
if (installed) showInstalled();
let installPrompt;

if (!installed) {
  install.hidden = false;
  const firstStep = install.hasAttribute("data-first-step");
  if (firstStep) {
    button.textContent = "راهنمای نصب اپ";
    button.hidden = false;
    instructions.hidden = true;
  }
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
      return;
    }
    installPrompt = null;
    button.hidden = true;
    instructions.hidden = false;
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") showInstalled();
    } catch {
      instructions.hidden = false;
    }
  });
  window.addEventListener("appinstalled", showInstalled);
}
