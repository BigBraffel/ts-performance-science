/* Offline-Unterstützung.
   Online: zuerst aus dem Netz (neuester Stand) und die Kopie im Speicher erneuern. Antwortet das Netz nicht innerhalb
   von 4 Sekunden (schlechter Empfang), kommt die gespeicherte Kopie; das Netz aktualisiert sie im Hintergrund weiter.
   Offline: aus dem Speicher.
   Zwei Speicher: APP (Programmdateien, mit jeder Version neu) und DATEN (Themen und Register, bleiben über Updates erhalten).
   Die Seite lässt alle Daten einmal täglich automatisch im Hintergrund speichern (Nachricht „alles-speichern“). */
const APP = "fs-app-v24";
const DATEN = "fs-daten";
const SHELL = ["./", "index.html", "css/style.css", "js/frueh.js", "js/grundlagen.js", "js/themen.js", "js/seiten.js", "js/werkzeuge.js", "js/diagramme.js", "js/app.js",
  "manifest.webmanifest", "icon-192.png", "icon-512.png", "logo-ts.png", "favicon-ts.png", "favicon.ico"];
const FONTS = ["fonts.googleapis.com", "fonts.gstatic.com"];
const speicherFuer = (url) => new URL(url, location.href).pathname.includes("/data/") ? DATEN : APP;

self.addEventListener("install", (e) => { e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== DATEN).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function ablegen(req, res) { if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(speicherFuer(req.url)).then(c => c.put(req, copy)); } return res; }
function ausSpeicher(req) {
  return caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === "navigate"
    ? caches.match("./").then(x => x || caches.match("index.html"))
    : new Response("", { status: 503, statusText: "Offline und nicht gespeichert" })));
}

self.addEventListener("fetch", (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET") return;
  /* Schriften: einmal laden, danach aus dem Speicher (auch offline in der richtigen Schrift) */
  if (FONTS.includes(u.hostname)) { e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => ablegen(req, res)))); return; }
  if (u.origin !== location.origin) return;
  const netz = (req.mode === "navigate" ? fetch(req) : fetch(req, { cache: "no-cache" })).then(res => ablegen(req, res));
  const langsam = new Promise(res => setTimeout(res, 4000)).then(() => caches.match(req, { ignoreSearch: true }));
  e.respondWith(Promise.race([netz, langsam]).then(r => r || netz).catch(() => ausSpeicher(req)));
  e.waitUntil(netz.catch(() => {}));
});

self.addEventListener("message", (e) => {
  if (e.data?.type !== "alles-speichern") return;
  e.waitUntil((async () => {
    let ok = 0;
    for (const url of e.data.urls) {
      try { const r = await fetch(url, { cache: "no-cache" }); if (r.ok) { await (await caches.open(speicherFuer(url))).put(url, r); ok++; } } catch (err) {}
    }
    e.source.postMessage({ type: "gespeichert", ok, total: e.data.urls.length });
  })());
});
