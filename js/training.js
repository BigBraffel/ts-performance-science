/* Trainingstagebuch: Wochenplan mit Kacheln (Ziehen oder Antippen), vorab eingerichtete Einheiten, Einheiten mit Ziel (Kraft, Hypertrophie, Kraftausdauer) oder Lauf,
   Hinweise aus den Studien zu Satzzahlen. Alles bleibt auf diesem Gerät (localStorage „fs-training“). */
const TR_KEY = "fs-training";
const TR_GRUPPEN = { beine: "Beine (Quadrizeps)", hueft: "Gesäß und hintere Oberschenkel", adduktoren: "Adduktoren", waden: "Unterschenkel (Waden, Schienbein)", brust: "Brust", ruecken: "Rücken", schulter: "Schultern", arme: "Arme", rumpf: "Rumpf" };
/* Übungsbibliothek: g = Hauptmuskelgruppen (zählen je Arbeitssatz voll), kg = Körpergewicht (Gewicht = Zusatzlast), s = Halteübung in Sekunden */
const TR_UEBUNGEN = [
  ["Powerlifting", [["kniebeuge", "Kniebeuge", ["beine", "hueft"]], ["bankdruecken", "Bankdrücken", ["brust"]], ["kreuzheben", "Kreuzheben", ["hueft", "ruecken"]], ["sumo", "Sumo-Kreuzheben", ["hueft", "beine"]], ["pausenbank", "Bankdrücken mit Pause", ["brust"]]]],
  ["Gewichtheben", [["reissen", "Reißen", []], ["umsetzenstossen", "Umsetzen und Stoßen", []], ["umsetzen", "Umsetzen", []], ["stossen", "Stoßen", []], ["powerclean", "Power Clean", []], ["powersnatch", "Power Snatch", []], ["frontkniebeuge", "Frontkniebeuge", ["beine"]], ["ohkniebeuge", "Überkopfkniebeuge", ["beine"]], ["schwungdruecken", "Schwungdrücken (Push Press)", ["schulter"]]]],
  ["Weitere Grundübungen", [["schulterdruecken", "Schulterdrücken stehend", ["schulter"]], ["schraegbank", "Schrägbankdrücken", ["brust", "schulter"]], ["rudern", "Langhantelrudern", ["ruecken"]], ["rdl", "Rumänisches Kreuzheben", ["hueft"]], ["hipthrust", "Hip Thrust", ["hueft"]], ["ausfallschritte", "Ausfallschritte", ["beine", "hueft"]], ["bulgarisch", "Bulgarische Kniebeuge", ["beine", "hueft"]]]],
  ["Beine: Geräte und Varianten", [
    ["beinstrecker", "Beinstrecker (Leg Extension)", ["beine"]], ["hacksquat", "Hackenschmidt-Kniebeuge (Hack Squat)", ["beine"]], ["beinpresse45", "Beinpresse 45°", ["beine", "hueft"]],
    ["beinpresseh", "Beinpresse horizontal", ["beine", "hueft"]], ["pendulum", "Pendulum Squat", ["beine"]], ["beltsquat", "Belt Squat", ["beine", "hueft"]],
    ["smithsquat", "Kniebeuge an der Multipresse", ["beine", "hueft"]], ["safetybar", "Safety-Bar-Kniebeuge", ["beine", "hueft"]], ["boxsquat", "Box Squat", ["beine", "hueft"]],
    ["zercher", "Zercher-Kniebeuge", ["beine", "hueft"]], ["goblet", "Goblet Squat", ["beine"]], ["sissy", "Sissy Squat", ["beine"]],
    ["stepup", "Step-ups", ["beine", "hueft"]], ["ausfallrueck", "Ausfallschritte rückwärts", ["beine", "hueft"]], ["trapbar", "Trap-Bar-Kreuzheben", ["beine", "hueft"]],
    ["beinbeugerl", "Beinbeuger liegend", ["hueft"]], ["beinbeugers", "Beinbeuger sitzend", ["hueft"]], ["ghr", "Glute-Ham Raise", ["hueft"]],
    ["rdleinbein", "Einbeiniges Rumänisches Kreuzheben", ["hueft"]], ["goodmorning", "Good Mornings", ["hueft"]], ["hyperext", "Rückenstrecker / Hyperextensions", ["hueft"]],
    ["reversehyper", "Reverse Hyper", ["hueft"]], ["pullthrough", "Kabelzug Pull-through", ["hueft"]], ["hipthrustm", "Hip-Thrust-Maschine", ["hueft"]],
    ["kickback", "Gesäß-Kickback (Maschine/Kabel)", ["hueft"]], ["abduktoren", "Abduktorenmaschine", ["hueft"]], ["adduktorenm", "Adduktorenmaschine", ["adduktoren"]],
    ["copenhagen", "Copenhagen Plank (Sekunden)", ["adduktoren"], 1, 1], ["wadenst", "Wadenheben stehend", ["waden"]], ["wadensi", "Wadenheben sitzend", ["waden"]],
    ["wadenpresse", "Wadenheben an der Beinpresse", ["waden"]], ["tibialis", "Tibialis-Heben", ["waden"]]]],
  ["Oberkörper: Geräte und Isolation", [
    ["khbank", "Kurzhantel-Bankdrücken", ["brust"]], ["brustpresse", "Brustpresse (Maschine)", ["brust"]], ["fliegende", "Fliegende / Butterfly", ["brust"]],
    ["latzug", "Latziehen", ["ruecken", "arme"]], ["kabelrudern", "Rudern am Kabel (sitzend)", ["ruecken"]], ["khrudern", "Einarmiges Kurzhantelrudern", ["ruecken"]],
    ["seitheben", "Seitheben Kurzhantel", ["schulter"]], ["seithebenkabel", "Seitheben am Kabel", ["schulter"]], ["reversefly", "Reverse Butterfly / Facepull", ["schulter"]],
    ["curl", "Bizepscurl (Lang- oder Kurzhantel)", ["arme"]], ["schraegbankcurl", "Schrägbank-Curl", ["arme"]], ["scottcurl", "Scott-Curl (Preacher)", ["arme"]], ["hammercurl", "Hammercurl", ["arme"]],
    ["pushdown", "Trizepsdrücken am Kabel (Pushdown)", ["arme"]], ["trizepsueberkopf", "Trizepsstrecken über Kopf", ["arme"]], ["frenchpress", "French Press / Skull Crusher", ["arme"]]]],
  ["Körpergewicht", [["klimmzug", "Klimmzüge", ["ruecken", "arme"], 1], ["negklimmzug", "Negativ-Klimmzüge", ["ruecken", "arme"], 1], ["chinup", "Chin-ups (Untergriff)", ["ruecken", "arme"], 1], ["dips", "Dips", ["brust", "arme"], 1], ["liegestuetz", "Liegestütze", ["brust"], 1], ["knieliegestuetz", "Knieliegestütze", ["brust"], 1], ["pikeliegestuetz", "Pike-Liegestütze", ["schulter"], 1], ["muscleup", "Muscle-up", ["ruecken", "brust"], 1], ["hspu", "Handstand-Liegestütze", ["schulter"], 1], ["pistol", "Pistol Squat", ["beine"], 1], ["assistpistol", "Pistol Squat mit Hilfe (Box oder Halt)", ["beine"], 1], ["ringrudern", "Rudern am Ring / Australian Pull-up", ["ruecken"], 1], ["nordic", "Nordic Hamstring Curl", ["hueft"], 1], ["beinheben", "Hängendes Beinheben", ["rumpf"], 1], ["lsit", "L-Sit (Sekunden)", ["rumpf"], 1, 1], ["tuckfrontlever", "Tuck Front Lever (Sekunden)", ["ruecken", "rumpf"], 1, 1], ["frontlever", "Front Lever (Sekunden)", ["ruecken", "rumpf"], 1, 1], ["tuckplanche", "Tuck Planche (Sekunden)", ["schulter"], 1, 1], ["planche", "Planche (Sekunden)", ["schulter"], 1, 1], ["wandhandstand", "Handstand an der Wand (Sekunden)", ["schulter"], 1, 1], ["handstand", "Handstand (Sekunden)", ["schulter"], 1, 1]]],
];
const TR_U = {}; TR_UEBUNGEN.forEach(([, l]) => l.forEach(([id, n, g, kg, s]) => { TR_U[id] = { n, g, kg: !!kg, s: !!s }; }));
/* Suchbegriffe je Übung (englische Namen, Abkürzungen, Umgangssprache); die Suche toleriert zusätzlich Tippfehler */
const TR_ALIAS = {
  kniebeuge: "squat back squat kniebeugen langhantel kniebeuge", bankdruecken: "bench press bankdrücken flachbank brustpresse", kreuzheben: "deadlift kreuzheben conventional",
  sumo: "sumo deadlift", pausenbank: "paused bench pause bench", reissen: "snatch", umsetzenstossen: "clean and jerk c&j", umsetzen: "clean", stossen: "jerk split jerk",
  powerclean: "power clean umsetzen", powersnatch: "power snatch reißen", frontkniebeuge: "front squat", ohkniebeuge: "overhead squat ohs", schwungdruecken: "push press",
  schulterdruecken: "overhead press ohp military press schulterpresse", schraegbank: "incline bench schrägbank", rudern: "barbell row bent over row vorgebeugtes rudern",
  rdl: "romanian deadlift rdl gestreckte beine stiff leg", hipthrust: "hip thrust glute bridge gesäß", ausfallschritte: "lunges walking lunges ausfallschritt", bulgarisch: "bulgarian split squat split squat bss",
  klimmzug: "pull up pullup klimmzug obergriff", chinup: "chin up chinup untergriff", dips: "dip barren", liegestuetz: "push up pushup liegestütz", muscleup: "muscle up",
  hspu: "handstand push up hspu", pistol: "pistol squat einbeinige kniebeuge", ringrudern: "inverted row australian pull up ring row", nordic: "nordic curl nordic hamstring",
  beinheben: "hanging leg raise knee raise beinheben bauch", lsit: "l sit", frontlever: "front lever", planche: "planche", handstand: "handstand", negklimmzug: "negative pull up exzentrisch eccentric", knieliegestuetz: "knee push up knie", pikeliegestuetz: "pike push up", assistpistol: "assisted pistol box pistol", tuckfrontlever: "tuck front lever", tuckplanche: "tuck planche", wandhandstand: "wall handstand wand",
  beinstrecker: "leg extension beinstrecker quadrizeps maschine", hacksquat: "hack squat hackenschmidt hackschmidt", beinpresse45: "leg press beinpresse 45", beinpresseh: "leg press horizontal sitzende beinpresse",
  pendulum: "pendulum squat pendel", beltsquat: "belt squat gürtel kniebeuge", smithsquat: "smith machine squat multipresse smith", safetybar: "safety bar squat ssb",
  boxsquat: "box squat kasten", zercher: "zercher squat", goblet: "goblet squat kurzhantel kniebeuge kettlebell", sissy: "sissy squat",
  stepup: "step up aufsteigen", ausfallrueck: "reverse lunge ausfallschritt rückwärts", trapbar: "trap bar deadlift hex bar sechseckhantel",
  beinbeugerl: "lying leg curl hamstring curl beinbeuger liegend", beinbeugers: "seated leg curl hamstring curl beinbeuger sitzend", ghr: "glute ham raise ghd",
  rdleinbein: "single leg rdl einbeinig", goodmorning: "good morning", hyperext: "back extension hyperextension rückenstrecker 45 grad", reversehyper: "reverse hyper",
  pullthrough: "cable pull through kabel", hipthrustm: "hip thrust machine glute drive", kickback: "glute kickback cable kickback gesäß",
  abduktoren: "hip abduction abductor abduktoren außenseite", adduktorenm: "hip adduction adductor adduktoren innenseite", copenhagen: "copenhagen plank adduktoren",
  wadenst: "standing calf raise waden wadenheben", wadensi: "seated calf raise waden sitzend", wadenpresse: "calf press leg press calf waden", tibialis: "tibialis raise schienbein",
  khbank: "dumbbell bench press kurzhantel bankdrücken", brustpresse: "chest press brustpresse maschine", fliegende: "fly flys butterfly pec deck cable crossover kabelzug brust",
  latzug: "lat pulldown latzug latziehen", kabelrudern: "seated cable row rudern kabel", khrudern: "dumbbell row one arm row rudern kurzhantel",
  seitheben: "lateral raise seitheben schulter", seithebenkabel: "cable lateral raise seitheben kabel", reversefly: "reverse fly rear delt face pull hintere schulter",
  curl: "biceps curl bizeps curls", schraegbankcurl: "incline curl schrägbank bizeps bayesian curl", scottcurl: "preacher curl scott curl larry scott", hammercurl: "hammer curl",
  pushdown: "triceps pushdown trizeps kabel pressdown", trizepsueberkopf: "overhead triceps extension trizeps überkopf french press stehend", frenchpress: "skull crusher lying triceps extension french press"
};
const trNorm = (x) => String(x).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
function trLev(a, b) { /* Editierdistanz, für kurze Wörter */
  if (Math.abs(a.length - b.length) > 2) return 9;
  let v = Array.from({ length: b.length + 1 }, (_, i) => i);
  let u = null; /* mit Vertauschung benachbarter Buchstaben („hakc“ → „hack“) */
  for (let i = 1; i <= a.length; i++) { const w = [i]; for (let j = 1; j <= b.length; j++) { w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (u && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) w[j] = Math.min(w[j], u[j - 2] + 1); } u = v; v = w; }
  return v[b.length];
}
function trTokenScore(q, t) {
  if (t === q) return 1;
  if (t.startsWith(q) && q.length >= 2) return 0.9;
  if (q.length >= 4 && t.includes(q)) return 0.8; /* „presse“ in „beinpresse“ */
  if (q.length >= 4) { const d = trLev(q, t.slice(0, Math.max(q.length, Math.min(t.length, q.length + 1)))); if (d <= 1) return 0.75; if (d <= 2 && q.length >= 7) return 0.6; }
  return 0;
}
function trSuche(q) {
  const qt = trNorm(q).split(" ").filter(Boolean); if (!qt.length) return [];
  const alle = { ...Object.fromEntries(Object.entries(TR_U).map(([id, u]) => [id, u])), ...TR.eigene };
  return Object.entries(alle).map(([id, u]) => {
    /* Gewichte: Name 1, Suchbegriffe 0,95, Muskelgruppe 0,7 – so steht „Wadenheben“ vor Übungen, die nur zur Gruppe „Waden“ gehören */
    const toks = [[trNorm(u.n), 1], [trNorm(TR_ALIAS[id] || ""), 0.95], [trNorm((u.g || []).map(g => TR_GRUPPEN[g] || "").join(" ")), 0.7]].flatMap(([x, f]) => x.split(" ").filter(Boolean).map(t => [t, f]));
    let sum = 0; for (const w of qt) { let best = 0; for (const [t, f] of toks) best = Math.max(best, trTokenScore(w, t) * f); sum += best; }
    const satz = qt.join(" "), phrase = qt.length > 1 && ` ${trNorm(`${u.n} ${TR_ALIAS[id] || ""}`)} `.includes(` ${satz} `) ? 0.2 : 0;
    return { id, n: u.n, sc: sum / qt.length + phrase };
  }).filter(x => x.sc >= 0.55).sort((a, b) => b.sc - a.sc || a.n.localeCompare(b.n, "de")).slice(0, 10);
}
const TR_ZIELE = { kraft: "Maximalkraft", hypertrophie: "Hypertrophie", kraftausdauer: "Kraftausdauer" };
/* Pausenvorgaben: Kraft > 2 min für Trainierte (Grgic et al., 2018b), Hypertrophie > 60–90 s (Singer et al., 2024); Kraftausdauer < 90 s (ACSM, 2009) */
const TR_PAUSE = { kraft: 180, hypertrophie: 90, kraftausdauer: 60, auf: 60 };

