/* Einführung (Tour), Haftungsausschluss, „Für dich berechnet“, Glossar, Forschungsverlauf */
const TOUR_KEY = "fs-tour-v1";
const TOUR = [
  { page: "start", t: "Willkommen bei TS Performance Science", x: "TS steht für <i>Thesaurus Scientiae</i>, die „Schatzkammer des Wissens“. Hier findest du den wissenschaftlichen Forschungsstand zu Training, Ernährung und Supplementen – zusammengefasst, kritisch eingeordnet und mit Quellen belegt. Diese kurze Einführung zeigt dir Schritt für Schritt, wo du was findest." },
  { t: "Wie recherchiert wird", x: "Grundlage sind ausschließlich wissenschaftliche Quellen aus PubMed, auch wenn nur der Abstract verfügbar ist. Jede Woche sucht eine KI automatisch nach neuen Studien, ordnet sie ein und aktualisiert die Seiten. Zurückgezogene Studien werden erkannt und entfernt. Zitiert wird nach APA 7." },
  { t: "Wie eingeordnet wird", x: "Nicht jede Studie zählt gleich viel. Ganz oben stehen Umbrella Reviews und Positionspapiere, dann Metaanalysen, systematische Reviews, Einzelstudien und zuletzt narrative Übersichten. Sagt eine Metaanalyse A und eine Einzelstudie B, gilt vermutlich A. Ältere Studien bleiben im Forschungsverlauf sichtbar." },
  { t: "Bitte beachten", x: "Die Seite ist im Aufbau, und an vielem wird noch gearbeitet. Recherche und Zusammenfassung macht eine KI: Fehler sind möglich, es gibt keinen Anspruch auf Richtigkeit oder Vollständigkeit. Dosierungen und Empfehlungen setzt du auf eigene Gefahr um; es kann unbekannte Risiken geben. Keine Haftung für Folgen. <a href=\"#hinweis\" data-tour-end>Vollständiger Haftungsausschluss</a>" },
  { sel: "#q", menu: true, t: "Suche", x: "Schon beim Tippen erscheinen passende Themen; Enter durchsucht alle Befunde, Empfehlungen und Quellen – zum Beispiel nach „Koffein“ oder „Schlaf“. Am Computer springt die Taste <b>/</b> direkt hierher, am Handy findest du die Suche in der Leiste unten. Der runde Knopf oben schaltet zwischen hellem, dunklem und automatischem Farbschema." },
  { sel: "#nav-tools", menu: true, t: "Werkzeuge", x: "<b>Tagebuch &amp; Coach</b> enthält Wochenplan, Auswertung, Supplement-Stack und Sicherung. <b>Mein Ziel</b> stellt Themen und Supplemente zu deinem Ziel zusammen. <b>Mythen-Check</b> prüft verbreitete Behauptungen. <b>Neu</b> zeigt alle Änderungen und die <b>Studie im Fokus</b>, <b>Glossar</b> erklärt Fachbegriffe, <b>So arbeiten wir</b> zeigt, wie Studien gefunden und bewertet werden. Über <b>Hilfe</b> startest du diese Einführung erneut, über <b>Teilen</b> schickst du die App an Freunde." },
  { sel: "#nav-topics > ul:first-of-type", menu: true, t: "Themen", x: "Drei Bereiche: Training (hier zu sehen), Ernährung und Supplemente. Ein Klick auf eine Gruppe klappt sie auf. Bei den Supplementen gibt es zusätzlich eine Übersicht mit <b>Evidenz-Karte</b> (alle Supplemente als Ballons nach Effekt und Evidenz), einen direkten Vergleich zweier Präparate, alle Risiken auf einen Blick, einen Wechselwirkungs-Check und den Stack-Baukasten für deine eigene Kombination." },
  { page: "kreatin", sel: ".takeaways > :first-child", t: "Jede Themenseite: das Kurzfazit", x: "Oben stehen die wichtigsten Aussagen, jede als eigene Karte wie diese. Das Etikett zeigt, wie gut sie belegt sind: <b>hoch</b> (mehrere übereinstimmende Metaanalysen), <b>moderat</b> oder <b>niedrig</b> (wenige oder widersprüchliche Studien). Unterstrichene Fachbegriffe erklären sich beim Antippen." },
  { page: "kreatin", sel: ["#wirkung .mx-cols", "#wirkung .mx-grp > summary", "#wirkung .mx-grp > .mx-row:nth-of-type(2)"], t: "Wirkungsübersicht", x: "Bei Supplementen und Ernährungsthemen, nach Zielen gruppiert (hier: Kraft). Der <b>Buchstabe</b> sagt, worauf eine Aussage beruht – A mindestens zwei Metaanalysen, B eine Metaanalyse, C systematische Reviews oder Positionspapiere, D nur Einzelstudien. Die <b>Farbe</b> zeigt den Effekt: dunkelgrün stark, hellgrün klein, grau kein Effekt, sandfarben uneinheitlich, rot ein Nachteil. Über <b>Zielgruppe</b> wählst du Einsteiger, Trainierte oder Ältere; zusammengefasste Zeilen lassen sich aufklappen und zeigen die einzelnen Befunde. Unter den Ableitungen steht zudem ein <b>Abgleich mit Expertenkonsens</b> (IOC, AIS)." },
  { page: "kreatin", sel: "#ableitungen .rx > :first-child", t: "Ableitungen für die Praxis", x: "Was folgt daraus für Training und Ernährung? Dosierung, Zeitpunkt, für wen es sich lohnt – jeweils mit Quelle. Darunter rechnet „Für dich berechnet“ die Dosierungen auf dein Körpergewicht um; bei Kraft- und Ausdauerdiagnostik kannst du dort deine Testergebnisse auswerten." },
  { page: "kreatin", sel: "#variablen .findings > li:first-child", t: "Im Detail", x: "Jeder Abschnitt listet die Befunde nach Aussagekraft – wie hier: Studienart, Zahl der Studien und Jahr stehen über jedem Befund, Metaanalysen zuerst. Die Abbildungen zeigen Effektgrößen; beim Darüberfahren erscheinen Details, darunter gibt es jede Grafik als Tabelle. Die <b>kritische Einordnung</b> erklärt Schwächen und Widersprüche." },
  { page: "kreatin", sel: "#timeline > li:first-child", t: "Forschungsverlauf", x: "Wie hat sich die Einschätzung über die Jahre entwickelt? Die Zeitleiste – hier ihr erster Eintrag – markiert Bestätigungen und Widersprüche; bei einigen Themen zeigt ein Diagramm, wie sich der geschätzte Effekt mit neuen Metaanalysen verändert hat." },
  { page: "kreatin", sel: "#quellen li:first-child", t: "Quellen, Methodik und Fehler melden", x: "Alle Quellen im APA-Format mit Link zu PubMed, wie diese hier; ältere Arbeiten sind als „ältere Quelle“ gekennzeichnet. Unter Methodik stehen Suchanfrage und gesichtete Treffer. Fällt dir ein Fehler auf, nutze den Knopf „⚑ Melden“ unten rechts." },
  { sel: "#fab", t: "Fehler und Ideen melden", x: "Dieser Knopf ist auf jeder Seite unten rechts. Damit meldest du falsche Informationen, technische Fehler oder Vorschläge. Die Seite, auf der du gerade bist, wird automatisch mitgeschickt. Alle Meldungen werden gesammelt und bei der nächsten Aktualisierung kritisch gegen die Originalquellen geprüft – auch Meldungen können sich irren." },
  { page: "start", sel: "main [data-app]", t: "Als App und offline", x: "Mit diesem Knopf installierst du die Seite als App auf deinem Startbildschirm. Alle Themen werden automatisch auf dem Gerät gespeichert, damit sie auch ohne Internet funktionieren; mit Internet holt sich die Seite täglich den neuesten Stand. Viel Spaß beim Stöbern!" }
];
let tourI = -1;
const tourEls = (st) => (Array.isArray(st.sel) ? st.sel : st.sel ? [st.sel] : []).map(q => document.querySelector(q)).filter(e => e && e.getClientRects().length);
function tourRect(els) {
  const rs = els.map(e => e.getBoundingClientRect()), top = Math.min(...rs.map(r => r.top)), left = Math.min(...rs.map(r => r.left)), bottom = Math.max(...rs.map(r => r.bottom)), right = Math.max(...rs.map(r => r.right));
  return { top, left, bottom, right, width: right - left, height: bottom - top };
}
const tourSeen = () => { try { return localStorage.getItem(TOUR_KEY) === "1"; } catch (e) { return true; } };
document.addEventListener("click", (e) => { if (e.target.closest("[data-tour]")) startTour(); });
function startTour() {
  if (!$("tour")) document.body.insertAdjacentHTML("beforeend", `<div id="tour" class="tour" role="dialog" aria-modal="true" aria-labelledby="tour-h"><div class="tour-spot" id="tour-spot"></div>
    <div class="tour-card" id="tour-card"><span class="tour-n" id="tour-n"></span><h2 id="tour-h"></h2><p id="tour-x"></p>
    <div class="tour-btns"><button type="button" class="linkish" data-tour="skip">Überspringen</button><span></span><button type="button" class="btn-line" data-tour="back">Zurück</button><button type="button" class="btn-primary" data-tour="next">Weiter</button></div></div></div>`);
  $("tour").hidden = false; document.body.classList.add("touring"); showStep(0);
}
function endTour() {
  try { localStorage.setItem(TOUR_KEY, "1"); } catch (e) {}
  $("tour").hidden = true; document.body.classList.remove("touring"); setMenu(false); tourI = -1;
}
async function showStep(i) {
  tourI = i; const st = TOUR[i];
  if (st.page && routeOf(location.hash).topic !== st.page) { location.hash = "#" + st.page; await new Promise(r => setTimeout(r, 900)); }
  const mobile = matchMedia("(max-width: 860px)").matches;
  setMenu(!!(st.menu && mobile));
  $("tour-n").textContent = `Schritt ${i + 1} von ${TOUR.length}`; $("tour-h").textContent = st.t; $("tour-x").innerHTML = st.x;
  $("tour").querySelector('[data-tour="back"]').hidden = i === 0;
  $("tour").querySelector('[data-tour="next"]').textContent = i === TOUR.length - 1 ? "Los geht’s" : i === 3 ? "Verstanden, weiter" : "Weiter";
  const els = tourEls(st), el = els[0];
  if (el) {
    /* Element und Erklärung zusammen mittig ins Bild holen (Erklärung darunter) */
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const card = $("tour-card"); card.classList.remove("center"); card.style.width = Math.min(380, innerWidth - 24) + "px";
    const r = tourRect(els), need = r.height + 26 + card.offsetHeight;
    if (need <= innerHeight - 16) scrollBy({ top: r.top - (innerHeight - need) / 2, behavior: "instant" });
    await new Promise(res => setTimeout(res, 200));
  }
  placeTour();
}
function placeTour() {
  const st = TOUR[tourI]; if (!st) return;
  const els = tourEls(st), spot = $("tour-spot"), card = $("tour-card");
  if (!els.length) { spot.hidden = true; card.classList.add("center"); card.style.top = card.style.left = ""; return; }
  const r = tourRect(els), pad = 6, vw = innerWidth, vh = innerHeight, gap = 14;
  spot.hidden = false; card.classList.remove("center");
  Object.assign(spot.style, { top: r.top - pad + "px", left: r.left - pad + "px", width: r.width + 2 * pad + "px", height: r.height + 2 * pad + "px" });
  const cw = Math.min(380, vw - 24); card.style.width = cw + "px"; const ch = card.offsetHeight;
  /* Erklärung unter, über, rechts oder links neben das Element – dort, wo sie ganz hineinpasst */
  const clampX = (x) => Math.min(Math.max(12, x), vw - cw - 12), clampY = (y) => Math.min(Math.max(8, y), vh - ch - 8);
  const opts = [
    [r.bottom + pad + gap + ch <= vh - 8, clampX(r.left), r.bottom + pad + gap],
    [r.top - pad - gap - ch >= 8, clampX(r.left), r.top - pad - gap - ch],
    [r.right + pad + gap + cw <= vw - 12, r.right + pad + gap, clampY(r.top)],
    [r.left - pad - gap - cw >= 12, r.left - pad - gap - cw, clampY(r.top)]];
  const [, left, top] = opts.find(o => o[0]) || [true, clampX(r.left), vh - ch - 8];
  Object.assign(card.style, { top: top + "px", left: left + "px" });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tour]"), end = e.target.closest("[data-tour-end]");
  if (end) return endTour();
  if (!b) return;
  if (b.dataset.tour === "skip") endTour();
  else if (b.dataset.tour === "back") showStep(Math.max(0, tourI - 1));
  else if (tourI < TOUR.length - 1) showStep(tourI + 1); else endTour();
});
addEventListener("resize", () => tourI >= 0 && placeTour());
addEventListener("scroll", () => tourI >= 0 && placeTour(), { passive: true });
addEventListener("keydown", (e) => { if (tourI < 0) return; if (e.key === "Escape") endTour(); if (e.key === "ArrowRight") showStep(Math.min(TOUR.length - 1, tourI + 1)); if (e.key === "ArrowLeft") showStep(Math.max(0, tourI - 1)); });

