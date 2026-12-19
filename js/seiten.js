/* Werkzeugseiten: Übersicht, Suche, Neu, Mein Ziel, Start, Vergleich, Risiken, Wechselwirkungen, Stack, Mythen, Teilen, Melden */
/* ----- Übersicht aller Supplemente ----- */
let supView = "karte", supArea = "alle", supQuery = "";
async function renderSupOverview() {
  $("toc").innerHTML = "";
  document.title = "Supplemente – TS Performance Science";
  $("main").innerHTML = `<section><p class="lead">Wird geladen …</p></section>`;
  try { await Promise.all(supList().map(async id => { if (!cache[id]) cache[id] = await (await fetch(`data/topics/${id}.json`)).json(); })); }
  catch (e) { $("main").innerHTML = `<section><div class="card empty"><h2>Übersicht konnte nicht geladen werden</h2><p>Bitte die Seite neu laden.</p></div></section>`; return; }
  const tops = supList().map(id => cache[id]).filter(t => t.matrix);
  const nW = tops.reduce((a, t) => a + mxGroups(t).reduce((b, g) => b + g.items.length, 0), 0);
  const nS = tops.reduce((a, t) => a + Object.keys(t.sources).length, 0);
  if (!tops.length) { $("main").innerHTML = `<section><h1>TS Performance Science</h1><div class="card empty"><h2>Noch nichts offline gespeichert</h2><p>Die Themen werden beim ersten Öffnen mit Internet automatisch auf dem Gerät gespeichert. Bitte einmal mit Internet öffnen.</p></div></section>`; return; }
  const stand = tops.map(t => t.stand).sort().pop();
  $("main").innerHTML = `
  <section id="ueberblick">
    <div class="status-bar"><span><b>Stand:</b> ${fmtDate(stand)}</span><span><b>Supplemente:</b> <span class="num">${tops.length}</span></span><span><b>Bewertete Wirkungen:</b> <span class="num">${nW}</span></span><span><b>Quellen:</b> <span class="num">${nS}</span></span></div>
    <h1>Supplemente im Überblick</h1>
    <p class="lead">Was wirkt wofür, und wie gut ist das belegt? Jede Wirkung ist aus Metaanalysen und systematischen Reviews abgeleitet und eingestuft: Der Buchstabe zeigt, welche Evidenz es gibt (A = mehrere Metaanalysen bis D = nur Einzelstudien), die Farbe, was es bewirkt (grün = Nutzen, grau = kein Effekt, rot = Nachteil). Ansicht wählen, filtern oder nach einem Ziel suchen.</p>
    ${disclaimerHTML(true)}
    <div class="sup-tools">
      <div class="filters" role="group" aria-label="Ansicht" id="sup-view-btns"></div>
      <input type="search" id="sup-q" placeholder="Suchen, z. B. Kraft, Blutdruck, Erkältung" aria-label="Wirkungen durchsuchen" value="${esc(supQuery)}">
      <div class="filters" role="group" aria-label="Bereich filtern" id="sup-area-btns"></div>
    </div>
    ${zgButtons("sup-zg")}
    <div id="sup-out"></div>
    <details class="card table-view" style="margin-top:14px"><summary>Was bedeuten Buchstabe und Farbe?</summary><div style="margin-top:14px">${mxLegend()}</div></details>
  </section>`;
  $("sup-view-btns").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; supView = b.dataset.f; drawSup(); });
  $("sup-area-btns").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; supArea = b.dataset.f; drawSup(); });
  $("sup-q").addEventListener("input", (e) => { supQuery = e.target.value; drawSup(); });
  drawSup();
  window.scrollTo(0, 0);
}
/* Evidenz-Karte („Ballonrennen“): je Supplement die stärkste Nutzen-Wirkung der aktuellen Auswahl
   (ohne Blutwerte/Nährstoffstatus und Sicherheit). Höhe = Effektgröße, Ballongröße = Evidenz (A am größten). */
function evidenzKarte(items) {
  const score = (i) => (4 - "ABCD".indexOf(evLetter(i, i.top.sources))) * 10 + (i.m === -1 ? 1.5 : i.m); /* erst Evidenz, dann Effektgröße */
  const best = {}, alle = new Set(items.filter(i => !["status", "sicherheit"].includes(i.grp.kat)).map(i => i.top.id));
  items.filter(i => i.b === "nutzen" && i.m && i.g !== "0" && !["status", "sicherheit"].includes(i.grp.kat) && evLetter(i, i.top.sources) !== "–")
    .forEach(i => { const cur = best[i.top.id]; if (!cur || score(i) > score(cur)) best[i.top.id] = i; });
  const SIZE = { A: 84, B: 70, C: 58, D: 48 };
  const ball = (i) => { const L = evLetter(i, i.top.sources), c = effClass(i);
    return `<a class="ballon" href="#${i.top.id}" data-goto="wirkung" title="${esc(`${i.top.title}: ${i.grp.ziel} – ${i.n} (${effLabel(i)}, Evidenz ${L})`)}">
      <span class="b-kreis ${c}" style="width:${SIZE[L]}px;height:${SIZE[L]}px"><b>${L}</b></span>
      <span class="b-name">${i.top.title.replace(/ \(.*\)$/, "")}</span><span class="b-wirk">${i.n}</span></a>`; };
  const reihen = [[4, "Großer Nutzen"], [3, "Mittlerer Nutzen"], [2, "Kleiner Nutzen"], [1, "Sehr kleiner Nutzen"], [-1, "Nutzen, Größe nicht angegeben"]].map(([m, lab]) => {
    const its = Object.values(best).filter(i => i.m === m).sort((a, b) => score(b) - score(a) || a.top.title.localeCompare(b.top.title, "de"));
    return its.length ? `<div class="b-reihe"><div class="b-lab"><b>${lab}</b></div><div class="b-feld">${its.map(ball).join("")}</div></div>` : ""; }).join("");
  const ohne = [...alle].filter(id => !best[id]).sort((a, b) => findTitle(a).localeCompare(findTitle(b), "de"));
  return `<div class="card b-karte">
    <p class="cap">Je Supplement die am besten belegte Wirkung mit Nutzen in der aktuellen Auswahl (bei gleicher Evidenz die größte) (Bereich, Suche, Zielgruppe), ohne reine Blutwerte. <b>Höhe</b> = Effektgröße, <b>Ballongröße und Buchstabe</b> = Evidenz (A = mehrere Metaanalysen, groß; D = Einzelstudien, klein). Antippen öffnet das Thema. Für ein Ziel oben „Leistung“ wählen oder einen Suchbegriff eingeben, z. B. „Kraft“ oder „Schlaf“.</p>
    ${reihen || `<p class="cap">Keine Wirkung mit Nutzen in dieser Auswahl.</p>`}
    ${ohne.length ? `<div class="b-reihe b-ohne"><div class="b-lab"><b>Kein belegter Nutzen</b></div><div class="b-feld">${ohne.map(id => `<a class="b-chip" href="#${id}">${findTitle(id).replace(/ \(.*\)$/, "")}</a>`).join("")}</div></div>` : ""}
  </div>`;
}
function supItems() {
  const q = supQuery.trim().toLowerCase();
  const out = [];
  supList().forEach(id => { const t = cache[id]; if (!t || !t.matrix) return;
    mxGroups(t).forEach(g => { if (supArea !== "alle" && g.bereich !== supArea) return;
      g.items.forEach(it => { const hay = `${t.title} ${g.ziel} ${it.n} ${it.t} ${(KAT.find(k => k[0] === g.kat) || ["", ""])[1]}`.toLowerCase();
        if (!q || hay.includes(q)) out.push({ ...it, top: t, grp: g }); }); }); });
  return out;
}
const rank = (it) => "ABCD–".indexOf(evLetter(it, it.top.sources)) * 10 - (it.b === "nutzen" && it.m > 0 ? it.m : 0);
function supOpt() {
  return { prefix: null, srcKeys: (i) => i.s.map(k => i.top.id + k),
    cites: function (keys) { return "[" + keys.map(k => this.cur.top.sources[k].short).join("; ") + "]"; },
    more: (it) => `<a class="more" href="#${it.top.id}" data-goto="var-${it.v}">Zu ${it.top.title} →</a>` };
}
function drawSup() {
  $("sup-view-btns").innerHTML = [["karte", "Evidenz-Karte"], ["sup", "Nach Supplement"], ["ziel", "Nach Ziel"]].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === supView}">${l}</button>`).join("");
  $("sup-area-btns").innerHTML = AREAS.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === supArea}">${l}</button>`).join("");
  const items = supItems();
  if (!items.length) { $("sup-out").innerHTML = `<div class="card mx-empty">Keine passenden Wirkungen gefunden.</div>`; return; }
  if (supView === "karte") $("sup-out").innerHTML = evidenzKarte(items);
  else if (supView === "sup") {
    $("sup-out").innerHTML = `<div class="sup-grid">${supList().map(id => {
      const t = cache[id]; const mine = items.filter(i => i.top.id === id); if (!mine.length) return "";
      const pos = mine.filter(i => i.b === "nutzen" && i.m !== 0).sort((a, b) => rank(a) - rank(b)).slice(0, 4);
      const none = mine.filter(i => i.m === 0).sort((a, b) => rank(a) - rank(b)).slice(0, 2);
      const neg = mine.filter(i => i.b === "schaden");
      const li = (i) => `<li>${ltHTML(i, i.top.sources, true)}<span>${i.n}<small>${effLabel(i)}</small></span></li>`;
      return `<article class="card sup-card">
        <h3><a href="#${id}">${t.title}</a></h3>
        <span class="meta">${mine.length} ${mine.length === 1 ? "Wirkung" : "Wirkungen"} · ${Object.keys(t.sources).length} Quellen · Stand ${fmtDate(t.stand)}</span>
        ${pos.length ? `<h4>Belegte Wirkungen</h4><ul>${pos.map(li).join("")}</ul>` : ""}
        ${none.length ? `<h4>Kein Effekt</h4><ul>${none.map(li).join("")}</ul>` : ""}
        ${neg.length ? `<h4>Zu beachten</h4><ul>${neg.map(li).join("")}</ul>` : ""}
        <a class="go" href="#${id}" data-goto="wirkung">Alle Wirkungen ansehen →</a>
      </article>`; }).join("")}</div>`;
  } else {
    const opt = supOpt();
    const seen = [];
    const html = KAT.filter(([k, l]) => { if (seen.includes(l)) return false; seen.push(l); return true; }).map(([k, label]) => {
      const keys = KAT.filter(x => x[1] === label).map(x => x[0]);
      const rows = items.filter(i => keys.includes(i.grp.kat)).sort((a, b) => rank(a) - rank(b) || a.top.title.localeCompare(b.top.title, "de"));
      if (!rows.length) return "";
      const sup = new Set(rows.map(r => r.top.id)).size;
      return `<details class="mx-grp" open><summary><span class="mx-gname">${label}</span><span class="mx-gmeta">${rows.length} ${rows.length === 1 ? "Wirkung" : "Wirkungen"} · ${sup} ${sup === 1 ? "Supplement" : "Supplemente"}</span></summary>${rows.map(r => { opt.cur = r; return mxRow(r, { ...opt, prefix: r.top.title, cites: (k) => opt.cites.call(opt, k) }); }).join("")}</details>`;
    }).join("");
    $("sup-out").innerHTML = `<div class="card mx">${MX_COLS}${html}</div>`;
  }
}
document.addEventListener("click", (e) => { const a = e.target.closest("a[data-goto]"); if (a) pendingScroll = a.dataset.goto; });


