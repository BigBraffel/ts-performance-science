/* Läuft vor dem Rendern: gespeichertes Farbschema setzen und – nur auf GitHub Pages – eine Content-Security-Policy aktivieren.
   Die CSP erlaubt Skripte nur von dieser Seite (keine eingeschleusten oder fremden Skripte) und Schriften nur von Google Fonts.
   In der claude.ai-Fassung bleibt sie aus, weil die dortige Umgebung eigene Skripte einbindet. */
try { const th = localStorage.getItem("fs-theme"); if (th) document.documentElement.dataset.theme = th; } catch (e) {}
if (location.hostname.endsWith("github.io")) {
  const m = document.createElement("meta");
  m.httpEquiv = "Content-Security-Policy";
  m.content = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://ts-sync.ts-performance.workers.dev; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
  document.head.prepend(m);
}
