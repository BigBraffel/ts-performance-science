/* Navigation, Laden und Darstellung eines Themas inkl. Wirkungsübersicht und Zielgruppen */
/* ----- Navigation ----- */
function routeOf(hash) {
  const h = (hash || "").replace("#", "").split("?")[0];
  if (PAGES.includes(h)) return { topic: h };
  for (const g of NAV) for (const it of g.items) {
    if (it.id === h) return { topic: it.id };
    for (const c of it.children || []) if (c.id === h) return c.var ? { topic: c.topic, scroll: "var-" + c.var } : { topic: c.id };
  }
  return { topic: "start" };
}
function navItem(it, cur) {
  const ok = AVAILABLE.includes(it.id) || PAGES.includes(it.id);
  if (it.var) return `<li class="zone"><a href="#${it.id}"${it.id === cur ? ' class="active"' : ""}>${it.title}</a></li>`;
  return `<li><a href="#${it.id}" class="${it.id === cur ? "active" : ""}${ok ? "" : " planned"}"${it.id === cur ? ' aria-current="page"' : ""}>${it.title}${ok ? "" : " <em>geplant</em>"}</a></li>`;
}
function renderNav(cur) {
  /* Werkzeuge im Menü: wenige Kacheln; Coach, Stack und Sicherung sind Reiter im Tagebuch, Start und Mein Ziel stehen auf dem Handy in der unteren Leiste */
  const akt = (id) => id === cur || (id === "training" && ["coach", "stack", "sync"].includes(cur));
  $("nav-tools").innerHTML = `<div class="tool-grid">${NAV_WERKZEUGE.map(([id, ic, t, breit]) => `<a href="#${id}" class="${breit ? "nur-breit" : ""}${akt(id) ? " active" : ""}"${akt(id) ? ' aria-current="page"' : ""}><span aria-hidden="true">${ic}</span>${t}</a>`).join("")}</div>
    <div class="tool-meta"><a href="#arbeitsweise"${cur === "arbeitsweise" ? ' aria-current="page"' : ""}>So arbeiten wir</a><button type="button" data-tour>Hilfe</button><button type="button" data-share>Teilen</button></div>`;
  $("nav-topics").innerHTML = NAV.map(g => `<h4>${g.group}</h4><ul class="topics">${g.items.map(it => {
    if (!it.children) return navItem(it, cur);
    const open = it.children.some(c => c.id === cur);
    return `<li><details class="grp"${open ? " open" : ""}><summary>${it.title}<span class="n">${it.children.length}</span></summary><ul class="topics sub">${it.children.map(c => navItem(c, cur)).join("")}</ul></details></li>`;
  }).join("")}</ul>`).join("");
}
function scrollToId(id) { const el = $(id); if (!el) return; if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute("href").slice(1);
  if (id.startsWith("ref-") || id.startsWith("var-")) { e.preventDefault(); scrollToId(id); }
});
document.addEventListener("click", (e) => { const b = e.target.closest("[data-scroll]"); if (b) scrollToId(b.dataset.scroll); });

/* Inhaltsverzeichnis: ab 1400 px als rechte Spalte, sonst in der Seitenleiste; der aktuelle Abschnitt wird markiert */
const WIDE = matchMedia("(min-width: 1400px)");
function placeToc() { (WIDE.matches ? $("rail") : $("toc-slot")).append($("toc-nav")); }
WIDE.addEventListener("change", placeToc); placeToc();
let spyEls = [], spyRaf = 0;
function tocSpy() { spyEls = [...$("toc").querySelectorAll("[data-scroll]")].map(b => [$(b.dataset.scroll), b]).filter(([el]) => el); spyUpdate(); }
function spyUpdate() {
  let cur = null;
  for (const [el, b] of spyEls) if (el.getBoundingClientRect().top < innerHeight * 0.3) cur = b;
  spyEls.forEach(([, b]) => { b.classList.toggle("current", b === cur); if (b === cur) b.setAttribute("aria-current", "location"); else b.removeAttribute("aria-current"); });
  if (cur && WIDE.matches) { const box = $("rail"), r = cur.getBoundingClientRect(), rb = box.getBoundingClientRect(); if (r.top < rb.top + 40 || r.bottom > rb.bottom - 40) box.scrollTop += r.top - rb.top - rb.height / 3; }
}
addEventListener("scroll", () => { if (!spyRaf) spyRaf = requestAnimationFrame(() => { spyRaf = 0; spyUpdate(); }); }, { passive: true });

