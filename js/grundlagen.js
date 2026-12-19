/* Konfiguration (Navigation, Themenliste), Hilfsfunktionen und globaler Zustand */
/* ===== Themenverzeichnis: neue Themen hier eintragen (Datei data/topics/<id>.json, Register data/screening/<id>.json) ===== */
const NAV = [
  { group: "Training", items: [
    { title: "Krafttraining", children: [
      { id: "maximalkraft", title: "Maximalkraft" },
      { id: "hypertrophie", title: "Hypertrophie (Muskelaufbau)" },
      { id: "kraftausdauer", title: "Kraftausdauer" },
      { id: "koerpergewicht", title: "Körpergewichtstraining (Calisthenics)" },
      { id: "kraftdiagnostik", title: "Kraftdiagnostik und Tests" } ] },
    { title: "Ausdauertraining", children: [
      { id: "ausdauer", title: "Überblick und Zonenmodell" },
      { id: "zone-1", title: "Zone 1 · Regeneration", topic: "ausdauer", var: "zone1" },
      { id: "zone-2", title: "Zone 2 · Grundlage", topic: "ausdauer", var: "zone2" },
      { id: "zone-3", title: "Zone 3 · Tempo", topic: "ausdauer", var: "zone3" },
      { id: "zone-4", title: "Zone 4 · Schwelle", topic: "ausdauer", var: "zone4" },
      { id: "zone-5", title: "Zone 5 · VO₂max", topic: "ausdauer", var: "zone5" },
      { id: "hiit", title: "HIIT und Sprintintervalle" },
      { id: "ausdauerdiagnostik", title: "Ausdauerdiagnostik und Tests" } ] },
    { title: "Trainingsplanung", sort: true, children: [
      { id: "aufwaermen", title: "Aufwärmen" },
      { id: "interferenz", title: "Kraft und Ausdauer kombiniert" },
      { id: "periodisierung", title: "Periodisierung" },
      { id: "alter", title: "Training im Alter" },
      { id: "tapering", title: "Tapering vor Wettkämpfen" },
      { id: "zyklus", title: "Training und Menstruationszyklus" } ] },
    { title: "Regeneration und Prävention", children: [
      { id: "regeneration", title: "Regeneration nach Krafttraining" },
      { id: "schlaf", title: "Schlaf" },
      { id: "dehnen", title: "Dehnen und Beweglichkeit" },
      { id: "verletzungspraevention", title: "Verletzungsprävention" } ] } ] },
  { group: "Ernährung", items: [
    { title: "Makronährstoffe", children: [
      { id: "protein", title: "Protein" },
      { id: "kohlenhydrate", title: "Kohlenhydrate" },
      { id: "fette", title: "Fette" } ] },
    { title: "Ernährungspraxis", children: [
      { id: "energiebilanz", title: "Energiebilanz und Abnehmen" },
      { id: "fluessigkeit", title: "Flüssigkeit und Elektrolyte" },
      { id: "timing", title: "Nährstoff-Timing" },
      { id: "vegetarisch", title: "Vegetarische Ernährung" },
      { id: "vegan", title: "Vegane Ernährung" },
      { id: "histamin", title: "Histaminarme Ernährung" },
      { id: "alkohol", title: "Alkohol und Training" } ] } ] },
  /* Supplemente: innerhalb jeder Gruppe automatisch alphabetisch (sort: true) */
  { group: "Supplemente", items: [
    { id: "supplemente", title: "Übersicht aller Supplemente" },
    { id: "vergleich", title: "Zwei Supplemente vergleichen" },
    { id: "sicherheit", title: "Risiken und Gegenanzeigen" },
    { id: "wechselwirkungen", title: "Wechselwirkungs-Check" },
    { title: "Leistung", sort: true, children: [
      { id: "aminosaeuren", title: "BCAA und EAA" },
      { id: "beta-alanin", title: "Beta-Alanin" },
      { id: "citrullin", title: "Citrullin" },
      { id: "hmb", title: "HMB" },
      { id: "koffein", title: "Koffein" },
      { id: "kreatin", title: "Kreatin" },
      { id: "natriumbicarbonat", title: "Natriumbicarbonat" },
      { id: "nitrat", title: "Nitrat (Rote-Bete-Saft)" },
      { id: "carnitin", title: "L-Carnitin" },
      { id: "cordyceps", title: "Cordyceps" },
      { id: "glutamin", title: "Glutamin" },
      { id: "kolostrum", title: "Kolostrum" },
      { id: "rhodiola", title: "Rhodiola (Rosenwurz)" },
      { id: "taurin", title: "Taurin" },
      { id: "ketone", title: "Ketone (Ketonester)" },
      { id: "glycerin", title: "Glycerin" },
      { id: "arginin", title: "L-Arginin" },
      { id: "quercetin", title: "Quercetin" },
      { id: "nac", title: "N-Acetylcystein (NAC)" } ] },
    { title: "Hormone und Libido", sort: true, children: [
      { id: "bockshornklee", title: "Bockshornklee" },
      { id: "daspartat", title: "D-Asparaginsäure" },
      { id: "ecdysteron", title: "Ecdysteron und Turkesteron" },
      { id: "maca", title: "Maca" },
      { id: "shilajit", title: "Shilajit" },
      { id: "tongkatali", title: "Tongkat Ali" },
      { id: "tribulus", title: "Tribulus" },
      { id: "bor", title: "Bor" },
      { id: "dhea", title: "DHEA" },
      { id: "fadogia", title: "Fadogia agrestis" } ] },
    { title: "Gehirn und Longevity", sort: true, children: [
      { id: "coq10", title: "Coenzym Q10" },
      { id: "loewenmaehne", title: "Löwenmähne (Lion's Mane)" },
      { id: "nad", title: "NMN und NR (NAD+)" },
      { id: "alphagpc", title: "Alpha-GPC (Cholin)" },
      { id: "astaxanthin", title: "Astaxanthin" },
      { id: "bacopa", title: "Bacopa (Brahmi)" },
      { id: "ginkgo", title: "Ginkgo" },
      { id: "ginseng", title: "Ginseng" },
      { id: "resveratrol", title: "Resveratrol" },
      { id: "tyrosin", title: "L-Tyrosin" },
      { id: "lutein", title: "Lutein und Zeaxanthin" },
      { id: "methylenblau", title: "Methylenblau" },
      { id: "phosphatidylserin", title: "Phosphatidylserin" },
      { id: "spermidin", title: "Spermidin" },
      { id: "urolithin", title: "Urolithin A" } ] },
    { title: "Abnehmen und Stoffwechsel", sort: true, children: [
      { id: "apfelessig", title: "Apfelessig" },
      { id: "berberin", title: "Berberin" },
      { id: "gruentee", title: "Grüntee-Extrakt" },
      { id: "spirulina", title: "Spirulina" },
      { id: "flohsamen", title: "Flohsamenschalen" },
      { id: "inositol", title: "Inositol" } ] },
    { title: "Vitamine und Mineralstoffe", sort: true, children: [
      { id: "b-vitamine", title: "B-Vitamine (inkl. Vitamin B12)" },
      { id: "calcium", title: "Calcium" },
      { id: "eisen", title: "Eisen" },
      { id: "magnesium", title: "Magnesium" },
      { id: "multivitamin", title: "Multivitamin-Präparate" },
      { id: "vitamin-c", title: "Vitamin C" },
      { id: "vitamin-d-k2", title: "Vitamin D3 und K2" },
      { id: "zink", title: "Zink" } ] },
    { title: "Herz und Cholesterin", sort: true, children: [
      { id: "bergamotte", title: "Bergamotte" },
      { id: "knoblauch", title: "Knoblauch" },
      { id: "nattokinase", title: "Nattokinase" },
      { id: "pycnogenol", title: "Pinienrinde (Pycnogenol)" },
      { id: "rotereis", title: "Rotes Reismehl" } ] },
    { title: "Gelenke und Sehnen", sort: true, children: [
      { id: "boswellia", title: "Boswellia (Weihrauch)" },
      { id: "bpc157", title: "BPC-157 (Peptid)" },
      { id: "glucosamin", title: "Glucosamin und Chondroitin" },
      { id: "hyaluron", title: "Hyaluronsäure" },
      { id: "kollagen2", title: "Kollagen Typ II (UC-II)" },
      { id: "msm", title: "MSM" } ] },
    { title: "Immunsystem und Leber", sort: true, children: [
      { id: "betaglucan", title: "Beta-Glucan" },
      { id: "echinacea", title: "Echinacea" },
      { id: "holunder", title: "Holunder" },
      { id: "mariendistel", title: "Mariendistel" },
      { id: "reishi", title: "Reishi" },
      { id: "selen", title: "Selen" } ] },
    { title: "Weitere", sort: true, children: [
      { id: "ashwagandha", title: "Ashwagandha" },
      { id: "curcumin", title: "Curcumin (Kurkuma)" },
      { id: "kollagen", title: "Kollagen" },
      { id: "omega-3", title: "Omega-3-Fettsäuren" },
      { id: "probiotika", title: "Probiotika" },
      { id: "granatapfel", title: "Granatapfel" },
      { id: "ingwer", title: "Ingwer" },
      { id: "kakao", title: "Kakaoflavanole" },
      { id: "schwarzkuemmel", title: "Schwarzkümmel" } ] },
    { title: "Schlaf", sort: true, children: [
      { id: "baldrian", title: "Baldrian" },
      { id: "cbd", title: "CBD (Cannabidiol)" },
      { id: "gaba", title: "GABA" },
      { id: "glycin", title: "Glycin" },
      { id: "lavendel", title: "Lavendel (Silexan)" },
      { id: "theanin", title: "L-Theanin" },
      { id: "melatonin", title: "Melatonin" },
      { id: "sauerkirsche", title: "Sauerkirsche" },
      { id: "tryptophan", title: "Tryptophan" },
      { id: "safran", title: "Safran" } ] } ] }
];
/* Werkzeuge im Menü: [Seite, Symbol, Name, nur auf breiten Bildschirmen (auf dem Handy in der unteren Leiste)] */
const NAV_WERKZEUGE = [["start", "🏠", "Start", 1], ["ziel", "🎯", "Mein Ziel", 1], ["training", "🏋️", "Tagebuch & Coach"], ["mythen", "🔍", "Mythen-Check"], ["neu", "🆕", "Neu"], ["glossar", "📖", "Glossar"]];
/* Alle Seiten ohne Themendatei (für die Suche) */
const TOOLS = [{ id: "start", title: "Start" }, { id: "ziel", title: "Mein Ziel" }, { id: "training", title: "Trainingstagebuch" }, { id: "coach", title: "Coach" }, { id: "stack", title: "Supplement-Stack" }, { id: "sync", title: "Online-Sicherung" }, { id: "mythen", title: "Mythen-Check" }, { id: "neu", title: "Neu" }, { id: "glossar", title: "Glossar" }, { id: "arbeitsweise", title: "So arbeiten wir" }];
NAV.forEach(g => g.items.forEach(it => { if (it.sort) it.children.sort((x, y) => x.title.localeCompare(y.title, "de")); }));
const AVAILABLE = ["maximalkraft", "hypertrophie", "ausdauer", "regeneration", "protein", "kreatin", "omega-3", "zink", "magnesium", "vitamin-d-k2", "koffein", "beta-alanin", "nitrat", "aminosaeuren", "kollagen", "multivitamin", "vitamin-c", "eisen", "calcium", "ashwagandha", "b-vitamine", "probiotika", "kohlenhydrate", "fette", "dehnen", "aufwaermen", "verletzungspraevention", "koerpergewicht", "tapering", "zyklus", "schlaf", "energiebilanz", "fluessigkeit", "timing", "natriumbicarbonat", "citrullin", "hmb", "melatonin", "curcumin", "interferenz", "periodisierung", "hiit", "alter", "vegan", "vegetarisch", "histamin", "alkohol", "kraftdiagnostik", "ausdauerdiagnostik", "kraftausdauer", "baldrian", "theanin", "glycin", "sauerkirsche", "tryptophan", "lavendel", "gaba", "cbd", "tongkatali", "shilajit", "tribulus", "daspartat", "ecdysteron", "maca", "bockshornklee", "loewenmaehne", "cordyceps", "rhodiola", "nad", "kolostrum", "taurin", "carnitin", "glutamin", "apfelessig", "spirulina", "gruentee", "coq10", "berberin", "ketone", "glycerin", "arginin", "quercetin", "bor", "alphagpc", "astaxanthin", "bacopa", "ginkgo", "ginseng", "resveratrol", "tyrosin", "flohsamen", "inositol", "glucosamin", "granatapfel", "ingwer", "kakao", "schwarzkuemmel", "safran", "nac", "dhea", "fadogia", "lutein", "methylenblau", "phosphatidylserin", "spermidin", "urolithin", "bergamotte", "knoblauch", "nattokinase", "pycnogenol", "rotereis", "boswellia", "bpc157", "hyaluron", "kollagen2", "msm", "betaglucan", "echinacea", "holunder", "mariendistel", "reishi", "selen"];