/* ===== Werkzeuge ===== */
async function loadAll() {
  await Promise.all(AVAILABLE.map(async id => { if (!cache[id]) { try { cache[id] = await (await fetch(`data/topics/${id}.json`)).json(); } catch (e) {} } }));
  return AVAILABLE.map(id => cache[id]).filter(Boolean);
}
/* Werkzeugseiten: Inhaltsverzeichnis leeren, Titel setzen */
const page = (title, home) => { $("toc").innerHTML = ""; document.title = home ? `TS Performance Science – ${title}` : `${title} – TS Performance Science`; };
const kuerzen = (x, n) => x.length > n ? x.slice(0, x.lastIndexOf(" ", n)) + " …" : x;
const strip = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const NOW_YEAR = new Date().getFullYear();
const OLD_AFTER = 8;

/* --- Suche --- */
let searchQ = "";
function searchEntries(t) {
  const out = [];
  if (t.def) out.push({ kind: "Definition", text: t.def.t, go: "ueberblick" });
  (t.takeaways || []).forEach(x => out.push({ kind: "Kurzfazit", text: `${x.t}: ${x.p}`, go: "ueberblick" }));
  (t.rx || []).forEach(x => out.push({ kind: "Ableitung", text: `${x.label}: ${x.value}. ${x.text}`, go: "ableitungen" }));
  (t.matrix || []).forEach(g => g.items.forEach(it => out.push({ kind: "Wirkung", text: `${it.n}: ${it.t}`, go: "wirkung" })));
  (t.vars || []).forEach(v => {
    out.push({ kind: "Abschnitt", text: `${v.name}: ${v.q}`, go: "var-" + v.id });
    (v.key || []).forEach(k => out.push({ kind: `Befund · ${v.name}`, text: k, go: "var-" + v.id }));
    if (v.critic) out.push({ kind: `Einordnung · ${v.name}`, text: v.critic, go: "var-" + v.id });
  });
  return out;
}
function snippet(text, words) {
  const plain = strip(text); const low = plain.toLowerCase();
  let i = Math.min(...words.map(w => { const j = low.indexOf(w); return j < 0 ? 1e9 : j; }));
  if (i === 1e9) i = 0;
  const start = Math.max(0, i - 80), end = Math.min(plain.length, i + 220);
  let sn = (start ? "… " : "") + plain.slice(start, end) + (end < plain.length ? " …" : "");
  sn = esc(sn);
  words.forEach(w => { if (w.length > 1) sn = sn.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), m => `<mark>${m}</mark>`); });
  return sn;
}
async function renderSearch() {
  page("Suche");
  const m = location.hash.match(/\?q=([^&]*)/); if (m) try { searchQ = decodeURIComponent(m[1]); } catch (e) { searchQ = ""; }
  $("main").innerHTML = `<section><h1>Suche</h1>
    <p class="lead">Durchsucht Definitionen, Kurzfazits, Ableitungen, Wirkungen, Befunde und Einordnungen aller Themen.</p>
    <form class="page-input" id="s-form" role="search"><input type="search" id="s-q" value="${esc(searchQ)}" placeholder="z. B. Muskelkater, Schlaf, Blutdruck, 1RM" aria-label="Suchbegriff"></form>
    <div id="s-out"><p class="cap">Wird geladen …</p></div></section>`;
  const tops = await loadAll();
  const run = () => {
    searchQ = $("s-q").value.trim(); $("q").value = searchQ;
    history.replaceState(null, "", "#suche" + (searchQ ? "?q=" + encodeURIComponent(searchQ) : ""));
    const words = searchQ.toLowerCase().split(/\s+/).filter(w => w.length > 1);
    if (!words.length) { $("s-out").innerHTML = `<p class="cap">Bitte mindestens einen Suchbegriff mit zwei Zeichen eingeben.</p>`; return; }
    let total = 0;
    const html = tops.map(t => {
      const hits = searchEntries(t).filter(e => { const low = strip(e.text + " " + e.kind).toLowerCase(); return words.every(w => low.includes(w)); });
      if (!hits.length) return "";
      total += hits.length;
      const shown = hits.slice(0, 8);
      return `<div class="card res-topic" style="padding:16px 0 4px"><h2 style="padding:0 16px"><a href="#${t.id}">${t.title}</a><small>${hits.length} ${hits.length === 1 ? "Treffer" : "Treffer"}</small></h2>
        ${shown.map(e => `<a class="res" href="#${t.id}" data-goto="${e.go}"><span class="kind">${esc(e.kind)}</span>${snippet(e.text, words)}</a>`).join("")}
        ${hits.length > shown.length ? `<a class="res" href="#${t.id}"><span class="kind">… und ${hits.length - shown.length} weitere im Thema</span></a>` : ""}</div>`;
    }).join("");
    $("s-out").innerHTML = total ? `<p class="cap">${total} Treffer in ${tops.filter(t => html.includes(`href="#${t.id}"`)).length} Themen</p>${html}` : `<p class="cap">Keine Treffer für „${esc(searchQ)}“.</p>`;
  };
  let tm; $("s-q").addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(run, 200); });
  $("s-form").addEventListener("submit", (e) => { e.preventDefault(); run(); });
  run(); $("s-q").focus();
}
/* Vorschläge beim Tippen: Themen, Abschnitte, Werkzeuge und Glossar; Enter ohne Auswahl startet die Volltextsuche */
const norm = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
let SUG = null, sugI = -1;
function sugIndex() {
  const out = [];
  NAV.forEach(g => g.items.forEach(it => {
    if (!it.children) out.push({ h: it.id, t: it.title, k: "Werkzeug" });
    else it.children.forEach(c => out.push(c.var ? { h: c.id, t: c.title, k: `Abschnitt · ${findTitle(c.topic)}` } : { h: c.id, t: c.title, k: AVAILABLE.includes(c.id) ? g.group : "geplant" }));
  }));
  TOOLS.forEach(t => out.push({ h: t.id, t: t.title, k: "Seite" }));
  GLOSSAR.forEach(([t]) => out.push({ h: "glossar", t, k: "Glossar" }));
  return out.map(x => ({ ...x, n: norm(x.t) }));
}
function sugShow(list) {
  const ul = $("q-sug"); sugI = -1;
  ul.innerHTML = list.map((x, i) => `<li role="option" id="sug-${i}" data-h="${x.h}"><span>${esc(x.t)}</span><small>${esc(x.k)}</small></li>`).join("");
  ul.hidden = !list.length; $("q").setAttribute("aria-expanded", String(!!list.length));
}
function sugUpdate() {
  const q = norm($("q").value);
  if (q.length < 2) return sugShow([]);
  SUG = SUG || sugIndex();
  const words = q.split(" ");
  const score = (x) => x.n.startsWith(q) ? 0 : x.n.split(" ").some(w => w.startsWith(words[0])) ? 1 : 2;
  const hits = SUG.filter(x => words.every(w => x.n.includes(w))).sort((a, b) => score(a) - score(b) || a.t.length - b.t.length).slice(0, 7);
  sugShow([...hits, { h: "suche?q=" + encodeURIComponent($("q").value.trim()), t: `Alle Inhalte nach „${$("q").value.trim()}“ durchsuchen`, k: "Volltext" }]);
}
function sugGo(li) { $("q-sug").hidden = true; $("q").setAttribute("aria-expanded", "false"); $("q").value = ""; $("q").blur(); location.hash = "#" + li.dataset.h; }
$("q").addEventListener("input", sugUpdate);
$("q").addEventListener("blur", () => setTimeout(() => { $("q-sug").hidden = true; $("q").setAttribute("aria-expanded", "false"); }, 150));
$("q").addEventListener("keydown", (e) => {
  const items = [...$("q-sug").children]; if ($("q-sug").hidden || !items.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault(); sugI = (sugI + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items.forEach((li, i) => li.classList.toggle("on", i === sugI)); $("q").setAttribute("aria-activedescendant", items[sugI].id);
  } else if (e.key === "Enter" && sugI >= 0) { e.preventDefault(); sugGo(items[sugI]); }
  else if (e.key === "Escape") { $("q-sug").hidden = true; }
});
$("q-sug").addEventListener("mousedown", (e) => { const li = e.target.closest("li"); if (li) { e.preventDefault(); sugGo(li); } });
/* Taste „/“ springt in die Suche (am Handy auf die Suchseite) */
document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable]")) return;
  e.preventDefault();
  if (matchMedia("(max-width: 860px)").matches) location.hash = "#suche"; else $("q").focus();
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "q-form") return; e.preventDefault();
  searchQ = $("q").value.trim(); const nh = "#suche?q=" + encodeURIComponent(searchQ);
  if (location.hash === nh) renderSearch(); else location.hash = nh;
});