function trLaden() { try { return Object.assign({ einheiten: [], offen: null, pause: { ...TR_PAUSE }, eigene: {} }, JSON.parse(localStorage.getItem(TR_KEY) || "{}")); } catch (e) { return { einheiten: [], offen: null, pause: { ...TR_PAUSE }, eigene: {} }; } }
let TR = trLaden();
/* Status je Einheit: „laufend“ (höchstens eine, TR.offen) oder „fertig“; ältere Einträge ohne Status gelten als fertig */
TR.einheiten.forEach(e => { if (!e.status) e.status = e.id === TR.offen ? "laufend" : "fertig"; });
function trSpeichern() { try { localStorage.setItem(TR_KEY, JSON.stringify(TR)); } catch (e) {} if (typeof syncMerken === "function") syncMerken(); }
const trUe = (id) => TR_U[id] || TR.eigene[id] || { n: id, g: [], kg: false, s: false };
const trId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const trDatum = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
const trNum = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
function trWoche(iso) { /* ISO-Kalenderwoche als Schlüssel „2026-W50“ */
  const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const j = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${String(1 + Math.round(((d - j) / 864e5 - 3 + ((j.getDay() + 6) % 7)) / 7)).padStart(2, "0")}`;
}
const trAktuell = () => TR.einheiten.find(e => e.id === TR.offen && e.status === "laufend");

/* ----- Wochenplan: Kacheln per Ziehen (oder Antippen) auf Wochentage legen; der Plan wiederholt sich jede Woche ----- */
const TR_TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
/* Farbklassen der Kacheln: k-kraft, k-hypertrophie, k-kraftausdauer, k-lauf */
const TR_KACHELN = { kraft: ["kraft", "kraft", "🏋️ Maximalkraft"], hypertrophie: ["kraft", "hypertrophie", "💪 Hypertrophie"], kraftausdauer: ["kraft", "kraftausdauer", "🔁 Kraftausdauer"], lauf: ["lauf", null, "🏃 Laufen"] };
const trPlan = () => { TR.plan = TR.plan || {}; TR.plan.eintraege = TR.plan.eintraege || {}; TR.plan.tage = TR.plan.tage || [[], [], [], [], [], [], []]; return TR.plan; };
const trName = (x) => x.name || (x.art === "lauf" ? "Laufen" : TR_ZIELE[x.ziel]);
function trMontag(offset) { const d = new Date(heute() + "T12:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7 * offset); return d; }
const trIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function trEinplanen(kachel, tag) {
  const [art, ziel] = TR_KACHELN[kachel], p = trPlan(), id = trId();
  p.eintraege[id] = { id, art, ziel: ziel || "kraft", name: "", uebungen: [], lauf: {} }; p.tage[tag].push(id);
}
function trVerschieben(id, von, nach) { const p = trPlan(); p.tage[von] = p.tage[von].filter(x => x !== id); p.tage[nach].push(id); }
/* Arbeitssätze je Muskelgruppe für Einheiten mit Ziel Maximalkraft. Abgeschlossene Einheiten zählen nur abgehakte Sätze,
   Planvorlagen und die laufende Einheit alle eingetragenen (für Hinweise beim Planen); nurOk zählt überall nur abgehakte. */
function trGruppenSaetze(liste, nurOk) {
  const n = {};
  liste.filter(e => e.art === "kraft" && e.ziel === "kraft").forEach(e => e.uebungen.forEach(u => {
    const k = u.saetze.filter(s => s.typ === "arbeit" && (s.ok || (!nurOk && e.status !== "fertig"))).length; trUe(u.ue).g.forEach(g => { n[g] = (n[g] || 0) + k; });
  }));
  return n;
}
const trPlanListe = () => { const p = trPlan(); return p.tage.flat().map(id => p.eintraege[id]).filter(Boolean); };
const trWochenListe = (woche) => TR.einheiten.filter(e => trWoche(e.datum) === woche);
/* Hinweise beim Eintragen und Planen; Texte und Schwellen aus dem Regelwerk des Coachs (data/coach.json, js/coach.js) */
function trHinweise(e, plan) {
  const h = []; if (e.art !== "kraft" || typeof CO === "undefined" || !CO) return h;
  if (e.ziel === "kraft") {
    const w = trGruppenSaetze(plan ? trPlanListe() : trWochenListe(trWoche(e.datum))), kv = coR("kraft_volumen").wert, eig = new Set(e.uebungen.flatMap(u => trUe(u.ue).g));
    Object.entries(w).filter(([g, n]) => n > kv && eig.has(g)).forEach(([g, n]) => h.push(`<b>${TR_GRUPPEN[g]}: ${n} Arbeitssätze ${plan ? "pro Woche im Plan" : "diese Woche"} mit Ziel Maximalkraft.</b> ${coText("kraft_volumen")} ${coWarum("kraft_volumen")}`));
    if (!plan && TR.pause.kraft < coR("kraft_pause").wert) h.push(`<b>Pause ${TR.pause.kraft} s:</b> ${coText("kraft_pause")} ${coWarum("kraft_pause")}`);
  }
  if (e.ziel === "hypertrophie") {
    e.uebungen.forEach(u => { const n = u.saetze.filter(s => s.typ === "arbeit").length;
      if (n > coR("hyp_einheit").wert) h.push(`<b>${esc(trUe(u.ue).n)}: ${n} Arbeitssätze in dieser Einheit.</b> ${coText("hyp_einheit")} ${coWarum("hyp_einheit")}`); });
    if (TR.pause.hypertrophie > coR("hyp_pause").wert) h.push(`<b>Pause ${TR.pause.hypertrophie} s:</b> ${coText("hyp_pause")} ${coWarum("hyp_pause")}`);
  }
  return h;
}
const trHinweiseHTML = (e, plan) => { const h = trHinweise(e, plan); return h.length ? `<div class="card tr-hinweis" role="status"><h3>Hinweis aus den Studien</h3>${h.map(x => `<p>${x}</p>`).join("")}</div>` : ""; };

function trLetztes(ue, ohne) {
  const e = TR.einheiten.filter(x => x.id !== ohne && x.art === "kraft" && x.uebungen.some(u => u.ue === ue)).sort((a, b) => b.datum.localeCompare(a.datum))[0];
  if (!e) return "";
  const s = e.uebungen.find(u => u.ue === ue).saetze.filter(x => x.typ === "arbeit" && x.ok), sec = trUe(ue).s, kg = trUe(ue).kg;
  return s.length ? `Zuletzt ${trDatum(e.datum)}: ${s.map(x => `${x.wdh || "–"}${sec ? " s" : ""}${x.kg ? ` × ${kg && x.kg > 0 ? "+" : ""}${trNum(x.kg)} kg` : ""}${x.rpe ? ` @${trNum(x.rpe)}` : ""}`).join(", ")}` : "";
}
function trSatzHTML(u, s, i, plan) {
  const ue = trUe(u.ue), nr = u.saetze.slice(0, i + 1).filter(x => x.typ === s.typ).length;
  return `<div class="tr-satz${plan ? " plan" : ""}${s.ok ? " ok" : ""}${s.typ === "auf" ? " auf" : ""}" data-s="${i}">
    <button type="button" class="tr-typ" data-tr="typ" title="Aufwärm- oder Arbeitssatz (antippen zum Wechseln)">${s.typ === "auf" ? "A" : ""}${nr}</button>
    <label><span>${ue.s ? "Sek." : "Wdh."}</span><input type="number" inputmode="numeric" min="0" step="1" data-f="wdh" value="${s.wdh ?? ""}"></label>
    <label><span>${ue.kg ? "Zusatz kg" : "kg"}</span><input type="number" inputmode="decimal" step="0.5" data-f="kg" value="${s.kg ?? ""}" ${ue.kg ? "" : 'min="0"'}></label>
    <label title="Anstrengung 1–10 (10 = keine Wiederholung mehr möglich)"><span>RPE</span><input type="number" inputmode="decimal" min="1" max="10" step="0.5" data-f="rpe" value="${s.rpe ?? ""}"></label>
    ${plan ? "" : `<button type="button" class="tr-ok" data-tr="ok" aria-pressed="${!!s.ok}" title="Satz abgeschlossen – startet die Pause">✓</button>`}
    <button type="button" class="tr-x" data-tr="satz-weg" title="Satz löschen">×</button></div>`;
}
/* Editor für eine Einheit (plan = Planvorlage ohne Haken und Timer) */
function trEinheitHTML(e, plan) {
  if (e.art === "lauf") {
    const l = e.lauf, pace = l.km > 0 && l.min > 0 ? l.min / l.km : 0;
    return `<div class="card tr-lauf"><div class="tr-felder">
      <label>Distanz (km)<input type="number" inputmode="decimal" step="0.01" min="0" data-l="km" value="${l.km ?? ""}"></label>
      <label>Dauer (min)<input type="number" inputmode="decimal" step="0.1" min="0" data-l="min" value="${l.min ?? ""}"></label>
      ${plan ? "" : `<label>Ø Puls<input type="number" inputmode="numeric" min="0" data-l="puls" value="${l.puls ?? ""}"></label>`}
      <label>Zone<select data-l="zone">${["", 1, 2, 3, 4, 5].map(z => `<option value="${z}"${String(l.zone ?? "") === String(z) ? " selected" : ""}>${z ? "Zone " + z : "–"}</option>`).join("")}</select></label></div>
      <label>Notiz<input type="text" maxlength="200" data-l="notiz" value="${esc(l.notiz ?? "")}" placeholder="${plan ? "z. B. 6 × 800 m, locker einlaufen" : ""}"></label>
      <p class="cap">${pace ? `Pace ${Math.floor(pace)}:${String(Math.round((pace % 1) * 60)).padStart(2, "0")} min/km · ` : ""}Was die Zonen bedeuten: <a href="#ausdauer">Zonenmodell</a>.</p></div>`;
  }
  return `<div class="tr-ues">${e.uebungen.map((u, ui) => `<article class="card tr-ue" data-u="${ui}">
      <div class="tr-ue-kopf"><h3>${esc(trUe(u.ue).n)}</h3><div class="tr-knoepfe">${ui ? `<button type="button" class="tr-x" data-tr="hoch" title="Nach oben">↑</button>` : ""}<button type="button" class="tr-x" data-tr="ue-weg">Entfernen</button></div></div>
      ${trLetztes(u.ue, e.id) ? `<p class="cap">${esc(trLetztes(u.ue, e.id))}</p>` : ""}${typeof coVorschlagHTML === "function" ? coVorschlagHTML(u.ue, e.ziel) : ""}
      ${plan && !u.saetze.length ? `<p class="cap">Lege Ziel-Sätze an – beim Training werden sie vorausgefüllt.</p>` : ""}
      <div class="tr-saetze">${u.saetze.map((s, i) => trSatzHTML(u, s, i, plan)).join("")}</div>
      <div class="tr-knoepfe"><button type="button" class="btn-line" data-tr="auf">+ Aufwärmsatz</button><button type="button" class="btn-primary" data-tr="arbeit">+ Arbeitssatz</button></div>
    </article>`).join("")}</div>
    <div class="card tr-add"><label>Übung suchen<input type="search" id="tr-such" autocomplete="off" placeholder="z. B. Beinpresse, leg curl, Waden, hack" aria-controls="tr-such-l"></label>
      <div class="tr-such-l" id="tr-such-l" role="listbox" aria-label="Treffer"></div>
      <label>oder aus der Liste wählen<select id="tr-neu"><option value="">Übung wählen …</option>${TR_UEBUNGEN.map(([g, l]) => `<optgroup label="${g}">${l.map(([id, n]) => `<option value="${id}">${n}</option>`).join("")}</optgroup>`).join("")}
      ${Object.keys(TR.eigene).length ? `<optgroup label="Eigene">${Object.entries(TR.eigene).map(([id, u]) => `<option value="${id}">${esc(u.n)}</option>`).join("")}</optgroup>` : ""}<option value="__eigene">Eigene Übung …</option></select></label>
      <div id="tr-eigene" hidden class="tr-felder"><label>Name<input type="text" id="tr-eig-n" maxlength="60"></label>
        <label>Muskelgruppe<select id="tr-eig-g">${Object.entries(TR_GRUPPEN).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
        <label class="tr-cb"><input type="checkbox" id="tr-eig-kg"> Körpergewicht</label><button type="button" class="btn-primary" data-tr="eigene">Anlegen</button></div></div>`;
}
const trZielHTML = (e) => e.art === "kraft" ? `<div class="tr-ziel"><span class="cap">Ziel der Einheit</span><div class="filters" role="radiogroup" aria-label="Ziel">${Object.entries(TR_ZIELE).map(([k, v]) => `<button type="button" data-ziel="${k}" aria-pressed="${e.ziel === k}">${v}</button>`).join("")}</div></div>` : "";
const trKurz = (x) => x.art === "lauf" ? [x.lauf.km ? `${trNum(+x.lauf.km)} km` : "", x.lauf.min ? `${trNum(+x.lauf.min)} min` : "", x.lauf.zone ? `Zone ${x.lauf.zone}` : ""].filter(Boolean).join(" · ") || "noch leer"
  : x.uebungen.length ? `${x.uebungen.length} Übung${x.uebungen.length > 1 ? "en" : ""} · ${x.uebungen.reduce((a, u) => a + u.saetze.filter(s => s.typ === "arbeit").length, 0)} Arbeitssätze` : "noch leer";

function trPlanHTML() {
  const p = trPlan(), mo = trMontag(TR.wocheOffset || 0), heuteIso = heute();
  return `<div class="tr-planbereich"><h2>Wochenplan</h2>
    <p class="cap">Ziehe eine Kachel auf einen Tag – oder tippe sie an und dann auf „Hier einplanen“. Mit „Öffnen“ legst du Übungen und Ziel-Sätze fest; gestartet wird das Training erst über das Menü ⋯ in der geöffneten Einheit. Der Plan gilt für jede Woche.</p>
    <div class="tr-kacheln" role="group" aria-label="Kacheln">${Object.entries(TR_KACHELN).map(([k, [, , n]]) => `<button type="button" class="tr-kachel k-${k}" data-kachel="${k}" aria-pressed="${trSel === k}">${n}</button>`).join("")}</div>
    <div class="tr-wnav"><button type="button" class="btn-line" data-tr="w-zurueck" aria-label="Vorherige Woche">←</button><b>KW ${trWoche(trIso(mo)).slice(-2)} · ${mo.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })} – ${new Date(mo.getTime() + 6 * 864e5).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}</b><button type="button" class="btn-line" data-tr="w-vor" aria-label="Nächste Woche">→</button>${TR.wocheOffset ? `<button type="button" class="tr-x" data-tr="w-heute">Diese Woche</button>` : ""}</div>
    <div class="tr-woche">${TR_TAGE.map((tag, i) => {
      const d = new Date(mo.getTime() + i * 864e5), iso = trIso(d), log = TR.einheiten.filter(e => e.datum === iso);
      return `<div class="tr-tag${iso === heuteIso ? " heute" : ""}" data-tag="${i}"><div class="tr-tag-kopf"><b>${tag}</b><span class="cap">${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}</span></div>
        ${p.tage[i].map(id => p.eintraege[id]).filter(Boolean).map(x => { const done = log.find(e => e.planId === x.id);
          return `<div class="tr-plan k-${x.art === "lauf" ? "lauf" : x.ziel}${done ? " done" : ""}" data-p="${x.id}" data-von="${i}">
            <div class="tr-plan-kopf"><span class="tr-griff" data-griff title="Ziehen zum Verschieben" aria-hidden="true">⠿</span><b>${esc(trName(x))}</b>${x.zeit ? `<span class="cap">${esc(x.zeit)}</span>` : ""}${done ? `<span class="tr-ok-mini" title="Erledigt">✓</span>` : ""}</div>
            <span class="cap">${trKurz(x)}</span>
            <div class="tr-knoepfe"><button type="button" class="tr-mini${done ? "" : " primaer"}" data-tr="p-edit" data-datum="${iso}">Öffnen</button>${done ? `<button type="button" class="tr-mini primaer" data-tr="ansehen" data-id="${done.id}">${done.status === "laufend" ? "Läuft – fortsetzen" : "Ergebnis"}</button>` : ""}<button type="button" class="tr-x" data-tr="p-weg" title="Aus diesem Tag entfernen">×</button></div></div>`; }).join("")}
        ${log.filter(e => !e.planId || !p.tage[i].includes(e.planId)).map(e => `<div class="tr-plan frei k-${e.art === "lauf" ? "lauf" : e.ziel}" data-e="${e.id}"><b>${esc(trName(e))}</b><span class="cap">ohne Plan · ${trKurz(e)}</span><div class="tr-knoepfe"><button type="button" class="tr-mini" data-tr="ansehen" data-id="${e.id}">${e.status === "laufend" ? "Fortsetzen" : "Ergebnis"}</button></div></div>`).join("")}
        <button type="button" class="tr-hier"${trSel ? "" : " hidden"} data-tr="hier">+ Hier einplanen</button></div>`; }).join("")}</div>${typeof coPlanCheckHTML === "function" ? coPlanCheckHTML() : ""}</div>`;
}
function trVerlaufHTML() {
  const ein = [...TR.einheiten].sort((a, b) => b.datum.localeCompare(a.datum) || b.id.localeCompare(a.id)).slice(0, 60);
  if (!ein.length) return "";
  return `<h2>Verlauf</h2><div class="tr-verlauf">${ein.map(e => {
    const all = e.art === "kraft" ? e.uebungen.flatMap(u => u.saetze.filter(s => s.typ === "arbeit")) : [], ok = all.filter(s => s.ok).length;
    const info = e.art === "lauf" ? `${trNum(+e.lauf.km || 0)} km${e.lauf.min ? ` in ${trNum(+e.lauf.min)} min` : ""}${e.lauf.zone ? ` · Zone ${e.lauf.zone}` : ""}`
      : `${e.uebungen.map(u => esc(trUe(u.ue).n)).join(", ") || "keine Übungen"} · ${all.length} Arbeitssätze${ok < all.length ? `, ${ok} abgehakt` : ""}`;
    return `<div class="card tr-zeile" data-e="${e.id}"><div><b>${trDatum(e.datum)} · ${esc(trName(e))}</b><span class="cap">${info}</span></div>
      <div class="tr-knoepfe"><button type="button" class="btn-line" data-tr="ansehen" data-id="${e.id}">${e.status === "laufend" ? "Läuft – fortsetzen" : "Ansehen"}</button><button type="button" class="tr-x" data-tr="loeschen">${e._weg ? "Wirklich löschen?" : "Löschen"}</button></div></div>`;
  }).join("")}</div>`;
}
const TR_PAUSE_TXT = { kraft: "Vorgabe 180 s: für Trainierte werden über 2 min empfohlen, Untrainierten reichen 60–120 s (Grgic et al., 2018b).", hypertrophie: "Vorgabe 90 s: über 60 s kleiner Vorteil, über 90 s hinaus kein weiterer (Singer et al., 2024).", kraftausdauer: "Vorgabe 60 s: für gezieltes Kraftausdauertraining empfiehlt das ACSM kurze Pausen unter 90 s (ACSM, 2009)." };
let trSel = null, trPlanAnsicht = false, trAnsehen = null, trEditDatum = null, trMeldung = "", trVerwerfen = false;
/* trPlanAnsicht: Wochenplan zeigen, obwohl eine Einheit läuft; trAnsehen: abgeschlossene Einheit ansehen/korrigieren */
const trMenue = (items) => `<details class="tr-menu"><summary aria-label="Weitere Aktionen" title="Weitere Aktionen">⋯</summary><div class="tr-menu-l" role="menu">${items.filter(Boolean).map(([a, t, x]) => `<button type="button" role="menuitem" data-tr="${a}"${x ? ` class="${x}"` : ""}>${t}</button>`).join("")}</div></details>`;
function trSitzungHTML(e) {
  const lauf = e.status === "laufend", offenAndere = trAktuell() && trAktuell().id !== e.id;
  const offeneSaetze = e.art === "kraft" ? e.uebungen.reduce((a, u) => a + u.saetze.filter(s => !s.ok).length, 0) : 0;
  const menue = lauf ? trMenue([["fertig", "✓ Einheit beenden"], ["zurueck", "Zum Wochenplan (läuft weiter)"], ["verwerfen", trVerwerfen ? "Wirklich verwerfen? Nochmal tippen" : "Einheit verwerfen", "gefahr"]])
    : trMenue([["schliessen", "Schließen"], !offenAndere && ["wiederaufnehmen", "Wieder aufnehmen"], ["verwerfen", trVerwerfen ? "Wirklich löschen? Nochmal tippen" : "Einheit löschen", "gefahr"]]);
  return `<div class="tr-knoepfe tr-zurueck"><button type="button" class="btn-line" data-tr="${lauf ? "zurueck" : "schliessen"}">← Wochenplan</button>${lauf ? `<span class="cap">Läuft – beenden über ⋯</span>` : ""}</div>
    <div class="card tr-kopf"><div class="tr-titel"><h2>${esc(trName(e))}</h2><span class="pill ${lauf ? "oa" : "neutral"}">${lauf ? "läuft" : "abgeschlossen"}</span>${menue}</div>
      <div class="tr-felder"><label>Datum<input type="date" id="tr-datum" value="${e.datum}"></label>${trZielHTML(e)}
      ${e.art === "kraft" && lauf ? `<label>Pause (s)<input type="number" inputmode="numeric" min="0" step="15" id="tr-pause" value="${TR.pause[e.ziel]}"></label>` : ""}</div>
      ${e.art === "kraft" && lauf ? `<p class="cap">${TR_PAUSE_TXT[e.ziel]} Aufwärmsätze: 60 s. Satz mit ✓ abhaken startet die Pause. RPE = empfundene Anstrengung von 1–10 (10 = keine Wiederholung mehr möglich, 8 = noch etwa 2 im Tank). Beim Beenden zählen nur abgehakte Sätze${offeneSaetze ? ` – ${offeneSaetze} noch nicht abgehakte werden dann verworfen` : ""}.</p>` : ""}
      ${!lauf ? `<p class="cap">Abgeschlossene Einheit: Du kannst Werte korrigieren; es zählen nur abgehakte Sätze.</p>` : ""}</div>
    ${lauf ? `<div id="tr-hinweise">${trHinweiseHTML(e)}</div>` : ""}${trEinheitHTML(e)}
    <div class="tr-knoepfe">${lauf ? `<button type="button" class="btn-primary" data-tr="fertig">Einheit beenden</button>` : `<button type="button" class="btn-line" data-tr="schliessen">Schließen</button>`}</div>`;
}
function trVorlageHTML(pe) {
  const tage = TR_TAGE.filter((t, i) => trPlan().tage[i].includes(pe.id)), datum = trEditDatum || heute(), laeuft = trAktuell();
  return `<div class="tr-knoepfe tr-zurueck"><button type="button" class="btn-line" data-tr="p-fertig">← Wochenplan</button></div>
    <div class="card tr-kopf"><div class="tr-titel"><span class="label">Planvorlage · ${tage.join(", ") || "keinem Tag zugeordnet"}</span>
      ${trMenue([laeuft ? ["weiter", `Läuft bereits: ${esc(trName(laeuft))} – fortsetzen`] : ["p-start", `▶ Training starten (${trDatum(datum)})`, "primaer"], ["p-loeschen", trVerwerfen ? "Wirklich aus dem Plan löschen? Nochmal tippen" : "Aus dem Plan löschen", "gefahr"]])}</div>
      <div class="tr-felder"><label>Name<input type="text" id="tr-p-name" maxlength="60" value="${esc(pe.name)}" placeholder="${esc(trName({ ...pe, name: "" }))}"></label><label>Uhrzeit (optional)<input type="time" id="tr-p-zeit" value="${esc(pe.zeit || "")}"></label>${trZielHTML(pe)}</div>
      <p class="cap">Hier richtest du die Einheit ein – Übungen, Ziel-Wiederholungen und -Gewichte. Es wird nichts gezählt, bis du über ⋯ „Training starten“ wählst. Mit Uhrzeit prüft der Coach den Abstand zwischen Laufen und Krafttraining und nennt feste Einnahmezeiten für Supplemente aus deinem Stack.</p></div>
    <div id="tr-hinweise">${trHinweiseHTML(pe, true)}</div>${trEinheitHTML(pe, true)}
    <div class="tr-knoepfe"><button type="button" class="btn-primary" data-tr="p-fertig">Plan speichern</button></div>`;
}
function renderTraining() {
  page("Trainingstagebuch");
  const offen = trAktuell(), pe = TR.planEdit && trPlan().eintraege[TR.planEdit];
  const sitzung = pe ? null : TR.einheiten.find(x => x.id === trAnsehen) || (trPlanAnsicht ? null : offen);
  const inhalt = pe ? trVorlageHTML(pe) : sitzung ? trSitzungHTML(sitzung) : `${trMeldung ? `<div class="card tr-offen" role="status"><span>${trMeldung}</span></div>` : ""}
      ${offen ? `<div class="card tr-offen" role="status"><span><b>Läuft:</b> ${esc(trName(offen))} · ${trDatum(offen.datum)}</span><button type="button" class="btn-primary" data-tr="weiter">Fortsetzen →</button></div>` : ""}${trPlanHTML()}
      <div class="card tr-start"><h3>Ohne Plan trainieren</h3>${offen ? `<p class="cap">Erst die laufende Einheit beenden.</p>` : `<div class="tr-knoepfe">${Object.entries(TR_KACHELN).map(([k, [, , n]]) => `<button type="button" class="btn-line" data-tr="frei" data-k="${k}">${n}</button>`).join("")}</div>`}</div>
      <a class="card co-teaser" href="#coach"><b>🧭 Coach</b><span>Wochenbilanz, Fortschritt mit geschätztem 1RM, Ziele mit Rückwärtsplan, Laufauswertung, Calisthenics-Stufen und Selbstexperimente – jeweils mit der Studienlage dazu.</span></a>
      ${trVerlaufHTML()}
      <h2>Sichern</h2><div class="card tr-knoepfe"><button type="button" class="btn-line" data-tr="export">Daten exportieren (JSON)</button>
        <label class="btn-line tr-import">Daten importieren<input type="file" accept="application/json,.json" id="tr-import" hidden></label></div>
      <p class="cap">${syGet().key ? `Online-Sicherung aktiv – Plan und Tagebuch werden verschlüsselt abgeglichen (<a href="#sync">Einstellungen</a>).` : `Plan und Tagebuch liegen nur auf diesem Gerät. <a href="#sync">Online-Sicherung einrichten</a>, damit sie bei gelöschten Websitedaten erhalten bleiben und auf mehreren Geräten verfügbar sind.`}</p>`;
  trMeldung = "";
  $("main").innerHTML = `<section class="tr">${sitzung || pe ? "" : trReiter("training")}<h1>Trainingstagebuch</h1>${sitzung || pe ? "" : `<p class="lead">Plane deine Woche mit Kacheln, richte jede Einheit vorab ein und trage beim Training nur noch ein und hake ab. Der Plan-Check und die Vorschläge für Gewichte beruhen auf der Studienlage dieser Seite; die Auswertung steht im Coach.</p>`}${inhalt}</section>`;
}
/* Beenden: nur abgehakte Sätze bleiben; ohne einen einzigen abgehakten Satz wird die Krafteinheit nicht gespeichert */
function trBeenden(e) {
  trTimerStopp();
  if (e.art === "kraft") {
    const vorher = e.uebungen.reduce((a, u) => a + u.saetze.length, 0);
    e.uebungen.forEach(u => { u.saetze = u.saetze.filter(x => x.ok); });
    e.uebungen = e.uebungen.filter(u => u.saetze.length);
    const n = e.uebungen.reduce((a, u) => a + u.saetze.length, 0), weg = vorher - n;
    if (!n) { TR.einheiten = TR.einheiten.filter(x => x.id !== e.id); trMeldung = "Einheit beendet – kein Satz war abgehakt, daher wurde nichts gespeichert."; }
    else trMeldung = `Einheit beendet: ${n} abgehakte Sätze gespeichert${weg ? `, ${weg} nicht abgehakte verworfen` : ""}.`;
  } else trMeldung = "Lauf gespeichert.";
  e.status = "fertig"; TR.offen = null; trPlanAnsicht = false; trAnsehen = null;
}
/* Reiter des Tagebuchs: Training, Coach, Supplement-Stack (Stack-Baukasten) und Online-Sicherung gehören zusammen */
const trReiter = (akt) => `<nav class="tr-reiter" aria-label="Tagebuch">${[["training", "🏋️ Training"], ["coach", "🧭 Coach"], ["stack", "💊 Stack"], ["sync", "☁️ Sicherung"]].map(([id, n]) => `<a href="#${id}"${id === akt ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</nav>`;
const trNeuZeichnen = () => { const y = scrollY; renderTraining(); scrollTo({ top: y, behavior: "instant" }); };
/* Einheit aus Planvorlage oder Kachel anlegen */
function trStarten(vorlage, datum) {
  trPlanAnsicht = false;
  const n = { id: trId(), datum: datum || heute(), art: vorlage.art, ziel: vorlage.ziel || "kraft", name: vorlage.name || "", planId: vorlage.id || null,
    uebungen: (vorlage.uebungen || []).map(u => ({ ue: u.ue, saetze: u.saetze.map(s => ({ typ: s.typ, wdh: s.wdh ?? null, kg: s.kg ?? null, rpe: s.rpe ?? null, ok: false })) })), lauf: { ...(vorlage.lauf || {}) } };
  n.status = "laufend"; TR.einheiten.push(n); TR.offen = n.id; TR.planEdit = null; trAnsehen = null;
}

/* ----- Ziehen und Ablegen (Zeiger-Ereignisse, funktioniert auch mit dem Finger) ----- */
let trZug = null;
document.addEventListener("pointerdown", (ev) => {
  const k = ev.target.closest("[data-kachel]"), g = ev.target.closest("[data-griff]");
  if (!k && !g) return;
  trZug = { x: ev.clientX, y: ev.clientY, kachel: k && k.dataset.kachel, p: g && g.closest("[data-p]"), quelle: k || g.closest("[data-p]"), aktiv: false };
});
document.addEventListener("pointermove", (ev) => {
  if (!trZug) return;
  if (!trZug.aktiv && Math.hypot(ev.clientX - trZug.x, ev.clientY - trZug.y) < 8) return;
  if (!trZug.aktiv) { trZug.aktiv = true; const gh = trZug.quelle.cloneNode(true); gh.className += " tr-geist"; gh.removeAttribute("id"); document.body.appendChild(gh); trZug.geist = gh; }
  ev.preventDefault();
  trZug.geist.style.left = ev.clientX + "px"; trZug.geist.style.top = ev.clientY + "px";
  document.querySelectorAll(".tr-tag.ziel").forEach(t => t.classList.remove("ziel"));
  trZug.geist.hidden = true; const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-tag]"); trZug.geist.hidden = false;
  if (t) t.classList.add("ziel");
  if (ev.clientY < 60) scrollBy(0, -12); else if (ev.clientY > innerHeight - 110) scrollBy(0, 12);
}, { passive: false });
document.addEventListener("pointerup", (ev) => {
  const z = trZug; trZug = null; if (!z) return;
  document.querySelectorAll(".tr-tag.ziel").forEach(t => t.classList.remove("ziel"));
  if (!z.aktiv) { if (z.kachel) { trSel = trSel === z.kachel ? null : z.kachel; trNeuZeichnen(); } return; }
  z.geist.remove();
  const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-tag]"); if (!t) return;
  if (z.kachel) trEinplanen(z.kachel, +t.dataset.tag); else trVerschieben(z.p.dataset.p, +z.p.dataset.von, +t.dataset.tag);
  trSpeichern(); trNeuZeichnen();
});
document.addEventListener("pointercancel", () => { if (trZug && trZug.geist) trZug.geist.remove(); trZug = null; });

