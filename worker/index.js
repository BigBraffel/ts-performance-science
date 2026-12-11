/* TS Performance Science – Sync- und Erinnerungs-Server (Cloudflare Worker, kostenloser Tarif)
   - /daten: verschlüsselter Datenblock je Sync-Schlüssel (der Server kann ihn nicht lesen)
   - /push, /timer, /meldung: Push-Erinnerungen (Supplemente, Trainingstag, Einnahme vor dem Training, Pausenende)
   - jede Minute (Cron): fällige Erinnerungen senden; Web Push ohne Nutzlast, der Service Worker holt den Text über /meldung
   KV-Schlüssel: d:<h> Daten · p:<h> Push-Einstellungen · t:<h> laufende Pause · m:<h> letzte Meldung · idx Liste aller h · vapid Schlüsselpaar */
const ERLAUBT = ["https://bigbraffel.github.io"];
const SUB = "https://bigbraffel.github.io/ts-performance-science/";
const MAX = 2_000_000;

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const txt = (s) => new TextEncoder().encode(s);

function cors(req) {
  const o = req.headers.get("Origin") || "";
  const ok = ERLAUBT.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  return ok ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Methods": "GET, PUT, POST, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-Sync", "Access-Control-Max-Age": "86400", Vary: "Origin" } : {};
}
const antwort = (req, body, status = 200) => new Response(body === null ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req) } });

async function nutzer(req) {
  const k = req.headers.get("X-Sync") || "";
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(k)) return null;
  return hex(await crypto.subtle.digest("SHA-256", txt(k))).slice(0, 32);
}
async function idxAendern(env, h, rein) {
  const idx = (await env.KV.get("idx", "json")) || [];
  const neu = rein ? [...new Set([...idx, h])] : idx.filter((x) => x !== h);
  if (neu.length !== idx.length) await env.KV.put("idx", JSON.stringify(neu));
}

async function vapid(env) {
  let v = await env.KV.get("vapid", "json");
  if (v) return v;
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  v = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)) };
  await env.KV.put("vapid", JSON.stringify(v));
  return v;
}
async function pushSenden(env, sub) {
  const v = await vapid(env), aud = new URL(sub.endpoint).origin;
  const kopf = b64u(txt(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const last = b64u(txt(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUB })));
  const key = await crypto.subtle.importKey("jwk", v.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, txt(`${kopf}.${last}`));
  return fetch(sub.endpoint, { method: "POST", headers: { TTL: "600", Urgency: "high", Authorization: `vapid t=${kopf}.${last}.${b64u(sig)}, k=${v.pub}`, "Content-Length": "0" } });
}
async function melden(env, h, p, m) {
  await env.KV.put(`m:${h}`, JSON.stringify(m), { expirationTtl: 86400 });
  const r = await pushSenden(env, p.sub);
  if (r.status === 404 || r.status === 410) { await env.KV.delete(`p:${h}`); await idxAendern(env, h, false); return false; }
  return r.ok ? true : r.status;
}

/* Ortszeit des Geräts: Datum, Minuten seit Mitternacht, Wochentag (0 = Montag) */
function ortszeit(tz) {
  const t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz || "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { tag: `${t.year}-${t.month}-${t.day}`, min: +t.hour * 60 + +t.minute, wt: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(t.weekday) };
}
const minuten = (z) => { const [h, m] = String(z || "08:00").split(":").map(Number); return h * 60 + m; };