/* --- Was ist neu? --- */
const parseDE = (d) => { const m = String(d).match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : new Date(0); };
let seenBefore = null;
/* Studie im Fokus (data/fokus.json): neueste Besprechung offen, ältere eingeklappt */
function fokusHTML(F) {
  const one = (f, open) => `<details class="card fokus"${open ? " open" : ""}><summary><span class="label">Studie im Fokus · ${fmtDate(f.datum)} · <a href="#${f.thema}">${findTitle(f.thema)}</a></span><h3>${f.titel}</h3></summary>
    <p class="cap">${f.quelle.short} · ${f.quelle.type} · ausgewertet: ${f.quelle.basis}</p>
    <h4>Fragestellung</h4><p>${f.frage}</p>
    <h4>Vorgehen</h4><ul>${f.methode.map(x => `<li>${x}</li>`).join("")}</ul>
    <h4>Ergebnisse</h4><ul>${f.ergebnis.map(x => `<li>${x}</li>`).join("")}</ul>
    <div class="fokus-sw"><div><h4>Stärken</h4><ul>${f.staerken.map(x => `<li>${x}</li>`).join("")}</ul></div><div><h4>Schwächen</h4><ul>${f.schwaechen.map(x => `<li>${x}</li>`).join("")}</ul></div></div>
    <p class="ww-rat"><b>Was heißt das für die Praxis?</b> ${f.praxis}</p>
    <details class="ww-src"><summary>Quelle</summary><ul><li>${f.quelle.apa}${f.quelle.doi ? ` <a href="https://doi.org/${f.quelle.doi}">https://doi.org/${f.quelle.doi}</a>` : ""}</li></ul></details></details>`;
  const [neu, ...alt] = F.items;
  return `<h2 style="margin-top:6px">Studie im Fokus</h2><p class="cap">${F.hinweis}</p>${one(neu, true)}${alt.length ? `<details class="table-view" style="margin:8px 0 18px"><summary>Frühere Besprechungen (${alt.length})</summary>${alt.map(f => one(f, false)).join("")}</details>` : ""}<h2>Alle Änderungen</h2>`;
}
async function renderNews() {
  page("Was ist neu?");
  $("main").innerHTML = `<section><h1>Was ist neu?</h1><p class="cap">Wird geladen …</p></section>`;
  const [tops, fokus] = await Promise.all([loadAll(), fetch("data/fokus.json").then(r => r.json()).catch(() => null)]);
  if (seenBefore === null) { try { seenBefore = +(localStorage.getItem("fs-neu-gesehen") || 0); localStorage.setItem("fs-neu-gesehen", String(Date.now())); } catch (e) { seenBefore = 0; } }
  const items = [];
  tops.forEach(t => (t.changelog || []).forEach(c => items.push({ t, d: parseDE(c.d), ds: c.d, text: c.t })));
  items.sort((a, b) => b.d - a.d || a.t.title.localeCompare(b.t.title, "de"));
  const flag = (x) => /widerleg|widersprech|relativ|abgestuft|heruntergestuft|überholt|korrigiert|zurückgezogen/i.test(x.text);
  $("main").innerHTML = `<section>
    <h1>Was ist neu?</h1>
    <p class="lead">Alle Änderungen an der Website, neueste zuerst: neue Studien, geänderte Einschätzungen und neue Themen. Einträge seit deinem letzten Besuch sind markiert; Änderungen, bei denen frühere Aussagen relativiert oder widerlegt wurden, sind hervorgehoben.</p>
    <div class="filters" role="group" aria-label="Filter" id="n-f"><button type="button" data-f="alle" aria-pressed="true">Alle</button><button type="button" data-f="wichtig" aria-pressed="false">Nur geänderte Einschätzungen</button></div>
    <ul class="news" id="n-list" style="margin-top:14px"></ul></section>`;
  if (fokus && fokus.items.length) $("n-f").insertAdjacentHTML("beforebegin", fokusHTML(fokus));
  const draw = (only) => {
    $("n-list").innerHTML = items.filter(i => !only || flag(i)).map(i => `<li><span class="d">${i.ds}</span><span class="what"><span><a href="#${i.t.id}">${i.t.title}</a>${seenBefore && i.d.getTime() + 86400000 > seenBefore ? '<span class="fresh">neu</span>' : ""}${flag(i) ? '<span class="contra">Einschätzung geändert</span>' : ""}</span><span>${i.text}</span></span></li>`).join("") || `<li><span></span><span>Keine Einträge.</span></li>`;
  };
  $("n-f").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; [...$("n-f").children].forEach(x => x.setAttribute("aria-pressed", String(x === b))); draw(b.dataset.f === "wichtig"); });
  draw(false); window.scrollTo(0, 0);
}

