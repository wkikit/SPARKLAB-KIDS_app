/* ════════════════════════════════════════════════════════════════
   SPARKLAB KIDS — Service Worker
   ────────────────────────────────────────────────────────────────
   Guarda o site em cache para funcionar offline.

   👉 Sempre que alterares o conteúdo, sobe a versão:
      const CACHE_VERSION = "v8";
   ════════════════════════════════════════════════════════════════ */

const CACHE_VERSION = "v8";
const CACHE_NAME = "sparklab-kids-" + CACHE_VERSION;

const OFFLINE_URL = "./offline.html";

/* Ficheiros essenciais da app (app shell) */
const APP_SHELL = [
  "./",
  "./index.html",
  "./hub.html",
  "./login.html",
  "./registo.html",
  "./tutoriais.html",
  "./componentes.html",
  "./manual.html",
  "./perfil.html",
  "./definicoes.html",
  "./offline.html",
  "./style.css",
  "./auth.css",
  "./script.js",
  "./auth.js",
  "./manifest.webmanifest",
  "./icons/logo.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon-180.png",
  "./icons/favicon-32.png"
];

/* Instalação: guarda os ficheiros essenciais */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

/* Ativação: apaga caches antigas */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

/* Permite à página pedir a ativação imediata de uma nova versão */
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

/* Devolve a página offline (ou a home) quando não há rede nem cache */
function offlineFallback() {
  return caches
    .match(OFFLINE_URL)
    .then((cached) => cached || caches.match("./index.html"));
}

/* Pedidos */
self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  /* Ignora outros domínios (ex.: Google Fonts) e extensões */
  if (url.origin !== self.location.origin) return;

  /* Páginas: tenta a rede, senão usa a cache e por fim a página offline */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || offlineFallback())
        )
    );
    return;
  }

  /* Restantes ficheiros: cache primeiro, atualiza em segundo plano */
  event.respondWith(
    caches
      .match(request)
      .then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === "basic") {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || network;
      })
      .then(
        (response) =>
          response ||
          new Response("", { status: 504, statusText: "Sem ligação" })
      )
  );
});