/* ----- Laden ----- */
async function load() {
  const r = routeOf(location.hash);
  if (r.topic !== "suche") $("q").value = "";
  renderNav(location.hash.replace("#", "") || r.topic);
  const bb = SUPPS.includes(r.topic) || ["vergleich", "sicherheit", "wechselwirkungen"].includes(r.topic) ? "supplemente" : ["stack", "sync", "coach"].includes(r.topic) ? "training" : r.topic;
  document.querySelectorAll("[data-bb]").forEach(a => { const on = a.dataset.bb === bb; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  spyEls = [];
  const PAGE_FN = { supplemente: renderSupOverview, suche: renderSearch, neu: renderNews, glossar: renderGlossar, hinweis: renderHinweis, datenschutz: renderDatenschutz,
    start: renderStart, ziel: renderZiel, mythen: renderMythen, vergleich: renderVergleich, sicherheit: renderSicherheit, wechselwirkungen: renderWW, stack: renderStack, training: renderTraining, coach: renderCoach, sync: renderSync, arbeitsweise: renderArbeitsweise };
  if (PAGE_FN[r.topic]) return PAGE_FN[r.topic]();
  if (!AVAILABLE.includes(r.topic)) return renderPlanned(r.topic);
  if (!cache[r.topic]) {
    try { cache[r.topic] = await (await fetch(`data/topics/${r.topic}.json`)).json(); }
    catch (e) { $("main").innerHTML = navigator.onLine ? `<section><div class="card empty"><h2>Thema konnte nicht geladen werden</h2><p>Bitte die Seite neu laden.</p></div></section>`
      : `<section><div class="card empty"><h2>Dieses Thema ist noch nicht offline gespeichert</h2><p>Sobald das Gerät wieder Internet hat, werden alle Themen automatisch gespeichert.</p></div></section>`; return; }
  }
  T = cache[r.topic]; active = "alle";
  renderTopic(T);
  applyGlossar($("main"));
  mountSelbst(T);
  document.title = `${T.title} – TS Performance Science`;
  const pend = pendingScroll; pendingScroll = null;
  if (r.scroll || pend) setTimeout(() => scrollToId(r.scroll || pend), 50); else window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => { setMenu(false); load(); });
function setMenu(open) { document.querySelector(".side").classList.toggle("open", open); $("menu-btn").setAttribute("aria-expanded", String(open)); }
$("menu-btn").addEventListener("click", () => setMenu(!document.querySelector(".side").classList.contains("open")));
function findTitle(id) { for (const g of NAV) for (const it of g.items) { if (it.id === id) return it.title; for (const c of it.children || []) if (c.id === id) return c.title; } return id; }
function renderPlanned(id) {
  $("toc").innerHTML = "";
  $("main").innerHTML = `<section><h1>${findTitle(id)}</h1><div class="card empty"><p>Dieses Thema wird gerade aufgebaut. Sobald die erste Literatursichtung abgeschlossen ist, erscheint hier der Forschungsstand.</p></div></section>`;
}

/* ----- Thema rendern ----- */
function citeList(keys) { return "[" + keys.map(k => `<a href="#ref-${k}">${T.sources[k] ? T.sources[k].short : k}</a>`).join("; ") + "]"; }
const LV_NAMES = ["Positionspapier / Umbrella Review", "Metaanalyse", "Systematischer Review", "Einzelstudie", "Narrativer Review / Sonstiges"];
function srcLevel(type) {
  const x = (type || "").toLowerCase();
  if (/umbrella|positionspapier|konsens|position stand|leitlinie/.test(x)) return 0;
  if (/meta|cochrane/.test(x)) return 1;
  if (/systematisch/.test(x)) return 2;
  if (/rct|studie|kohorte/.test(x) && !/review/.test(x)) return 3;
  return 4;
}
function rankFindings(v, t) {
  const plain = (x) => x.replace(/&amp;/g, "&").replace(/<[^>]+>/g, "");
  return v.key.map((k, i) => {
    const txt = plain(k);
    const hits = v.s.filter(key => { const s = t.sources[key]; if (!s) return false;
      const sh = plain(s.short).replace(/\s*\([^)]*\)\s*$/, ""); if (txt.includes(sh)) return true;
      const m = sh.match(/^(.*?),\s*(\d{4}[a-z]?)$/); return m ? txt.includes(`${m[1]} (${m[2]})`) : false; });
    const lv = hits.length ? Math.min(...hits.map(key => srcLevel(t.sources[key].type))) : 4;
    const yr = hits.length ? Math.max(...hits.map(key => t.sources[key].year || 0)) : 0;
    const km = txt.match(/(\d[\d.\u202f\u00a0 ]*)\s+(?:randomisierte\s+|kontrollierte\s+|placebokontrollierte\s+)?(?:Studien|RCTs|Interventionsstudien|Kohortenstudien)/);
    const n = km ? parseInt(km[1].replace(/[^\d]/g, ""), 10) : 0;
    return { k, i, lv, yr, n };
  }).sort((a, b) => a.lv - b.lv || b.n - a.n || b.yr - a.yr || a.i - b.i);
}
/* Dosierung: Mindestdosis, Obergrenze des Nutzens, Nebenwirkungen, Sicherheitsgrenze – nur Werte aus den zitierten Quellen */
const DOS_ART = { med: "Mindestens wirksam", max: "Obergrenze des Nutzens", nw: "Mehr Nebenwirkungen ab", safe: "Sicherheitsgrenze" };
function dosisHTML(t) {
  return `<h3 class="dos-h">Dosierung: Minimum, Maximum, Sicherheit</h3>
    <p class="lead">Wie viel braucht es mindestens, ab wann bringt mehr nichts mehr, und wo beginnen Risiken? Grün ist der Bereich mit Nutzen, gelb kostet nur noch Geld ohne Zusatznutzen, orange und rot bedeuten mehr Nebenwirkungen bzw. Überschreitung der Sicherheitsgrenze. Fehlt eine Grenze, ist sie nicht erforscht.</p>
    ${t.dosis.map((d, i) => `<figure class="fig wide card dos" style="margin:0 0 12px"><h5>${d.titel}</h5>
      <div class="chart" id="dos-${i}"></div><details class="table-view"><summary>Als Tabelle</summary><div id="dos-${i}-tbl"></div></details>
      <ul class="dos-l">${d.marks.map(m => `<li><b>${m.l || DOS_ART[m.art]}: ${String(m.w).replace(".", ",")} ${d.opts.unit || ""}</b> – ${m.t} <span class="cite">${citeList(m.s)}</span></li>`).join("")}</ul>
      ${d.hinweis ? `<p class="cap">${d.hinweis}</p>` : ""}</figure>`).join("")}`;
}
/* In der App und am Handy starten die Abschnitte „Im Detail“ geschlossen, damit die Seite nicht überlädt */
const varsGeschlossen = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true || matchMedia("(max-width: 899px)").matches;
/* Wichtigste Abbildungen eines Themas (Feld kern: Abbildungs-IDs aus vars) – erscheinen zusätzlich im Kurzfazit */
function kernFigs(t) { return (t.kern || []).map(id => { for (const v of t.vars) { const f = (v.figs || []).find(f => f.id === id); if (f) return { f, v }; } return null; }).filter(Boolean); }
function kernHTML(t) {
  const k = kernFigs(t); if (!k.length) return "";
  const fig = ({ f, v }) => `
    <figure class="fig card${f.type === "dosis" || f.type === "forest" || f.type === "dots" ? " wide" : ""}" style="margin:0">
      <h5>${f.title}</h5><div class="chart chart-${f.type}" id="k-${f.id}"></div>
      <figcaption class="cap">${f.cap} <a href="#var-${v.id}">Mehr zu ${v.name} →</a></figcaption>
      <details class="table-view"><summary>Als Tabelle anzeigen</summary><div class="tbl-wrap" id="k-${f.id}-tbl"></div></details>
    </figure>`;
  /* zwei Grafiken sichtbar, weitere aufklappbar */
  return `<h2>Das Wichtigste in Grafiken</h2><div class="figrow kern">${k.slice(0, 2).map(fig).join("")}</div>${k.length > 2 ? `<details class="mehr liste"><summary>Weitere ${k.length - 2} Grafiken</summary><div class="figrow kern">${k.slice(2).map(fig).join("")}</div></details>` : ""}`;
}
const takeawayHTML = (x) => `
      <article class="card takeaway">
        <div class="head"><h3>${x.t}</h3><span class="pill ev-${x.ev}">${evLabel[x.ev]}</span></div>
        <p>${x.p}</p><span class="cite">${citeList(x.s)}</span>
      </article>`;
function renderTopic(t) {
  const varsZu = varsGeschlossen();
  const srcN = Object.keys(t.sources).length;
  const years = Object.values(t.sources).map(s => s.year).filter(Boolean);
  const intro = t.intro ? `<div class="card" style="display:flex;flex-direction:column;gap:8px">${t.intro}</div>` : "";
  $("main").innerHTML = `
  <section id="ueberblick">
    <div class="status-bar">
      <span><b>Stand:</b> ${fmtDate(t.stand)}</span>
      <span><b>Quellen:</b> <span class="num">${srcN}</span> (${Math.min(...years)}–${Math.max(...years)})</span>
      <span><b>Automatische Aktualisierung:</b> wöchentlich (montags)</span>
    </div>
    <h1>${t.title}</h1>
    ${t.kurz ? `<p class="kurz"><span class="label">Kurz gesagt</span>${t.kurz}</p>` : ""}
    ${t.def ? `<details class="card def-box"><summary class="label">Definition</summary><p>${t.def.t}</p><span class="cite">${citeList(t.def.s)}</span></details>` : ""}
    <p class="lead">${t.lead}</p>
    ${intro}
    <h2>Kurzfazit</h2>
    <div class="takeaways">${t.takeaways.slice(0, 4).map(takeawayHTML).join("")}</div>
    ${t.takeaways.length > 4 ? `<details class="mehr liste"><summary>Weitere ${t.takeaways.length - 4} Kernaussagen</summary><div class="takeaways">${t.takeaways.slice(4).map(takeawayHTML).join("")}</div></details>` : ""}
    ${kernHTML(t)}
  </section>
  ${t.matrix ? `<section id="wirkung">
    <h2>Wirkungsübersicht</h2>
    <p class="lead">Alle untersuchten Wirkungen auf einen Blick. Für Befund und Quellen eine Zeile anklicken.</p>
    <div class="filters" role="group" aria-label="Bereich filtern" id="mx-filters"></div>
    ${hatZG([t]) ? zgButtons("mx-zg") : ""}
    <div class="card mx" id="mx" style="margin-top:12px"></div>
    <details class="card table-view" style="margin-top:12px"><summary>Was bedeuten Buchstabe und Farbe?</summary><div style="margin-top:14px">${mxLegend()}</div></details>
  </section>` : ""}
  <section id="ableitungen">
    <h2>${t.rxtitle || "Ableitungen für die Praxis"}</h2>
    <p class="lead">${t.rxlead}</p>
    <div class="rx">${t.rx.map(c => `<div class="card"><span class="label">${c.label}</span><span class="value">${c.value}</span><p>${c.text}</p><span class="cite">[${c.cite}]</span></div>`).join("")}</div>
    ${t.note ? `<p class="note">${t.note}</p>` : ""}
    ${t.dosis ? dosisHTML(t) : ""}
    ${SUPPS.includes(t.id) ? `<div id="konsens"></div>` : ""}
  </section>
  ${selbstHTML(t)}
  <section id="variablen">
    <h2>${t.varstitle || "Im Detail"}</h2>
    <p class="lead">${t.varslead || "Je Abschnitt: Befunde, eigene Abbildungen aus den berichteten Kennzahlen, kritische Einordnung und Quellen. Die Befunde sind nach Aussagekraft der Quelle geordnet: Positionspapiere und Umbrella Reviews zuerst, dann Metaanalysen, systematische Reviews, Einzelstudien und narrative Reviews; innerhalb einer Stufe zuerst die Arbeiten mit den meisten Studien, dann die neuesten. Effektstärken (SMD/ES) sind standardisierte Mittelwertunterschiede: etwa 0,2 gilt als klein, 0,5 als mittel, 0,8 als groß."}</p>
    <div class="vars">${t.vars.map(v => `
      <details class="card var" id="var-${v.id}"${varsZu ? "" : " open"}>
        <summary><h3>${v.name}</h3><span class="pill ev-${v.ev}">${evLabel[v.ev]}</span><span class="q">${v.q}${oldNote(v.s, t.sources)}</span></summary>
        <div class="body">
          <div><h4>Befunde, nach Aussagekraft geordnet</h4><ol class="findings">${rankFindings(v, t).map(f => `<li class="lv${f.lv}"><span class="lvl">${LV_NAMES[f.lv]}${f.n ? " · " + f.n + " Studien" : ""}${f.yr ? " · " + f.yr : ""}</span><span>${f.k}</span></li>`).join("")}</ol></div>
          <div><h4>Quellen</h4><ul>${v.s.map(k => `<li><a href="#ref-${k}">${t.sources[k].short}</a> · ${t.sources[k].type}</li>`).join("")}</ul></div>
          ${v.figs && v.figs.length ? `<div class="figrow">${v.figs.map(f => `
            <figure class="fig${f.wide || f.type === "dosis" || f.type === "forest" || f.type === "dots" ? " wide" : ""}" style="margin:0">
              <h5>${f.title}</h5><div class="chart chart-${f.type}" id="${f.id}"></div>
              <figcaption class="cap">${f.cap}</figcaption>
              <details class="table-view"><summary>Als Tabelle anzeigen</summary><div class="tbl-wrap" id="${f.id}-tbl"></div></details>
            </figure>`).join("")}</div>` : ""}
          <div class="crit-box"><h4>Kritische Einordnung</h4><p>${v.critic}</p></div>
        </div>
      </details>`).join("")}</div>
  </section>
  <section id="verlauf">
    <h2>Forschungsverlauf</h2>
    <p class="lead">Wie sich der Kenntnisstand entwickelt hat. Markiert ist, ob eine Arbeit frühere Befunde bestätigt, relativiert oder ihnen widerspricht.</p>
    ${(t.trend || []).length ? `<h3>Wie sich die Einschätzung verändert hat</h3><div class="figrow" style="margin-bottom:18px">${t.trend.map(f => `
      <figure class="fig wide" style="margin:0"><h5>${f.title}</h5><div class="chart chart-trend" id="${f.id}"></div>
        <figcaption class="cap">${f.cap}</figcaption>
        <details class="table-view"><summary>Als Tabelle anzeigen</summary><div class="tbl-wrap" id="${f.id}-tbl"></div></details></figure>`).join("")}</div>` : ""}
    <div class="filters" role="group" aria-label="Verlauf filtern" id="tl-filters"></div>
    <ol class="timeline" id="timeline"></ol>
  </section>
  <section id="quellen">
    <h2>Quellen</h2>
    <p class="lead">Zitiert nach APA 7 (deutsche Fassung). Die Markierung zeigt Studientyp und ob Volltext oder nur Abstract ausgewertet wurde; „Volltext frei“ führt zum kostenlosen Volltext bei Europe PMC.</p>
    <ol class="refs">${Object.entries(t.sources).sort((a, b) => a[1].apa.localeCompare(b[1].apa, "de")).map(([k, s]) => `<li id="ref-${k}">${s.apa}${s.doi ? ` <a href="https://doi.org/${s.doi}">https://doi.org/${s.doi}</a>` : ""}<span class="meta"><span class="pill neutral">${s.type}</span><span class="pill neutral">${s.basis}</span>${s.pmcid ? `<a class="pill oa" href="https://europepmc.org/article/PMC/${s.pmcid.replace(/^PMC/, "")}" target="_blank" rel="noopener" title="Frei verfügbarer Volltext bei Europe PMC">Volltext frei ↗</a>` : ""}${s.flag ? `<span class="pill flag">${s.flag}</span>` : ""}</span></li>`).join("")}</ol>
  </section>
  <section id="methodik">
    <h2>Methodik</h2>
    <div class="method">
      <div class="card"><h3>Evidenzhierarchie</h3><ol>
        <li>Positionspapiere auf Basis von Übersichtsarbeiten (Umbrella Reviews)</li>
        <li>Netzwerk-Metaanalysen und Metaanalysen / Metaregressionen</li>
        <li>Systematische Reviews ohne Metaanalyse</li>
        <li>Randomisierte kontrollierte Einzelstudien</li>
        <li>Sonstige Studien (historisch, nicht randomisiert)</li></ol></div>
      <div class="card"><h3>Evidenzgrad je Aussage</h3>
        <p><span class="pill ev-hoch">Hoch</span> mehrere Metaanalysen stimmen überein, aktuelle Bestätigung.</p>
        <p style="margin-top:8px"><span class="pill ev-moderat">Moderat</span> Metaanalysen vorhanden, aber Widersprüche, kleine Effekte oder methodische Grenzen.</p>
        <p style="margin-top:8px"><span class="pill ev-niedrig">Niedrig</span> nur systematische Reviews ohne Metaanalyse oder wenige Studien.</p></div>
      <div class="card"><h3>Grenzen</h3><p>${t.limits || "Ausgewertet wurden überwiegend Abstracts; Zahlen stammen aus den Abstracts. Abbildungen der Originalarbeiten werden aus urheberrechtlichen Gründen nicht übernommen. Die automatische Aktualisierung läuft wöchentlich (montags) über eine feste PubMed-Suchanfrage je Thema; jeder neue Treffer wird anhand von Einschlusskriterien gesichtet, ergänzt durch eine Websuche nach Preprints und Positionspapieren."}</p></div>
    </div>
    <div class="card" id="screening">
      <h3>Screening-Register</h3>
      <p class="cap" id="scr-meta" style="margin:6px 0 12px">Wird geladen …</p>
      <div class="scr-bars" id="scr-bars"></div>
      <details class="table-view" style="margin-top:12px"><summary>Vorgemerkte Arbeiten anzeigen</summary><div class="tbl-wrap" id="scr-v"></div></details>
      <details class="table-view" style="margin-top:6px"><summary>Aufgenommene PubMed-Einträge anzeigen</summary><div class="tbl-wrap" id="scr-a"></div></details>
    </div>
    <div class="card"><h3>Änderungsprotokoll</h3><div class="tbl-wrap"><table>
      <thead><tr><th>Datum</th><th>Änderung</th></tr></thead>
      <tbody>${t.changelog.map(c => `<tr><td class="num">${c.d}</td><td>${c.t}</td></tr>`).join("")}</tbody></table></div></div>
  </section>`;
  $("toc").innerHTML = [["ueberblick", "Kurzfazit"], ...(t.matrix ? [["wirkung", "Wirkungsübersicht"]] : []), ["ableitungen", "Ableitungen"], ...(DOSIS[t.id] ? [["selbst", "Für dich berechnet"]] : TESTS[t.id] ? [["selbst", "Test auswerten"]] : []), ["variablen", t.varstitle || "Im Detail"]].map(([i, l]) => `<li><button type="button" data-scroll="${i}">${l}</button></li>`).join("")
    + `<li><ul class="toc sub">${t.vars.map(v => `<li><button type="button" data-scroll="var-${v.id}">${v.name}</button></li>`).join("")}</ul></li>`
    + [["verlauf", "Forschungsverlauf"], ["quellen", "Quellen"], ["methodik", "Methodik"]].map(([i, l]) => `<li><button type="button" data-scroll="${i}">${l}</button></li>`).join("");
  tocSpy();
  if (t.matrix) { mxArea = "alle"; renderMx(); $("mx-filters").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b) return; mxArea = b.dataset.f; renderMx(); }); }
  renderTimeline();
  $("tl-filters").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b) return; active = b.dataset.f; renderTimeline(); });
  t.vars.forEach(v => (v.figs || []).forEach(f => CHARTS[f.type](f.id, f.data, f.opts || {})));
  kernFigs(t).forEach(({ f }) => CHARTS[f.type](`k-${f.id}`, f.data, f.opts || {}));
  (t.dosis || []).forEach((d, i) => CHARTS.dosis(`dos-${i}`, d.marks, d.opts));
  (t.trend || []).forEach(f => CHARTS.trend(f.id, f.data.map(d => ({ ...d, sub: t.sources[d.s].short })), f.opts));
  loadScreening(t.id);
  if (SUPPS.includes(t.id)) loadKonsens(t.id);
}

