/* ════════════════════════════════════════════════════════════════
   SPARKLAB KIDS — script principal
   ────────────────────────────────────────────────────────────────
   👉 Para ligar o botão APP, cola o link entre as aspas abaixo.
      Exemplo:
      const APP_URL = "https://play.google.com/store/apps/details?id=...";
   ════════════════════════════════════════════════════════════════ */

const APP_URL = "";

/* ── Aviso (toast) ─────────────────────────────────────────── */

const toast = document.getElementById("toast");
let toastTimer = null;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("toast--visible");

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("toast--visible");
  }, 3200);
}

/* ── Botão APP ─────────────────────────────────────────────── */

const appCard = document.getElementById("app-card");

if (appCard) {
  const url = APP_URL.trim();

  if (url !== "") {
    appCard.href = url;
  }

  appCard.addEventListener("click", (event) => {
    if (APP_URL.trim() === "") {
      event.preventDefault();
      showToast("O link da APP estará disponível em breve 🔗");
    }
  });
}

/* ── Ano automático no rodapé ──────────────────────────────── */

const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* ── PWA: botão "Instalar a app" (Android / Chrome) ────────── */

const installBtn = document.getElementById("install-btn");
let deferredPrompt = null;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  if (installBtn) installBtn.hidden = false;
});

if (installBtn) {
  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;

    if (choice.outcome === "accepted") {
      installBtn.hidden = true;
    }
    deferredPrompt = null;
  });
}

window.addEventListener("appinstalled", () => {
  if (installBtn) installBtn.hidden = true;
  deferredPrompt = null;
  showToast("App instalada! 🎉");
});

/* ── iOS: instruções "Adicionar ao Ecrã Principal" ─────────── */

const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone =
  window.matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true;

if (isIOS && !isStandalone) {
  const iosHint = document.getElementById("ios-hint");
  if (iosHint) iosHint.hidden = false;
}

/* ── Service Worker (funcionar offline) ────────────────────── */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("sw.js")
      .catch((error) => console.warn("Service worker não registado:", error));
  });
}