const PAGES = ["start", "ziel", "training", "coach", "sync", "mythen", "vergleich", "sicherheit", "wechselwirkungen", "stack", "supplemente", "suche", "neu", "glossar", "hinweis", "datenschutz", "arbeitsweise"]; /* Seiten ohne eigene Themendatei */
const SUPPS = ["protein", "kreatin", "koffein", "beta-alanin", "nitrat", "aminosaeuren", "natriumbicarbonat", "citrullin", "hmb", "vitamin-d-k2", "vitamin-c", "b-vitamine", "multivitamin", "magnesium", "zink", "eisen", "calcium", "omega-3", "kollagen", "probiotika", "ashwagandha", "melatonin", "curcumin", "baldrian", "theanin", "glycin", "sauerkirsche", "tryptophan", "lavendel", "gaba", "cbd", "tongkatali", "shilajit", "tribulus", "daspartat", "ecdysteron", "maca", "bockshornklee", "loewenmaehne", "cordyceps", "rhodiola", "nad", "kolostrum", "taurin", "carnitin", "glutamin", "apfelessig", "spirulina", "gruentee", "coq10", "berberin", "ketone", "glycerin", "arginin", "quercetin", "bor", "alphagpc", "astaxanthin", "bacopa", "ginkgo", "ginseng", "resveratrol", "tyrosin", "flohsamen", "inositol", "glucosamin", "granatapfel", "ingwer", "kakao", "schwarzkuemmel", "safran", "nac", "dhea", "fadogia", "lutein", "methylenblau", "phosphatidylserin", "spermidin", "urolithin", "bergamotte", "knoblauch", "nattokinase", "pycnogenol", "rotereis", "boswellia", "bpc157", "hyaluron", "kollagen2", "msm", "betaglucan", "echinacea", "holunder", "mariendistel", "reishi", "selen"]; /* Supplemente mit Wirkungsübersicht */
const supList = () => SUPPS.filter(id => AVAILABLE.includes(id)).sort((a, b) => findTitle(a).localeCompare(findTitle(b), "de"));
const $ = (id) => document.getElementById(id);
const evLabel = { hoch: "Evidenz hoch", moderat: "Evidenz moderat", niedrig: "Evidenz niedrig" };
const TAGS = { neu: ["Neuer Befund", ""], conf: ["Bestätigt", "conf"], rel: ["Relativiert", "rel"], contra: ["Widerspricht", "contra"] };
const fmt = (n) => n.toFixed(2).replace(".", ",");
const fmt1 = (n) => n.toFixed(1).replace(".", ",");
const fmtN = (n) => Number.isInteger(n) ? String(n) : fmt(n);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtK = (x, d = 0) => Number(x).toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtDate = (s) => s.split("-").reverse().join(".");
const cache = {};
let T = null, active = "alle", pendingScroll = null, mxArea = "alle";


