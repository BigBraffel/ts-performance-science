/* Tooltip, Tabellen und Diagrammtypen (CHARTS) */
/* ----- Tooltip und Tabellen ----- */
const tip = $("tip");
document.body.style.position = "relative";
function showTip(evt, html) {
  tip.innerHTML = html; tip.classList.add("show");
  const pad = 14, w = tip.offsetWidth;
  let x = evt.clientX + pad + window.scrollX, y = evt.clientY + pad + window.scrollY;
  if (evt.clientX + pad + w > window.innerWidth - 8) x = evt.clientX + window.scrollX - w - pad;
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
function hideTip() { tip.classList.remove("show"); }
function mount(id, svg, tbl) {
  const c = $(id); if (!c) return; c.innerHTML = svg; $(id + "-tbl").innerHTML = tbl;
  c.querySelectorAll(".row").forEach(r => {
    r.addEventListener("mousemove", e => showTip(e, r.dataset.tip));
    r.addEventListener("mouseleave", hideTip);
    r.addEventListener("focus", () => { const b = r.getBoundingClientRect(); showTip({ clientX: b.left + b.width / 2, clientY: b.top }, r.dataset.tip); });
    r.addEventListener("blur", hideTip);
  });
}
const table = (head, rows) => `<table><thead><tr>${head.map((h, i) => `<th${i ? ' class="r"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="r num"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const unitFmt = (o) => (n) => o.unit === "%" ? fmt1(n) + " %" : o.unit === "kg" ? fmt(n) + " kg" : o.unit ? (o.dec ? fmt1(n) : fmtN(n)) + " " + o.unit : fmt(n);
const tickFmt = (o, t) => o.unit ? String(t).replace(".", ",") + " " + o.unit : fmt1(t);
const bar = (x0, y0, w, yb) => `M${x0},${yb} V${y0 + 4} Q${x0},${y0} ${x0 + 4},${y0} H${x0 + w - 4} Q${x0 + w},${y0} ${x0 + w},${y0 + 4} V${yb} Z`;

/* ----- Diagrammtypen -----
   forest: Zeilen {l, sub, es, lo?, hi?, pooled?}; opts {min, max, ticks, unit?, leftLab?, rightLab?}
   dots:   Zeilen {l, sub, v, open?, sym?}; opts {min, max, ticks, ref?, unit, openTo?}
   bars:   Kategorien {l, es}; opts {max, ticks, xlab, src, unit?, dec? (eine Nachkommastelle)}
   lineci: Kategorien {l, es?, lo?, hi?}; opts {max, ticks, xlab, src, unit?, min?}
   tiers:  Kategorien {l, v (null = kein Nutzen, 0 = bereits wirksam), txt}; opts {max, ticks, xlab, src}
   trend:  Punkte {y (Jahr), es, lo?, hi?, l, sub}; opts {min, max, ticks, ref?, ylab} – Schätzer im Zeitverlauf
   richtung: Zeilen {l, c: [{a: Pfeil, z: Farbklasse e0–e4/em, t: [Kurztext-Zeilen], tip}]}; opts {cols: [{t: [Titelzeilen], u?: Untertitel}], aria}
   paare:  Zeilen {l, sub, a: [Übung, %], b: [Übung, %], ns?}; opts {max, unit, aria} – direkter Vergleich zweier Übungen je Muskel
*/
const CHARTS = {
  trend(id, pts, o) {
    const W = 900, H = 300, l = 60, r = 30, t = 18, b = 44, ref = o.ref != null ? o.ref : 0;
    const ys = pts.map(p => p.y), y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
    const x = v => l + (v - y0) / (y1 - y0) * (W - l - r), y = v => t + (1 - (v - o.min) / (o.max - o.min)) * (H - t - b);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.ylab || "Schätzer")} im Zeitverlauf">`;
    o.ticks.forEach(v => { s += `<line class="${v === ref ? "zero" : "grid"}" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="muted num" x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${String(v).replace(".", ",")}</text>`; });
    [...new Set(ys)].forEach(v => { s += `<text class="muted num" x="${x(v)}" y="${H - b + 18}" text-anchor="middle">${v}</text>`; });
    s += `<text class="muted" x="${l}" y="${H - 6}">${o.ylab || ""}${o.ref === 1 ? " · unter 1 = Risiko gesenkt" : ""}</text>`;
    const srt = [...pts].sort((a, b) => a.y - b.y).map((p, i, a) => { const same = a.filter(q => q.y === p.y), k = same.indexOf(p); return { ...p, xy: p.y + (same.length > 1 ? (k - (same.length - 1) / 2) * 0.35 : 0) }; });
    s += `<polyline fill="none" stroke="var(--ink-3)" stroke-dasharray="4 4" points="${srt.map(p => `${x(p.xy)},${y(p.es)}`).join(" ")}"/>`;
    srt.forEach(p => {
      const tt = `<b>${p.l}</b><br>${p.sub}<br>${fmtN(p.es)}${p.lo != null ? ` [${fmtN(p.lo)}; ${fmtN(p.hi)}]` : " (kein Intervall berichtet)"}`;
      s += `<g class="row" tabindex="0" data-tip="${esc(tt)}">${p.lo != null ? `<line class="ci" x1="${x(p.xy)}" x2="${x(p.xy)}" y1="${y(p.lo)}" y2="${y(p.hi)}"/>` : ""}
        <circle class="mark" cx="${x(p.xy)}" cy="${y(p.es)}" r="7"/><text class="num" x="${x(p.xy) + 11}" y="${y(p.es) + 4}" style="font-size:11px">${fmtN(p.es)}</text></g>`;
    });
    mount(id, s + "</svg>", table(["Jahr · Quelle", "Schätzer", "Intervall"], srt.map(p => [`${p.y} · ${p.l} (${p.sub})`, fmtN(p.es), p.lo != null ? `${fmtN(p.lo)} bis ${fmtN(p.hi)}` : "nicht berichtet"])));
  },
  forest(id, rows, o) {
    const W = 900, labelW = 320, right = 40, rowH = 42, top = 10, H = top + rows.length * rowH + (o.leftLab ? 40 : 26);
    const x = v => labelW + (v - o.min) / (o.max - o.min) * (W - labelW - right), fv = unitFmt(o);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "Forest-Plot")}">`;
    const ref = o.ref != null ? o.ref : 0;
    o.ticks.forEach(t => { s += `<line class="${t === ref ? "zero" : "grid"}" x1="${x(t)}" x2="${x(t)}" y1="${top}" y2="${top + rows.length * rowH}"/><text class="muted num" x="${x(t)}" y="${top + rows.length * rowH + 16}" text-anchor="middle">${tickFmt(o, t)}</text>`; });
    if (o.leftLab) s += `<text class="muted" x="${x(ref) - 8}" y="${H - 4}" text-anchor="end">← ${o.leftLab}</text><text class="muted" x="${x(ref) + 8}" y="${H - 4}">${o.rightLab} →</text>`;
    rows.forEach((d, i) => {
      const cy = top + i * rowH + rowH / 2, ci = d.lo != null;
      const t = `<b>${d.l}</b><br>${d.sub || ""}<br>${o.unit ? "" : "ES "}${fv(d.es)}${ci ? ` [${fv(d.lo)}; ${fv(d.hi)}]` : " (kein Intervall berichtet)"}`;
      const lx = ci ? x(d.hi) + 8 : x(d.es) + 12;
      s += `<g class="row" tabindex="0" data-tip="${esc(t)}">
        <rect class="rowbg" x="0" y="${cy - rowH / 2 + 2}" width="${W}" height="${rowH - 4}" rx="6"/>
        <text x="8" y="${cy - 3}" style="font-weight:${d.pooled ? 700 : 500};fill:var(--ink)">${d.l}</text>
        <text class="muted" x="8" y="${cy + 12}" style="font-size:11px">${d.sub || ""}</text>
        ${ci ? `<line class="ci" x1="${x(d.lo)}" x2="${x(d.hi)}" y1="${cy}" y2="${cy}"/>` : ""}
        ${d.pooled ? `<path class="mark" d="M${x(d.es) - 9},${cy} L${x(d.es)},${cy - 7} L${x(d.es) + 9},${cy} L${x(d.es)},${cy + 7} Z"/>` : `<rect class="mark" x="${x(d.es) - 5}" y="${cy - 5}" width="10" height="10" rx="2"/>`}
        <text class="num" x="${lx}" y="${cy + 4}" style="font-size:11px">${fv(d.es)}</text></g>`;
    });
    mount(id, s + "</svg>", table(["Vergleich", o.unit ? `Wert (${o.unit})` : "ES", "Intervall"], rows.map(d => [`${d.l}${d.sub ? ` (${d.sub})` : ""}`, fmtN(d.es), d.lo != null ? `${fmtN(d.lo)} bis ${fmtN(d.hi)}` : "nicht berichtet"])));
  },
  dots(id, rows, o) {
    const W = 900, labelW = 320, right = 50, rowH = 40, top = 10, H = top + rows.length * rowH + 30;
    const x = v => labelW + (v - o.min) / (o.max - o.min) * (W - labelW - right), u = o.unit || "";
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Punktdiagramm">`;
    o.ticks.forEach(t => { s += `<line class="grid" x1="${x(t)}" x2="${x(t)}" y1="${top}" y2="${top + rows.length * rowH}"/><text class="muted num" x="${x(t)}" y="${top + rows.length * rowH + 16}" text-anchor="middle">${t} ${u.split(" ")[0]}</text>`; });
    if (o.ref != null) s += `<line class="zero" x1="${x(o.ref)}" x2="${x(o.ref)}" y1="${top}" y2="${top + rows.length * rowH}"/>`;
    rows.forEach((d, i) => {
      const cy = top + i * rowH + rowH / 2, end = o.openTo || o.max, pre = d.open ? (d.sym || "> ") : "";
      const t = `<b>${d.l}</b><br>${d.sub || ""}<br>${pre}${fmtN(d.v)} ${u}`;
      s += `<g class="row" tabindex="0" data-tip="${esc(t)}">
        <rect class="rowbg" x="0" y="${cy - rowH / 2 + 2}" width="${W}" height="${rowH - 4}" rx="6"/>
        <text x="8" y="${cy - 3}" style="font-weight:500;fill:var(--ink)">${d.l}</text>
        <text class="muted" x="8" y="${cy + 12}" style="font-size:11px">${d.sub || ""}</text>
        ${d.open ? `<line class="ci" x1="${x(d.v)}" x2="${x(end)}" y1="${cy}" y2="${cy}" stroke-dasharray="2 4"/>` : ""}
        <circle class="mark" cx="${x(d.v)}" cy="${cy}" r="7"/>
        <text class="num" x="${d.open ? x(end) + 8 : x(d.v) + 14}" y="${cy + 4}" style="font-size:11px">${pre}${fmtN(d.v)} ${u.split(" ")[0]}</text></g>`;
    });
    mount(id, s + "</svg>", table(["Gruppe / Quelle", u], rows.map(d => [`${d.l}${d.sub ? ` (${d.sub})` : ""}`, (d.open ? (d.sym || "> ") : "") + fmtN(d.v)])));
  },
  /* Dosis-Lineal: Bereiche zwischen Mindestdosis (med), Obergrenze des Nutzens (max), Zunahme der Nebenwirkungen (nw) und Sicherheitsgrenze (safe).
     Zeigt zugleich Kosten und Nutzen: grün = Nutzen, gelb = nur noch Kosten ohne Zusatznutzen, orange/rot = mehr Risiko. */
  dosis(id, marks, o) {
    const c = $(id), W = Math.round(Math.max(300, Math.min(760, (c && c.clientWidth) || 640))), H = 124, l = 10, r = 10, top = 36, h = 28, x = v => l + (v - o.min) / (o.max - o.min) * (W - l - r), fv = v => String(v).replace(".", ",") + (o.unit ? " " + o.unit : "");
    const Z = { med: ["e1", "wirksam"], max: ["em", "kein Zusatznutzen"], nw: ["e3", "mehr Nebenwirkungen"], safe: ["e4", "über der Sicherheitsgrenze"] };
    const ms = [...marks].sort((a, b) => a.w - b.w);
    const first = o.vor || (ms[0] && ms[0].art === "med" ? ["e0", "zu wenig für einen belegten Effekt"] : ["e1", "wirksam"]);
    const zones = [[o.min, first]].concat(ms.map(m => [m.w, m.zone || Z[m.art]]));
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Dosisbereiche">`;
    zones.forEach(([a, z], i) => { const b = i + 1 < zones.length ? zones[i + 1][0] : o.max, w = x(b) - x(a); if (w <= 0) return;
      s += `<g class="row" tabindex="0" data-tip="${esc(`<b>${z[1]}</b><br>${fv(a)} bis ${b === o.max && i + 1 === zones.length ? "darüber" : fv(b)}`)}"><rect x="${x(a)}" y="${top}" width="${w}" height="${h}" style="fill:var(--${z[0]})" rx="${i === 0 || i + 1 === zones.length ? 4 : 0}"/>${w > z[1].length * 6.2 + 8 ? `<text x="${x(a) + w / 2}" y="${top + h / 2 + 4}" text-anchor="middle" style="font-size:11.5px;fill:var(--${z[0]}-ink)">${z[1]}</text>` : ""}</g>`; });
    const last = { true: [], false: [] };
    ms.forEach((m, i) => {
      const up = i % 2 === 0, lab = fv(m.w), lw = lab.length * 7, anc = x(m.w) > W - lw / 2 - 4 ? "end" : x(m.w) < lw / 2 + 4 ? "start" : "middle";
      const x0 = anc === "end" ? x(m.w) - lw : anc === "start" ? x(m.w) : x(m.w) - lw / 2, row = last[up].some(e => x0 < e + 6) ? 1 : 0; last[up].push(x0 + lw);
      const ty = up ? top - 12 - row * 14 : top + h + 20 + row * 14;
      s += `<line x1="${x(m.w)}" x2="${x(m.w)}" y1="${up ? ty + 4 : top}" y2="${up ? top + h : ty - 13}" stroke="var(--ink)" stroke-width="2"/>
      <text x="${x(m.w)}" y="${ty}" text-anchor="${anc}" class="num" style="font-size:12px;font-weight:600;fill:var(--ink)"><title>${m.l}</title>${lab}</text>`; });
    (o.ticks || []).forEach(t => { s += `<text class="muted num" x="${x(t)}" y="${H - 4}" text-anchor="middle" style="font-size:11px">${String(t).replace(".", ",")}</text>`; });
    s += `</svg>`;
    mount(id, s, table(["Grenze", "Wert", "Bedeutung"], ms.map(m => [m.l, fv(m.w), (m.zone || Z[m.art])[1] + " ab hier"])));
  },
  bars(id, rows, o) {
    const W = 440, H = 270, l = 48, r = 14, t = 16, b = 46, mn = o.min || 0;
    const bw = Math.min(54, (W - l - r) / rows.length * 0.6), gap = (W - l - r - bw * rows.length) / rows.length, y = v => t + (1 - (v - mn) / (o.max - mn)) * (H - t - b), fv = unitFmt(o);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Säulendiagramm">`;
    o.ticks.forEach(v => { s += `<line class="grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="muted num" x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${tickFmt(o, v)}</text>`; });
    rows.forEach((d, i) => {
      const x0 = l + gap / 2 + i * (bw + gap), y0 = y(d.es);
      const tt = `<b>${d.l}</b><br>${fv(d.es)}${d.lo != null ? ` [${fv(d.lo)}; ${fv(d.hi)}]` : ""}<br>${d.sub || o.src || ""}`;
      s += `<g class="row" tabindex="0" data-tip="${esc(tt)}"><rect class="hit" x="${x0 - gap / 2}" y="${t}" width="${bw + gap}" height="${H - t - b}"/>
        <path class="mark" d="${bar(x0, y0, bw, y(Math.max(mn, 0)))}"/>
        ${d.lo != null ? `<line class="ci" x1="${x0 + bw / 2}" x2="${x0 + bw / 2}" y1="${y(d.lo)}" y2="${y(d.hi)}" style="stroke:var(--ink-2)"/>` : ""}
        <text class="num" x="${x0 + bw / 2}" y="${(d.hi != null ? y(d.hi) : y0) - 6}" text-anchor="middle" style="fill:var(--ink);font-size:11px">${fv(d.es)}</text>
        <text x="${x0 + bw / 2}" y="${H - b + 18}" text-anchor="middle" style="font-size:11px">${d.l}</text></g>`;
    });
    s += `<text class="muted" x="${l + (W - l - r) / 2}" y="${H - 6}" text-anchor="middle">${o.xlab || ""}</text></svg>`;
    mount(id, s, table(["Kategorie", o.unit || "Wert", "Intervall"], rows.map(d => [d.l, fmtN(d.es), d.lo != null ? `${fmtN(d.lo)} bis ${fmtN(d.hi)}` : "–"])));
  },
  lineci(id, rows, o) {
    const W = 440, H = 270, l = 48, r = 14, t = 16, b = 46, mn = o.min || 0;
    const step = (W - l - r) / rows.length, xc = i => l + step * (i + 0.5), y = v => t + (1 - (v - mn) / (o.max - mn)) * (H - t - b), fv = unitFmt(o);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Dosis-Wirkungs-Diagramm">`;
    o.ticks.forEach(v => { s += `<line class="grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="muted num" x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${tickFmt(o, v)}</text>`; });
    const pts = rows.map((d, i) => d.es != null ? `${xc(i)},${y(d.es)}` : null).filter(Boolean);
    s += `<polyline points="${pts.join(" ")}" fill="none" stroke="var(--series-1)" stroke-width="2" stroke-opacity=".5"/>`;
    rows.forEach((d, i) => {
      if (d.es == null) { s += `<text class="muted" x="${xc(i)}" y="${H - b + 18}" text-anchor="middle" style="font-size:11px">${d.l}</text><text class="muted" x="${xc(i)}" y="${y((o.max + mn) / 2)}" text-anchor="middle" style="font-size:11px">kein Wert</text>`; return; }
      const tt = `<b>${d.l}</b><br>${fv(d.es)}${d.lo != null ? ` [${fv(d.lo)}; ${fv(d.hi)}]` : ""}<br>${d.sub || o.src || ""}`;
      s += `<g class="row" tabindex="0" data-tip="${esc(tt)}"><rect class="hit" x="${xc(i) - step / 2}" y="${t}" width="${step}" height="${H - t - b}"/>
        ${d.lo != null ? `<line class="ci" x1="${xc(i)}" x2="${xc(i)}" y1="${y(d.lo)}" y2="${y(d.hi)}"/>` : ""}
        <circle class="mark" cx="${xc(i)}" cy="${y(d.es)}" r="7"/>
        <text class="num" x="${xc(i) + 12}" y="${y(d.es) + 4}" style="font-size:11px">${fv(d.es)}</text>
        <text x="${xc(i)}" y="${H - b + 18}" text-anchor="middle" style="font-size:11px">${d.l}</text></g>`;
    });
    s += `<text class="muted" x="${l + (W - l - r) / 2}" y="${H - 6}" text-anchor="middle">${o.xlab || ""}</text></svg>`;
    mount(id, s, table(["Kategorie", o.unit || "Wert", "Intervall"], rows.filter(d => d.es != null).map(d => [d.l, fmtN(d.es), d.lo != null ? `${fmtN(d.lo)} bis ${fmtN(d.hi)}` : "–"])));
  },
  /* Richtungstabelle: Zeilen = Zielgrößen, Spalten = Zustände; jede Zelle mit Pfeil, Kurztext, Farbe (z) und Tooltip mit Beleg */
  richtung(id, rows, o) {
    const W = 360, lw = 74, hh = 50, rh = 66, cw = (W - lw) / o.cols.length, H = hh + rh * rows.length + 4, kopf = c => c.t.concat(c.u ? [c.u] : []).join(" ");
    let s = `<svg class="richtung" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "Richtung der Veränderung")}">`;
    o.cols.forEach((c, j) => { const x = lw + cw * j + cw / 2, y0 = hh - 8 - (c.t.length - 1) * 12 - (c.u ? 11 : 0);
      c.t.forEach((z, k) => { s += `<text x="${x}" y="${y0 + k * 12}" text-anchor="middle" style="font-size:10.5px;font-weight:700;fill:var(--ink)">${z}</text>`; });
      if (c.u) s += `<text x="${x}" y="${y0 + c.t.length * 12 - 1}" text-anchor="middle" style="font-size:9px;fill:var(--ink-3)">${c.u}</text>`; });
    rows.forEach((r, i) => {
      const y0 = hh + rh * i;
      s += `<text x="0" y="${y0 + rh / 2 + 4}" style="font-size:10.5px;font-weight:700;fill:var(--ink)">${r.l}</text>`;
      r.c.forEach((c, j) => {
        const x0 = lw + cw * j + 2, w = cw - 4, h = rh - 4;
        s += `<g class="row" tabindex="0" data-tip="${esc(`<b>${r.l} · ${kopf(o.cols[j])}</b><br>${c.tip}`)}"><rect x="${x0}" y="${y0 + 2}" width="${w}" height="${h}" rx="6" style="fill:var(--${c.z})"/>
          <text x="${x0 + w / 2}" y="${y0 + 19}" text-anchor="middle" style="font-size:14px;font-weight:700;fill:var(--${c.z}-ink)">${c.a}</text>
          ${c.t.map((t, k) => `<text x="${x0 + w / 2}" y="${y0 + 33 + k * 11}" text-anchor="middle" style="font-size:9.5px;fill:var(--${c.z}-ink)">${t}</text>`).join("")}</g>`;
      });
    });
    s += `</svg>`;
    mount(id, s, table(["Zielgröße"].concat(o.cols.map(kopf)), rows.map(r => [r.l].concat(r.c.map(c => `${c.a} ${c.t.join(" ")}`)))));
  },
  /* Paarvergleich: je Muskel zwei Übungen als waagerechte Balken; die stärkere Zunahme farbig, bei ns beide grau */
  paare(id, rows, o) {
    const W = 360, lw = 132, rh = 52, hh = 6, x0 = lw + 2, xm = W - 34, H = hh + rh * rows.length, x = v => x0 + Math.max(0, v) / o.max * (xm - x0), u = o.unit || "%";
    const zahl = v => `${v > 0 ? "+" : ""}${fmt1(v)} ${u}`;
    let s = `<svg class="paare" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "Vergleich zweier Übungen je Muskel")}">`;
    rows.forEach((r, i) => {
      const y0 = hh + rh * i, hoch = r.ns ? -1 : r.a[1] >= r.b[1] ? 0 : 1;
      const tt = `<b>${r.l}</b><br>${r.a[0]}: ${zahl(r.a[1])}<br>${r.b[0]}: ${zahl(r.b[1])}${r.ns ? "<br>kein gesicherter Unterschied" : ""}<br>${r.sub}`;
      s += `<g class="row" tabindex="0" data-tip="${esc(tt)}"><rect class="hit" x="0" y="${y0}" width="${W}" height="${rh}"/>
        <text x="0" y="${y0 + 11}" style="font-size:10.5px;font-weight:700;fill:var(--ink)">${r.l}${r.ns ? ' <tspan style="font-weight:400;fill:var(--ink-3)">· kein gesicherter Unterschied</tspan>' : ""}</text>`;
      [r.a, r.b].forEach((e, k) => { const yb = y0 + 17 + k * 15;
        s += `<text x="${lw - 4}" y="${yb + 9}" text-anchor="end" style="font-size:9.5px;fill:var(--ink-2)">${e[0]}</text>
          <rect x="${x0}" y="${yb}" width="${Math.max(2, x(e[1]) - x0)}" height="11" rx="3" style="fill:${k === hoch ? "var(--series-1)" : "var(--ink-3)"};fill-opacity:${k === hoch ? 1 : .35}"/>
          <text class="num" x="${Math.max(2, x(e[1]) - x0) + x0 + 4}" y="${yb + 9}" style="font-size:9.5px;fill:var(--ink)">${zahl(e[1])}</text>`; });
      s += `</g>`;
    });
    s += `</svg>`;
    mount(id, s, table(["Muskel", "Übung A", "Übung B", "Beleg"], rows.map(r => [r.l, `${r.a[0]}: ${zahl(r.a[1])}`, `${r.b[0]}: ${zahl(r.b[1])}`, r.sub + (r.ns ? " (kein gesicherter Unterschied)" : "")])));
  },
  tiers(id, rows, o) {
    const W = 440, H = 270, l = 44, r = 14, t = 14, b = 46;
    const step = (W - l - r) / rows.length, bw = 54, y = v => t + (1 - v / o.max) * (H - t - b);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Abnehmender Ertrag">`;
    o.ticks.forEach(v => { s += `<line class="grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="muted num" x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`; });
    rows.forEach((d, i) => {
      const x0 = l + step * i + (step - bw) / 2, cx = x0 + bw / 2;
      const tt = `<b>${d.l}</b><br>${d.v === null ? "kein sicherer Zusatznutzen" : d.v === 0 ? "bereits wirksam" : "nötig: " + d.txt}<br>${o.src || ""}`;
      let m;
      if (d.v === null) m = `<rect x="${x0}" y="${y(o.max)}" width="${bw}" height="${y(0) - y(o.max)}" rx="4" fill="none" stroke="var(--series-1)" stroke-width="2" stroke-dasharray="5 4"/><text x="${cx}" y="${y(o.max * 0.6)}" text-anchor="middle" style="font-size:11px">kein</text><text x="${cx}" y="${y(o.max * 0.6) + 14}" text-anchor="middle" style="font-size:11px">sicherer</text><text x="${cx}" y="${y(o.max * 0.6) + 28}" text-anchor="middle" style="font-size:11px">Nutzen</text>`;
      else if (d.v === 0) m = `<line x1="${x0}" x2="${x0 + bw}" y1="${y(0)}" y2="${y(0)}" stroke="var(--series-1)" stroke-width="3" stroke-linecap="round"/><text x="${cx}" y="${y(0) - 26}" text-anchor="middle" style="font-size:11px">bereits</text><text x="${cx}" y="${y(0) - 12}" text-anchor="middle" style="font-size:11px">wirksam</text>`;
      else m = `<path class="mark" d="${bar(x0, y(d.v), bw, y(0))}"/><text class="num" x="${cx}" y="${y(d.v) - 6}" text-anchor="middle" style="fill:var(--ink)">${d.txt}</text>`;
      s += `<g class="row" tabindex="0" data-tip="${esc(tt)}"><rect class="hit" x="${l + step * i}" y="${t}" width="${step}" height="${H - t - b}"/>${m}<text x="${cx}" y="${H - b + 18}" text-anchor="middle">${d.l}</text></g>`;
    });
    s += `<text class="muted" x="${l + (W - l - r) / 2}" y="${H - 6}" text-anchor="middle">${o.xlab || ""}</text></svg>`;
    mount(id, s, table(["Stufe", "Wert"], rows.map(d => [d.l, d.v === null ? "kein sicherer Zusatznutzen" : d.v === 0 ? "bereits wirksam" : d.txt])));
  }
};
/* App und Offline-Modus, nur auf GitHub Pages (die claude.ai-Fassung unterstützt keinen Service Worker) */