/* ===== Startseite, Ziele, Vergleich, Sicherheit, Fehler melden ===== */
const lt1 = (i) => ltHTML(i, i.top.sources, true);
function allItems(tops) {
  const out = [];
  tops.forEach(t => mxGroups(t).forEach(g => g.items.forEach(it => out.push({ ...it, top: t, grp: g }))));
  return out;
}
const naviOf = (id) => { for (const g of NAV) for (const it of g.items) for (const c of it.children || [it]) if (c.id === id) return g.group; return ""; };

/* Ziele: Themen sind redaktionell zugeordnet, Supplement-Wirkungen werden über die Kategorie (kat) der Wirkungsübersicht gefunden */
const GOALS = [
  { id: "muskel", title: "Muskelaufbau", kat: ["masse"], topics: ["hypertrophie", "protein", "periodisierung", "interferenz", "energiebilanz", "schlaf", "timing"] },
  { id: "kraft", title: "Kraft", kat: ["kraft"], topics: ["maximalkraft", "kraftausdauer", "periodisierung", "koerpergewicht", "kraftdiagnostik", "aufwaermen", "interferenz", "tapering"] },
  { id: "ausdauer", title: "Ausdauer", kat: ["ausdauer"], topics: ["ausdauer", "hiit", "ausdauerdiagnostik", "kohlenhydrate", "fluessigkeit", "tapering", "interferenz"] },
  { id: "abnehmen", title: "Abnehmen und Körperfett", kat: ["koerper", "stoffwechsel"], topics: ["energiebilanz", "protein", "hiit", "timing", "fette", "kohlenhydrate", "alkohol"] },
  { id: "regeneration", title: "Regeneration und Verletzungsschutz", kat: ["regeneration", "entzuendung"], topics: ["regeneration", "schlaf", "verletzungspraevention", "dehnen", "aufwaermen", "alkohol"] },
  { id: "schlaf", title: "Besser schlafen", ziel: "Schlaf", kat: ["gehirn", "regeneration"], topics: ["schlaf", "regeneration", "alkohol", "koffein"] },
  { id: "gesundheit", title: "Gesundheit und Älterwerden", kat: ["herz", "knochen", "gehirn", "infekte", "psyche", "status"], topics: ["alter", "koerpergewicht", "schlaf", "fette", "vegetarisch", "vegan", "alkohol", "ausdauer"] }];
let goalSel = "muskel";
async function renderZiel() {
  page("Mein Ziel");
  $("main").innerHTML = `<section><h1>Mein Ziel</h1><p class="cap">Wird geladen …</p></section>`;
  const tops = await loadAll();
  const items = allItems(tops);
  const g = GOALS.find(x => x.id === goalSel) || GOALS[0];
  const tp = g.topics.filter(id => cache[id]).map(id => cache[id]);
  const mine = items.filter(i => SUPPS.includes(i.top.id) && g.kat.includes(i.grp.kat) && (!g.ziel || i.grp.ziel === g.ziel) && i.g !== "0");
  const works = mine.filter(i => i.b === "nutzen" && i.m !== 0 && i.m !== null && i.m !== undefined).sort((a, b) => rank(a) - rank(b)).slice(0, 12);
  const none = mine.filter(i => i.m === 0 && "AB".includes(evLetter(i, i.top.sources))).sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  const row = (i) => `<li>${lt1(i)}<span><a href="#${i.top.id}" data-goto="wirkung">${i.top.title}</a>: ${i.n}<small>${effLabel(i)}</small></span></li>`;
  $("main").innerHTML = `<section>
    <h1>Mein Ziel</h1>
    <p class="lead">Ziel wählen: Die Seite stellt zusammen, welche Themen dafür wichtig sind und welche Supplemente laut Studienlage etwas bringen – oder nachweislich nicht. Erst Training und Ernährung, dann Supplemente.</p>
    <div class="filters" role="group" aria-label="Ziel" id="goal-btns">${GOALS.map(x => `<button type="button" data-f="${x.id}" aria-pressed="${x.id === g.id}">${x.title}</button>`).join("")}</div>
    <h2>1. Training und Ernährung</h2>
    <div class="goal-grid">${tp.map(t => { const k = (t.takeaways || [])[0]; return `<a class="card goal-card" href="#${t.id}"><span class="area">${naviOf(t.id)}</span><h3>${t.title}</h3>${k ? `<p>${strip(k.t)}${k.p ? ": " + strip(k.p) : ""}</p>` : ""}<span class="go">Zum Thema →</span></a>`; }).join("")}</div>
    <h2>2. Supplemente mit belegtem Nutzen</h2>
    <p class="cap">Sortiert nach Evidenz (Buchstabe) und Effektgröße. Supplemente ergänzen, sie ersetzen kein Training.</p>
    <div class="card"><ul class="plain-list">${works.map(row).join("") || "<li>Keine Einträge.</li>"}</ul></div>
    ${none.length ? `<h2>3. Gut untersucht, aber ohne Effekt</h2><p class="cap">Hier sprechen mehrere Metaanalysen (Evidenz A oder B) gegen einen Nutzen.</p><div class="card"><ul class="plain-list">${none.map(row).join("")}</ul></div>` : ""}
    ${disclaimerHTML(true)}</section>`;
  $("goal-btns").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; goalSel = b.dataset.f; renderZiel(); });
  window.scrollTo(0, 0);
}