/* ----- Wirkungsübersicht ----- */
const LT_TEXT = { A: "Mehrere Metaanalysen oder Umbrella Review", B: "Eine Metaanalyse", C: "Systematische Reviews oder Positionspapiere, keine Metaanalyse", D: "Nur Einzelstudien oder narrative Übersichten", "–": "Keine Daten: keine Übersichtsarbeit gefunden" };
function evLetter(it, sources) {
  if (it.g === "0" || !it.s || !it.s.length) return "–";
  const types = it.s.map(k => ((sources[k] || {}).type || "").toLowerCase());
  if (types.some(t => /umbrella/.test(t))) return "A";
  const ma = types.filter(t => /meta|cochrane/.test(t)).length;
  if (ma >= 2) return "A";
  if (ma === 1) return "B";
  if (types.some(t => /systematisch|positionspapier|position stand|konsens|leitlinie/.test(t))) return "C";
  return "D";
}
const EFF_TEXT = { e1: "Deutlicher Nutzen", e2: "Kleiner Nutzen", e0: "Kein Effekt", em: "Uneinheitlich", e3: "Kleiner Nachteil", e4: "Deutlicher Nachteil" };
function effClass(it) {
  if (it.g === "0" || it.m === 0) return "e0";
  if (it.m === null || it.m === undefined) return "em";
  if (it.b === "schaden") return it.m >= 3 ? "e4" : "e3";
  if (it.b === "neutral") return "e0";
  return it.m >= 3 ? "e1" : "e2";
}
function ltHTML(it, sources, small) {
  const L = evLetter(it, sources), c = effClass(it);
  const tip = `${L === "–" ? LT_TEXT["–"] : "Evidenz " + L + ": " + LT_TEXT[L]} · Farbe: ${it.b === "neutral" && c === "e0" && it.m ? "weder Nutzen noch Nachteil" : EFF_TEXT[c]}`;
  return `<span class="lt ${c}${small ? " small" : ""}" title="${esc(tip)}" aria-label="${esc(tip)}"><b>${L}</b></span>`;
}
const AREAS = [["alle", "Alle"], ["Leistung", "Leistung"], ["Regeneration", "Regeneration"], ["Gesundheit", "Gesundheit"]];
const KAT = [["kraft", "Kraft und Muskelfunktion"], ["masse", "Muskelmasse und Körperbau"], ["ausdauer", "Schnellkraft und Ausdauer"], ["regeneration", "Erholung und Regeneration"],
  ["entzuendung", "Entzündung"], ["hormone", "Hormone"], ["herz", "Herz-Kreislauf und Stoffwechsel"], ["stoffwechsel", "Herz-Kreislauf und Stoffwechsel"], ["infekte", "Immunsystem und Infekte"],
  ["knochen", "Knochen"], ["gehirn", "Gehirn und Schlaf"], ["psyche", "Psyche und Stress"], ["koerper", "Muskelmasse und Körperbau"], ["darm", "Verdauung und Haut"], ["haut", "Verdauung und Haut"],
  ["status", "Nährstoffstatus"], ["sicherheit", "Sicherheit und Nebenwirkungen"]];