async function takt(env) {
  const idx = (await env.KV.get("idx", "json")) || [];
  for (const h of idx) {
    const p = await env.KV.get(`p:${h}`, "json");
    if (!p || !p.sub) continue;
    const o = ortszeit(p.tz); let geaendert = false;
    if (p.supp && p.supp.an && p.supp.genommen !== o.tag && p.supp.gemeldet !== o.tag && o.min >= minuten(p.supp.zeit)) {
      p.supp.gemeldet = o.tag; geaendert = true;
      if (!(await melden(env, h, p, { titel: "Zeit für deine Supplemente", text: "Tippe hier, um sie als genommen abzuhaken.", url: "#stack", tag: "stack-erinnerung" }))) continue;
    }
    if (p.training && p.training.an && p.training.tage && p.training.tage[o.wt] && p.training.gemeldet !== o.tag && o.min >= minuten(p.training.zeit)) {
      p.training.gemeldet = o.tag; geaendert = true;
      if (!(await melden(env, h, p, { titel: "Heute ist Trainingstag", text: "Dein Wochenplan für heute wartet.", url: "#training", tag: "training-erinnerung" }))) continue;
    }
    /* Vorher-Erinnerungen (z. B. Koffein vor einer Einheit mit Uhrzeit); höchstens 2 h nach dem Zeitpunkt nachgeholt */
    for (const [i, v] of (p.vor || []).entries()) {
      const g = (p.vorG = p.vorG && p.vorG.tag === o.tag ? p.vorG : { tag: o.tag, n: [] });
      if (v.wt !== o.wt || o.min < v.min || o.min > v.min + 120 || g.n.includes(i)) continue;
      g.n.push(i); geaendert = true;
      await melden(env, h, p, { titel: v.titel, text: v.text, url: "#coach", tag: `vor-${i}` });
    }
    if (geaendert) await env.KV.put(`p:${h}`, JSON.stringify(p));
    if (p.timer) {
      const t = await env.KV.get(`t:${h}`, "json");
      if (t && t.ende <= Date.now() + 20000) { await env.KV.delete(`t:${h}`); await melden(env, h, p, { titel: "Pause vorbei", text: "Weiter mit dem nächsten Satz.", url: "#training", tag: "pause" }); }
    }
  }
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
    const pfad = new URL(req.url).pathname;
    if (pfad === "/vapid") return antwort(req, { key: (await vapid(env)).pub });
    if (pfad === "/") return antwort(req, { dienst: "TS Performance Science Sync", ok: true });
    const h = await nutzer(req);
    if (!h) return antwort(req, { fehler: "Sync-Schlüssel fehlt oder ist ungültig" }, 401);
    const body = async () => { const t = await req.text(); if (t.length > MAX) throw new Error("zu groß"); return JSON.parse(t || "{}"); };
    try {
      if (pfad === "/daten" && req.method === "GET") { const d = await env.KV.get(`d:${h}`, "json"); return d ? antwort(req, d) : antwort(req, { fehler: "keine Daten" }, 404); }
      if (pfad === "/daten" && req.method === "PUT") {
        const b = await body();
        if (typeof b.blob !== "string" || typeof b.stand !== "number") return antwort(req, { fehler: "Format" }, 400);
        await env.KV.put(`d:${h}`, JSON.stringify({ blob: b.blob, stand: b.stand }));
        return antwort(req, { ok: true });
      }
      if (pfad === "/push" && req.method === "PUT") {
        const b = await body(), alt = (await env.KV.get(`p:${h}`, "json")) || {};
        if (!b.sub || !/^https:\/\//.test(b.sub.endpoint || "")) return antwort(req, { fehler: "Abo fehlt" }, 400);
        const p = { sub: b.sub, tz: String(b.tz || "Europe/Berlin").slice(0, 60), timer: !!b.timer,
          supp: b.supp ? { an: !!b.supp.an, zeit: String(b.supp.zeit || "08:00").slice(0, 5), genommen: String(b.supp.genommen || "").slice(0, 10), gemeldet: (alt.supp || {}).gemeldet || "" } : null,
          training: b.training ? { an: !!b.training.an, zeit: String(b.training.zeit || "07:00").slice(0, 5), tage: (b.training.tage || []).slice(0, 7).map(Boolean), gemeldet: (alt.training || {}).gemeldet || "" } : null,
          vor: (Array.isArray(b.vor) ? b.vor : []).slice(0, 14).map((v) => ({ wt: Math.min(6, Math.max(0, v.wt | 0)), min: Math.min(1439, Math.max(0, v.min | 0)), titel: String(v.titel || "").slice(0, 80), text: String(v.text || "").slice(0, 160) })),
          vorG: alt.vorG || {} };
        await env.KV.put(`p:${h}`, JSON.stringify(p)); await idxAendern(env, h, true);
        return antwort(req, { ok: true });
      }
      if (pfad === "/push" && req.method === "DELETE") { await env.KV.delete(`p:${h}`); await env.KV.delete(`t:${h}`); await idxAendern(env, h, false); return antwort(req, { ok: true }); }
      if (pfad === "/timer" && req.method === "POST") { const b = await body(); await env.KV.put(`t:${h}`, JSON.stringify({ ende: +b.ende || 0 }), { expirationTtl: 3600 }); return antwort(req, { ok: true }); }
      if (pfad === "/timer" && req.method === "DELETE") { await env.KV.delete(`t:${h}`); return antwort(req, { ok: true }); }
      if (pfad === "/meldung") return antwort(req, (await env.KV.get(`m:${h}`, "json")) || { titel: "TS Performance Science", text: "", url: "./" });
      if (pfad === "/test" && req.method === "POST") {
        const p = await env.KV.get(`p:${h}`, "json"); if (!p) return antwort(req, { fehler: "Push nicht eingerichtet" }, 404);
        const ok = await melden(env, h, p, { titel: "Test", text: "Benachrichtigungen funktionieren.", url: "#sync", tag: "test" });
        return antwort(req, ok === true ? { ok: true } : { ok: false, status: ok });
      }
    } catch (e) { return antwort(req, { fehler: "Anfrage fehlerhaft" }, 400); }
    return antwort(req, { fehler: "unbekannt" }, 404);
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(takt(env)); },
};