const kernKarte = ({ t, k }) => `<a class="card goal-card" href="#${t.id}"><span class="area">${t.title}</span><h3>${strip(k.t)}</h3>${k.p ? `<p>${strip(k.p)}</p>` : ""}</a>`;
async function renderStart() {
  page("Training und Ernährung evidenzbasiert", true);
  $("main").innerHTML = `<section><h1>TS Performance Science</h1><p class="cap">Wird geladen …</p></section>`;
  const [tops, fokus, mythen] = await Promise.all([loadAll(), fetch("data/fokus.json").then(r => r.json()).catch(() => null), fetch("data/mythen.json").then(r => r.json()).catch(() => null)]);
  const nS = new Set(tops.flatMap(t => Object.values(t.sources).map(s => s.pmid || s.apa))).size;
  if (!tops.length) { $("main").innerHTML = `<section><h1>TS Performance Science</h1><div class="card empty"><h2>Noch nichts offline gespeichert</h2><p>Die Themen werden beim ersten Öffnen mit Internet automatisch auf dem Gerät gespeichert. Bitte einmal mit Internet öffnen.</p></div></section>`; return; }
  const stand = tops.map(t => t.stand).sort().pop();
  const best = tops.map(t => ({ t, k: (t.takeaways || []).find(k => k.ev === "hoch") })).filter(x => x.k)
    .sort((a, b) => (b.t.stand || "").localeCompare(a.t.stand || "") || a.t.title.localeCompare(b.t.title, "de")).slice(0, 9);
  const news = [];
  tops.forEach(t => (t.changelog || []).forEach(c => news.push({ t, d: parseDE(c.d), ds: c.d, text: c.t })));
  news.sort((a, b) => b.d - a.d);
  const f = fokus && fokus.items[0];
  const zuletzt = news.filter((n, i) => news.findIndex(x => x.t.id === n.t.id) === i).slice(0, 3); /* je Thema nur die neueste Änderung */
  const myths = mythen ? mythen.items.filter(m => cache[m.topic]) : [];
  const tag = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  const m = myths.length ? myths[tag % myths.length] : null, breit = matchMedia("(min-width: 861px)").matches;
  $("main").innerHTML = `<section>
    <div class="status-bar"><span><b>Stand:</b> ${fmtDate(stand)}</span><span><b>Themen:</b> <span class="num">${tops.length}</span></span><span><b>Quellen:</b> <span class="num">${fmtK(nS)}</span></span><span><b>Aktualisierung:</b> wöchentlich automatisch aus PubMed</span><a href="#arbeitsweise">So arbeiten wir →</a></div>
    <div class="start-grid"><div class="start-main">
    <div class="hero"><img src="icon-192.png" alt="TS-Logo" width="96" height="96"><div><h1>TS Performance Science</h1><p class="hero-sub">Thesaurus Scientiae – Schatzkammer des Wissens für Training und Ernährung</p></div></div>
    <p class="lead">Was sagt die Wissenschaft zu Training, Ernährung und Supplementen? Jede Aussage stützt sich auf Studien – vor allem Metaanalysen und systematische Reviews –, ist kritisch eingeordnet und wird automatisch aktualisiert, wenn neue Forschung erscheint.</p>
    <div class="start-cta"><a class="btn-primary" href="#ziel">Nach Ziel einsteigen →</a><a class="btn-line" href="#supplemente">Alle Supplemente vergleichen</a><button type="button" class="btn-line" data-share>↗ App teilen</button>${PWA && !STANDALONE ? `<button type="button" class="btn-line" data-app>📲 Als App installieren</button>` : ""}</div>
    <h2>Bereiche</h2>
    <div class="area-grid">${NAV.map(g => {
      const n = g.items.reduce((a, it) => a + (it.children ? it.children.filter(c => !c.var).length : 0), 0);
      const tools = g.items.filter(it => !it.children), groups = g.items.filter(it => it.children);
      return `<div class="card area-card"><div class="area-head"><h3>${g.group}</h3><span>${n} Themen</span></div>
        ${tools.length ? `<div class="area-tools">${tools.map(it => `<a href="#${it.id}">${it.title} →</a>`).join("")}</div>` : ""}
        ${groups.map(it => { const ch = it.children.filter(c => !c.var); return `<details class="area-grp"${breit ? " open" : ""}><summary><h4>${it.title}</h4><span>${ch.length}</span></summary><div class="area-chips">${ch.map(c => `<a href="#${c.id}">${c.title}</a>`).join("")}</div></details>`; }).join("")}</div>`; }).join("")}</div>
    <h2>Gut belegte Kernaussagen</h2>
    <div class="goal-grid">${best.slice(0, 3).map(kernKarte).join("")}</div>
    ${best.length > 3 ? `<details class="mehr liste"><summary>Weitere ${best.length - 3} Kernaussagen</summary><div class="goal-grid">${best.slice(3).map(kernKarte).join("")}</div></details>` : ""}
    </div>
    <aside class="start-side" aria-label="Aktuelles">
      ${f ? `<a class="card side-card link-card" href="#neu"><span class="label">Studie im Fokus · ${fmtDate(f.datum)}</span><h3>${f.titel}</h3><p>${findTitle(f.thema)} · ${f.quelle.short}</p><span class="more">Zur Besprechung →</span></a>` : ""}
      ${m ? `<a class="card side-card link-card" href="#mythen"><span class="label">Mythos des Tages</span><p class="myth-q">„${m.m}“</p><span class="verdict ${VERDICT[m.v][0]}">${VERDICT[m.v][1]}</span><span class="more">Zum Mythen-Check →</span></a>` : ""}
      <div class="card side-card"><h2>Zuletzt geändert</h2>
        <ul class="news compact">${zuletzt.map(i => `<li><span class="d">${i.ds}</span><span class="what"><a href="#${i.t.id}">${i.t.title}</a><span>${kuerzen(strip(i.text), 110)}</span></span></li>`).join("")}</ul>
        <a href="#neu">Alle Änderungen →</a></div>
      <a class="card side-card link-card" href="#arbeitsweise"><span class="label">Transparenz</span><h3>So arbeiten wir</h3><p>Wie Studien gefunden, bewertet und jede Woche geprüft werden.</p><span class="more">Mehr erfahren →</span></a>
    </aside></div>
  </section>`;
  window.scrollTo(0, 0);
}

let cmpSel = ["kreatin", "beta-alanin"];
async function renderVergleich() {
  page("Supplemente vergleichen");
  $("main").innerHTML = `<section><h1>Supplemente vergleichen</h1><p class="cap">Wird geladen …</p></section>`;
  await loadAll();
  const ids = supList().filter(id => cache[id] && cache[id].matrix);
  const opts = (sel) => ids.map(id => `<option value="${id}"${id === sel ? " selected" : ""}>${cache[id].title}</option>`).join("");
  const [A, B] = cmpSel.map(id => cache[id]);
  const seen = [];
  const groups = KAT.filter(([k, l]) => { if (seen.includes(l)) return false; seen.push(l); return true; }).map(([k, label]) => {
    const keys = KAT.filter(x => x[1] === label).map(x => x[0]);
    const col = (t) => allItems([t]).filter(i => keys.includes(i.grp.kat)).sort((a, b) => rank(a) - rank(b));
    const a = col(A), b = col(B);
    if (!a.length && !b.length) return "";
    const cell = (l) => l.length ? `<ul class="plain-list">${l.map(i => `<li>${lt1(i)}<span>${i.n}<small>${effLabel(i)}</small></span></li>`).join("")}</ul>` : `<p class="cap">Nicht untersucht</p>`;
    return `<tr><th scope="row">${label}</th><td>${cell(a)}</td><td>${cell(b)}</td></tr>`;
  }).join("");
  $("main").innerHTML = `<section>
    <h1>Supplemente vergleichen</h1>
    <p class="lead">Zwei Supplemente auswählen und Wirkung für Wirkung vergleichen. Buchstabe = Evidenz (A–D), Farbe = Effekt (grün Nutzen, grau kein Effekt, rot Nachteil).</p>
    ${hatZG([A, B]) ? zgButtons("cmp-zg") : ""}
    <div class="cmp-pick"><label>Links <select id="cmp-a">${opts(cmpSel[0])}</select></label><label>Rechts <select id="cmp-b">${opts(cmpSel[1])}</select></label></div>
    <div class="tbl-wrap"><table class="cmp"><thead><tr><th>Bereich</th><th><a href="#${A.id}">${A.title}</a></th><th><a href="#${B.id}">${B.title}</a></th></tr></thead><tbody>${groups}</tbody></table></div>
  </section>`;
  ["cmp-a", "cmp-b"].forEach((x, n) => $(x).addEventListener("change", (e) => { cmpSel[n] = e.target.value; renderVergleich(); }));
  window.scrollTo(0, 0);
}