/* ----- Mehr anzeigen: Erklärungen, Studienhinweise und Grenzen zuerst zuklappen -----
   Aufeinanderfolgende Elemente mit .co-tipp, .co-grenze oder .erkl werden zu einem zugeklappten Block gebündelt.
   data-mehr am ersten Element setzt die Beschriftung; geöffnete Blöcke bleiben beim Neuzeichnen offen. */
const MEHR_OFFEN = new Set();
function mehrBuendeln(root) {
  if (!root) return;
  const SEL = ".co-tipp, .co-grenze, .erkl";
  let i = 0;
  root.querySelectorAll(SEL).forEach(el => {
    if (el.closest("details.mehr")) return;
    const run = [el];
    for (let n = el.nextElementSibling; n && n.matches(SEL + ", .mehr-h"); n = n.nextElementSibling) run.push(n);
    const t = run.filter(x => x.matches(".co-tipp")).length, g = run.some(x => x.matches(".co-grenze"));
    const lab = el.dataset.mehr || [t ? `${t} ${t > 1 ? "Hinweise" : "Hinweis"} aus der Studienlage` : "Erklärung", g ? "Grenzen" : ""].filter(Boolean).join(" · ");
    const key = `${location.hash.split("?")[0]}|${i++}|${lab}`, d = document.createElement("details");
    d.className = "mehr"; d.open = MEHR_OFFEN.has(key); d.innerHTML = `<summary>${lab}</summary>`;
    d.addEventListener("toggle", () => d.open ? MEHR_OFFEN.add(key) : MEHR_OFFEN.delete(key));
    el.before(d); d.append(...run);
  });
}