function renderHinweis() {
  page("Hinweise und Haftungsausschluss");
  $("main").innerHTML = `<section><h1>Hinweise und Haftungsausschluss</h1><p class="lead">Bitte vor der Nutzung der Inhalte lesen.</p>${disclaimerHTML(false)}</section>`;
  window.scrollTo(0, 0);
}

/* Datenschutzhinweis (DSGVO, TDDDG). Stand bei Änderungen an Diensten oder Speicherung anpassen. */
function renderDatenschutz() {
  page("Datenschutz");
  const h = (t, x) => `<h2>${t}</h2>${x}`;
  $("main").innerHTML = `<section class="ds"><h1>Datenschutzhinweis</h1>
    <p class="lead">Kurz gesagt: Diese Seite setzt keine Cookies, kein Tracking, keine Werbung und keine Analyse-Werkzeuge ein. Deine Eingaben (Trainingstagebuch, Stack, Erinnerungen) bleiben auf deinem Gerät – es sei denn, du schaltest selbst die verschlüsselte Online-Sicherung ein.</p>
    <p class="cap">Stand: 11.12.2026</p>
    ${h("1. Verantwortlicher", `<p>Verantwortlich im Sinne der Datenschutz-Grundverordnung (DSGVO) ist der Betreiber dieser privaten, nicht kommerziellen Website (GitHub-Konto „BigBraffel“). Kontakt: über ein <a href="${REPO}/issues" target="_blank" rel="noopener">Issue im GitHub-Repository</a>. Ein Datenschutzbeauftragter ist nicht bestellt und gesetzlich nicht erforderlich.</p>`)}
    ${h("2. Bereitstellung der Website (GitHub Pages)", `<p>Die Seite wird über GitHub Pages der GitHub, Inc. (USA) ausgeliefert. Beim Aufruf verarbeitet GitHub technisch notwendige Verbindungsdaten, insbesondere deine IP-Adresse, Datum und Uhrzeit, aufgerufene Datei und Browserkennung, um die Seite auszuliefern und vor Missbrauch zu schützen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren Bereitstellung). Der Betreiber hat auf diese Protokolle keinen Zugriff. GitHub ist nach dem EU-U.S. Data Privacy Framework zertifiziert (Art. 45 DSGVO). Näheres: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">Datenschutzerklärung von GitHub</a>.</p>`)}
    ${h("3. Schriften und externe Inhalte", `<p>Alle Schriften, Skripte und Grafiken werden von dieser Seite selbst geladen; es werden keine Daten an Google Fonts oder andere Drittanbieter übertragen. Links zu Quellen (z. B. PubMed, DOI, Verlage) führen erst beim Anklicken auf fremde Seiten; dort gelten deren Datenschutzbestimmungen.</p>`)}
    ${h("4. Speicherung auf deinem Gerät", `<p>Die Seite speichert im Browser (localStorage, IndexedDB und Speicher des Service Workers): Farbschema, gelesene Neuigkeiten, Einführung gesehen, Zielgruppen- und Ansichtswahl, Körpergewicht für Berechnungen, Supplement-Stack, Erinnerungszeit, Trainingsplan und Trainingstagebuch mit Zielen, Lauftests und Selbstexperimenten, einen laufenden Pausentimer, die Offline-Einstellung und eine Offline-Kopie der Seite; bei eingerichteter Online-Sicherung zusätzlich den Sync-Schlüssel und den aus deinem Passwort abgeleiteten, nicht auslesbaren Schlüssel. Das geschieht nur, damit die von dir genutzten Funktionen arbeiten; die Daten verlassen dein Gerät nicht. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG (unbedingt erforderlich für den von dir gewünschten Dienst). Löschen: über die Browser-Einstellungen („Websitedaten löschen“).</p>`)}
    ${h("5. Online-Sicherung (freiwillig)", `<p>Nur wenn du sie unter <a href="#sync">Online-Sicherung</a> einrichtest, werden Trainingsplan, Tagebuch, Stack und Erinnerung auf einem Server bei Cloudflare, Inc. (USA) gespeichert. Die Daten werden <b>vorher in deinem Browser</b> mit deinem Passwort verschlüsselt (AES-GCM, Schlüssel per PBKDF2 aus dem Passwort abgeleitet); der Server und der Betreiber können sie nicht lesen. Das Passwort wird nirgends gespeichert oder übertragen. Beim Abgleich verarbeitet Cloudflare technisch deine IP-Adresse. Rechtsgrundlage ist deine Einwilligung durch das Einrichten (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG); du kannst sie jederzeit widerrufen, indem du dich abmeldest – auf Wunsch löscht der Betreiber die verschlüsselten Daten (Anfrage über GitHub). Cloudflare ist nach dem EU-U.S. Data Privacy Framework zertifiziert.</p>`)}
    ${h("6. Push-Benachrichtigungen (freiwillig)", `<p>Schaltest du Push ein, speichert der Server unverschlüsselt nur, was für die Erinnerungen nötig ist: die Push-Adresse deines Browsers, deine Zeitzone, die Erinnerungszeiten, an welchen Wochentagen Training geplant ist, ob die Supplemente heute abgehakt sind, gegebenenfalls das Ende einer laufenden Satzpause und – nur wenn du die Erinnerung vor dem Training einschaltest – Wochentag, Uhrzeit und Text dieser Erinnerungen (z. B. „Koffein für Hypertrophie um 17:00“ mit Dosis). Die Benachrichtigung selbst wird über den Push-Dienst deines Browser-Herstellers zugestellt (z. B. Google, Apple oder Mozilla); sie enthält keine Inhalte, der Text wird erst auf deinem Gerät abgerufen. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO); Widerruf jederzeit über „Push ausschalten“ oder die Browser-Einstellungen.</p>`)}
    ${h("7. Fehler melden", `<p>Der Knopf „⚑ Melden“ öffnet ein vorausgefülltes Formular auf GitHub. Erst wenn du es dort mit deinem GitHub-Konto absendest, wird die Meldung öffentlich im Repository sichtbar gespeichert; dafür gelten die Bedingungen von GitHub.</p>`)}
    ${h("8. Deine Rechte", `<p>Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21) sowie das Recht, eine erteilte Einwilligung jederzeit mit Wirkung für die Zukunft zu widerrufen (Art. 7 Abs. 3). Du kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO), insbesondere in dem Mitgliedstaat deines Aufenthaltsorts. Da die Daten aus Tagebuch und Stack nur auf deinem Gerät bzw. verschlüsselt vorliegen, kann der Betreiber dazu selbst keine Auskunft geben.</p>`)}
    ${h("9. Keine automatisierte Entscheidung", `<p>Es findet kein Profiling und keine automatisierte Entscheidungsfindung im Sinne von Art. 22 DSGVO statt. Hinweise im Trainingstagebuch und im Coach werden nur lokal auf deinem Gerät aus deinen Eingaben berechnet.</p>`)}
  </section>`;
  window.scrollTo(0, 0);
}

/* --- So arbeiten wir: Methodik der ganzen Seite --- */
async function renderArbeitsweise() {
  page("So arbeiten wir");
  const tops = await loadAll();
  const nS = new Set(tops.flatMap(t => Object.values(t.sources).map(s => s.pmid || s.apa))).size;
  const lt = (L, c) => `<span class="lt ${c} small"><b>${L}</b></span>`;
  const CODES = [["A", "Aufgenommen"], ["V", "Vorgemerkt: relevant, Auswertung folgt"], ["X", "Übersichtsarbeit geprüft, nicht im Fokus (andere Zielgröße, Methode oder Population)"], ["S", "Einzelstudie, durch Übersichtsarbeiten abgedeckt"], ["P", "Ausgeschlossen: Population (Erkrankte, Kinder und Jugendliche, Tiere)"], ["E, C, M, K", "Gehört zu einem anderen Thema oder ist eine Akut- bzw. Messmethodenstudie"]];
  $("main").innerHTML = `<section id="aw-start">
    <h1>So arbeiten wir</h1>
    <p class="kurz"><span class="label">Kurz gesagt</span>Jede Aussage beruht auf wissenschaftlichen Studien, vor allem auf Metaanalysen; sie wird kritisch eingeordnet, mit Quelle belegt und jede Woche automatisch gegen neue Forschung geprüft.</p>
    <div class="aw-zahlen"><div class="card"><b class="num">${tops.length}</b><span>Themen</span></div><div class="card"><b class="num">${fmtK(nS)}</b><span>zitierte Quellen</span></div><div class="card"><b class="num" id="aw-reg">…</b><span>gesichtete Einträge</span><small class="cap" id="aw-reg-teile"></small></div><div class="card"><b class="num">7</b><span>Tage zwischen zwei Aktualisierungen</span></div></div>
  </section>
  <section id="aw-grundsaetze"><h2>Grundsätze</h2>
    <ul class="aw-list">
      <li><b>Nur wissenschaftliche Quellen.</b> Grundlage sind Studien aus PubMed, ergänzt um Übersichtsarbeiten aus OpenAlex (Zitations-Radar), Volltexte über Europe PMC sowie Positionspapiere von Fachgesellschaften und Behörden (z. B. EFSA). Ist nur der Abstract frei verfügbar, wird er genutzt und als „Abstract“ gekennzeichnet.</li>
      <li><b>Zusammenfassung vor Einzelstudie.</b> Wo es Metaanalysen gibt, haben sie Vorrang. Widerspricht eine Einzelstudie einer Metaanalyse, gilt in der Regel die Metaanalyse – mit Begründung.</li>
      <li><b>Kritisch statt werblich.</b> Zu jedem Abschnitt gehört eine Einordnung: Studienqualität, Studienzahl, Population, Interessenkonflikte, widersprüchliche Befunde.</li>
      <li><b>Praxis ableiten.</b> Aus den Befunden folgen konkrete Ableitungen für Training und Ernährung – nur so weit, wie die Studien es tragen.</li>
      <li><b>Geschichte bewahren.</b> Ältere Studien bleiben erhalten. Der Forschungsverlauf zeigt, wann ein Befund bestätigt, relativiert oder widerlegt wurde.</li>
    </ul></section>
  <section id="aw-suche"><h2>Wie Studien gefunden werden</h2>
    <p class="lead">Jedes Thema hat eine feste PubMed-Suchanfrage. Jeder Treffer landet im Screening-Register des Themas und wird genau einmal gesichtet; das Register steht unten auf jeder Themenseite.</p>
    <div class="card"><h3>Entscheidungen im Register</h3><dl class="aw-codes">${CODES.map(([c, t]) => `<dt>${c}</dt><dd>${t}</dd>`).join("")}</dl></div>
    <p class="note">Übersichtsarbeiten werden nach Titel und bei Aufnahme nach Abstract geprüft. Ergänzend gibt es eine Websuche nach neuen Positionspapieren und ein Zitations-Radar über OpenAlex, das neue Übersichtsarbeiten findet, die die Suchanfrage verfehlt hat.</p></section>
  <section id="aw-bewertung"><h2>Wie bewertet wird</h2>
    <div class="method">
      <div class="card"><h3>Evidenzhierarchie</h3><ol>
        <li>Positionspapiere auf Basis von Übersichtsarbeiten, Umbrella Reviews</li>
        <li>Netzwerk-Metaanalysen, Metaanalysen und Metaregressionen</li>
        <li>Systematische Reviews ohne Metaanalyse</li>
        <li>Randomisierte kontrollierte Einzelstudien</li>
        <li>Sonstige Studien (nicht randomisiert, historisch)</li></ol></div>
      <div class="card"><h3>Evidenzgrad einer Kernaussage</h3>
        <p><span class="pill ev-hoch">Hoch</span> mehrere Metaanalysen stimmen überein, aktuelle Bestätigung.</p>
        <p style="margin-top:8px"><span class="pill ev-moderat">Moderat</span> Metaanalysen vorhanden, aber Widersprüche, kleine Effekte oder methodische Grenzen.</p>
        <p style="margin-top:8px"><span class="pill ev-niedrig">Niedrig</span> nur systematische Reviews ohne Metaanalyse oder wenige Studien.</p></div>
      <div class="card"><h3>Wirkungsübersicht: Buchstabe und Farbe</h3>
        <ul class="aw-legend">${["A", "B", "C", "D"].map(L => `<li>${lt(L, "e0")} ${LT_TEXT[L]}</li>`).join("")}</ul>
        <ul class="aw-legend" style="margin-top:10px">${Object.entries(EFF_TEXT).map(([c, t]) => `<li>${lt("&nbsp;", c)} ${t}</li>`).join("")}</ul></div>
    </div></section>
  <section id="aw-aktualisierung"><h2>Wie aktualisiert wird</h2>
    <ol class="aw-steps">
      <li><b>Jede Woche, Sonntagabend:</b> Ein automatischer Prozess fragt PubMed für alle Themen ab und legt neue oder geänderte Einträge als Kandidaten ab.</li>
      <li><b>Auswertung (montags 0 Uhr):</b> Eine KI (Claude von Anthropic) liest die Abstracts und arbeitet relevante Arbeiten ein – nach festen, <a href="${REPO}/blob/main/docs/AUSWERTUNG.md" target="_blank" rel="noopener">öffentlich einsehbaren Regeln</a>: Evidenzhierarchie, nur berichtete Zahlen, APA-Zitat, kritische Einordnung.</li>
      <li><b>Prüfung:</b> Die Daten werden automatisch auf Vollständigkeit geprüft; jede Änderung steht im Änderungsprotokoll des Themas und unter <a href="#neu">Neu</a>.</li>
      <li><b>Meldungen:</b> Hinweise über den Knopf „⚑ Melden“ werden bei der nächsten Aktualisierung gegen die Quellen geprüft – Meldende können sich irren, die KI auch.</li>
    </ol></section>
  <section id="aw-quellencheck"><h2>Quellen-Check</h2>
    <p class="lead">Bei jeder Aktualisierung werden alle zitierten Arbeiten erneut geprüft.</p>
    <div class="method">
      <div class="card"><h3>Rückzüge und Korrekturen</h3><p>Zurückgezogene Arbeiten verlieren ihre Belegfunktion und bleiben nur im Forschungsverlauf, gekennzeichnet. Korrigieren Autoren ihre Zahlen, werden die Werte auf der Seite angepasst.</p></div>
      <div class="card"><h3>Preprints</h3><p>Noch nicht begutachtete Arbeiten sind als Preprint markiert. Erscheinen sie in einer Fachzeitschrift, wird die begutachtete Fassung übernommen und verglichen.</p></div>
      <div class="card"><h3>Volltexte</h3><p>Europe PMC meldet, welche zitierten Arbeiten frei als Volltext vorliegen. Diese werden nach und nach gelesen, um Zahlen aus dem Abstract zu präzisieren, und dann als „Volltext“ markiert.</p></div>
      <div class="card"><h3>Widerspruchs-Radar</h3><p>Neue Übersichtsarbeiten, die zitierte Übersichtsarbeiten zitieren, werden gesichtet – so fallen Befunde auf, die später bestätigt oder widerlegt wurden.</p></div>
    </div></section>
  <section id="aw-zitieren"><h2>Zitieren und Nachprüfen</h2>
    <p>Jede Aussage ist mit ihren Quellen verlinkt. Das Literaturverzeichnis jedes Themas folgt APA 7 (deutsche Fassung) und verlinkt auf PubMed bzw. die DOI. Zahlen stammen aus den Abstracts oder Volltexten und werden nicht selbst umgerechnet.</p></section>
  <section id="aw-grenzen"><h2>Grenzen</h2>
    <ul class="aw-list">
      <li>Recherche und Zusammenfassung erstellt eine KI. Fehler sind möglich – bitte über „⚑ Melden“ hinweisen.</li>
      <li>Überwiegend wurden Abstracts ausgewertet; Details aus Volltexten fehlen dann. Ist ein Volltext frei verfügbar (Europe PMC), ist er im Literaturverzeichnis verlinkt und wird bei den Aktualisierungen schrittweise nachgeprüft.</li>
      <li>Im Fokus stehen gesunde Erwachsene und Sportler. Für Erkrankte, Schwangere, Kinder und Jugendliche gelten die Ableitungen nicht ohne Weiteres.</li>
      <li>Die Seite ersetzt keine ärztliche oder ernährungswissenschaftliche Beratung. <a href="#hinweis">Haftungsausschluss</a></li>
    </ul></section>`;
  $("toc").innerHTML = [["aw-start", "Überblick"], ["aw-grundsaetze", "Grundsätze"], ["aw-suche", "Studien finden"], ["aw-bewertung", "Bewerten"], ["aw-aktualisierung", "Aktualisieren"], ["aw-quellencheck", "Quellen-Check"], ["aw-zitieren", "Zitieren"], ["aw-grenzen", "Grenzen"]]
    .map(([i, l]) => `<li><button type="button" data-scroll="${i}">${l}</button></li>`).join("");
  tocSpy(); applyGlossar($("main")); window.scrollTo(0, 0);
  const regs = await Promise.all(AVAILABLE.map(id => fetch(`data/screening/${id}.json`).then(r => r.json()).catch(() => null)));
  /* Gesichtet = PubMed-Register aller Themen + Zitations-Radar (OpenAlex) + zitierte Quellen ohne PubMed-Eintrag (z. B. EFSA, Preprints) */
  const pm = new Set(regs.filter(Boolean).flatMap(r => Object.keys(r.r)));
  const qc = await fetch("data/quellencheck_stand.json").then(r => r.json()).catch(() => null), radar = qc && qc.gesichtet ? Object.keys(qc.gesichtet.radar || {}).length : 0;
  const ohne = new Set(tops.flatMap(t => Object.values(t.sources).filter(x => !x.pmid).map(x => x.doi || x.apa))).size;
  if ($("aw-reg")) $("aw-reg").textContent = fmtK(pm.size + radar + ohne);
  if ($("aw-reg-teile")) $("aw-reg-teile").textContent = `PubMed ${fmtK(pm.size)}${radar ? ` · OpenAlex-Radar ${fmtK(radar)}` : ""} · weitere Quellen ${fmtK(ohne)}`;
}

/* --- Farbschema: automatisch (Systemeinstellung), hell oder dunkel --- */
const THEMES = [["", '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>', "Automatisch"],
  ["light", '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>', "Hell"],
  ["dark", '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>', "Dunkel"]];
function themeSet(v, save) {
  const de = document.documentElement;
  if (v) de.dataset.theme = v; else delete de.dataset.theme;
  if (save) { try { if (v) localStorage.setItem("fs-theme", v); else localStorage.removeItem("fs-theme"); } catch (e) {} }
  const [, ic, lab] = THEMES.find(t => t[0] === v) || THEMES[0];
  $("theme-btn").innerHTML = ic;
  $("theme-btn").setAttribute("aria-label", `Farbschema: ${lab}. Klicken zum Wechseln`); $("theme-btn").title = `Farbschema: ${lab} (klicken zum Wechseln)`;
  const dark = v === "dark" || (!v && matchMedia("(prefers-color-scheme: dark)").matches);
  document.querySelector('meta[name="theme-color"]').content = dark ? "#12151a" : "#f5f6f8";
}
$("theme-btn").addEventListener("click", () => { const i = THEMES.findIndex(t => t[0] === (document.documentElement.dataset.theme || "")); themeSet(THEMES[(i + 1) % THEMES.length][0], true); });
themeSet(document.documentElement.dataset.theme || "", false);

/* --- „Für dich berechnet“: Dosierungen nach Körpergewicht und Testauswertungen direkt im Thema --- */
/* Nur Werte, die in den Ableitungen bzw. Abstracts des Themas stehen. f(kg) liefert den Wert. */
const sm = (t) => ` <small style="font-size:.9rem;font-weight:500">${t}</small>`;
const DOSIS = {
  protein: [{ lbl: "Protein pro Tag", f: kg => `${fmtK(kg * 1.6)} g` + sm("(1,6 g/kg)"), p: "Darüber brachte zusätzliches Protein im Mittel keinen weiteren Zuwachs an fettfreier Masse.", cite: "Morton et al., 2018; Tagawa et al., 2020" }],
  timing: [{ lbl: "Protein pro Mahlzeit", f: kg => `${fmtK(kg * 0.25)}–${fmtK(kg * 0.4)} g` + sm("(0,25–0,40 g/kg)"), p: "Alle 3–4 Stunden; ein Review rechnet mit 0,4 g/kg pro Mahlzeit über mindestens vier Mahlzeiten.", cite: "Kerksick et al., 2017; Schoenfeld & Aragon, 2018" }],
  energiebilanz: [{ lbl: "Protein in der Diät", f: kg => `${fmtK(kg * 1.6)}–${fmtK(kg * 2.2)} g/Tag` + sm("(1,6–2,2 g/kg)"), cite: "Aragon et al., 2026; Hudson et al., 2020; Helms et al., 2014", f2: kg => `Schlank und trainiert bis 3,2 g/kg (${fmtK(kg * 3.2)} g/Tag) – mehr Protein verringerte den Magermasseverlust in der Diät.` }],
  aminosaeuren: [{ lbl: "Protein pro Tag statt BCAA", f: kg => `ca. ${fmtK(kg * 1.6)} g` + sm(`(1,6 g/kg; ISSN-Spanne ${fmtK(kg * 1.4)}–${fmtK(kg * 2)} g)`), p: "Je Mahlzeit 20–40 g vollständiges Protein; BCAA allein regen die Muskelproteinsynthese schwächer an.", cite: "Jäger et al., 2017; Kaspy et al., 2024" }],
  koffein: [
    { lbl: "Ausdauer und Intervalle", f: kg => `${fmtK(kg * 3)} mg` + sm(`(3 mg/kg; Spanne ${fmtK(kg * 2)}–${fmtK(kg * 6)} mg)`), p: "Etwa 60 Minuten vorher. Ab 9 mg/kg kein Zusatznutzen, aber mehr Nebenwirkungen.", cite: "Guest et al., 2021; Xue et al., 2025" },
    { lbl: "Krafttraining", f: kg => `${fmtK(kg * 0.9)}–${fmtK(kg * 2)} mg` + sm("(0,9–2 mg/kg)"), p: "Schon niedrige Dosen steigerten Kraft, Kraftausdauer und Bewegungsgeschwindigkeit leicht.", cite: "Grgic, 2022" }],
  natriumbicarbonat: [
    { lbl: "Einzeldosis", f: kg => `${fmtK(kg * 0.2)}–${fmtK(kg * 0.3)} g` + sm("(0,2–0,3 g/kg)"), p: "60–180 Minuten vorher; immer zuerst im Training testen, Magen-Darm-Beschwerden sind häufig.", cite: "Grgic et al., 2021" },
    { lbl: "Mehrtägige Einnahme", f: kg => `${fmtK(kg * 0.4)}–${fmtK(kg * 0.5)} g/Tag` + sm("(0,4–0,5 g/kg)"), p: "3–7 Tage vorher, auf mehrere Mahlzeiten verteilt.", cite: "Grgic et al., 2021; Lopes-Silva & Correia-Oliveira, 2023" }],
  hmb: [{ lbl: "HMB pro Tag", f: kg => `${fmtK(kg * 0.038, 1)} g` + sm("(38 mg/kg; üblich 3 g)"), p: "In zeitlicher Nähe zum Training; ein Nutzen für trainierte Kraftsportler ist nicht belegt.", cite: "Wilson et al., 2013; Rathmacher et al., 2025" }],
  kohlenhydrate: [
    { lbl: "Carb-Loading vor dem Wettkampf", f: kg => `über ${fmtK(kg * 8)} g/Tag` + sm("(> 8 g/kg)"), p: "Für 36–48 Stunden; lohnt sich vor allem bei Wettkämpfen über 90 Minuten.", cite: "Jones et al., 2026; Hawley et al., 1997" },
    { lbl: "Erholung bei kurzer Pause", f: kg => `ca. ${fmtK(kg * 1.2)} g pro Stunde` + sm("(1,2 g/kg/h)"), p: "Wenn weniger als 4 Stunden zwischen zwei Einheiten liegen, zusammen mit Flüssigkeit.", cite: "Kerksick et al., 2017; McCartney et al., 2018" }],
  alkohol: [{ lbl: "Nach dem Training höchstens", f: kg => `${fmtK(kg * 0.5)} g Alkohol` + sm("(0,5 g/kg)"), p: "Diese Menge beeinträchtigt die meisten Aspekte der Erholung vermutlich nicht; schon sie kann aber den REM-Schlaf stören. Am besten verzichten.", cite: "Barnes, 2014; Gardiner et al., 2025" }]
};

/* Testauswertung: nur Formeln, die wörtlich im Abstract der zitierten Quelle stehen */
const TESTS = {
  kraftdiagnostik: `<div class="card"><span class="lbl">1RM aus 5 Wiederholungen</span>
      <div class="calc-in"><label>Übung<select id="t-ex"><option value="cp">Bankdrücken (Langhantel)</option><option value="lp">Beinpresse</option></select></label>
      <label>Last bei 5 Wdh. bis zum Versagen (kg)<input type="number" id="t-5rm" min="5" max="500" value="80" inputmode="decimal"></label></div>
      <span class="val" id="t-1rm"></span><p id="t-1rm-p"></p><span class="cite">[Reynolds et al., 2006]</span></div>`,
  ausdauerdiagnostik: `<div class="card"><span class="lbl">VO₂max aus dem 20-m-Shuttle-Run (Beep-Test)</span>
      <div class="calc-in"><label>Erreichte Stufe<input type="number" id="t-st" min="1" max="21" step="0.5" value="9" inputmode="decimal"></label></div>
      <span class="val" id="t-sr"></span><p>Für Erwachsene (18–50 Jahre) mit dem Alter fest auf 18 in der Formel; Start bei 8,5 km/h, +0,5 km/h pro Stufe (1 Minute). Übereinstimmung mit der gemessenen VO₂max r = 0,90.</p><span class="cite">[Léger et al., 1988]</span></div>
    <div class="card"><span class="lbl">VO₂max aus dem 1-Meilen-Jog (1,609 km, gleichmäßig, nicht maximal)</span>
      <div class="calc-in"><label>Geschlecht<select id="t-sex"><option value="1">männlich</option><option value="0">weiblich</option></select></label>
      <label>Zeit (Minuten)<input type="number" id="t-min" min="5" max="20" step="0.1" value="9" inputmode="decimal"></label>
      <label>Herzfrequenz am Ende (Schläge/min)<input type="number" id="t-hr" min="80" max="220" value="160" inputmode="numeric"></label></div>
      <span class="val" id="t-mile"></span><p id="t-mile-p"></p><span class="cite">[George et al., 1993]</span></div>`
};
function drawTests(kg) {
  const num = (id) => +$(id).value || 0;
  if ($("t-5rm")) {
    const lp = $("t-ex").value === "lp", r5 = num("t-5rm");
    $("t-1rm").innerHTML = `ca. ${fmtK(lp ? 1.0970 * r5 + 14.2546 : 1.1307 * r5 + 0.6999)} kg` + sm(`± ${lp ? "16,2" : "3,0"} kg Schätzfehler`);
    $("t-1rm-p").textContent = `Formel aus einer Validierungsstudie mit 70 Erwachsenen (18–69 Jahre). ${lp ? "Bei der Beinpresse ist die Schätzung deutlich ungenauer." : "Beim Bankdrücken sehr genau (R² = 0,99)."} Für lineare Schätzformeln höchstens 10 Wiederholungen verwenden.`;
  }
  if ($("t-st")) {
    const X = 8 + 0.5 * num("t-st"), A = 18;
    $("t-sr").innerHTML = `ca. ${fmtK(31.025 + 3.238 * X - 3.248 * A + 0.1536 * A * X)} ml/kg/min` + sm(`(Endgeschwindigkeit ${String(X).replace(".", ",")} km/h)`);
    const m = num("t-min"), hr = num("t-hr"), sex = +$("t-sex").value, warn = [];
    $("t-mile").innerHTML = `ca. ${fmtK(100.5 + 8.344 * sex - 0.1636 * kg - 1.438 * m - 0.1928 * hr)} ml/kg/min` + sm("± 3 ml/kg/min Schätzfehler");
    if (m < (sex ? 8 : 9)) warn.push(`Zeit unter ${sex ? 8 : 9} Minuten: Die Formel gilt nur für ein lockeres Tempo.`);
    if (hr > 180) warn.push("Herzfrequenz über 180: außerhalb des Gültigkeitsbereichs.");
    $("t-mile-p").textContent = `Mit deinem Körpergewicht von ${fmtK(kg)} kg. Entwickelt an fitten Studierenden (18–29 Jahre). ` + (warn.length ? "Achtung: " + warn.join(" ") : "");
  }
}
const needsKg = (id) => DOSIS[id] || id === "ausdauerdiagnostik";
function selbstHTML(t) {
  if (!DOSIS[t.id] && !TESTS[t.id]) return "";
  let kg = 75; try { kg = +localStorage.getItem("fs-kg") || kg; } catch (e) {}
  return `<section id="selbst">
    <h2>${DOSIS[t.id] ? "Für dich berechnet" : "Test selbst auswerten"}</h2>
    <p class="lead">${DOSIS[t.id] ? "Die Empfehlungen aus den Ableitungen, umgerechnet auf dein Körpergewicht. Richtwerte für gesunde Erwachsene, keine individuelle Beratung." : "Schätzformeln aus Validierungsstudien. Sie gelten nur für das jeweilige Testprotokoll und die untersuchte Gruppe; der Schätzfehler steht dabei."}</p>
    ${needsKg(t.id) ? `<div class="calc-in kg-in"><label>Dein Körpergewicht in kg<input type="number" id="c-kg" min="30" max="250" step="1" value="${kg}" inputmode="decimal"></label></div>` : ""}
    <div class="calc" id="c-out"></div>
    ${DOSIS[t.id] ? disclaimerHTML(true) : ""}
    ${TESTS[t.id] ? `<div class="calc" id="c-tests">${TESTS[t.id]}</div>` : ""}
  </section>`;
}
function mountSelbst(t) {
  if (!$("selbst")) return;
  const draw = () => {
    const kg = $("c-kg") ? Math.min(250, Math.max(30, +$("c-kg").value || 75)) : 75;
    try { if ($("c-kg")) localStorage.setItem("fs-kg", String(kg)); } catch (e) {}
    $("c-out").innerHTML = (DOSIS[t.id] || []).map(c => `<div class="card"><span class="lbl">${c.lbl}</span><span class="val">${c.f(kg)}</span><p>${c.f2 ? c.f2(kg) : c.p}</p><span class="cite">[${esc(c.cite)}]</span></div>`).join("");
    drawTests(kg);
  };
  $("selbst").querySelectorAll("input, select").forEach(el => el.addEventListener("input", draw));
  draw();
}

/* --- Glossar --- */
const GLOSSAR = [
  ["Metaanalyse", /\b(?:Netzwerk-)?Metaanalysen?\b/, "Statistische Zusammenfassung mehrerer Studien zur selben Frage. Ergibt einen gemeinsamen Effekt, der verlässlicher ist als jede Einzelstudie."],
  ["Netzwerk-Metaanalyse", /\bNetzwerk-Metaanalysen?\b/, "Metaanalyse, die mehrere Maßnahmen gleichzeitig vergleicht, auch solche, die nie direkt gegeneinander getestet wurden (indirekte Vergleiche)."],
  ["Metaregression", /\bMetaregressionen?\b/, "Prüft innerhalb einer Metaanalyse, ob ein Merkmal (z. B. Dosis oder Dauer) mit der Größe des Effekts zusammenhängt. Gut für Dosis-Wirkungs-Fragen."],
  ["Umbrella Review", /\bUmbrella Reviews?\b/, "Übersicht über mehrere Metaanalysen und systematische Reviews zum selben Thema; steht ganz oben in der Evidenzhierarchie."],
  ["Systematischer Review", /\b[Ss]ystematische[nr]? Reviews?\b/, "Übersichtsarbeit mit festgelegter, nachvollziehbarer Literatursuche und Auswahl. Ohne statistische Zusammenfassung ist sie schwächer als eine Metaanalyse."],
  ["Narrativer Review", /\b[Nn]arrative[nr]? Reviews?\b/, "Übersichtsarbeit ohne systematische Suche; spiegelt stärker die Auswahl der Autoren wider und zählt daher wenig."],
  ["Positionspapier", /\bPositionspapier(?:e|en)?\b/, "Stellungnahme einer Fachgesellschaft (z. B. ISSN, ACSM), die den Forschungsstand bewertet und Empfehlungen gibt."],
  ["RCT", /\bRCTs?\b/, "Randomisierte kontrollierte Studie: Teilnehmende werden zufällig auf Maßnahme und Kontrolle verteilt. Bestes Design für Ursache-Wirkungs-Fragen."],
  ["Kohortenstudie", /\bKohorten(?:studie|studien)?\b/, "Beobachtungsstudie, die Menschen über Zeit verfolgt. Zeigt Zusammenhänge, aber keine Ursache-Wirkung."],
  ["SMD", /\bSMD\b/, "Standardisierte Mittelwertdifferenz: Effektgröße ohne Einheit. Faustregel: 0,2 klein, 0,5 mittel, 0,8 groß."],
  ["Effektstärke (ES, g)", /\bES\b|\bHedges[’']? g\b/, "Maß für die Größe eines Unterschieds, unabhängig von der Messeinheit; gleiche Faustregel wie bei der SMD."],
  ["MD / WMD", /\bW?MD\b(?= [−\-–\d+])/, "(Gewichtete) mittlere Differenz: Unterschied zwischen Gruppen in der Originaleinheit, z. B. kg oder mmHg."],
  ["RR", /\bRR\b(?= [\d,]+)/, "Relatives Risiko: Wie stark ändert sich die Wahrscheinlichkeit eines Ereignisses? RR 0,80 heißt 20 % weniger, 1,25 heißt 25 % mehr."],
  ["OR", /\bOR\b(?= [\d,]+)/, "Odds Ratio: ähnlich wie das relative Risiko; 1 bedeutet kein Unterschied."],
  ["HR", /\bHR\b(?= [\d,]+)/, "Hazard Ratio: relatives Risiko über die Zeit, typisch für Kohortenstudien; 1 bedeutet kein Unterschied."],
  ["Konfidenzintervall", /\bKonfidenzintervall\w*|\b95-%-KI\b|\bKI\b/, "Bereich, in dem der wahre Effekt mit 95 % Sicherheit liegt; auf dieser Seite in eckigen Klammern [a; b]. Schließt er 0 (bzw. 1 bei RR/OR) ein, ist der Effekt nicht gesichert."],
  ["Heterogenität", /\bHeterogenität\b|\bI²/, "Wie stark die Ergebnisse der einzelnen Studien voneinander abweichen. Hohe Heterogenität macht den gemeinsamen Effekt unsicherer."],
  ["Publikationsbias", /\bPublikationsbias\b/, "Verzerrung, weil Studien mit positiven Ergebnissen eher veröffentlicht werden; der Effekt wirkt dann größer, als er ist."],
  ["GRADE", /\bGRADE\b/, "Standardverfahren zur Bewertung, wie vertrauenswürdig ein Gesamtergebnis ist (hoch, moderat, niedrig, sehr niedrig)."],
  ["NNT / NNH", /\bNN[TH]\b/, "Number needed to treat/harm: Wie viele Personen müssen etwas einnehmen, damit eine profitiert bzw. eine einen Schaden hat?"],
  ["1RM", /\b1RM\b/, "Einwiederholungsmaximum: die höchste Last, die man genau einmal sauber bewegen kann; Standardmaß für Maximalkraft."],
  ["VO₂max", /VO₂(?:max|peak)/, "Maximale Sauerstoffaufnahme: Kennwert der aeroben Leistungsfähigkeit."],
  ["Placebo", /\bPlacebo\w*/, "Scheinpräparat ohne Wirkstoff; erlaubt, die echte Wirkung von Erwartungseffekten zu trennen."]
];
const SKIP = new Set(["A", "BUTTON", "SUMMARY", "H1", "H2", "H3", "H4", "SVG", "TEXT", "INPUT", "TEXTAREA", "CODE", "MARK", "SCRIPT", "STYLE", "TH"]);
function applyGlossar(root) {
  if (!root) return;
  const seen = new WeakMap();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    for (let p = n.parentNode; p && p !== root; p = p.parentNode) { if (SKIP.has(p.nodeName.toUpperCase()) || (p.classList && (p.classList.contains("gl") || p.classList.contains("cite") || p.classList.contains("chart") || p.classList.contains("lvl") || p.classList.contains("kind") || p.classList.contains("mx-sup") || p.classList.contains("pill") || p.classList.contains("label")))) return NodeFilter.FILTER_REJECT; }
    return n.nodeValue.trim().length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const box = n.parentNode.closest(".card, .var, section, details") || root;
    const used = seen.get(box) || new Set(); seen.set(box, used);
    for (const [term, re, def] of GLOSSAR) {
      if (used.has(term)) continue;
      const m = n.nodeValue.match(re); if (!m) continue;
      used.add(term);
      const after = n.splitText(m.index); after.nodeValue = after.nodeValue.slice(m[0].length);
      const sp = document.createElement("span"); sp.className = "gl"; sp.tabIndex = 0; sp.dataset.gl = term; sp.textContent = m[0];
      n.parentNode.insertBefore(sp, after);
      break;
    }
  });
}
const GL_MAP = Object.fromEntries(GLOSSAR.map(([t, , d]) => [t, d]));
function showGl(el) {
  const tip = $("gltip"); const t = el.dataset.gl;
  tip.innerHTML = `<b>${t}</b>${GL_MAP[t]}<br><a href="#glossar" style="color:inherit;text-decoration:underline">Alle Begriffe</a>`;
  tip.hidden = false;
  const r = el.getBoundingClientRect();
  const x = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - 340);
  tip.style.left = Math.max(8, x) + "px"; tip.style.top = (window.scrollY + r.bottom + 6) + "px";
}
const hideGl = () => { $("gltip").hidden = true; };
document.addEventListener("mouseover", (e) => { const g = e.target.closest(".gl"); if (g) showGl(g); else if (!e.target.closest("#gltip")) hideGl(); });
document.addEventListener("focusin", (e) => { const g = e.target.closest(".gl"); if (g) showGl(g); });
document.addEventListener("click", (e) => { const g = e.target.closest(".gl"); if (g) { showGl(g); e.stopPropagation(); } else if (!e.target.closest("#gltip")) hideGl(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideGl(); });
function renderGlossar() {
  page("Glossar");
  const list = [...GLOSSAR].sort((a, b) => a[0].localeCompare(b[0], "de"));
  $("main").innerHTML = `<section><h1>Glossar</h1>
    <p class="lead">Die wichtigsten Fachbegriffe dieser Website in einfachen Worten. In den Themen sind diese Begriffe gepunktet unterstrichen; beim Darüberfahren oder Antippen erscheint die Erklärung.</p>
    <dl class="gloss card" style="padding:4px 22px">${list.map(([t, , d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl></section>`;
  window.scrollTo(0, 0);
}

function renderTimeline() {
  const filters = [["alle", "Alle"], ["conf", "Bestätigt"], ["rel", "Relativiert"], ["contra", "Widerspricht"]];
  $("tl-filters").innerHTML = filters.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === active}">${l}</button>`).join("");
  $("timeline").innerHTML = T.timeline.filter(e => active === "alle" || e.tag === active).sort((a, b) => a.y - b.y).map(e => `
    <li class="tl"><span class="yr">${e.y}</span><span class="dot" aria-hidden="true"></span>
      <div class="txt"><span class="t">${e.t}</span><p>${e.p}</p>
        <div class="tags"><span class="tag ${TAGS[e.tag][1]}">${TAGS[e.tag][0]}</span><a class="tag" href="#ref-${e.s}">${T.sources[e.s].short}</a></div>
      </div></li>`).join("");
}
/* ----- Abgleich mit Expertenkonsens und Verunreinigung (data/konsens.json) ----- */
let KONSENS = null;
const ABGLEICH = { passt: ["e1", "Stimmt überein"], teilweise: ["em", "Weitgehend gleich"], abweichend: ["e3", "Weicht ab"], keine: ["e0", "Nicht bewertet"] };
async function loadKonsensData() { if (!KONSENS) KONSENS = await (await fetch("data/konsens.json")).json(); return KONSENS; }
const ksSrc = (keys) => `<details class="ww-src"><summary>Quellen (${keys.length})</summary><ul>${keys.map(k => `<li>${KONSENS.sources[k].apa}${KONSENS.sources[k].doi ? ` <a href="https://doi.org/${KONSENS.sources[k].doi}">https://doi.org/${KONSENS.sources[k].doi}</a>` : ""} <small>${KONSENS.sources[k].type}</small></li>`).join("")}</ul></details>`;
/* Zugelassene Gesundheitsangaben der EU (Verordnung 432/2012) */
const EU_ART = { zugelassen: ["e1", "Angaben zugelassen"], einzeln: ["em", "Nur für Inhaltsstoffe"], keine: ["e0", "Keine zugelassene Angabe"], pflanzlich: ["em", "Bewertung ausgesetzt"] };
function euHTML(e) {
  const [c, lab] = EU_ART[e.art];
  return `<div class="card konsens"><div class="myth-head"><h3>Zugelassene Gesundheitsangaben (EU)</h3><span class="verdict ${c}">${lab}</span></div>
    <p class="cap">${KONSENS.eu_hinweis}</p>
    ${e.angaben.length ? `<ul class="ks-list">${e.angaben.map(a => `<li>${a}</li>`).join("")}</ul>` : ""}
    ${e.t ? `<p>${e.t}</p>` : ""}${ksSrc(e.art === "pflanzlich" ? ["eu432", "efsa_hc"] : ["eu432"])}</div>`;
}
function verunreinigungHTML() {
  const v = KONSENS.verunreinigung;
  return `<details class="card konsens"><summary><h3>${v.titel}</h3></summary>${v.t.map(x => `<p>${x}</p>`).join("")}<p class="ww-rat"><b>Praxis:</b> ${v.rat}</p>${ksSrc(v.s)}</details>`;
}
async function loadKonsens(id) {
  try { await loadKonsensData(); } catch (e) { return; }
  const el = $("konsens"), k = KONSENS.items[id]; if (!el || !k) return;
  const [c, lab] = ABGLEICH[k.abgleich];
  el.innerHTML = `<div class="card konsens"><div class="myth-head"><h3>Abgleich mit Expertenkonsens</h3><span class="verdict ${c}">${lab}</span></div>
    <p class="cap">${KONSENS.hinweis}</p>
    <ul class="ks-list"><li><b>IOC (2018):</b> ${k.ioc_text}</li><li><b>AIS:</b> ${k.ais_text}</li></ul>
    <p>${k.t}</p>${ksSrc(["maughan2018", "ais"])}</div>${k.eu ? euHTML(k.eu) : ""}${verunreinigungHTML()}`;
}
function loadScreening(id) {
  fetch(`data/screening/${id}.json`).then(r => r.json()).then(reg => {
    if (!$("scr-meta")) return; // Seite wurde inzwischen gewechselt (z. B. durch die Einführung)
    const n = {}; Object.values(reg.r).forEach(c => n[c] = (n[c] || 0) + 1);
    const total = Object.keys(reg.r).length, order = ["A", "V", "X", "S", "P", "E", "C", "M", "K"];
    $("scr-meta").textContent = `${total.toLocaleString("de-DE")} PubMed-Einträge zur Suchanfrage gesichtet, Stand ${fmtDate(reg.meta.stand)}. Bei jeder Aktualisierung werden nur neue oder geänderte Einträge geprüft. ${reg.meta.hinweis}`;
    const max = Math.max(...order.map(c => n[c] || 0));
    $("scr-bars").innerHTML = order.filter(c => n[c]).map(c => `<div class="scr-row"><span class="lab">${reg.codes[c]}</span><span class="n">${n[c].toLocaleString("de-DE")}</span><div class="track"><div class="fill" style="width:${Math.max(0.6, n[c] / max * 100)}%"></div></div></div>`).join("");
    const rows = c => Object.entries(reg.d).filter(([k]) => reg.r[k] === c).sort((a, b) => b[1].y - a[1].y)
      .map(([k, v]) => [`<a href="https://pubmed.ncbi.nlm.nih.gov/${k}/">${v.t}</a>${v.n ? ` <span class="cite">(${v.n})</span>` : ""}`, v.y]);
    $("scr-v").innerHTML = table(["Titel (englisch, wie in PubMed)", "Jahr"], rows("V"));
    $("scr-a").innerHTML = table(["Titel (englisch, wie in PubMed)", "Jahr"], rows("A"));
  }).catch(() => { const m = $("scr-meta"); if (m) m.textContent = "Das Screening-Register konnte nicht geladen werden."; });
}