const RISK_RX = /nicht|vorsicht|sicherheit|rechtlich|magen|neigung|kribbeln|warnzeichen|zu viel/i;
async function renderSicherheit() {
  page("Risiken und Gegenanzeigen");
  $("main").innerHTML = `<section><h1>Risiken und Gegenanzeigen</h1><p class="cap">Wird geladen …</p></section>`;
  await Promise.all([loadAll(), loadKonsensData().catch(() => null)]);
  const ids = supList().filter(id => cache[id] && cache[id].matrix);
  const cards = ids.map(id => {
    const t = cache[id];
    const its = allItems([t]).filter(i => i.grp.kat === "sicherheit" || i.b === "schaden").sort((a, b) => rank(a) - rank(b));
    const rx = (t.rx || []).filter(r => RISK_RX.test(r.label));
    if (!its.length && !rx.length) return "";
    return `<article class="card sup-card"><h3><a href="#${id}">${t.title}</a></h3>
      ${its.length ? `<h4>Untersuchte Risiken</h4><ul>${its.map(i => `<li>${lt1(i)}<span>${i.n}<small>${effLabel(i)}</small></span></li>`).join("")}</ul>` : ""}
      ${rx.map(r => `<h4>${r.label}</h4><p class="risk-p">${r.text}</p>`).join("")}
      <a class="go" href="#${id}" data-goto="ableitungen">Zum Thema →</a></article>`;
  }).join("");
  $("main").innerHTML = `<section>
    <h1>Risiken und Gegenanzeigen</h1>
    <p class="lead">Alle untersuchten Nebenwirkungen, Nachteile und Warnhinweise der Supplemente auf einen Blick, mit Evidenzbuchstabe. Grau heißt hier: In Studien kein erhöhtes Risiko gefunden – das schließt seltene oder langfristige Risiken nicht aus.</p>
    ${disclaimerHTML(true)}
    <div class="card" role="note"><h3>Allgemein gilt</h3><p>Bei Erkrankungen, Medikamenteneinnahme, Schwangerschaft oder Stillzeit vor der Einnahme ärztlich abklären.</p></div>
    ${KONSENS ? verunreinigungHTML() : ""}
    <div class="sup-grid" style="margin-top:14px">${cards}</div>
  </section>`;
  window.scrollTo(0, 0);
}

/* --- Wechselwirkungen (data/wechselwirkungen.json) und Stack-Baukasten --- */
const WW_ART = { ergaenzt: ["e1", "Ergänzen sich"], kein: ["e0", "Kein Zusatznutzen"], achtung: ["em", "Zeitpunkt beachten"], hemmt: ["e3", "Hemmen sich"], unklar: ["em", "Unklar"] };
let WW = null;
async function loadWW() { if (!WW) WW = await (await fetch("data/wechselwirkungen.json")).json(); await loadAll(); return WW; }
const wwTitle = (id) => cache[id] ? `<a href="#${id}">${cache[id].title}</a>` : findTitle(id);
function wwCard(i) {
  const [c, lab] = WW_ART[i.art];
  return `<article class="card myth"><div class="myth-head"><span class="verdict ${c}">${lab}</span><span class="pill ev-${i.ev}">Evidenz ${i.ev}</span></div>
    <h3>${wwTitle(i.a)} + ${wwTitle(i.b)}</h3><p class="ww-sub">${i.titel}</p>${i.t.map(x => `<p>${x}</p>`).join("")}
    <p class="ww-rat"><b>Praxis:</b> ${i.rat}</p>
    <details class="ww-src"><summary>Quellen (${i.s.length})</summary><ul>${i.s.map(k => `<li>${WW.sources[k].apa} <small>${WW.sources[k].type}</small></li>`).join("")}</ul></details></article>`;
}
let wwSel = "";
async function renderWW() {
  page("Wechselwirkungs-Check");
  $("main").innerHTML = `<section><h1>Wechselwirkungs-Check</h1><p class="cap">Wird geladen …</p></section>`;
  await loadWW();
  const ids = [...new Set(WW.items.flatMap(i => [i.a, i.b]))].sort((a, b) => findTitle(a).localeCompare(findTitle(b), "de"));
  const list = WW.items.filter(i => !wwSel || i.a === wwSel || i.b === wwSel);
  $("main").innerHTML = `<section>
    <h1>Wechselwirkungs-Check</h1>
    <p class="lead">Welche Supplemente sich gegenseitig verstärken, abschwächen oder nichts zusätzlich bringen. ${WW.hinweis}</p>
    <div class="filters" role="group" aria-label="Supplement wählen"><button type="button" data-ww="" aria-pressed="${!wwSel}">Alle</button>${ids.map(id => `<button type="button" data-ww="${id}" aria-pressed="${id === wwSel}">${findTitle(id)}</button>`).join("")}</div>
    <p><a href="#stack">Eigene Kombination im Supplement-Stack (Trainingstagebuch) prüfen →</a></p>
    <div class="myth-list">${list.map(wwCard).join("")}</div>
    ${disclaimerHTML(true)}
    <p class="cap">Stand ${fmtDate(WW.stand)}. Wechselwirkungen mit Medikamenten sind hier nicht erfasst – dafür ärztlich oder in der Apotheke beraten lassen.</p></section>`;
  window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-ww]"); if (!b) return; wwSel = b.dataset.ww; renderWW(); });

let stack = []; try { stack = JSON.parse(localStorage.getItem("fs-stack") || "[]"); } catch (e) {}
const MINERALE = ["zink", "eisen", "magnesium", "calcium", "vitamin-c", "vitamin-d-k2", "b-vitamine"];
async function renderStack() {
  page("Supplement-Stack");
  $("main").innerHTML = `<section><h1>Supplement-Stack</h1><p class="cap">Wird geladen …</p></section>`;
  await loadWW();
  const ids = supList().filter(id => cache[id] && cache[id].matrix);
  stack = stack.filter(id => ids.includes(id));
  let kg = 75; try { kg = +localStorage.getItem("fs-kg") || kg; } catch (e) {}
  const card = (id) => {
    const t = cache[id];
    const best = allItems([t]).filter(i => i.b === "nutzen" && zgOk(i)).sort((a, b) => rank(a) - rank(b)).slice(0, 3);
    const rx = (re) => (t.rx || []).filter(r => re.test(r.label));
    const dos = rx(/^(form|zeitpunkt|rhythmus|dauer)$|dosis/i), risk = rx(RISK_RX);
    const calc = (DOSIS[id] || []).map(c => `<p class="st-l"><b>${c.lbl}:</b> ${c.f(kg)}</p>`).join("");
    return `<article class="card sup-card"><h3><a href="#${id}">${t.title}</a></h3>
      <h4>Stärkste Wirkungen</h4>${best.length ? `<ul>${best.map(i => `<li>${lt1(i)}<span>${i.n}<small>${effLabel(i)}</small></span></li>`).join("")}</ul>` : `<p class="cap">Kein belegter Nutzen${zg !== "alle" ? " für diese Zielgruppe" : ""}.</p>`}
      ${dos.length ? `<h4>Einnahme</h4>${dos.map(r => `<p class="st-l"><b>${r.label}:</b> ${r.value}</p>`).join("")}` : ""}
      ${calc ? `<h4>Für ${fmtK(kg)} kg</h4>${calc}` : ""}
      ${risk.length ? `<h4>Beachten</h4>${risk.map(r => `<p class="risk-p"><b>${r.label}:</b> ${r.text}</p>`).join("")}` : ""}
      <a class="go" href="#${id}">Zum Thema →</a></article>`;
  };
  const pairs = WW.items.filter(i => stack.includes(i.a) && stack.includes(i.b));
  const nPairs = stack.length * (stack.length - 1) / 2;
  const multi = stack.includes("multivitamin") ? stack.filter(id => MINERALE.includes(id)) : [];
  $("main").innerHTML = `<section>
    ${trReiter("stack")}<h1>Supplement-Stack</h1>
    <p class="lead">Stell deine Kombination zusammen: Du siehst für jedes Supplement die stärksten Wirkungen mit Evidenzbuchstabe, Einnahme und Warnhinweise sowie alle untersuchten Wechselwirkungen innerhalb deiner Auswahl. Die Auswahl wird auf diesem Gerät gespeichert.</p>
    <div class="filters" role="group" aria-label="Supplemente auswählen">${ids.map(id => `<button type="button" data-stack="${id}" aria-pressed="${stack.includes(id)}">${cache[id].title}</button>`).join("")}</div>
    ${stack.length ? `${hatZG(stack.map(id => cache[id])) ? zgButtons("stack-zg") : ""}
    <div class="calc-in kg-in" style="margin-top:10px"><label>Dein Körpergewicht in kg<input type="number" id="stack-kg" min="30" max="250" step="1" value="${kg}" inputmode="decimal"></label></div>
    <h2>Wechselwirkungen in deiner Auswahl</h2>
    ${stack.length < 2 ? `<p class="cap">Wähle mindestens zwei Supplemente.</p>` : pairs.length ? `<div class="myth-list">${pairs.map(wwCard).join("")}</div>` : ""}
    ${stack.length >= 2 ? `<p class="cap">${pairs.length} von ${nPairs} möglichen Kombinationen sind untersucht. Für die übrigen liegen keine Studien vor – das heißt nicht, dass es keine Wechselwirkung gibt.</p>` : ""}
    ${multi.length ? `<div class="card" role="note"><h3>Doppelt eingenommen</h3><p>Multivitaminpräparate enthalten meist auch ${multi.map(findTitle).join(", ")}. Die Mengen addieren sich – Gesamtmenge mit dem Etikett abgleichen und die Hinweise im jeweiligen Thema beachten.</p></div>` : ""}
    ${erinnerungHTML()}
    <h2>Deine Supplemente</h2>
    <div class="sup-grid">${stack.map(card).join("")}</div>` : `<p class="cap" style="margin-top:12px">Tippe oben auf die Supplemente, die du nimmst oder nehmen möchtest.</p>`}
    ${disclaimerHTML(true)}
    <p class="cap">Wechselwirkungen mit Medikamenten sind nicht erfasst. Bei Erkrankungen, Medikamenteneinnahme, Schwangerschaft oder Stillzeit vor der Einnahme ärztlich abklären.</p></section>`;
  if ($("stack-kg")) $("stack-kg").addEventListener("change", (e) => { const v = Math.min(250, Math.max(30, +e.target.value || 75)); try { localStorage.setItem("fs-kg", String(v)); } catch (err) {} const y = scrollY; renderStack().then(() => scrollTo({ top: y, behavior: "instant" })); });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-stack]"); if (!b) return;
  const id = b.dataset.stack; stack = stack.includes(id) ? stack.filter(x => x !== id) : [...stack, id];
  try { localStorage.setItem("fs-stack", JSON.stringify(stack)); } catch (err) {}
  if (typeof syncMerken === "function") syncMerken();
  const y = scrollY; renderStack().then(() => scrollTo({ top: y, behavior: "instant" }));
});

