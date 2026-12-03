/* ════════════════════════════════════════════════════════════════
   SPARKLAB KIDS — Service Worker
   ────────────────────────────────────────────────────────────────
   Guarda o site em cache para funcionar offline.
   👉 Sempre que alterares o conteúdo, sobe o número da versão:
      const CACHE_NAME = "sparklab-kids-v4";
   ════════════════════════════════════════════════════════════════ */

const CACHE_NAME = "sparklab-kids-v4";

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
  "./style.css",
  "./auth.css",
  "./script.js",
  "./auth.js",
  "./manifest.webmanifest",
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

/* Pedidos: navegação em rede com fallback para cache */
self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* Páginas: tenta a rede, senão usa a cache (offline) */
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
            .then((cached) => cached || caches.match("./index.html"))
        )
    );
    return;
  }

  /* Restantes ficheiros: cache primeiro, atualiza em segundo plano */
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || network;
    })
  );
});
