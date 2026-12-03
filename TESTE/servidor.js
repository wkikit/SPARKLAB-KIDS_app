/* ════════════════════════════════════════════════════════════════
   SPARKLAB KIDS — servidor local para testar a PWA
   ────────────────────────────────────────────────────────────────
   Não precisas de instalar nada: basta ter o Node.js.

   Como usar (PowerShell, dentro desta pasta):

       node servidor.js olaaa

   Depois abre no browser:

       http://localhost:8000

   Para parar: Ctrl + C
   ════════════════════════════════════════════════════════════════ */

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

const root = __dirname;
const port = Number(process.argv[2] || 8000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

const server = http.createServer((req, res) => {
  let pathname = decodeURIComponent(req.url.split("?")[0]);

  if (pathname.endsWith("/")) pathname += "index.html";

  const file = path.join(root, pathname);

  /* Segurança: não sair da pasta do projeto */
  if (!file.startsWith(root)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("403 — acesso negado");
    return;
  }

  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 — ficheiro não encontrado: " + pathname);
      return;
    }

    res.writeHead(200, {
      "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(data);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log("");
  console.log("  SPARKLAB KIDS — servidor local");
  console.log("");
  console.log("  Computador:  http://localhost:" + port);

  Object.values(os.networkInterfaces())
    .flat()
    .filter((address) => address && address.family === "IPv4" && !address.internal)
    .forEach((address) => {
      console.log("  Telemóvel:   http://" + address.address + ":" + port + "  (mesma rede Wi-Fi)");
    });

  console.log("");
  console.log("  Nota: no telemóvel, a instalação da PWA precisa de HTTPS.");
  console.log("  Ctrl + C para parar.");
  console.log("");
});