/* --- Tägliche Erinnerung an den Stack ---
   Benachrichtigung über den Service Worker, solange die App offen oder im Hintergrund ist (Android/Chrome als installierte App
   zusätzlich per „periodicsync“, Zeitpunkt bestimmt der Browser). Zuverlässig bei geschlossener App: Kalendertermin (.ics). */
const ERI_KEY = "fs-erinnerung";
function eriGet() { try { return Object.assign({ an: false, zeit: "08:00", genommen: "", gemeldet: "" }, JSON.parse(localStorage.getItem(ERI_KEY) || "{}")); } catch (e) { return { an: false, zeit: "08:00", genommen: "", gemeldet: "" }; } }
function eriSet(e) {
  try { localStorage.setItem(ERI_KEY, JSON.stringify(e)); } catch (err) {}
  if (typeof syncMerken === "function") syncMerken();
  /* Kopie für den Service Worker (hat keinen Zugriff auf localStorage) */
  if ("caches" in window) caches.open("fs-einstellungen").then(c => c.put("einstellungen/erinnerung.json", new Response(JSON.stringify({ ...e, stack: stack.map(findTitle) }), { headers: { "Content-Type": "application/json" } }))).catch(() => {});
}
const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const NOTIF = "Notification" in window;
function erinnerungHTML() {
  const e = eriGet(), done = e.genommen === heute(), perm = NOTIF ? Notification.permission : "nicht verfügbar";
  return `<h2>Tägliche Erinnerung</h2><div class="card eri" id="eri">
    <div class="eri-row"><label>Uhrzeit<input type="time" id="eri-zeit" value="${esc(e.zeit)}"></label>
      <button type="button" class="${e.an ? "btn-line" : "btn-primary"}" id="eri-an" ${NOTIF ? "" : "disabled"}>${e.an ? "Benachrichtigung ausschalten" : "🔔 Benachrichtigung einschalten"}</button>
      <button type="button" class="btn-line" id="eri-ics">📅 Als Kalender-Erinnerung</button></div>
    <label class="eri-check"><input type="checkbox" id="eri-done"${done ? " checked" : ""}> Heute genommen</label>
    <p class="cap">${!NOTIF ? "Dieser Browser unterstützt keine Benachrichtigungen – nutze die Kalender-Erinnerung." : perm === "denied" ? "Benachrichtigungen sind für diese Seite blockiert. Erlaube sie in den Browser-Einstellungen oder nutze die Kalender-Erinnerung." : e.an ? `Aktiv: Erinnerung täglich ab ${esc(e.zeit)} Uhr, solange du heute noch nicht „genommen“ abgehakt hast.` : ""}
    Ohne Server kann eine Web-App sich nicht zuverlässig selbst wecken: Benachrichtigungen kommen, wenn die App offen oder im Hintergrund ist (auf Android als installierte App teils auch danach). Wer sicher erinnert werden will, richtet die <a href="#sync">Online-Sicherung mit Push</a> ein – dann kommt die Erinnerung auch bei geschlossener App – oder legt die Kalender-Erinnerung an.</p></div>`;
}
async function eriMelden(force) {
  const e = eriGet(); if (!e.an || !NOTIF || Notification.permission !== "granted" || !stack.length) return;
  const d = heute(), [h, m] = e.zeit.split(":").map(Number), now = new Date();
  if (!force && (e.genommen === d || e.gemeldet === d || now.getHours() * 60 + now.getMinutes() < h * 60 + m)) return;
  try { const r = await (await caches.open("fs-einstellungen")).match("einstellungen/erinnerung.json"); if (r && (await r.json()).gemeldet === d) { e.gemeldet = d; return eriSet(e); } } catch (err) {}
  e.gemeldet = d; eriSet(e);
  const opt = { body: stack.map(findTitle).join(", "), tag: "stack-erinnerung", icon: "icon-192.png", badge: "icon-192.png", data: { url: "#stack" } };
  try { const reg = await navigator.serviceWorker?.ready; if (reg) return reg.showNotification("Zeit für deine Supplemente", opt); } catch (err) {}
  try { new Notification("Zeit für deine Supplemente", opt); } catch (err) {}
}
function eriIcs() {
  const e = eriGet(), [h, m] = e.zeit.split(":"), d = heute().replace(/-/g, ""), stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const txt = (s) => s.replace(/[\\,;]/g, (c) => "\\" + c);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TS Performance Science//Stack//DE", "BEGIN:VEVENT", `UID:stack-${stamp}@ts-performance-science`, `DTSTAMP:${stamp}`,
    `DTSTART:${d}T${h}${m}00`, "DURATION:PT5M", "RRULE:FREQ=DAILY", `SUMMARY:${txt("Supplemente nehmen")}`, `DESCRIPTION:${txt(stack.map(findTitle).join(", "))}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${txt("Supplemente nehmen")}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "supplement-erinnerung.ics";
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
document.addEventListener("click", async (ev) => {
  if (ev.target.closest("#eri-ics")) return eriIcs();
  if (!ev.target.closest("#eri-an")) return;
  const e = eriGet();
  if (e.an) { e.an = false; eriSet(e); return renderStack(); }
  const p = await Notification.requestPermission();
  if (p === "granted") {
    e.an = true; eriSet(e);
    try { const reg = await navigator.serviceWorker?.ready; if (reg && "periodicSync" in reg) await reg.periodicSync.register("stack-erinnerung", { minInterval: 60 * 60 * 1000 }); } catch (err) {}
  }
  const y = scrollY; renderStack().then(() => scrollTo({ top: y, behavior: "instant" }));
});
document.addEventListener("change", (ev) => {
  if (ev.target.id === "eri-zeit") { const e = eriGet(); e.zeit = ev.target.value || "08:00"; e.gemeldet = ""; eriSet(e); }
  if (ev.target.id === "eri-done") { const e = eriGet(); e.genommen = ev.target.checked ? heute() : ""; eriSet(e); }
});
/* Beim Öffnen, beim Zurückkehren in die App und jede Minute prüfen */
setInterval(() => eriMelden(), 60000);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") eriMelden(); });
setTimeout(() => eriMelden(), 3000);

const VERDICT = { "falsch": ["e4", "Falsch"], "stark übertrieben": ["e3", "Stark übertrieben"], "nicht belegt": ["e0", "Nicht belegt"], "teilweise": ["em", "Teilweise richtig"], "stimmt": ["e1", "Stimmt"] };
async function renderMythen() {
  page("Mythen-Check");
  $("main").innerHTML = `<section><h1>Mythen-Check</h1><p class="cap">Wird geladen …</p></section>`;
  const [M] = await Promise.all([fetch("data/mythen.json").then(r => r.json()), loadAll()]);
  $("main").innerHTML = `<section>
    <h1>Mythen-Check</h1>
    <p class="lead">Verbreitete Behauptungen aus Gym, Laufgruppe und Social Media – geprüft an der Studienlage. Jede Einschätzung stützt sich auf die Quellen des jeweiligen Themas.</p>
    <div class="myth-list">${M.items.filter(m => cache[m.topic]).map(m => { const t = cache[m.topic]; const [c, lab] = VERDICT[m.v];
      return `<article class="card myth"><div class="myth-head"><span class="verdict ${c}">${lab}</span><span class="pill ev-${m.ev}">Evidenz ${m.ev}</span></div>
        <h3>„${m.m}“</h3><p>${m.t}</p>
        <span class="cite">[${m.s.map(k => t.sources[k].short).join("; ")}]</span>
        <a class="go" href="#${m.topic}">Mehr unter ${t.title} →</a></article>`; }).join("")}</div>
    <p class="cap">Stand ${fmtDate(M.stand)}.</p></section>`;
  window.scrollTo(0, 0);
}


/* --- Hinweise und Haftungsausschluss --- */
const DISCLAIMER = [
  ["Automatisch erstellt", "Literaturrecherche, Auswertung und Zusammenfassungen auf dieser Website werden mit Hilfe künstlicher Intelligenz erstellt und nicht vollständig von Menschen geprüft. Trotz mehrerer Prüfschritte können Fehler, Auslassungen oder Fehlinterpretationen enthalten sein. Es wird kein Anspruch auf Richtigkeit, Vollständigkeit oder Aktualität erhoben."],
  ["Keine Beratung", "Die Inhalte dienen ausschließlich der allgemeinen Information und ersetzen keine ärztliche, ernährungs- oder sportwissenschaftliche Beratung. Bei Erkrankungen, Medikamenteneinnahme, Schwangerschaft oder Stillzeit sowie vor der Einnahme von Nahrungsergänzungsmitteln sollte ärztlicher Rat eingeholt werden."],
  ["Umsetzung auf eigene Gefahr", "Angaben zu Dosierungen, Einnahme, Ernährung und Training sind aus Studien abgeleitet und können im Einzelfall abweichen. Es können Nebenwirkungen, Wechselwirkungen oder Schäden auftreten, die in den Studien nicht erfasst wurden oder noch nicht bekannt sind. Jede Umsetzung erfolgt auf eigene Verantwortung und eigenes Risiko."],
  ["Trainingstagebuch und Coach", "Auswertungen, Gewichtsvorschläge, Plan-Check, Ziele und Selbstexperimente werden automatisch aus deinen Eingaben und aus Mittelwerten der Studien dieser Seite berechnet. Sie sind Schätzungen zur Orientierung, keine individuelle Trainings-, Ernährungs- oder medizinische Beratung; Grenzen der jeweiligen Auswertung stehen direkt daneben."],
  ["Haftungsausschluss", "Soweit gesetzlich zulässig, übernimmt der Betreiber keine Haftung für Schäden oder sonstige Folgen, die aus der Nutzung oder Umsetzung der Inhalte dieser Website entstehen. Für Inhalte verlinkter externer Seiten sind ausschließlich deren Betreiber verantwortlich."]];
function disclaimerHTML(short) {
  if (short) return `<div class="card disclaimer" role="note"><h3>Hinweis</h3><p>Diese Inhalte werden mit Hilfe künstlicher Intelligenz recherchiert und zusammengefasst; Fehler sind möglich, es besteht kein Anspruch auf Richtigkeit oder Vollständigkeit. Angaben zu Dosierungen und Anwendung können im Einzelfall abweichen oder unbekannte Risiken haben. Umsetzung auf eigene Gefahr, keine Haftung für Folgen. <a href="#hinweis">Vollständiger Haftungsausschluss</a></p></div>`;
  return `<div class="card disclaimer" role="note">${DISCLAIMER.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join("")}</div>`;
}
/* --- Teilen: feste Adresse, damit es auch aus der installierten App und der claude.ai-Fassung klappt --- */
const SITE = "https://bigbraffel.github.io/ts-performance-science/";
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-share]"); if (!b) return;
  const d = { title: "TS Performance Science", text: "Forschungsstand zu Training, Ernährung und Supplementen – im Browser öffnen und über „App installieren“ aufs Handy holen:", url: SITE };
  if (navigator.share) { try { await navigator.share(d); } catch (err) {} return; }
  const alt = b.textContent;
  try { await navigator.clipboard.writeText(`${d.text} ${SITE}`); b.textContent = "Link kopiert ✓"; } catch (err) { prompt("Link zum Teilen:", SITE); }
  setTimeout(() => { b.textContent = alt; }, 2000);
});
/* --- Melden: schwebender Knopf; Meldungen werden als GitHub-Issues gesammelt und bei der nächsten Aktualisierung geprüft --- */
const REPO = "https://github.com/BigBraffel/ts-performance-science";
let fabArt = "Inhalt";
function fabText() {
  const ort = `${document.title} (${location.href})`, txt = $("fab-text").value.trim();
  return { title: `[${fabArt}] ${(txt.split("\n")[0] || document.title).slice(0, 70)}`, body: `Art: ${fabArt}\nSeite: ${ort}\nGerät: ${navigator.userAgent}\n\n${txt || "(bitte beschreiben)"}\n` };
}
function fabOpen(open) { $("fab-panel").hidden = !open; $("fab").setAttribute("aria-expanded", String(open)); if (open) { $("fab-ort").textContent = "Wird mitgesendet: " + document.title; $("fab-text").focus(); } }
$("fab").addEventListener("click", () => fabOpen($("fab-panel").hidden));
$("fab-art").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; fabArt = b.dataset.art; $("fab-art").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
$("fab-gh").addEventListener("click", () => { const m = fabText(); open(`${REPO}/issues/new?title=${encodeURIComponent(m.title)}&body=${encodeURIComponent(m.body)}`, "_blank", "noopener"); fabOpen(false); });
$("fab-copy").addEventListener("click", async () => { const m = fabText(); try { await navigator.clipboard.writeText(`${m.title}\n\n${m.body}`); $("fab-copy").textContent = "Kopiert ✓"; } catch (e) { $("fab-copy").textContent = "Kopieren nicht möglich"; } setTimeout(() => { $("fab-copy").textContent = "Text kopieren"; }, 2000); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("fab-panel").hidden) fabOpen(false); });

/* ===== Einführung: geführte Tour, beim ersten Besuch automatisch, sonst über „Hilfe“ ===== */