const ICON_DOC = '<svg width="13" height="15" viewBox="0 0 13 15" aria-hidden="true"><path d="M2 1h6l3 3v10H2z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4 7h5M4 9.5h5M4 12h3" stroke="currentColor" stroke-width="1.2"/></svg>';
const ICON_PERS = '<svg width="13" height="14" viewBox="0 0 13 14" aria-hidden="true"><circle cx="6.5" cy="4" r="2.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.2 13.3c.6-3 2.7-4.6 5.3-4.6s4.7 1.6 5.3 4.6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
function effLabel(it) {
  if (it.g === "0") return "Nicht untersucht";
  if (it.m === 0) return "Kein Effekt";
  if (it.m === null || it.m === undefined) return "Uneinheitlich";
  const dir = it.d === "auf" ? "Zunahme" : "Abnahme";
  if (it.m === -1) return `${dir}, Größe nicht angegeben`;
  return `${["", "Sehr kleine", "Kleine", "Mittlere", "Große"][it.m]} ${dir}`;
}
function effGlyph(it) {
  const W = 52, H = 20;
  if (it.g === "0") return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg>`;
  if (it.m === 0) return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect x="2" y="9" width="16" height="3" rx="1.5" fill="currentColor"/></svg>`;
  if (it.m === null || it.m === undefined) return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M2 7.5c3-3 5 3 8 0s5-3 8 0M2 13.5c3-3 5 3 8 0s5-3 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  const up = it.d === "auf";
  const arrow = up ? `<path d="M10 2 4 9h4v9h4V9h4z" fill="currentColor"/>` : `<path d="M10 18 4 11h4V2h4v9h4z" fill="currentColor"/>`;
  const bars = [0, 1, 2, 3].map(i => { const h = 6 + i * 4; return `<rect x="${24 + i * 7}" y="${18 - h}" width="5" height="${h}" rx="1.5" fill="${it.m > i ? "currentColor" : "var(--line)"}"/>`; }).join("");
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${arrow}${bars}</svg>`;
}
function newestYear(keys, sources) { return Math.max(0, ...keys.map(k => (sources[k] || {}).year || 0)); }
function oldNote(keys, sources) {
  const y = newestYear(keys, sources);
  return y && NOW_YEAR - y > OLD_AFTER ? ` <span class="old-note" title="Die neueste Quelle zu diesem Punkt ist von ${y}. Die Studienlage ist älter als ${OLD_AFTER} Jahre.">Stand der Forschung: ${y}</span>` : "";
}

/* ----- Zielgruppen und zusammengefasste Wirkungen -----
   Jede Wirkung (item) kann tragen: w = Oberbegriff (gleiche Zielgröße, z. B. „Maximalkraft“), pop = Zielgruppe der Studien.
   Items mit gleichem w in einer Gruppe werden zu einer Zeile zusammengefasst und lassen sich aufklappen. */
const ZG = [["alle", "Alle", "Alle Befunde"], ["einsteiger", "Einsteiger", "Jüngere Erwachsene, untrainiert oder Freizeitsport"], ["trainiert", "Trainierte", "Trainierte Sportler und Athleten"], ["aelter", "Ältere", "Ältere Erwachsene, etwa ab 60 Jahren"]];
const ZG_KURZ = { alle: "gemischte Gruppen", einsteiger: "Einsteiger", trainiert: "Trainierte", aelter: "Ältere" };
let zg = "alle"; try { zg = localStorage.getItem("fs-zg") || "alle"; } catch (e) {}
const zgOk = (it) => zg === "alle" || !it.pop || it.pop === "alle" || it.pop === zg;
/* Zielgruppen-Knöpfe nur anbieten, wo sie etwas ändern: mindestens eine Nutzen-Wirkung mit eigener Zielgruppe (Sicherheit/Nachteile werden nie gefiltert) */
const hatZG = (tops) => tops.some(t => t && (t.matrix || []).some(g => g.kat !== "sicherheit" && g.items.some(i => i.pop && i.pop !== "alle" && i.b !== "schaden")));
function zgButtons(id) {
  return `<div class="filters zg" role="group" aria-label="Zielgruppe" id="${id}"><span class="zg-l">Zielgruppe:</span>${ZG.map(([k, l, d]) => `<button type="button" data-zg="${k}" aria-pressed="${k === zg}" title="${d}">${l}</button>`).join("")}</div>`;
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-zg]"); if (!b) return; zg = b.dataset.zg; try { localStorage.setItem("fs-zg", zg); } catch (err) {} const y = scrollY; load().then(() => scrollTo({ top: y, behavior: "instant" })); });
function mergeRows(items, sources, kat) {
  const out = [], by = {};
  /* Sicherheit und Nachteile immer zeigen, auch wenn sie nur in einer anderen Zielgruppe untersucht wurden */
  items.filter(it => kat === "sicherheit" || it.b === "schaden" || zgOk(it)).forEach(it => {
    if (!it.w) { out.push(it); return; }
    if (!by[it.w]) { by[it.w] = []; out.push({ w: it.w, kids: by[it.w] }); }
    by[it.w].push(it);
  });
  return out.map(r => {
    if (!r.kids) return r;
    if (r.kids.length === 1) return { ...r.kids[0], n: `${r.w}: ${r.kids[0].n}` };
    const L = (i) => "ABCD–".indexOf(evLetter(i, sources)), kids = [...r.kids].sort((a, b) => L(a) - L(b) || (b.m || 0) - (a.m || 0));
    /* Stellvertreter: passende Zielgruppe, sonst Befund über gemischte Gruppen; nur ohne beides gilt ein Widerspruch als „uneinheitlich“ */
    const own = kids.filter(k => zg !== "alle" && k.pop === zg), gen = kids.filter(k => !k.pop || k.pop === "alle");
    const rep = (own[0] || gen[0] || kids[0]), pool = own.length ? own : gen.length ? gen : kids;
    const pos = pool.filter(k => k.m > 0), zero = pool.filter(k => k.m === 0);
    const mixed = (pos.length && zero.length && "ABC".includes(evLetter(zero[0], sources))) || new Set(pos.map(k => k.d)).size > 1;
    return { ...rep, n: r.w, s: [...new Set(kids.flatMap(k => k.s))], k: Math.max(...kids.map(k => k.k || 0)) || null, p: Math.max(...kids.map(k => k.p || 0)) || null,
      m: mixed ? null : rep.m, b: mixed ? "neutral" : rep.b, kids, pop: undefined };
  });
}
const mxGroups = (t) => (t.matrix || []).map(g => ({ ...g, items: mergeRows(g.items, t.sources, g.kat) })).filter(g => g.items.length);
function mxRow(it, opt) {
  const cites = it.s.length ? opt.cites(it.s) : "";
  return `<details class="mx-row"><summary>
      <span class="mx-name">${opt.prefix ? `<span class="mx-sup">${opt.prefix}</span>` : ""}${it.n}${zg !== "alle" && (it.pop === zg || (it.kids || []).some(k => k.pop === zg)) ? ` <span class="zg-chip own">eigene Daten: ${ZG_KURZ[zg]}</span>` : ""}${it.s.length ? oldNote(it.s, it.top ? it.top.sources : T.sources) : ""}</span>
      ${ltHTML(it, it.top ? it.top.sources : T.sources)}
      <span class="mx-eff">${effGlyph(it)}<span>${effLabel(it)}${it.b === "schaden" ? ' <em class="mx-warn">Nachteil</em>' : ""}</span></span>
      <span class="mx-evi"><span>${ICON_DOC}${it.k ? `${fmtK(it.k)} Studien` : "Studienzahl k. A."}</span><span>${ICON_PERS}${it.p ? `${fmtK(it.p)} Teilnehmende` : "Teilnehmende k. A."}</span></span>
    </summary>
    <div class="mx-detail">${it.kids ? `<p class="cap">Zusammengefasst aus ${it.kids.length} Befunden. Der Buchstabe der Zeile ergibt sich aus allen Quellen zusammen:</p><ul class="mx-kids">${it.kids.map(k => `<li>${ltHTML(k, it.top ? it.top.sources : T.sources, true)}<div><b>${k.n}</b> <span class="zg-chip">${ZG_KURZ[k.pop || "alle"]}</span> <span class="mx-kid-eff">${effLabel(k)}${k.b === "schaden" ? " · Nachteil" : ""}</span><p>${k.t}</p><span class="cite">${opt.cites.call(opt, k.s)}</span></div></li>`).join("")}</ul>` : `<p>${it.t}${it.pop && it.pop !== "alle" ? ` <span class="zg-chip">${ZG_KURZ[it.pop]}</span>` : ""}</p><span class="cite">${cites}</span>`}${opt.more(it)}</div></details>`;
}
function mxGroup(title, sub, items, opt, open = true) {
  const src = new Set(items.flatMap(i => opt.srcKeys ? opt.srcKeys(i) : i.s)).size;
  return `<details class="mx-grp"${open ? " open" : ""}><summary>
      <span class="mx-gname">${title}${sub ? `<small>${sub}</small>` : ""}</span>
      <span class="mx-gmeta">${items.length} ${items.length === 1 ? "Wirkung" : "Wirkungen"} · ${src} ${src === 1 ? "Quelle" : "Quellen"}</span>
    </summary>${items.map(i => mxRow(i, opt)).join("")}</details>`;
}
const MX_COLS = `<div class="mx-cols" aria-hidden="true"><span>Ziel · Wirkung</span><span>Evidenz</span><span>Effekt</span><span>Datenbasis</span></div>`;
function renderMx() {
  $("mx-filters").innerHTML = AREAS.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === mxArea}">${l}</button>`).join("");
  const groups = mxGroups(T).filter(g => mxArea === "alle" || g.bereich === mxArea);
  const opt = { cites: (keys) => citeList(keys), more: (it) => `<a class="more" href="#var-${it.v}">Zum Abschnitt im Detail →</a>` };
  $("mx").innerHTML = MX_COLS + (groups.length ? groups.map(g => mxGroup(g.ziel, mxArea === "alle" ? g.bereich : "", g.items, opt)).join("") : `<p class="mx-empty">In diesem Bereich wurden keine Wirkungen untersucht.</p>`);
}
function mxLegend() {
  const ex = (m, d, b) => `<span class="eff-key mx-eff">${effGlyph({ m, d })}<span>${effLabel({ m, d })}</span></span>`;
  return `<div class="mx-legend">
    <div><h3>Buchstabe: Welche Evidenz gibt es?</h3><dl>${["A", "B", "C", "D", "–"].map(L => `<dt><span class="lt e0"><b>${L}</b></span></dt><dd>${LT_TEXT[L]}</dd>`).join("")}</dl>
      <p class="cap" style="margin-top:10px">Der Buchstabe ergibt sich automatisch aus den Quellen der jeweiligen Wirkung.</p>
      <h3 style="margin-top:16px">Farbe: Was bewirkt es?</h3>
      <div class="scale">${["e1", "e2", "e0", "e3", "e4"].map(c => `<span class="${c}" style="background:var(--${c});color:var(--${c}-ink)">${EFF_TEXT[c]}</span>`).join("")}</div>
      <p class="cap">Sandfarben: Die Metaanalysen widersprechen sich. Grau steht auch für Veränderungen, die weder Nutzen noch Nachteil sind (z. B. Wassereinlagerung).</p></div>
    <div><h3>Effekt: Wie stark ist die Wirkung?</h3><dl>
      <dt>${ex(1, "auf", "nutzen")}</dt><dd>SMD unter 0,2 bzw. Risikoänderung unter 10 %</dd>
      <dt>${ex(2, "auf", "nutzen")}</dt><dd>SMD 0,2–0,49 bzw. 10–24 %</dd>
      <dt>${ex(3, "auf", "nutzen")}</dt><dd>SMD 0,5–0,79 bzw. 25–49 %</dd>
      <dt>${ex(4, "auf", "nutzen")}</dt><dd>SMD ab 0,8 bzw. ab 50 %</dd>
      <dt>${ex(0, null, "neutral")}</dt><dd>nicht signifikant</dd>
      <dt>${ex(null, null, "neutral")}</dt><dd>Metaanalysen widersprechen sich</dd></dl>
      <p class="cap" style="margin-top:10px">Pfeil nach oben oder unten = Richtung, Balken = Stärke. Nachteile sind zusätzlich mit „Nachteil“ beschriftet. Bei Angaben in Kilogramm, mmHg oder Tagen wird die praktische Bedeutung im Befundtext eingeordnet.</p></div>
    <div><h3>Evidenz</h3><p>Studien und Teilnehmende stammen aus der größten Metaanalyse zu dieser Wirkung, so wie sie im Abstract berichtet werden. „k. A.“ heißt: im Abstract nicht angegeben. Alle Zahlen stammen aus den zitierten Arbeiten; die Einstufung nimmt diese Website vor.</p></div>
  </div>`;
}

