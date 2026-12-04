/* App (PWA, Offline) und Start der Seite – muss als letzte Datei geladen werden */
const PWA = "serviceWorker" in navigator && (location.hostname.endsWith("github.io") || location.hostname === "localhost");
let installEvt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; });
const appText = () => { const o = offlineInfo(); return o ? `Offline gespeichert am ${new Date(o.datum).toLocaleDateString("de-DE")} (${o.ok} Dateien); wird bei jedem Besuch mit Internet aktualisiert.` : "Speichert alle Themen auf dem Gerät, damit die Seite auch ohne Internet funktioniert."; };
function offlineInfo() { try { return JSON.parse(localStorage.getItem("fs-offline") || "null"); } catch (e) { return null; } }
function speichernAlles() {
  const urls = ["./", "index.html", "css/style.css", "js/grundlagen.js", "js/themen.js", "js/seiten.js", "js/werkzeuge.js", "js/diagramme.js", "js/app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "logo-ts.png", "data/mythen.json", "data/wechselwirkungen.json", "data/konsens.json", "data/fokus.json", ...AVAILABLE.flatMap(id => [`data/topics/${id}.json`, `data/screening/${id}.json`])];
  navigator.serviceWorker.ready.then(reg => reg.active.postMessage({ type: "alles-speichern", urls }));
}
async function appButton() {
  if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; }
  else if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !matchMedia("(display-mode: standalone)").matches) alert("Auf dem iPhone: In Safari unten auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen.");
  $("app-status").textContent = "Wird gespeichert …"; speichernAlles();
  if (!$("app-box").checkVisibility()) alert("Die Seite wird jetzt auf dem Gerät gespeichert und funktioniert danach auch ohne Internet.");
}
if (PWA) {
  $("app-box").hidden = false; $("app-status").textContent = appText(); document.addEventListener("click", (e) => { if (e.target.closest("[data-app]")) appButton(); });
  navigator.serviceWorker.register("sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type !== "gespeichert") return;
    const info = { datum: new Date().toISOString(), ok: e.data.ok };
    try { localStorage.setItem("fs-offline", JSON.stringify(info)); } catch (err) {}
    if ($("app-status")) $("app-status").textContent = appText();
  });
  /* Wer schon offline gespeichert hat, bekommt bei jedem Online-Besuch automatisch den neuesten Stand */
  if (offlineInfo() && navigator.onLine) speichernAlles();
}
load();
if (!tourSeen()) startTour();
