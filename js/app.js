/* App (PWA, Offline) und Start der Seite – muss als letzte Datei geladen werden */
const PWA = "serviceWorker" in navigator && (location.hostname.endsWith("github.io") || location.hostname === "localhost");
/* Läuft die Seite als installierte App? Dann braucht es keinen Installieren-Knopf. */
const SPEICHER_V = 2; /* hochzählen, wenn sich der Speicheraufbau in sw.js ändert: dann wird sofort neu gespeichert */
const STANDALONE = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let installEvt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; });
const appText = () => { const o = offlineInfo(); return o ? `Offline verfügbar, Stand ${new Date(o.datum).toLocaleDateString("de-DE")}; wird mit Internet täglich automatisch aktualisiert.` : "Alle Themen werden beim ersten Besuch mit Internet automatisch auf dem Gerät gespeichert."; };
function offlineInfo() { try { return JSON.parse(localStorage.getItem("fs-offline") || "null"); } catch (e) { return null; } }
function speichernAlles() {
  const urls = ["./", "index.html", "css/style.css", "css/fonts.css", "js/frueh.js", "js/grundlagen.js", "js/themen.js", "js/seiten.js", "js/werkzeuge.js", "js/training.js", "js/coach.js", "js/sync.js", "js/diagramme.js", "js/app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "logo-ts.png", "data/mythen.json", "data/wechselwirkungen.json", "data/konsens.json", "data/fokus.json", "data/coach.json", ...AVAILABLE.flatMap(id => [`data/topics/${id}.json`, `data/screening/${id}.json`])];
  navigator.serviceWorker.ready.then(reg => reg.active.postMessage({ type: "alles-speichern", urls }));
}
async function appButton() {
  if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; }
  else if (/iPhone|iPad|iPod/.test(navigator.userAgent)) alert("Auf dem iPhone: In Safari unten auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen.");
  else alert("Im Browsermenü „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen. Die Themen sind bereits auf dem Gerät gespeichert.");
}
/* Offline-Hinweis: zeigt, dass der gespeicherte Stand angezeigt wird */
function offlineHinweis() {
  const o = offlineInfo(), bar = $("offline-bar");
  bar.hidden = navigator.onLine;
  bar.textContent = `Offline – du siehst den gespeicherten Stand${o ? " vom " + new Date(o.datum).toLocaleDateString("de-DE") : ""}.`;
}
addEventListener("online", offlineHinweis); addEventListener("offline", offlineHinweis); offlineHinweis();
if (STANDALONE) {
  document.querySelectorAll("[data-app]").forEach(b => b.remove());
  const i = TOUR.findIndex(st => st.sel === "main [data-app]"); if (i >= 0) TOUR.splice(i, 1);
}
if (PWA) {
  $("app-box").hidden = false; $("app-status").textContent = appText(); document.addEventListener("click", (e) => { if (e.target.closest("[data-app]")) appButton(); });
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type !== "gespeichert") return;
    const info = { datum: new Date().toISOString(), ok: e.data.ok, v: SPEICHER_V };
    try { localStorage.setItem("fs-offline", JSON.stringify(info)); } catch (err) {}
    if ($("app-status")) $("app-status").textContent = appText();
    offlineHinweis();
  });
  /* Alle Themen automatisch auf dem Gerät speichern: beim ersten Besuch und danach höchstens einmal täglich im Hintergrund */
  const o = offlineInfo();
  if (navigator.onLine && (!o || o.v !== SPEICHER_V || Date.now() - new Date(o.datum) > 864e5)) speichernAlles();
}
load();
if (!tourSeen()) startTour();
