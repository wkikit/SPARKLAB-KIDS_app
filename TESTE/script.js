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

/* ── PWA: botão "Instalar a app" ───────────────────────────── */

/* Se a página não tiver botão próprio, cria um flutuante */
function createInstallButton() {
  const existing = document.getElementById("install-btn");
  if (existing) return existing;

  const button = document.createElement("button");
  button.id = "install-btn";
  button.type = "button";
  button.className = "install-btn install-btn--floating";
  button.textContent = "⬇ Instalar a app";
  button.setAttribute("aria-label", "Instalar a app SPARKLAB KIDS");
  button.hidden = true;
  document.body.appendChild(button);
  return button;
}

const installBtn = createInstallButton();
let deferredPrompt = null;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  if (installBtn) installBtn.hidden = false;
});

if (installBtn) {
  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) {
      showToast("Abre o menu do browser e escolhe “Instalar app”.");
      return;
    }

    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;

    if (choice.outcome === "accepted") {
      installBtn.hidden = true;
    }
    deferredPrompt = null;
  });
}

window.addEventListener("appinstalled", () => {
  if (installBtn) {
    installBtn.hidden = true;
    if (installBtn.classList.contains("install-btn--floating")) {
      installBtn.remove();
    }
  }
  deferredPrompt = null;
  showToast("App instalada! 🎉");
});

/* ── iOS: instruções "Adicionar ao Ecrã Principal" ─────────── */

const isIOS =
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone =
  window.matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true;

if (isIOS && !isStandalone) {
  const iosHint = document.getElementById("ios-hint");

  if (iosHint) {
    iosHint.hidden = false;
  } else if (!sessionStorage.getItem("sparklab.iosHintSeen")) {
    sessionStorage.setItem("sparklab.iosHintSeen", "1");
    showToast("No iPhone: Partilhar → Adicionar ao Ecrã Principal 📲");
  }
}

/* ── Service Worker (instalar + funcionar offline) ─────────── */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .then((registration) => {
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return;

          worker.addEventListener("statechange", () => {
            if (
              worker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              showToast("Nova versão disponível. Recarrega para atualizar 🔄");
            }
          });
        });
      })
      .catch((error) => console.warn("Service worker não registado:", error));
  });
}