/* ----- Pausentimer (bleibt beim Seitenwechsel innerhalb der App sichtbar) ----- */
let trTimer = null, trAudio = null;
function trTimerStart(sek) {
  if (!sek) return;
  try { trAudio = trAudio || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
  trTimer = { ende: Date.now() + sek * 1000, gesamt: sek };
  try { sessionStorage.setItem("fs-timer", JSON.stringify(trTimer)); } catch (e) {}
  trTimerZeigen();
}
function trTimerStopp() { trTimer = null; try { sessionStorage.removeItem("fs-timer"); } catch (e) {} trTimerZeigen(); }
function trTimerZeigen() {
  let el = $("tr-timer");
  if (!trTimer) { if (el) el.hidden = true; return; }
  if (!el) { el = document.createElement("div"); el.id = "tr-timer"; el.className = "tr-timer"; el.setAttribute("role", "timer"); document.body.appendChild(el);
    el.innerHTML = `<span class="tr-t-label">Pause</span><b class="num" id="tr-t-zeit"></b><button type="button" data-timer="-15">−15</button><button type="button" data-timer="15">+15</button><button type="button" data-timer="stop">Fertig</button><div class="tr-t-bar"><i id="tr-t-bar"></i></div>`; }
  el.hidden = false;
  const rest = Math.max(0, Math.round((trTimer.ende - Date.now()) / 1000));
  $("tr-t-zeit").textContent = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`;
  $("tr-t-bar").style.width = `${100 * rest / trTimer.gesamt}%`;
  el.classList.toggle("um", rest === 0);
  if (rest === 0 && !trTimer.gemeldet) { trTimer.gemeldet = true; trTimerEnde(); }
}
async function trTimerEnde() {
  try { navigator.vibrate && navigator.vibrate([300, 120, 300]); } catch (e) {}
  try { if (trAudio) { const o = trAudio.createOscillator(), g = trAudio.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(trAudio.destination); o.start(); o.stop(trAudio.currentTime + 0.4); } } catch (e) {}
  if (document.visibilityState !== "visible" && NOTIF && Notification.permission === "granted") {
    try { const reg = await navigator.serviceWorker?.ready; reg && reg.showNotification("Pause vorbei", { body: "Weiter mit dem nächsten Satz.", tag: "pause", icon: "icon-192.png", data: { url: "#training" } }); } catch (e) {}
  }
  setTimeout(() => { if (trTimer && trTimer.gemeldet) { trTimer = null; try { sessionStorage.removeItem("fs-timer"); } catch (e) {} trTimerZeigen(); } }, 8000);
}
try { const t = JSON.parse(sessionStorage.getItem("fs-timer") || "null"); if (t && t.ende > Date.now()) trTimer = t; } catch (e) {}
setInterval(() => { if (trTimer) trTimerZeigen(); }, 250);
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-timer]"); if (!b || !trTimer) return;
  const v = b.dataset.timer;
  if (v === "stop") trTimerStopp();
  else { trTimer.ende = Math.max(Date.now(), trTimer.ende + v * 1000); trTimer.gesamt = Math.max(trTimer.gesamt, Math.round((trTimer.ende - Date.now()) / 1000)); trTimer.gemeldet = false; }
  trTimerZeigen();
});

/* ----- Bedienung ----- */
/* Das gerade bearbeitete Objekt: offene Einheit oder Planvorlage */
const trZiel = () => (TR.planEdit && trPlan().eintraege[TR.planEdit]) || TR.einheiten.find(x => x.id === trAnsehen) || trAktuell() || null;
document.addEventListener("click", (ev) => {
  const kb = ev.target.closest("[data-kachel]");
  if (kb && ev.detail === 0) { trSel = trSel === kb.dataset.kachel ? null : kb.dataset.kachel; return trNeuZeichnen(); } /* Tastatur */
  const zb = ev.target.closest("[data-ziel]");
  if (zb && ev.target.closest(".tr") && trZiel()) { trZiel().ziel = zb.dataset.ziel; trSpeichern(); return trNeuZeichnen(); }
  const b = ev.target.closest("[data-tr]"); if (!b || !ev.target.closest(".tr")) return;
  const a = b.dataset.tr, e = trZiel(), uEl = b.closest("[data-u]"), sEl = b.closest("[data-s]"), u = e && uEl ? e.uebungen[+uEl.dataset.u] : null;
  const pEl = b.closest("[data-p]"), p = trPlan();
  if (a === "hier") { trEinplanen(trSel, +b.closest("[data-tag]").dataset.tag); trSel = null; }
  else if (a === "p-edit") { trPlanAnsicht = true; trAnsehen = null; trEditDatum = b.dataset.datum || null; TR.planEdit = pEl.dataset.p; trSpeichern(); renderTraining(); return scrollTo(0, 0); }
  else if (a === "p-weg") { const id = pEl.dataset.p; p.tage[+pEl.dataset.von] = p.tage[+pEl.dataset.von].filter(x => x !== id); if (!p.tage.flat().includes(id)) delete p.eintraege[id]; }
  else if (a === "p-start") { if (trAktuell()) return; trStarten(p.eintraege[TR.planEdit], trEditDatum || heute()); trSpeichern(); renderTraining(); return scrollTo(0, 0); }
  else if (a === "p-loeschen") {
    if (!trVerwerfen) { trVerwerfen = true; trNeuZeichnen(); const m = document.querySelector(".tr-menu"); if (m) m.open = true; return; }
    const id = TR.planEdit; p.tage = p.tage.map(t => t.filter(x => x !== id)); delete p.eintraege[id]; TR.planEdit = null;
  }
  else if (a === "ansehen") { const x = TR.einheiten.find(y => y.id === b.dataset.id); if (!x) return; TR.planEdit = null; if (x.status === "laufend") { trAnsehen = null; trPlanAnsicht = false; } else trAnsehen = x.id; trSpeichern(); renderTraining(); return scrollTo(0, 0); }
  else if (a === "schliessen") { trAnsehen = null; trPlanAnsicht = true; trSpeichern(); renderTraining(); return scrollTo(0, 0); }
  else if (a === "wiederaufnehmen") { if (trAktuell()) return; e.status = "laufend"; TR.offen = e.id; trAnsehen = null; trPlanAnsicht = false; }
  else if (a === "verwerfen") {
    if (!trVerwerfen) { trVerwerfen = true; trNeuZeichnen(); const m = document.querySelector(".tr-menu"); if (m) m.open = true; return; }
    TR.einheiten = TR.einheiten.filter(x => x.id !== e.id); if (TR.offen === e.id) { TR.offen = null; trTimerStopp(); } trAnsehen = null; trPlanAnsicht = false; trMeldung = "Einheit verworfen.";
  }
  else if (a === "p-fertig") TR.planEdit = null;
  else if (a === "zurueck" || a === "weiter") { TR.planEdit = null; trPlanAnsicht = a === "zurueck"; trSpeichern(); renderTraining(); return scrollTo(0, 0); }
  else if (a === "frei") { if (trAktuell()) return; const [art, ziel] = TR_KACHELN[b.dataset.k]; trStarten({ art, ziel }); trSpeichern(); renderTraining(); return scrollTo(0, 0); }
  else if (a === "w-vor" || a === "w-zurueck" || a === "w-heute") TR.wocheOffset = a === "w-heute" ? 0 : (TR.wocheOffset || 0) + (a === "w-vor" ? 1 : -1);
  else if (a === "fertig") { trBeenden(e); if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {}); }
  else if (a === "auf" || a === "arbeit") {
    const vor = [...u.saetze].reverse().find(s => s.typ === a);
    u.saetze.push({ typ: a, wdh: vor ? vor.wdh : null, kg: vor ? vor.kg : null, rpe: vor ? vor.rpe ?? null : null, ok: false });
  } else if (a === "typ") { const s = u.saetze[+sEl.dataset.s]; s.typ = s.typ === "auf" ? "arbeit" : "auf"; }
  else if (a === "ok") {
    const s = u.saetze[+sEl.dataset.s]; s.ok = !s.ok;
    if (s.ok && e.status === "laufend") trTimerStart(s.typ === "auf" ? TR.pause.auf : TR.pause[e.ziel]);
  } else if (a === "satz-weg") u.saetze.splice(+sEl.dataset.s, 1);
  else if (a === "ue-weg") e.uebungen.splice(+uEl.dataset.u, 1);
  else if (a === "ue-add") e.uebungen.push({ ue: b.dataset.id, saetze: [] });
  else if (a === "hoch") { const i = +uEl.dataset.u; [e.uebungen[i - 1], e.uebungen[i]] = [e.uebungen[i], e.uebungen[i - 1]]; }
  else if (a === "eigene") {
    const n = $("tr-eig-n").value.trim(); if (!n) return;
    const id = "eigen-" + trId(); TR.eigene[id] = { n, g: [$("tr-eig-g").value], kg: $("tr-eig-kg").checked, s: false };
    e.uebungen.push({ ue: id, saetze: [] });
  } else if (a === "loeschen") {
    const id = b.closest("[data-e]").dataset.e, x = TR.einheiten.find(y => y.id === id);
    if (!x._weg) { TR.einheiten.forEach(y => delete y._weg); x._weg = true; return trNeuZeichnen(); }
    TR.einheiten = TR.einheiten.filter(y => y.id !== id); if (TR.offen === id) { TR.offen = null; trTimerStopp(); } if (trAnsehen === id) trAnsehen = null;
  } else if (a === "export") {
    const el = document.createElement("a"); el.href = URL.createObjectURL(new Blob([JSON.stringify(TR, null, 1)], { type: "application/json" }));
    el.download = `trainingstagebuch-${heute()}.json`; document.body.appendChild(el); el.click(); setTimeout(() => { URL.revokeObjectURL(el.href); el.remove(); }, 1000); return;
  } else return;
  if (a !== "loeschen") TR.einheiten.forEach(y => delete y._weg);
  trVerwerfen = false;
  trSpeichern(); trNeuZeichnen();
});
document.addEventListener("change", async (ev) => {
  const t = ev.target; if (!t.closest(".tr")) return;
  const e = trZiel();
  if (t.id === "tr-import") {
    try { const d = JSON.parse(await t.files[0].text()); if (!Array.isArray(d.einheiten)) throw 0;
      const ids = new Set(TR.einheiten.map(x => x.id)); d.einheiten.forEach(x => { if (!ids.has(x.id)) TR.einheiten.push(x); }); Object.assign(TR.eigene, d.eigene || {});
      if (d.plan && !trPlanListe().length) TR.plan = d.plan;
      trSpeichern(); trNeuZeichnen();
    } catch (err) { t.closest(".card").insertAdjacentHTML("beforeend", `<p class="cap" role="alert">Die Datei ist kein gültiger Export des Trainingstagebuchs.</p>`); }
    return;
  }
  if (!e) return;
  if (t.id === "tr-neu") {
    if (t.value === "__eigene") { $("tr-eigene").hidden = false; $("tr-eig-n").focus(); return; }
    if (t.value) { e.uebungen.push({ ue: t.value, saetze: [] }); trSpeichern(); trNeuZeichnen(); }
    return;
  }
  if (t.id === "tr-datum" && t.value) e.datum = t.value;
  if (t.id === "tr-p-name") e.name = t.value.trim();
  if (t.id === "tr-p-zeit") e.zeit = t.value || "";
  if (t.id === "tr-pause") TR.pause[e.ziel] = Math.max(0, +t.value || 0);
  if (t.dataset.l) { e.lauf = e.lauf || {}; e.lauf[t.dataset.l] = t.value === "" ? null : t.dataset.l === "notiz" ? t.value : +t.value; trSpeichern(); return trNeuZeichnen(); }
  if (t.dataset.f) {
    const u = e.uebungen[+t.closest("[data-u]").dataset.u], s = u.saetze[+t.closest("[data-s]").dataset.s];
    s[t.dataset.f] = t.value === "" ? null : t.dataset.f === "rpe" ? Math.min(10, Math.max(1, +t.value)) : +t.value;
  }
  trSpeichern();
  const h = $("tr-hinweise"); if (h) h.innerHTML = trHinweiseHTML(e, !!TR.planEdit);
});
/* Menü ⋯ schließt beim Tippen außerhalb */
document.addEventListener("click", (ev) => { document.querySelectorAll(".tr-menu[open]").forEach(m => { if (!m.contains(ev.target)) m.open = false; }); });
/* Übungssuche: Treffer live beim Tippen */
document.addEventListener("input", (ev) => {
  if (ev.target.id !== "tr-such") return;
  const q = ev.target.value, r = trSuche(q), l = $("tr-such-l");
  l.innerHTML = !q.trim() ? "" : r.length ? r.map(x => `<button type="button" role="option" class="tr-treffer" data-tr="ue-add" data-id="${esc(x.id)}">${esc(x.n)}<small>${esc((trUe(x.id).g || []).map(g => TR_GRUPPEN[g]).join(", "))}</small></button>`).join("")
    : `<p class="cap">Nichts gefunden. Unter „Eigene Übung …“ in der Liste kannst du sie anlegen.</p>`;
});
