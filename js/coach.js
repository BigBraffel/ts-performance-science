/* Coach: verbindet Trainingstagebuch und Enzyklopädie.
   Regelwerk data/coach.json: Text, Schwellen und Quellen je Regel; Werte mit „aus“ werden aus den Abbildungen der Themen gelesen und
   folgen so jeder Aktualisierung. Jeder Hinweis verlinkt seinen Abschnitt mit Evidenzstufe („Warum?“).
   Bereiche: Wochenbilanz, Fortschritt (geschätztes 1RM), Plan-Check, Ermüdung, Tagesplan mit Stack, Forschungs-Feed, Ziele mit
   Rückwärtsplanung, Laufen (Critical Speed, Intensitätsverteilung), Calisthenics-Stufen, Selbstexperimente.
   Alles wird auf diesem Gerät berechnet; Ziele, Lauftests und Experimente liegen im Trainingstagebuch (fs-training). */
let CO = null, coLaedt = null;
function coLaden() {
  if (CO) return Promise.resolve(CO);
  if (!coLaedt) coLaedt = (async () => {
    const c = await (await fetch("data/coach.json")).json();
    await Promise.all([...new Set(Object.values(c.regeln).map(r => r.thema))].map(async id => { if (!cache[id]) { try { cache[id] = await (await fetch(`data/topics/${id}.json`)).json(); } catch (e) {} } }));
    Object.values(c.regeln).forEach(r => {
      const a = r.aus, t = cache[r.thema]; if (!a || !t) return;
      const marks = "dosis" in a ? ((t.dosis || [])[a.dosis] || {}).marks || [] : ((t.vars || []).flatMap(v => v.figs || []).find(f => f.id === a.fig) || {}).data || [];
      const m = marks.find(x => "art" in a ? x.art === a.art : x.l === a.l); if (m) r[a.feld || "wert"] = m.w;
    });
    CO = c; return CO;
  })().catch(e => { coLaedt = null; throw e; });
  return coLaedt;
}
coLaden().then(() => { if (/^#training/.test(location.hash) && document.querySelector(".tr") && !document.querySelector(".tr input:focus")) trNeuZeichnen(); }).catch(() => {});

/* ----- Regeln, Texte, „Warum?“-Links ----- */
const coR = (k) => (CO && CO.regeln[k]) || {};
const coZ = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
const coText = (k, x = {}) => { const r = coR(k); return (r.text || "").replace(/\{(\w+)\}/g, (_, f) => f in x ? x[f] : r[f] != null ? coZ(r[f]) : ""); };
function coWarum(k) {
  const r = coR(k), t = cache[r.thema], v = t && (t.vars || []).find(x => x.id === r.var);
  return r.thema ? `<a class="co-warum" href="#${r.thema}" data-goto="var-${r.var}">Warum? ${v ? `${esc(t.title)}: ${v.name}${evLabel[v.ev] ? ` · ${evLabel[v.ev]}` : ""}` : "Zur Studienlage"} →</a>` : "";
}
const coTipp = (k, x, vorne = "") => CO && CO.regeln[k] ? `<p class="co-tipp">${vorne}${coText(k, x)} ${coWarum(k)}</p>` : "";
/* Kurzer Hinweis auf eine Grenze der Auswertung, einheitlich gestaltet */
const coGrenze = (txt, k) => `<p class="co-grenze"><span>ℹ Grenze</span> ${txt}${k ? " " + coWarum(k) : ""}</p>`;
const CO_APP = ` <span class="co-app" title="Ab diesem Wert zeigt die App den Hinweis. Die Zahl stammt nicht aus Studien.">Schwelle der App</span>`;

/* ----- Hilfsfunktionen ----- */
function coD() { TR.coach = Object.assign({ schlaf: "23:00", feed: "", phase: "" }, TR.coach || {}); ["ziele", "experimente", "lauftests"].forEach(k => { if (!Array.isArray(TR[k])) TR[k] = []; }); return TR; }
const coKg = () => { try { return +localStorage.getItem("fs-kg") || 75; } catch (e) { return 75; } };
const coStack = () => { try { return JSON.parse(localStorage.getItem("fs-stack") || "[]"); } catch (e) { return []; } };
const coFertig = () => TR.einheiten.filter(e => e.status === "fertig").sort((a, b) => a.datum.localeCompare(b.datum));
const coTage = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const coPlus = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return trIso(d); };
const coKurz = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
const coMittel = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const coRunden = (kg) => Math.round(kg / 2.5) * 2.5;
const coMin = (z) => { const [h, m] = String(z || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
const coUhr = (min) => { const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const coPace = (minKm) => { const s = Math.round(minKm * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const coZeit = (min) => { const s = Math.round(min * 60), h = Math.floor(s / 3600); return h ? `${h}:${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")} h` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} min`; };
const coZeitLesen = (x) => { const t = String(x || "").trim().split(":").map(Number); if (t.some(isNaN) || !t.length) return null; return t.length === 3 ? t[0] * 60 + t[1] + t[2] / 60 : t.length === 2 ? t[0] + t[1] / 60 : t[0]; };
const coZufall = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;

/* Geschätztes 1RM (Epley) mit Wiederholungen in Reserve = 10 − RPE; ohne RPE wird Versagen angenommen (Untergrenze).
   Körpergewichtsübungen: Last = Körpergewicht + Zusatzlast. Sätze über der Schätzgrenze und Halteübungen zählen nicht. */
function coE1rm(s, ue) {
  if (!ue || ue.s || !(s.wdh > 0) || s.wdh > (coR("schaetz_wdh").wert || 10)) return null;
  const last = ue.kg ? coKg() + (+s.kg || 0) : +s.kg; if (!(last > 0)) return null;
  const n = s.wdh + (s.rpe ? Math.max(0, 10 - s.rpe) : 0);
  return n <= 1 ? last : last * (1 + n / 30);
}
function coVerlauf(id) {
  const ue = trUe(id), r = [];
  coFertig().forEach(e => (e.uebungen || []).filter(u => u.ue === id).forEach(u => {
    let best = null; u.saetze.filter(s => s.typ === "arbeit" && s.ok).forEach(s => { const v = coE1rm(s, ue); if (v && (!best || v > best.v)) best = { v, s }; });
    if (best) r.push({ datum: e.datum, v: best.v, s: best.s, ziel: e.ziel });
  }));
  return r;
}
/* Höchste Wiederholungs- bzw. Sekundenzahl je Einheit (Körpergewicht ohne Zusatzlast bzw. mit mindestens „mitKg“) */
function coMaxVerlauf(id, mitKg) {
  const r = [];
  coFertig().forEach(e => (e.uebungen || []).filter(u => u.ue === id).forEach(u => {
    const w = u.saetze.filter(s => s.typ === "arbeit" && s.ok && s.wdh > 0 && (mitKg ? (+s.kg || 0) >= mitKg : !((+s.kg || 0) > 0))).map(s => s.wdh);
    if (w.length) r.push({ datum: e.datum, v: Math.max(...w) });
  }));
  return r;
}
/* Linearer Trend der letzten Wochen; x = Tage relativ zu heute (Zukunft positiv) */
function coTrend(pts, tage = 56) {
  const h = heute(), p = pts.filter(x => coTage(x.datum, h) <= tage && coTage(x.datum, h) >= 0); if (p.length < 3) return null;
  const xs = p.map(x => -coTage(x.datum, h)), ys = p.map(x => x.v), mx = coMittel(xs), my = coMittel(ys);
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0); if (!sxx) return null;
  const b = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx, span = xs[xs.length - 1] - xs[0];
  return { b, a: my - b * mx, prozent: 100 * b * 7 / my, gesamt: 100 * b * span / my, span, n: p.length, bei: (x) => my + b * (x - mx) };
}
function coStatus(pts) {
  const t = coTrend(pts); if (!t || t.span < 28) return t ? { ...t, art: "kurz" } : null;
  const mf = coR("messfehler").wert || 4.2;
  return { ...t, art: t.gesamt >= mf ? "plus" : t.gesamt <= -mf ? "minus" : "flach" };
}

/* ----- Diagramme (eigene, schlichte SVGs im Stil der Seite) ----- */
function coLinie(id, pts, o = {}) {
  const W = 440, H = 230, l = 52, r = 14, t = 14, b = 30;
  if (pts.length < 2) return;
  const d0 = pts[0].datum, xMax = Math.max(coTage(d0, pts[pts.length - 1].datum), o.bis ? coTage(d0, o.bis) : 0, 1);
  const h0 = heute(), tEnde = o.trend ? [o.trend.bei(-coTage(pts[0].datum, h0)), o.trend.bei(o.bis ? coTage(h0, o.bis) : 0)] : [];
  const vals = pts.map(p => p.v).concat(o.ziel != null ? [o.ziel] : [], tEnde), lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * 0.12 || hi * 0.05 || 1;
  const y0 = lo - pad, y1 = hi + pad, x = d => l + coTage(d0, d) / xMax * (W - l - r), y = v => t + (1 - (v - y0) / (y1 - y0)) * (H - t - b);
  const fv = o.fmt || (v => fmtK(v, 1)), ticks = [0, 1, 2, 3].map(i => y0 + (y1 - y0) * i / 3);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "Verlauf")}">`;
  ticks.forEach(v => { s += `<line class="grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="muted num" x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${fv(v)}</text>`; });
  [pts[0].datum, pts[pts.length - 1].datum].concat(o.bis ? [o.bis] : []).forEach(d => { s += `<text class="muted num" x="${x(d)}" y="${H - 10}" text-anchor="middle">${coKurz(d)}</text>`; });
  if (o.ziel != null) s += `<line class="zero" x1="${l}" x2="${W - r}" y1="${y(o.ziel)}" y2="${y(o.ziel)}"/><text class="muted" x="${W - r}" y="${y(o.ziel) - 6}" text-anchor="end">Ziel ${fv(o.ziel)}</text>`;
  if (o.trend) { const tr = o.trend, h = heute(), xa = -coTage(pts[0].datum, h), xe = o.bis ? coTage(h, o.bis) : 0;
    s += `<line class="co-trend" x1="${x(coPlus(h, xa))}" y1="${y(tr.bei(xa))}" x2="${x(coPlus(h, xe))}" y2="${y(tr.bei(xe))}"/>`; }
  s += `<polyline class="co-linie" points="${pts.map(p => `${x(p.datum)},${y(p.v)}`).join(" ")}"/>`;
  pts.forEach(p => { s += `<g class="row" tabindex="0" data-tip="${esc(`<b>${trDatum(p.datum)}</b><br>${fv(p.v)}${p.info ? "<br>" + p.info : ""}`)}"><circle class="hit" cx="${x(p.datum)}" cy="${y(p.v)}" r="12"/><circle class="mark" cx="${x(p.datum)}" cy="${y(p.v)}" r="4"/></g>`; });
  mount(id, s + "</svg>", table(["Datum", o.spalte || "Wert"], pts.map(p => [trDatum(p.datum), fv(p.v)])));
}
function coBalken(id, rows, o = {}) {
  const W = 440, H = 200, l = 34, r = 6, t = 16, b = 30, max = Math.max(...rows.map(x => x.v), o.min || 1) * 1.1;
  const bw = (W - l - r) / rows.length, y = v => t + (1 - v / max) * (H - t - b), fv = o.fmt || (v => fmtK(v, 0));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "Balken")}">`;
  [0, max / 2].forEach(v => { s += `<line class="grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="muted num" x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${fv(v)}</text>`; });
  rows.forEach((d, i) => { const x0 = l + i * bw + bw * 0.18, w = bw * 0.64;
    s += `<g class="row" tabindex="0" data-tip="${esc(`<b>${d.l}</b><br>${fv(d.v)}${o.einheit ? " " + o.einheit : ""}`)}"><rect class="hit" x="${l + i * bw}" y="${t}" width="${bw}" height="${H - t - b}"/>${d.v > 0 ? `<path class="mark${d.akt ? " co-akt" : ""}" d="${bar(x0, y(d.v), w, y(0))}"/>` : ""}
      <text class="muted num" x="${x0 + w / 2}" y="${H - 12}" text-anchor="middle">${d.l}</text>${d.v > 0 ? `<text class="num" x="${x0 + w / 2}" y="${y(d.v) - 6}" text-anchor="middle">${fv(d.v)}</text>` : ""}</g>`; });
  mount(id, s + "</svg>", table([o.spalte1 || "Woche", o.spalte || "Wert"], rows.map(d => [d.l, fv(d.v)])));
}
const coFig = (id, cap) => `<div class="fig"><div class="chart" id="${id}"></div>${cap ? `<p class="cap">${cap}</p>` : ""}<details class="table-view"><summary>Als Tabelle anzeigen</summary><div class="tbl-wrap" id="${id}-tbl"></div></details></div>`;

/* ----- Wochenbilanz ----- */
function coWoche(woche) {
  const hart = coR("harte_saetze").wert || 7, r = { ziele: {}, tage: {}, ohneRpe: 0, mitRpe: 0, versagen: 0, saetze: 0, km: 0 };
  TR.einheiten.filter(e => trWoche(e.datum) === woche).forEach(e => {
    if (e.art === "lauf") { if (e.status === "fertig") r.km += +e.lauf.km || 0; return; }
    e.uebungen.forEach(u => u.saetze.filter(s => s.typ === "arbeit" && s.ok).forEach(s => {
      if (s.rpe) { r.mitRpe++; if (s.rpe >= 10) r.versagen++; if (s.rpe < hart) return; } else r.ohneRpe++;
      r.saetze++;
      trUe(u.ue).g.forEach(g => { const z = (r.ziele[e.ziel] = r.ziele[e.ziel] || {}); z[g] = (z[g] || 0) + 1; ((r.tage[e.ziel] = r.tage[e.ziel] || {})[g] = r.tage[e.ziel][g] || new Set()).add(e.datum); });
    }));
  });
  return r;
}
function coSkala(n, ziel) {
  const kv = coR("kraft_volumen").wert || 5, hv = coR("hyp_volumen").wert || 10, max = Math.max(ziel === "kraft" ? 12 : 24, n + 2), x = v => 100 * Math.min(v, max) / max;
  const z = ziel === "kraft" ? [[0, kv, "e1"], [kv, max, "em"]] : ziel === "hypertrophie" ? [[0, hv, "e0"], [hv, max, "e2"]] : [[0, max, "e0"]];
  return `<div class="co-skala" aria-hidden="true">${z.map(([a, b, c]) => `<i class="co-z-${c}" style="left:${x(a)}%;width:${x(b) - x(a)}%"></i>`).join("")}<b style="left:${x(n)}%"></b></div>`;
}
function coBilanzHTML(woche) {
  const w = coWoche(woche), kv = coR("kraft_volumen").wert || 5, hv = coR("hyp_volumen").wert || 10, tipps = new Set(), zeilen = [];
  for (const z of Object.keys(TR_ZIELE)) {
    const n = w.ziele[z]; if (!n) continue;
    zeilen.push(`<h3>${TR_ZIELE[z]}</h3><div class="co-bilanz">${Object.entries(n).sort((a, b) => b[1] - a[1]).map(([g, k]) => {
      let txt = "";
      if (z === "kraft") { txt = k <= kv ? "im Bereich des Großteils des Kraftzuwachses" : `${k - kv} über ${kv}: flacher Teil der Kurve`; if (k > kv) tipps.add("kraft_volumen"); }
      if (z === "hypertrophie") { txt = k < hv ? `unter etwa ${hv}` : "im förderlichen Bereich"; if (k < hv) tipps.add("hyp_volumen"); if (w.tage[z][g].size === 1 && k > (coR("hyp_einheit").wert || 6)) { txt += " · alle an einem Tag"; tipps.add("frequenz"); } }
      return `<div class="co-zeile"><div class="co-zk"><span>${TR_GRUPPEN[g]}</span><b class="num">${k}</b></div>${coSkala(k, z)}<span class="cap">${txt}</span></div>`;
    }).join("")}</div>`);
  }
  if (!zeilen.length) return `<p class="cap">In dieser Woche noch keine abgehakten Arbeitssätze.</p>`;
  return zeilen.join("") + `<p class="cap erkl">Harte Arbeitssätze je Hauptmuskelgruppe der Übung${w.ohneRpe ? ` (davon ${w.ohneRpe} ohne RPE-Angabe, als hart gezählt)` : ""}. Grün: Großteil des Nutzens; gelb: abnehmender Ertrag; grau: unter dem in Studien förderlichen Bereich. ${coWarum("harte_saetze")}</p>${coGrenze("Gezählt wird nur die Hauptmuskelgruppe jeder Übung, Hilfsmuskeln nicht. Sätze ohne RPE gelten als hart; die Grenzen beruhen auf Mittelwerten, dein persönlicher Bedarf kann abweichen.")}`
    + [...tipps].map(k => coTipp(k)).join("");
}
/* Summe harter Sätze bzw. Laufkilometer in einem Zeitfenster (Tage vor heute, Ende ausschließlich) */
function coSumme(von, bis, lauf) {
  const h = heute(), hart = coR("harte_saetze").wert || 7;
  return coFertig().filter(e => { const d = coTage(e.datum, h); return d < von && d >= bis; }).reduce((a, e) => a + (lauf ? (e.art === "lauf" ? +e.lauf.km || 0 : 0)
    : e.art === "kraft" ? e.uebungen.reduce((b, u) => b + u.saetze.filter(s => s.typ === "arbeit" && s.ok && (!s.rpe || s.rpe >= hart)).length, 0) : 0), 0);
}
function coSpitze(lauf) {
  const jetzt = coSumme(7, 0, lauf), vor = [1, 2, 3, 4].map(i => coSumme(7 * (i + 1), 7 * i, lauf)).filter(x => x > 0);
  if (vor.length < 3 || !jetzt) return null;
  const m = coMittel(vor), q = jetzt / m;
  return q >= (coR("belastungsspitze").wert || 1.5) ? { jetzt, m, q } : null;
}
function coWochenReihe(lauf) {
  return [7, 6, 5, 4, 3, 2, 1, 0].map(i => { const mo = trMontag(-i), w = trWoche(trIso(mo));
    const v = lauf ? TR.einheiten.filter(e => e.art === "lauf" && e.status === "fertig" && trWoche(e.datum) === w).reduce((a, e) => a + (+e.lauf.km || 0), 0) : coWoche(w).saetze;
    return { l: `KW ${w.slice(-2)}`, v, akt: i === 0 }; });
}

/* ----- Ermüdung ----- */
function coErmuedung() {
  const h = heute(), mf = coR("messfehler").wert || 4.2, funde = [];
  const ids = [...new Set(coFertig().filter(e => e.art === "kraft" && coTage(e.datum, h) <= 10).flatMap(e => e.uebungen.map(u => u.ue)))];
  ids.forEach(id => {
    const v = coVerlauf(id).filter(x => coTage(x.datum, h) <= 28); if (v.length < 2) return;
    const [a, b] = v.slice(-2); if (coTage(b.datum, h) > 10) return;
    const d = 100 * (b.v - a.v) / a.v, gleich = (+b.s.kg || 0) <= (+a.s.kg || 0) && b.s.wdh <= a.s.wdh;
    if ((gleich && a.s.rpe && b.s.rpe && b.s.rpe - a.s.rpe >= 1) || d <= -mf) funde.push({ id, d, a, b });
  });
  let mit = 0, zehn = 0;
  coFertig().filter(e => e.art === "kraft" && coTage(e.datum, h) <= 14).forEach(e => e.uebungen.forEach(u => u.saetze.filter(s => s.typ === "arbeit" && s.ok && s.rpe).forEach(s => { mit++; if (s.rpe >= 10) zehn++; })));
  return { funde, versagen: mit >= 6 ? 100 * zehn / mit : null, spitze: coSpitze(false), laufSpitze: coSpitze(true) };
}
function coErmuedungHTML() {
  const e = coErmuedung(), teile = [], tipps = new Set();
  if (e.funde.length) { teile.push(`<p><b>Leistung bei ${e.funde.length} Übung${e.funde.length > 1 ? "en" : ""} gesunken:</b> ${e.funde.map(f => `${esc(trUe(f.id).n)} (${f.d <= 0 ? fmtK(f.d, 1) + " % geschätztes 1RM" : "gleiche Last, höhere RPE"}, ${coKurz(f.a.datum)} → ${coKurz(f.b.datum)})`).join("; ")}. Ein einzelner schwacher Tag liegt oft im Messfehler; mehrere Übungen gleichzeitig sprechen eher für Ermüdung, Schlafmangel oder Stress.</p>`); tipps.add("autoregulation"); tipps.add("messfehler"); }
  if (e.versagen != null && e.versagen >= (coR("versagen_erholung").wert || 30)) { teile.push(`<p><b>${fmtK(e.versagen, 0)} % deiner Sätze der letzten 14 Tage mit RPE 10</b> (bis zum Versagen).${CO_APP}</p>`); tipps.add("versagen_erholung"); }
  if (e.spitze) { teile.push(`<p><b>Plötzlich mehr Volumen:</b> ${e.spitze.jetzt} harte Sätze in den letzten 7 Tagen, ${fmtK(e.spitze.q, 1)}-mal so viele wie im Mittel der Wochen davor (${fmtK(e.spitze.m, 0)}).${CO_APP}</p>`); tipps.add("belastungsspitze"); }
  if (coD().coach.phase === "diaet" && (e.funde.length || e.laufSpitze)) tipps.add("lea_leistung");
  if (e.laufSpitze) { teile.push(`<p><b>Plötzlich mehr Laufumfang:</b> ${fmtK(e.laufSpitze.jetzt, 1)} km in den letzten 7 Tagen, ${fmtK(e.laufSpitze.q, 1)}-mal so viel wie im Mittel davor.${CO_APP}</p>`); tipps.add("belastungsspitze"); }
  return `<h2>Ermüdung und Belastung</h2><div class="card">${teile.length ? teile.join("") + [...tipps].map(k => coTipp(k)).join("") : `<p>Keine Auffälligkeiten: Die letzten Einheiten zeigen keinen Leistungsabfall und keinen plötzlichen Belastungssprung.</p>`}
    <p class="cap erkl">Geprüft werden: gleiche oder geringere Last bei höherer RPE oder ein Rückgang des geschätzten 1RM über den Messfehler (${coZ(coR("messfehler").wert || 4.2)} %) in den letzten 10 Tagen, der Anteil der Sätze bis zum Versagen und plötzliche Sprünge im Wochenumfang.</p>
    ${coGrenze(`Ermüdung wird nur aus Leistung und Umfang erkannt. Schlaf, Stress, Krankheit und Herzfrequenzvariabilität erfasst das Tagebuch nicht (als alleiniges Steuerungsinstrument ist die HRV ohnehin nicht ausreichend belegt: <a href="#ausdauer" data-goto="var-steuerung">Ausdauer</a>). Die Auslöser für Versagensanteil und Umfangssprünge sind Schwellen der App.`)}</div>`;
}

/* ----- Vorschlag für die nächste Einheit ----- */
function coVorschlag(id, ziel) {
  if (!CO || !["kraft", "hypertrophie"].includes(ziel)) return null;
  const ue = trUe(id); if (ue.s) return null;
  const v = coVerlauf(id); if (!v.length) return null;
  const k = ziel === "kraft" ? "kraft_rir" : "hyp_rir", r = coR(k), rir = (r.von + r.bis) / 2;
  const letzte = v[v.length - 1], basis = coMittel(v.slice(-2).map(x => x.v)), wdh = Math.min(letzte.s.wdh, coR("schaetz_wdh").wert || 10);
  let kg = basis / (1 + (wdh + rir) / 30); if (ue.kg) kg -= coKg();
  return { wdh, kg: coRunden(kg), rpe: 10 - rir, e1rm: basis, ohneRpe: !letzte.s.rpe, k };
}
function coVorschlagHTML(id, ziel) {
  const v = coVorschlag(id, ziel); if (!v) return "";
  const ue = trUe(id), last = ue.kg ? (v.kg > 0 ? `+${coZ(v.kg)} kg` : v.kg < 0 ? `${coZ(v.kg)} kg (Unterstützung)` : "Körpergewicht") : `${coZ(v.kg)} kg`;
  return `<p class="cap co-vorschlag">💡 Vorschlag: ${v.wdh} Wdh. × ${last} bei RPE ${coZ(v.rpe)}</p>
    <p class="cap erkl" data-mehr="Wie kommt der Vorschlag zustande?">Schätzung aus deinen letzten Einheiten: geschätztes 1RM ${fmtK(v.e1rm, 1)} kg${ue.kg ? " inkl. Körpergewicht" : ""}${v.ohneRpe ? ". Ohne RPE-Angabe nimmt die App an, dass der letzte Satz bis zum Versagen ging – mit RPE werden die Vorschläge genauer" : ""}. Nur übernehmen, wenn es sich heute passend anfühlt. ${coWarum(v.k)}</p>`;
}

/* ----- Plan-Check (im Wochenplan) ----- */
/* Übungswahl je Muskel: Regeln mit „wenn“ (eine dieser Übungen kommt in Hypertrophie-Einheiten vor) und „fehlt“ (keine dieser Übungen kommt vor) */
function coUebungswahl(einheiten) {
  const ids = new Set(einheiten.flatMap(x => x.uebungen.map(u => u.ue)));
  return Object.entries(CO.regeln).filter(([, r]) => r.wenn && r.wenn.some(i => ids.has(i)) && !r.fehlt.some(i => ids.has(i)))
    .map(([k, r]) => [k, r.wenn.filter(i => ids.has(i)).map(i => esc(trUe(i).n)).join(", ")]);
}
function coPlanCheckHTML() {
  if (!CO) return "";
  const p = trPlan(), liste = trPlanListe(); if (!liste.length) return "";
  const ok = [], warn = [], tipps = new Set(), kv = coR("kraft_volumen").wert, hv = coR("hyp_volumen").wert, he = coR("hyp_einheit").wert, abst = coR("interferenz").wert;
  const n = {}, tage = {};
  p.tage.forEach((ids, ti) => ids.map(id => p.eintraege[id]).filter(x => x && x.art === "kraft").forEach(x => x.uebungen.forEach(u => {
    const k = u.saetze.filter(s => s.typ === "arbeit").length; if (!k) return;
    trUe(u.ue).g.forEach(g => { const z = (n[x.ziel] = n[x.ziel] || {}); z[g] = (z[g] || 0) + k; ((tage[x.ziel] = tage[x.ziel] || {})[g] = tage[x.ziel][g] || new Set()).add(ti); });
    if (x.ziel === "hypertrophie" && k > he) { warn.push(`${TR_TAGE[ti]}: ${esc(trUe(u.ue).n)} mit ${k} Sätzen in einer Einheit.`); tipps.add("hyp_einheit"); }
  })));
  const zuViel = Object.entries(n.kraft || {}).filter(([, k]) => k > kv);
  if (zuViel.length) { warn.push(`Maximalkraft: ${zuViel.map(([g, k]) => `${TR_GRUPPEN[g]} ${k} Sätze`).join(", ")} pro Woche geplant.`); tipps.add("kraft_volumen"); }
  else if (n.kraft) ok.push(`Maximalkraft: Wochensätze je Muskelgruppe im Bereich bis ${kv}.`);
  const zuWenig = Object.entries(n.hypertrophie || {}).filter(([, k]) => k < hv);
  if (zuWenig.length) { warn.push(`Hypertrophie: ${zuWenig.map(([g, k]) => `${TR_GRUPPEN[g]} ${k}`).join(", ")} Sätze pro Woche – unter etwa ${hv}.`); tipps.add("hyp_volumen"); }
  else if (n.hypertrophie) ok.push(`Hypertrophie: alle geplanten Muskelgruppen mit mindestens ${hv} Wochensätzen.`);
  const einmal = Object.entries(n.hypertrophie || {}).filter(([g, k]) => tage.hypertrophie[g].size === 1 && k > he);
  if (einmal.length) { warn.push(`Hypertrophie: ${einmal.map(([g]) => TR_GRUPPEN[g]).join(", ")} nur an einem Tag mit vielen Sätzen.`); tipps.add("frequenz"); }
  let gemeinsam = 0;
  p.tage.forEach((ids, ti) => {
    const xs = ids.map(id => p.eintraege[id]).filter(Boolean), l = xs.filter(x => x.art === "lauf"), k = xs.filter(x => x.art === "kraft");
    if (!l.length || !k.length) return; gemeinsam++;
    const mit = l.flatMap(a => k.map(b => a.zeit && b.zeit ? (coMin(a.zeit) - coMin(b.zeit)) / 60 : null)).filter(x => x != null);
    const knapp = mit.some(x => Math.abs(x) < abst), lauVor = mit.some(x => x < 0);
    warn.push(`${TR_TAGE[ti]}: Laufen und Krafttraining am selben Tag${mit.length ? knapp ? ` mit weniger als ${abst} h Abstand` : ` mit mindestens ${abst} h Abstand` : " (Uhrzeiten eintragen für eine genauere Prüfung)"}${lauVor ? ", Laufen zuerst" : ""}.`);
    tipps.add("interferenz");
  });
  if (!gemeinsam && liste.some(x => x.art === "lauf") && liste.some(x => x.art === "kraft")) ok.push("Laufen und Krafttraining liegen an getrennten Tagen.");
  const neuS = liste.some(x => x.art === "kraft" && !x.uebungen.some(u => u.saetze.length));
  const ueb = coUebungswahl(liste.filter(x => x.art === "kraft" && x.ziel === "hypertrophie"));
  if (ueb.length) warn.push(`Übungswahl: Für ${ueb.map(([k]) => coR(k).muskel).join(", ")} gibt es eine in Studien wirksamere Übung.`);
  return `<div class="card co-check"><h3>Plan-Check</h3>${warn.length ? `<ul class="co-liste warn">${warn.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}${ok.length ? `<ul class="co-liste ok">${ok.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
    ${[...tipps].map(k => coTipp(k)).join("")}${ueb.length ? `<h4 class="mehr-h">Übungswahl je Muskel</h4>${ueb.map(([k, hat]) => coTipp(k, { hat })).join("")}` : ""}${neuS ? `<p class="cap erkl">Einheiten ohne Ziel-Sätze werden nicht mitgezählt – öffne sie und lege Sätze an.</p>` : ""}${coGrenze("Geprüft werden Satzzahlen, Verteilung, der Abstand zwischen Laufen und Kraft und bei Hypertrophie-Einheiten, ob für einzelne Muskeln eine in Studien wirksamere Übung fehlt (kleine Studien, meist Untrainierte) – nicht Technik, Lasthöhe oder Belastung außerhalb des Plans.")}</div>`;
}

/* ----- Tagesplan: Einheit und Stack verbinden ----- */
const CO_VOR = { koffein: ["koffein", ["kraft", "lauf"]], citrullin: ["citrullin", ["kraft"]], nitrat: ["nitrat", ["lauf"]], natriumbicarbonat: ["natriumbicarbonat", ["lauf", "kraft"]] };
const CO_TAEGLICH = { kreatin: "kreatin", "beta-alanin": "beta_alanin" };
/* schon: am selben Tag bereits eingeplante Supplemente (z. B. nur einmal Koffein vor zwei Einheiten) */
const coTagSort = (xs) => [...xs].sort((a, b) => (a.zeit || "99").localeCompare(b.zeit || "99"));
function coVorherFuer(x, kg, stack, schon = new Set()) {
  const out = [];
  Object.entries(CO_VOR).forEach(([id, [k, arten]]) => {
    if (!stack.includes(id) || !arten.includes(x.art) || schon.has(id)) return;
    const r = coR(k); if (!r.text) return;
    if (id === "citrullin" && x.ziel === "kraft") return; /* für Maximalkraft kein Effekt */
    if (id === "natriumbicarbonat" && x.art === "kraft" && x.ziel !== "kraftausdauer") return; /* kein Effekt auf Maximalkraft */
    const dosis = id === "koffein" ? (x.art === "kraft" ? `${fmtK(Math.round(kg * r.von / 10) * 10)}–${fmtK(Math.round(kg * 2 / 10) * 10)} mg (${coZ(r.von)}–2 mg/kg)` : `etwa ${fmtK(Math.round(kg * r.wert / 10) * 10)} mg (${coZ(r.wert)} mg/kg)`)
      : id === "citrullin" ? `${coZ(r.von)}–${coZ(r.bis)} g Citrullinmalat` : id === "nitrat" ? `${coZ(r.von)}–${fmtK(r.bis, 0)} mmol Nitrat` : `${fmtK(kg * r.von, 0)}–${fmtK(kg * r.bis, 0)} g (${coZ(r.von)}–${coZ(r.bis)} g/kg)`;
    schon.add(id); out.push({ id, k, name: findTitle(id), dosis, min: r.vorlauf || 60 });
  });
  return out;
}
/* Für Push-Erinnerungen (sync.js): Einnahme vor geplanten Einheiten mit Uhrzeit */
function coVorherListe() {
  if (!CO) return [];
  const p = trPlan(), kg = coKg(), stack = coStack(), out = [];
  p.tage.forEach((ids, wt) => { const schon = new Set(); coTagSort(ids.map(id => p.eintraege[id]).filter(x => x && x.zeit)).forEach(x => coVorherFuer(x, kg, stack, schon).forEach(v => {
    let m = coMin(x.zeit) - v.min, t = wt; if (m < 0) { m += 1440; t = (wt + 6) % 7; }
    if (out.length < 14) out.push({ wt: t, min: m, titel: `${v.name} für ${trName(x)} um ${x.zeit}`.slice(0, 80), text: v.dosis.slice(0, 160) });
  })); });
  return out;
}
function coHeuteHTML() {
  coD();
  const p = trPlan(), wt = (new Date().getDay() + 6) % 7, kg = coKg(), stack = coStack(), tipps = new Set();
  let tag = wt, n = 0; while (n < 7 && !p.tage[tag].length) { tag = (tag + 1) % 7; n++; }
  const taeglich = Object.entries(CO_TAEGLICH).filter(([id]) => stack.includes(id)).map(([id, k]) => { tipps.add(k); return `${findTitle(id)}: ${k === "kreatin" ? `${coZ(coR(k).von)}–${coZ(coR(k).bis)} g` : `${coZ(coR(k).von)}–${coZ(coR(k).bis)} g, in kleinen Portionen`}`; });
  const exp = TR.experimente.filter(x => !x.fertig).map(x => { const w = coExpWerte(x), i = w.length; return i < x.folge.length ? `Selbstexperiment „${esc(x.name)}“: nächste passende Einheit = ${x.blind ? `Umschlag Nr. ${i + 1}` : `Bedingung ${x.folge[i]} (${esc(x.folge[i] === "A" ? x.a : x.b)})`}` : ""; }).filter(Boolean);
  let einheiten = "";
  if (n < 7) {
    const xs = coTagSort(p.tage[tag].map(id => p.eintraege[id]).filter(Boolean)), schon = new Set();
    einheiten = xs.map(x => {
      const vor = coVorherFuer(x, kg, stack, schon); vor.forEach(v => tipps.add(v.k));
      const zeilen = vor.map(v => `<li><b>${v.name}</b> ${v.dosis}, ${x.zeit ? `um ${coUhr(coMin(x.zeit) - v.min)}` : `etwa ${v.min} min vorher`}</li>`);
      if (vor.some(v => v.id === "koffein") && x.zeit) {
        const r = coR("koffein_schlaf"), h = ((coMin(TR.coach.schlaf) - (coMin(x.zeit) - (coR("koffein").vorlauf || 60))) + 1440) % 1440 / 60;
        if (h < r.wert) { zeilen.push(`<li class="warn">Zwischen Koffein und Schlafenszeit (${TR.coach.schlaf}) liegen nur etwa ${fmtK(h, 1)} h.</li>`); tipps.add("koffein_schlaf"); }
      }
      if (x.art === "kraft") { zeilen.push(`<li><b>Protein</b> ${fmtK(kg * coR("protein_mahlzeit").von, 0)}–${fmtK(kg * coR("protein_mahlzeit").bis, 0)} g binnen etwa 2 Stunden um die Einheit; über den Tag etwa ${fmtK(kg * coR("protein_tag").wert, 0)} g</li>`); tipps.add("protein_mahlzeit"); tipps.add("protein_tag"); }
      return `<div class="co-einheit k-${x.art === "lauf" ? "lauf" : x.ziel}"><b>${esc(trName(x))}</b>${x.zeit ? ` · ${x.zeit}` : ""}<ul class="co-liste">${zeilen.join("")}</ul></div>`;
    }).join("");
  }
  const vorhanden = stack.some(id => CO_VOR[id]);
  return `<h2>${n === 0 ? "Heute" : n < 7 ? `Nächste Einheit: ${TR_TAGE[tag]}` : "Heute"}</h2><div class="card co-heute">
    ${n < 7 ? einheiten : `<p>Im Wochenplan ist noch keine Einheit eingetragen. <a href="#training">Zum Wochenplan</a></p>`}
    ${taeglich.length ? `<p><b>Täglich:</b> ${taeglich.join(" · ")} – im <a href="#stack">Stack</a> abhaken.</p>` : ""}${exp.length ? `<p>🧪 ${exp.join("<br>🧪 ")}</p>` : ""}
    <label class="co-schlaf">Übliche Schlafenszeit<input type="time" id="co-schlaf" value="${esc(TR.coach.schlaf)}"></label>
    ${!vorhanden && n < 7 ? `<p class="cap erkl">Steht Koffein, Citrullin, Nitrat oder Natriumbicarbonat in deinem <a href="#stack">Stack</a>, erscheinen hier Dosis und Zeitpunkt passend zur Einheit. Mit einer Uhrzeit in der Planvorlage wird daraus eine feste Uhrzeit und optional eine Push-Erinnerung (<a href="#sync">Sicherung</a>).</p>` : ""}
    ${[...tipps].map(k => coTipp(k)).join("")}<p class="cap erkl">Dosis aus deinem Körpergewicht (${fmtK(kg, 0)} kg, änderbar im <a href="#stack">Stack</a>).</p>
    ${coGrenze("Die Dosen sind Studienbereiche, keine persönliche Empfehlung. Bei Vorerkrankungen, Medikamenten, Schwangerschaft oder Empfindlichkeit (z. B. für Koffein) vorher ärztlich abklären; Risiken stehen unter <a href=\"#sicherheit\">Risiken und Gegenanzeigen</a>.")}</div>`;
}

/* ----- Ernährungsphase: Diät, Erhaltung oder Aufbau verändert die Erwartung an Muskeln, Kraft und Ausdauer ----- */
const CO_PHASEN = [["diaet", "Diät (Defizit)"], ["erhalt", "Erhaltung"], ["aufbau", "Aufbau (Überschuss)"]];
function coPhaseTipps() {
  const ph = coD().coach.phase, lauf = [...trPlanListe(), ...TR.einheiten.filter(e => coTage(e.datum, heute()) <= 28)].some(e => e.art === "lauf");
  return ph === "diaet" ? ["defizit_kraft"].concat(lauf ? ["lea_leistung"] : []) : ph === "aufbau" ? ["ueberschuss"] : [];
}
function coPhaseHTML() {
  const ph = coD().coach.phase;
  return `<h2>Ernährungsphase</h2><div class="card"><nav class="filters" aria-label="Ernährungsphase">${CO_PHASEN.map(([k, n]) => `<button type="button" data-co="phase" data-p="${k}" aria-pressed="${ph === k}">${n}</button>`).join("")}</nav>
    ${ph ? coPhaseTipps().map(k => coTipp(k)).join("") || `<p class="cap">Bei Energieerhaltung gelten die üblichen Erwartungen an Muskel- und Kraftzuwachs.</p>` : `<p class="cap">Wähle deine aktuelle Phase: Der Coach ordnet Fortschritt und Ermüdung dann passend ein. Übersicht: <a href="#energiebilanz" data-goto="var-zustand">Defizit, Erhaltung, Überschuss</a>.</p>`}
    ${ph ? coGrenze("Die Phase trägst du selbst ein; das Tagebuch kennt deine tatsächliche Energiezufuhr nicht.") : ""}</div>`;
}

/* ----- Persönlicher Forschungs-Feed ----- */
function coMeineThemen() {
  coD();
  const m = {}, add = (id, g) => { if (AVAILABLE.includes(id) && !m[id]) m[id] = g; }, h = heute();
  const alle = [...TR.einheiten.filter(e => coTage(e.datum, h) <= 56), ...trPlanListe()];
  const kraft = alle.some(e => e.art === "kraft"), lauf = alle.some(e => e.art === "lauf");
  if (alle.some(e => e.art === "kraft" && e.ziel === "kraft")) add("maximalkraft", "du Maximalkraft trainierst");
  if (alle.some(e => e.art === "kraft" && e.ziel === "hypertrophie")) add("hypertrophie", "du für Muskelaufbau trainierst");
  if (alle.some(e => e.art === "kraft" && e.ziel === "kraftausdauer")) add("kraftausdauer", "du Kraftausdauer trainierst");
  if (lauf) add("ausdauer", "du läufst");
  if (alle.some(e => e.art === "lauf" && +e.lauf.zone >= 4)) add("hiit", "du intensive Läufe machst");
  if (kraft && lauf) add("interferenz", "du Kraft und Laufen kombinierst");
  if (alle.some(e => e.art === "kraft" && e.uebungen.some(u => trUe(u.ue).kg))) add("koerpergewicht", "du Körpergewichtsübungen machst");
  if (kraft) { add("regeneration", "du Krafttraining machst"); add("kraftdiagnostik", "der Coach dein 1RM schätzt"); }
  if (TR.ziele.length) { add("tapering", "du ein Ziel mit Termin hast"); add("periodisierung", "du auf ein Ziel hin planst"); }
  if (TR.lauftests.length) add("ausdauerdiagnostik", "du Lauftests einträgst");
  if (TR.coach.phase === "diaet" || TR.coach.phase === "aufbau") add("energiebilanz", `du in einer ${TR.coach.phase === "diaet" ? "Diät" : "Aufbauphase"} bist`);
  coStack().forEach(id => add(id, "es in deinem Stack ist"));
  TR.experimente.forEach(x => x.thema && add(x.thema, "du dazu ein Selbstexperiment machst"));
  add("schlaf", "Schlaf jede Trainingsform betrifft");
  return m;
}
const coFeedLi = (x) => `<li><span class="cap">${coKurz(x.iso)} · <a href="#${x.id}">${esc(cache[x.id].title)}</a> · betrifft dich, weil ${x.g}</span><br>${esc(kuerzen(strip(x.t), 120))}</li>`;
async function coFeedHTML() {
  const m = coMeineThemen();
  await Promise.all(Object.keys(m).map(async id => { if (!cache[id]) { try { cache[id] = await (await fetch(`data/topics/${id}.json`)).json(); } catch (e) {} } }));
  const seit = TR.coach.feed || coPlus(heute(), -42), iso = (d) => d.split(".").reverse().join("-");
  const items = Object.entries(m).flatMap(([id, g]) => ((cache[id] || {}).changelog || []).filter(c => iso(c.d) > seit).map(c => ({ id, g, iso: iso(c.d), t: c.t })))
    .sort((a, b) => b.iso.localeCompare(a.iso)).slice(0, 8);
  return `<h2>Neu in der Forschung – für dich</h2><div class="card">${items.length ? `<ul class="co-feed">${items.slice(0, 3).map(coFeedLi).join("")}</ul>${items.length > 3 ? `<details class="mehr liste"><summary>Weitere ${items.length - 3} Änderungen</summary><ul class="co-feed">${items.slice(3).map(coFeedLi).join("")}</ul></details>` : ""}
    <div class="tr-knoepfe"><button type="button" class="btn-line" data-co="feed-gelesen">Alles als gelesen markieren</button></div>` : `<p>Seit ${TR.coach.feed ? `deinem letzten Besuch (${coKurz(TR.coach.feed)})` : "sechs Wochen"} gibt es in deinen Themen keine Änderungen.</p>`}
    <p class="cap erkl" data-mehr="Welche Themen gehören zu mir?">Deine Themen ergeben sich aus Training, Plan, Stack, Zielen und Experimenten: ${Object.keys(m).map(id => `<a href="#${id}">${esc(findTitle(id))}</a>`).join(", ")}. Neue Studien kommen mit der wöchentlichen Aktualisierung (montags 0 Uhr).</p></div>`;
}

/* ----- Fortschritt und Calisthenics-Stufen ----- */
let coUe = null;
function coFortschrittHTML() {
  const ids = [...new Set(coFertig().filter(e => e.art === "kraft").flatMap(e => e.uebungen.map(u => u.ue)))].filter(id => !trUe(id).s && coVerlauf(id).length >= 2);
  if (!ids.length) return `<h2>Fortschritt</h2><div class="card"><p>Sobald eine Übung in mindestens zwei abgeschlossenen Einheiten mit höchstens ${coR("schaetz_wdh").wert || 10} Wiederholungen vorkommt, zeigt der Coach hier den Verlauf des geschätzten 1RM.</p>${coTipp("schaetz_wdh")}</div>`;
  if (!ids.includes(coUe)) coUe = ids.slice().sort((a, b) => coVerlauf(b).slice(-1)[0].datum.localeCompare(coVerlauf(a).slice(-1)[0].datum))[0];
  const zeilen = ids.map(id => { const v = coVerlauf(id), st = coStatus(v);
    const lab = !st ? "zu wenige Daten" : st.art === "kurz" ? "unter 4 Wochen Daten" : st.art === "plus" ? `▲ ${fmtK(st.gesamt, 1)} %` : st.art === "minus" ? `▼ ${fmtK(st.gesamt, 1)} %` : "→ im Messfehler";
    return `<tr${id === coUe ? ' class="akt"' : ""}><th><button type="button" class="co-link" data-co="ue" data-id="${esc(id)}">${esc(trUe(id).n)}</button></th><td class="num">${fmtK(v[v.length - 1].v, 1)} kg</td><td>${lab}</td></tr>`; }).join("");
  const v = coVerlauf(coUe), st = coStatus(v), ziel = (v[v.length - 1] || {}).ziel, tipps = [];
  const ph = TR.coach.phase;
  if (st && st.art === "flach") { if (ph === "diaet") tipps.push(ziel === "hypertrophie" ? "defizit" : "defizit_kraft"); tipps.push("variation", "autoregulation"); tipps.push(ziel === "kraft" ? "kraft_volumen" : "hyp_volumen"); if (ziel === "hypertrophie" && ph !== "diaet") tipps.push("defizit"); }
  if (st && st.art === "plus" && ph === "aufbau") tipps.push("ueberschuss");
  if (st && st.art === "minus") { if (ph === "diaet") tipps.push("defizit_kraft"); tipps.push("versagen_erholung", "autoregulation"); }
  if (st && ziel === "hypertrophie" && st.span < 7 * (coR("hyp_geduld").wert || 8)) tipps.push("hyp_geduld");
  return `<h2>Fortschritt</h2><div class="card"><table class="tr-tab co-ue-tab"><thead><tr><th>Übung</th><th>1RM geschätzt</th><th>8 Wochen</th></tr></thead><tbody>${zeilen}</tbody></table>
    <h3>${esc(trUe(coUe).n)}</h3>${coFig("co-fig-ue", `Geschätztes 1RM je Einheit (bester Satz) mit Trendlinie der letzten 8 Wochen${trUe(coUe).kg ? `, inklusive Körpergewicht (${fmtK(coKg(), 0)} kg)` : ""}.`)}
    ${st && st.art !== "kurz" ? `<p>${st.art === "plus" ? `Fortschritt: etwa ${fmtK(st.prozent, 1)} % pro Woche, ${fmtK(st.gesamt, 1)} % über ${Math.round(st.span / 7)} Wochen – mehr als der typische Messfehler.` : st.art === "minus" ? `Rückgang um ${fmtK(-st.gesamt, 1)} % über ${Math.round(st.span / 7)} Wochen – mehr als der Messfehler.` : `Über ${Math.round(st.span / 7)} Wochen keine Veränderung, die über den typischen Messfehler (${coZ(coR("messfehler").wert)} %) hinausgeht.`}</p>` : ""}
    ${coGrenze(`Das 1RM ist geschätzt (Epley-Formel mit Wiederholungen in Reserve); die Formel wurde in den Studien dieser Seite nicht direkt geprüft. Es ist ein Trendwert, kein Testergebnis. Ohne RPE nimmt die App Versagen an, der Wert ist dann eher zu niedrig; Sätze über ${coR("schaetz_wdh").wert || 10} Wiederholungen zählen nicht.`, "schaetz_wdh")}${coTipp("messfehler")}${[...new Set(tipps)].map(k => coTipp(k)).join("")}${coTipp("rir_fehler")}</div>`;
}
/* Stufen: [Übung, Ziel, Art („wdh“, „sek“ oder Zusatzlast in kg)]; Kriterien sind Faustregeln der App */
const CO_STUFEN = [
  ["Ziehen", [["ringrudern", 12], ["negklimmzug", 5], ["klimmzug", 8], ["klimmzug", 5, 10], ["muscleup", 3]]],
  ["Drücken", [["knieliegestuetz", 15], ["liegestuetz", 20], ["dips", 10], ["pikeliegestuetz", 10], ["hspu", 5]]],
  ["Beine", [["bulgarisch", 12], ["assistpistol", 8], ["pistol", 5], ["nordic", 5]]],
  ["Rumpf", [["beinheben", 10], ["lsit", 15], ["tuckfrontlever", 10], ["frontlever", 5]]],
  ["Balance", [["wandhandstand", 30], ["handstand", 15], ["tuckplanche", 10], ["planche", 3]]],
];
function coStufenHTML() {
  const linien = CO_STUFEN.map(([name, st]) => {
    const info = st.map(([id, ziel, kg]) => { const v = coMaxVerlauf(id, kg), best = v.length ? Math.max(...v.map(x => x.v)) : 0; return { id, ziel, kg, best, erst: v.find(x => x.v >= ziel) }; });
    const hoechste = info.map(x => !!x.erst).lastIndexOf(true); /* eine erreichte höhere Stufe schließt die leichteren ein */
    const li = info.map((x, i) => {
      const ue = trUe(x.id), ok = i <= hoechste, krit = `${x.ziel} ${ue.s ? "s" : "Wdh."}${x.kg ? ` mit +${x.kg} kg` : ""}`, cls = ok ? "ok" : i === hoechste + 1 ? "next" : "zu";
      return `<li class="${cls}"><b>${esc(ue.n.replace(" (Sekunden)", ""))}</b><span class="cap">${krit}${x.erst ? ` · ✓ ${coKurz(x.erst.datum)}` : ok ? " · übersprungen" : x.best ? ` · Bestwert ${x.best}` : ""}</span>${cls === "next" ? `<div class="co-prog"><i style="width:${Math.min(100, 100 * x.best / x.ziel)}%"></i></div>` : ""}</li>`;
    });
    /* sichtbar nur die nächste Stufe (bzw. die höchste, wenn alle erreicht sind), die ganze Leiter aufklappbar */
    const jetzt = Math.min(hoechste + 1, info.length - 1);
    return `<div class="co-linie-st"><h3>${name}</h3><ol>${li[jetzt]}</ol><details class="mehr liste"><summary>Alle ${info.length} Stufen</summary><ol>${li.join("")}</ol></details></div>`;
  }).join("");
  return `<h2>Calisthenics-Stufen</h2><div class="card"><div class="co-stufen">${linien}</div>
    <p class="cap erkl">Erkannt wird der beste abgehakte Arbeitssatz ohne Zusatzlast (bei Stufen mit Zusatzlast: mit mindestens dieser Last).</p>${coGrenze("Reihenfolge und Kriterien der Stufen sind Faustregeln der App, keine Studienwerte. Saubere Ausführung kann die App nicht prüfen.")}${coTipp("kg_progression")}</div>`;
}

/* ----- Ziele mit Rückwärtsplanung ----- */
const CO_ZIELARTEN = { kraft: "Gewicht × Wiederholungen", wdh: "Wiederholungen (Körpergewicht)", halte: "Haltezeit", lauf: "Laufzeit über eine Distanz" };
function coZielDaten(z) {
  const ue = z.ue ? trUe(z.ue) : null;
  if (z.art === "kraft") { const zielV = (ue.kg ? coKg() + z.kg : z.kg) * (z.wdh > 1 ? 1 + z.wdh / 30 : 1); return { ziel: zielV, pts: coVerlauf(z.ue), plus: true, fmt: v => fmtK(v, 1) + " kg", spalte: "Geschätztes 1RM" }; }
  if (z.art === "wdh" || z.art === "halte") return { ziel: z.wdh, pts: coMaxVerlauf(z.ue), plus: true, fmt: v => fmtK(v, 0) + (z.art === "halte" ? " s" : " Wdh."), spalte: z.art === "halte" ? "Beste Haltezeit" : "Beste Wiederholungszahl" };
  const pts = coFertig().filter(e => e.art === "lauf" && e.lauf.km > 0 && e.lauf.min > 0 && Math.abs(e.lauf.km - z.km) <= z.km * 0.25).map(e => ({ datum: e.datum, v: e.lauf.min / e.lauf.km * z.km, info: `${fmtK(e.lauf.km, 2)} km in ${coZeit(e.lauf.min)}` }));
  return { ziel: z.min, pts, plus: false, fmt: v => coZeit(v), spalte: `Hochgerechnet auf ${fmtK(z.km, 1)} km` };
}
function coZielHTML(z, i) {
  const h = heute(), d = coZielDaten(z), tage = coTage(h, z.datum), tr = coTrend(d.pts, 56), jetzt = d.pts.length ? coMittel(d.pts.slice(-2).map(x => x.v)) : null;
  const erreicht = jetzt != null && (d.plus ? jetzt >= d.ziel : jetzt <= d.ziel), proj = tr ? tr.bei(tage) : null, aufKurs = proj != null && (d.plus ? proj >= d.ziel : proj <= d.ziel);
  const proWoche = jetzt != null && tage > 0 ? (d.ziel - jetzt) / (tage / 7) : null;
  const lauf = z.art === "lauf", taper = lauf ? coR("taper_ausdauer").wert || 14 : 7, tk = coR("taper_kraft"), letzte = (tk.letzte || {})[z.ue];
  const phasen = [];
  if (tage > taper) phasen.push(`<li><b>Aufbau</b> ${coKurz(h)} – ${coKurz(coPlus(z.datum, -taper - 1))} (${Math.round((tage - taper) / 7)} Wochen)${tage - taper > 63 ? `. ${coText("variation")} ${coWarum("variation")}` : ""}</li>`);
  if (tage > 0) phasen.push(`<li><b>Taper</b> ab ${coKurz(coPlus(z.datum, -Math.min(taper, tage)))}: ${coText(lauf ? "taper_ausdauer" : "taper_kraft")}${letzte ? ` Letzte schwere Einheit dieser Übung laut Befragung: ${letzte} Tage vorher.` : ""} ${coWarum(lauf ? "taper_ausdauer" : "taper_kraft")}</li>`);
  phasen.push(`<li><b>Test</b> ${trDatum(z.datum)}: ${coText("tageszeit")} ${coWarum("tageszeit")}</li>`);
  const titel = z.name || (z.art === "lauf" ? `${fmtK(z.km, 2)} km in ${coZeit(z.min)}` : `${trUe(z.ue).n}: ${z.art === "kraft" ? `${z.wdh} × ${trUe(z.ue).kg ? "+" : ""}${coZ(z.kg)} kg` : `${z.wdh} ${z.art === "halte" ? "s" : "Wdh."}`}`);
  return `<article class="card co-ziel"><div class="tr-titel"><h3>${esc(titel)}</h3><span class="pill ${erreicht ? "oa" : aufKurs ? "oa" : "neutral"}">${erreicht ? "erreicht" : tage < 0 ? "Termin vorbei" : !tr ? "zu wenige Daten" : aufKurs ? "auf Kurs" : "nicht auf Kurs"}</span>
      <button type="button" class="tr-x" data-co="ziel-weg" data-i="${i}">${z._weg ? "Wirklich löschen?" : "Löschen"}</button></div>
    <p>Ziel bis ${trDatum(z.datum)} (${tage >= 0 ? `noch ${tage} Tage` : "vorbei"}): <b>${d.fmt(d.ziel)}</b>${z.art === "kraft" ? " geschätztes 1RM" : ""} · jetzt ${jetzt != null ? `<b>${d.fmt(jetzt)}</b>` : "noch kein Messwert"}${proj != null && tage > 0 ? ` · Trend bis zum Termin: ${d.fmt(proj)}` : ""}${proWoche != null && !erreicht && tage > 0 ? ` · nötig: ${d.plus ? "+" : ""}${z.art === "lauf" ? coZeit(Math.abs(proWoche)) + " schneller" : d.fmt(proWoche)} pro Woche` : ""}.</p>
    ${d.pts.length >= 2 ? coFig(`co-fig-z${i}`, "Gepunktet: lineare Fortschreibung des Trends der letzten 8 Wochen bis zum Termin; gestrichelt: Ziel.") : ""}
    ${d.pts.length >= 2 ? coGrenze("Die Fortschreibung ist linear. Fortschritt wird mit der Zeit meist langsamer, „auf Kurs“ ist daher eher optimistisch.") : ""}
    <h4>Rückwärtsplan</h4><ol class="co-phasen">${phasen.join("")}</ol>
    ${z.art === "kraft" ? `<p class="cap">Das Ziel ${z.wdh} × ${coZ(z.kg)} kg entspricht einem geschätzten 1RM von ${d.fmt(d.ziel)}. ${coWarum("schaetz_wdh")}</p>` : z.art === "lauf" ? coGrenze(`Läufe über ${fmtK(z.km * 0.75, 1)}–${fmtK(z.km * 1.25, 1)} km werden über die Pace auf die Zieldistanz hochgerechnet – eine Vereinfachung, längere Strecken laufen sich meist langsamer.`) : ""}</article>`;
}
function coZielFormHTML() {
  const ues = Object.entries({ ...TR_U, ...TR.eigene }), opt = (f) => ues.filter(([, u]) => f(u)).map(([id, u]) => `<option value="${esc(id)}">${esc(u.n)}</option>`).join("");
  return `<div class="card tr-kopf"><h3>Neues Ziel</h3><div class="tr-felder">
    <label>Art<select id="co-z-art">${Object.entries(CO_ZIELARTEN).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
    <label data-zf="kraft wdh halte">Übung<select id="co-z-ue" data-o-kraft="${esc(opt(u => !u.s))}" data-o-wdh="${esc(opt(u => u.kg && !u.s))}" data-o-halte="${esc(opt(u => u.s))}">${opt(u => !u.s)}</select></label>
    <label data-zf="kraft">Gewicht (kg, bei Körpergewicht: Zusatzlast)<input type="number" inputmode="decimal" step="0.5" id="co-z-kg"></label>
    <label data-zf="kraft wdh halte"><span id="co-z-wlab">Wiederholungen</span><input type="number" inputmode="numeric" min="1" step="1" id="co-z-wdh"></label>
    <label data-zf="lauf" hidden>Distanz (km)<input type="number" inputmode="decimal" step="0.01" min="0" id="co-z-km"></label>
    <label data-zf="lauf" hidden>Zielzeit (mm:ss oder h:mm:ss)<input type="text" id="co-z-zeit" placeholder="z. B. 45:00"></label>
    <label>Termin<input type="date" id="co-z-datum" value="${coPlus(heute(), 84)}"></label>
    <label>Name (optional)<input type="text" id="co-z-name" maxlength="60" placeholder="z. B. Sporttest, Wettkampf"></label></div>
    <div class="tr-knoepfe"><button type="button" class="btn-primary" data-co="ziel-neu">Ziel anlegen</button></div></div>`;
}

/* ----- Laufen ----- */
function coCS() {
  const t = [...TR.lauftests].sort((a, b) => b.datum.localeCompare(a.datum)); if (t.length < 2) return null;
  const sel = t.filter(x => coTage(x.datum, t[0].datum) <= 21); if (new Set(sel.map(x => x.m)).size < 2) return null;
  const xs = sel.map(x => x.s), ys = sel.map(x => x.m), mx = coMittel(xs), my = coMittel(ys), sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0); if (!sxx) return null;
  const cs = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx, dp = my - cs * mx; if (!(cs > 0)) return null;
  return { cs, dp, pace: 1000 / cs / 60, n: sel.length, datum: t[0].datum };
}
function coLaufHTML() {
  const h = heute(), cs = coCS(), laeufe = coFertig().filter(e => e.art === "lauf" && coTage(e.datum, h) <= 28);
  const z = { "Zone 1–2": 0, "Zone 3": 0, "Zone 4–5": 0 }; let ohne = 0;
  laeufe.forEach(e => { const m = +e.lauf.min || 0, zo = +e.lauf.zone; if (!m) return; if (!zo) { ohne++; return; } z[zo <= 2 ? "Zone 1–2" : zo === 3 ? "Zone 3" : "Zone 4–5"] += m; });
  const sum = Object.values(z).reduce((a, b) => a + b, 0), reihe = coWochenReihe(true);
  return `<h2>Critical Speed aus Zeitläufen</h2><div class="card">
    ${cs ? `<p class="co-gross"><b>${coPace(cs.pace)} min/km</b> <span class="cap">Critical Speed (${fmtK(cs.cs, 2)} m/s) · D′ ${fmtK(cs.dp, 0)} m · aus ${cs.n} Läufen bis ${coKurz(cs.datum)}</span></p>
      <p>Läufe schneller als ${coPace(cs.pace)} min/km liegen oberhalb der Critical Speed (schwerer Bereich, nur begrenzte Zeit durchzuhalten); lockere Grundlagenläufe deutlich langsamer.</p>` : `<p>Trage mindestens zwei Zeitläufe über unterschiedliche Distanzen ein (innerhalb von drei Wochen, jeweils so schnell wie möglich), dann berechnet der Coach daraus deine Critical Speed.</p>`}
    <div class="tr-felder"><label>Datum<input type="date" id="co-lt-datum" value="${h}"></label><label>Distanz (m)<input type="number" inputmode="numeric" min="100" step="100" id="co-lt-m" placeholder="z. B. 1200"></label><label>Zeit (mm:ss)<input type="text" id="co-lt-zeit" placeholder="z. B. 4:30"></label></div>
    <div class="tr-knoepfe"><button type="button" class="btn-line" data-co="lt-neu">Zeitlauf eintragen</button></div>
    ${TR.lauftests.length ? `<table class="tr-tab">${[...TR.lauftests].sort((a, b) => b.datum.localeCompare(a.datum)).map(x => `<tr><th>${trDatum(x.datum)}</th><td class="num">${fmtK(x.m, 0)} m in ${coZeit(x.s / 60)}</td><td><button type="button" class="tr-x" data-co="lt-weg" data-id="${esc(x.id)}">×</button></td></tr>`).join("")}</table>` : ""}
    ${coTipp("critical_speed")}${coTipp("schwellen_zonen")}${coGrenze("Critical Speed aus Feldläufen ist eine Schätzung: Tagesform, Strecke, Wetter und Pacing verändern sie. Nur Läufe, die wirklich so schnell wie möglich waren, eintragen.")}</div>
    <h2>Intensitätsverteilung (4 Wochen)</h2><div class="card">${sum ? `<div class="co-verteilung">${Object.entries(z).map(([k, m], i) => m ? `<i class="co-v${i}" style="width:${100 * m / sum}%" title="${k}: ${fmtK(m, 0)} min">${k} ${fmtK(100 * m / sum, 0)} %</i>` : "").join("")}</div>
      <p class="cap">${fmtK(sum, 0)} Minuten mit Zonenangabe${ohne ? `; ${ohne} Läufe ohne Zone nicht berücksichtigt` : ""}.</p>${coGrenze("Die Zonen trägst du selbst ein; ob sie stimmen, hängt davon ab, wie sie bestimmt wurden (Puls, Gefühl, Test).")}` : `<p>Noch keine Läufe mit Zone und Dauer in den letzten vier Wochen.</p>`}${coTipp("verteilung")}</div>
    <h2>Laufumfang</h2><div class="card">${reihe.some(x => x.v) ? coFig("co-fig-km", "Kilometer je Kalenderwoche (abgeschlossene Läufe); die aktuelle Woche ist hervorgehoben.") : `<p>Noch keine Läufe eingetragen.</p>`}</div>`;
}

/* ----- Selbstexperimente (A/B im Wechsel, optional verblindet) ----- */
const CO_EXP = {
  "koffein-kraft": { name: "Koffein vor dem Krafttraining", a: "Koffein", b: "Placebo", mess: "e1rm", thema: "koffein" },
  "koffein-lauf": { name: "Koffein vor dem Laufen", a: "Koffein", b: "Placebo", mess: "pace", thema: "koffein" },
  citrullin: { name: "Citrullinmalat vor dem Krafttraining", a: "Citrullinmalat", b: "Placebo", mess: "e1rm", thema: "citrullin" },
  nitrat: { name: "Nitrat vor dem Laufen", a: "Nitrat", b: "Placebo", mess: "pace", thema: "nitrat" },
  eigen: { name: "Eigene Frage", a: "Bedingung A", b: "Bedingung B", mess: "e1rm" },
};
function coExpWerte(x) {
  const es = coFertig().filter(e => e.datum >= x.start && (x.mess === "pace" ? e.art === "lauf" && e.lauf.km > 0 && e.lauf.min > 0 : e.art === "kraft" && e.uebungen.some(u => u.ue === x.ue))).slice(0, x.folge.length);
  return es.map((e, i) => {
    let v = null;
    if (x.mess === "pace") v = e.lauf.min / e.lauf.km;
    else e.uebungen.filter(u => u.ue === x.ue).forEach(u => u.saetze.filter(s => s.typ === "arbeit" && s.ok).forEach(s => { const w = coE1rm(s, trUe(x.ue)); if (w && (v == null || w > v)) v = w; }));
    return { e, v, b: x.folge[i] };
  });
}
/* Randomisierungstest: alle Zuordnungen, die das Blockschema (je zwei Einheiten AB oder BA) erlaubt */
function coExpAnalyse(x, w) {
  const ok = w.filter(z => z.v != null), A = ok.filter(z => z.b === "A").map(z => z.v), B = ok.filter(z => z.b === "B").map(z => z.v);
  if (A.length < 2 || B.length < 2) return null;
  const diff = coMittel(A) - coMittel(B), bl = Math.floor(x.folge.length / 2); let extrem = 0, alle = 0;
  for (let m = 0; m < 2 ** bl; m++) {
    const f = []; for (let k = 0; k < bl; k++) f.push(...((m >> k) & 1 ? ["A", "B"] : ["B", "A"]));
    const a = [], b = []; w.forEach((z, i) => { if (z.v != null) (f[i] === "A" ? a : b).push(z.v); }); if (!a.length || !b.length) continue;
    alle++; if (Math.abs(coMittel(a) - coMittel(b)) >= Math.abs(diff) - 1e-9) extrem++;
  }
  const gut = x.mess === "pace" ? -diff : diff;
  return { mA: coMittel(A), mB: coMittel(B), nA: A.length, nB: B.length, diff, proz: 100 * diff / coMittel(B), p: extrem / alle, besser: gut > 0 ? "A" : "B" };
}
function coExpHTML(x, i) {
  const w = coExpWerte(x), n = x.folge.length, fertig = w.length >= n, zeig = !x.blind || x.aufgedeckt, an = coExpAnalyse(x, w), mf = coR("messfehler").wert || 4.2;
  const name = (b) => zeig ? `${b} (${esc(b === "A" ? x.a : x.b)})` : "verdeckt", fv = (v) => v == null ? "kein Messwert" : x.mess === "pace" ? `${coPace(v)} min/km` : `${fmtK(v, 1)} kg`;
  let urteil = "";
  if (an && zeig) {
    const sig = an.p < 0.05 && Math.abs(an.proz) > mf;
    urteil = `<p><b>${fertig ? "Ergebnis" : "Zwischenstand"}:</b> ${esc(x.a)} ${fv(an.mA)} (n = ${an.nA}) gegenüber ${esc(x.b)} ${fv(an.mB)} (n = ${an.nB}); Unterschied ${fmtK(Math.abs(an.proz), 1)} % zugunsten von ${esc(an.besser === "A" ? x.a : x.b)}, p = ${fmtK(an.p, 2)} (Randomisierungstest).
      ${fertig ? sig ? "Das ist ein Hinweis auf einen echten Unterschied bei dir: unwahrscheinlich als Zufall und größer als der typische Messfehler." : `Kein belastbarer Unterschied: ${an.p >= 0.05 ? "Ein so großer Unterschied entsteht auch durch zufällige Zuordnung leicht" : "Der Unterschied ist kleiner als der typische Messfehler"} – Tagesform und Messfehler erklären ihn ebenso gut.` : "Vorläufig – erst nach allen Einheiten auswerten."}</p>`;
  } else if (an) urteil = `<p>${fertig ? "Alle Einheiten erfasst. Löse die Verblindung auf, um das Ergebnis zu sehen." : "Ergebnis erst nach dem Auflösen der Verblindung."}</p>`;
  return `<article class="card co-exp"><div class="tr-titel"><h3>🧪 ${esc(x.name)}</h3><span class="pill ${fertig ? "oa" : "neutral"}">${Math.min(w.length, n)} / ${n}</span>
      <button type="button" class="tr-x" data-co="exp-weg" data-i="${i}">${x._weg ? "Wirklich löschen?" : "Löschen"}</button></div>
    <p class="cap">Messgröße: ${x.mess === "pace" ? "Pace jedes Laufs" : `geschätztes 1RM in ${esc(trUe(x.ue).n)}`} · gestartet ${trDatum(x.start)}${x.blind ? " · verblindet" : ""}. Gezählt werden die nächsten ${n} passenden Einheiten in zeitlicher Reihenfolge.</p>
    ${!fertig ? `<p><b>Nächste passende Einheit:</b> ${x.blind ? `Umschlag bzw. Portion Nr. ${w.length + 1}` : `Bedingung ${name(x.folge[w.length])}`}</p>` : ""}
    ${w.length ? `<table class="tr-tab">${w.map((z, k) => `<tr><th>${k + 1}. ${trDatum(z.e.datum)}</th><td>${name(z.b)}</td><td class="num">${fv(z.v)}</td></tr>`).join("")}</table>` : ""}
    ${urteil}
    <div class="tr-knoepfe">${x.blind && !x.aufgedeckt ? `<button type="button" class="btn-line" data-co="exp-helfer" data-i="${i}">${coHelfer === i ? "Reihenfolge verbergen" : "Reihenfolge für die Helferperson zeigen"}</button>${fertig ? `<button type="button" class="btn-primary" data-co="exp-auf" data-i="${i}">Verblindung auflösen</button>` : ""}` : ""}</div>
    ${coHelfer === i ? `<p class="co-helfer">${x.folge.map((b, k) => `${k + 1}: <b>${b === "A" ? esc(x.a) : esc(x.b)}</b>`).join(" · ")}</p>` : ""}
    ${x.blind ? "" : coTipp("placebo", {}, "⚠ ")}${fertig && zeig ? coGrenze("Gilt nur für dich und für diese Messgröße; ein einzelnes Experiment kann Zufall nicht ganz ausschließen.") : ""}</article>`;
}
function coExpFormHTML() {
  const ues = Object.entries({ ...TR_U, ...TR.eigene }).filter(([, u]) => !u.s);
  return `<div class="card tr-kopf"><h3>Neues Selbstexperiment</h3><div class="tr-felder">
    <label>Frage<select id="co-x-vorlage">${Object.entries(CO_EXP).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></label>
    <label data-xf="e1rm">Übung (geschätztes 1RM)<select id="co-x-ue">${ues.map(([id, u]) => `<option value="${esc(id)}"${id === "kniebeuge" ? " selected" : ""}>${esc(u.n)}</option>`).join("")}</select></label>
    <label data-xf="eigen" hidden>Bedingung A<input type="text" id="co-x-a" maxlength="40" value="Bedingung A"></label><label data-xf="eigen" hidden>Bedingung B<input type="text" id="co-x-b" maxlength="40" value="Bedingung B"></label>
    <label data-xf="eigen" hidden>Messgröße<select id="co-x-mess"><option value="e1rm">Geschätztes 1RM</option><option value="pace">Lauf-Pace</option></select></label>
    <label>Einheiten<select id="co-x-n"><option value="12">12 (empfohlen)</option><option value="16">16</option><option value="20">20</option></select></label>
    <label class="tr-cb"><input type="checkbox" id="co-x-blind" checked> Verblindet (eine Helferperson bereitet gleich aussehende Portionen vor)</label></div>
    <div class="tr-knoepfe"><button type="button" class="btn-primary" data-co="exp-neu">Experiment starten</button></div>
    <p class="cap">Die App lost die Reihenfolge in Zweierblöcken (AB oder BA) aus, damit beide Bedingungen gleichmäßig über die Zeit verteilt sind. Ausgewertet wird mit einem Randomisierungstest über alle möglichen Auslosungen; erst ab 12 Einheiten kann ein Unterschied überhaupt die übliche Grenze p &lt; 0,05 erreichen. Bei Koffein am Abend die Schlafregel beachten.</p>
    ${coGrenze("Ein Ergebnis gilt nur für dich und nur unter deinen Bedingungen. Ohne Verblindung misst es deine Erwartung mit; mit weniger als 12 Einheiten ist es nicht aussagekräftig.")}
    ${coTipp("placebo")}${coTipp("probelauf")}${coTipp("messfehler_mitteln")}</div>`;
}

/* ----- Seite ----- */
let coTab = "woche";
const CO_TABS = [["woche", "Woche"], ["fortschritt", "Fortschritt"], ["ziele", "Ziele"], ["laufen", "Laufen"], ["experimente", "Experimente"]];
async function renderCoach() {
  page("Coach");
  $("main").innerHTML = `<section class="tr co">${trReiter("coach")}<h1>Coach</h1><p class="cap">Wird geladen …</p></section>`;
  try { await coLaden(); } catch (e) { $("main").querySelector(".cap").textContent = "Das Regelwerk konnte nicht geladen werden. Bitte später erneut versuchen."; return; }
  coD();
  let inhalt = "";
  if (coTab === "woche") inhalt = coHeuteHTML() + coPhaseHTML() + `<h2>Wochenbilanz · KW ${trWoche(heute()).slice(-2)}</h2><div class="card">${coBilanzHTML(trWoche(heute()))}${coWochenReihe(false).some(x => x.v) ? coFig("co-fig-saetze", "Harte Arbeitssätze je Kalenderwoche (alle Ziele); die aktuelle Woche ist hervorgehoben.") : ""}</div>` + coErmuedungHTML() + await coFeedHTML();
  if (coTab === "fortschritt") inhalt = coFortschrittHTML() + coStufenHTML();
  if (coTab === "ziele") inhalt = `<h2>Ziele</h2>${TR.ziele.map((z, i) => coZielHTML(z, i)).join("") || `<p class="cap">Noch kein Ziel angelegt.</p>`}${coZielFormHTML()}`;
  if (coTab === "laufen") inhalt = coLaufHTML();
  if (coTab === "experimente") inhalt = `<h2>Selbstexperimente</h2>${TR.experimente.map((x, i) => coExpHTML(x, i)).join("") || `<p class="cap">Noch kein Experiment angelegt.</p>`}${coExpFormHTML()}`;
  $("main").innerHTML = `<section class="tr co">${trReiter("coach")}<h1>Coach</h1>
    <p class="lead">Wertet dein Tagebuch mit der Studienlage dieser Seite aus.</p>
    <p class="cap erkl" data-mehr="Wie arbeitet der Coach?">Jeder Hinweis hat einen „Warum?“-Link zum passenden Abschnitt mit Evidenzstufe; ändert sich dort die Studienlage, ändern sich die Hinweise mit.</p>
    ${coGrenze("Der Coach ersetzt keine Trainer- oder ärztliche Beratung. Er wertet nur aus, was du einträgst, und überträgt Mittelwerte aus Studien auf dich – einzelne Menschen reagieren unterschiedlich.")}
    <nav class="filters co-tabs" aria-label="Bereiche">${CO_TABS.map(([k, n]) => `<button type="button" data-co="tab" data-t="${k}" aria-pressed="${coTab === k}">${n}</button>`).join("")}</nav>${coMeld ? `<div class="card tr-offen" role="status"><span>${coMeld}</span></div>` : ""}${inhalt}</section>`;
  mehrBuendeln($("main"));
  coMeld = "";
  coZeichnen();
}
let coMeld = "";
function coZeichnen() {
  if ($("co-fig-saetze")) coBalken("co-fig-saetze", coWochenReihe(false), { aria: "Harte Sätze pro Woche", spalte: "Harte Sätze", einheit: "Sätze" });
  if ($("co-fig-km")) coBalken("co-fig-km", coWochenReihe(true), { aria: "Kilometer pro Woche", spalte: "Kilometer", einheit: "km", fmt: v => fmtK(v, 1) });
  if ($("co-fig-ue") && coUe) { const v = coVerlauf(coUe); coLinie("co-fig-ue", v.map(p => ({ ...p, info: `${p.s.wdh} × ${trUe(coUe).kg ? "+" : ""}${coZ(+p.s.kg || 0)} kg${p.s.rpe ? ` @${coZ(p.s.rpe)}` : ""}` })), { trend: coTrend(v), aria: "Geschätztes 1RM", spalte: "Geschätztes 1RM", fmt: x => fmtK(x, 1) + " kg" }); }
  TR.ziele.forEach((z, i) => { if (!$(`co-fig-z${i}`)) return; const d = coZielDaten(z); coLinie(`co-fig-z${i}`, d.pts, { ziel: d.ziel, bis: z.datum >= heute() ? z.datum : null, trend: coTrend(d.pts), fmt: d.fmt, spalte: d.spalte, aria: "Verlauf zum Ziel" }); });
}
const coNeu = () => { const y = scrollY; renderCoach().then(() => scrollTo({ top: y, behavior: "instant" })); };
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-co]"); if (!b) return;
  const a = b.dataset.co; coD();
  if (a === "tab") { coTab = b.dataset.t; coHelfer = null; return renderCoach(); }
  if (a === "ue") { coUe = b.dataset.id; return coNeu(); }
  if (a === "feed-gelesen") TR.coach.feed = heute();
  else if (a === "phase") TR.coach.phase = TR.coach.phase === b.dataset.p ? "" : b.dataset.p;
  else if (a === "ziel-neu") {
    const art = $("co-z-art").value, z = { id: trId(), art, datum: $("co-z-datum").value, name: $("co-z-name").value.trim(), erstellt: heute() };
    if (art === "lauf") { z.km = +$("co-z-km").value; z.min = coZeitLesen($("co-z-zeit").value); if (!(z.km > 0) || !(z.min > 0)) { coMeld = "Bitte Distanz und Zielzeit angeben."; return coNeu(); } }
    else { z.ue = $("co-z-ue").value; z.wdh = +$("co-z-wdh").value; z.kg = +$("co-z-kg").value || 0; if (!z.ue || !(z.wdh > 0) || (art === "kraft" && !trUe(z.ue).kg && !(z.kg > 0))) { coMeld = "Bitte Übung, Wiederholungen bzw. Sekunden und Gewicht angeben."; return coNeu(); } }
    if (!z.datum || z.datum <= heute()) { coMeld = "Der Termin muss in der Zukunft liegen."; return coNeu(); }
    TR.ziele.push(z); coMeld = "Ziel angelegt.";
  } else if (a === "ziel-weg") { const z = TR.ziele[+b.dataset.i]; if (!z._weg) { TR.ziele.forEach(x => delete x._weg); z._weg = true; return coNeu(); } TR.ziele.splice(+b.dataset.i, 1); }
  else if (a === "lt-neu") {
    const m = +$("co-lt-m").value, min = coZeitLesen($("co-lt-zeit").value);
    if (!(m >= 100) || !(min > 0)) { coMeld = "Bitte Distanz (mindestens 100 m) und Zeit (mm:ss) angeben."; return coNeu(); }
    TR.lauftests.push({ id: trId(), datum: $("co-lt-datum").value || heute(), m, s: Math.round(min * 60) });
  } else if (a === "lt-weg") TR.lauftests = TR.lauftests.filter(x => x.id !== b.dataset.id);
  else if (a === "exp-neu") {
    const k = $("co-x-vorlage").value, v = CO_EXP[k], n = +$("co-x-n").value, folge = [];
    for (let i = 0; i < n / 2; i++) folge.push(...(coZufall(2) ? ["A", "B"] : ["B", "A"]));
    const mess = k === "eigen" ? $("co-x-mess").value : v.mess;
    TR.experimente.push({ id: trId(), name: v.name, a: k === "eigen" ? $("co-x-a").value.trim() || "A" : v.a, b: k === "eigen" ? $("co-x-b").value.trim() || "B" : v.b, mess, ue: mess === "e1rm" ? $("co-x-ue").value : null, thema: v.thema || null, folge, blind: $("co-x-blind").checked, start: heute() });
    coMeld = $("co-x-blind").checked ? "Experiment gestartet. Zeige die Reihenfolge der Helferperson, damit sie nummerierte, gleich aussehende Portionen vorbereitet." : "Experiment gestartet.";
  } else if (a === "exp-weg") { const x = TR.experimente[+b.dataset.i]; if (!x._weg) { TR.experimente.forEach(y => delete y._weg); x._weg = true; return coNeu(); } TR.experimente.splice(+b.dataset.i, 1); coHelfer = null; }
  else if (a === "exp-helfer") { coHelfer = coHelfer === +b.dataset.i ? null : +b.dataset.i; return coNeu(); }
  else if (a === "exp-auf") { TR.experimente[+b.dataset.i].aufgedeckt = true; coHelfer = null; }
  else return;
  TR.ziele.forEach(x => { if (a !== "ziel-weg") delete x._weg; }); TR.experimente.forEach(x => { if (a !== "exp-weg") delete x._weg; });
  trSpeichern(); coNeu();
});
let coHelfer = null;
document.addEventListener("change", (ev) => {
  const t = ev.target; if (!t.closest(".co")) return;
  if (t.id === "co-schlaf") { coD().coach.schlaf = t.value || "23:00"; trSpeichern(); return coNeu(); }
  if (t.id === "co-z-art") {
    document.querySelectorAll("[data-zf]").forEach(l => { l.hidden = !l.dataset.zf.split(" ").includes(t.value); });
    const s = $("co-z-ue"); s.innerHTML = s.dataset["o" + t.value[0].toUpperCase() + t.value.slice(1)] || s.innerHTML;
    $("co-z-wlab").textContent = t.value === "halte" ? "Sekunden" : "Wiederholungen";
  }
  if (t.id === "co-x-vorlage") { const v = CO_EXP[t.value]; document.querySelectorAll("[data-xf]").forEach(l => { l.hidden = l.dataset.xf === "eigen" ? t.value !== "eigen" : t.value !== "eigen" && v.mess !== "e1rm"; }); }
  if (t.id === "co-x-mess") document.querySelector('[data-xf="e1rm"]').hidden = t.value !== "e1rm";
});
