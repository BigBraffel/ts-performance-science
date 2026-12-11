/* Online-Sicherung und Push-Erinnerungen über den eigenen Sync-Server (worker/, Cloudflare).
   Daten (Trainingsplan, Tagebuch, Stack, Erinnerung) werden im Browser mit einem Passwort verschlüsselt (PBKDF2 + AES-GCM);
   der Server sieht nur unlesbaren Text. Für Erinnerungen kennt er nur Uhrzeiten, Wochentage mit Training, die Texte der Vorher-Erinnerungen und das Push-Abo. */
const SY_KEY = "fs-sync", SY_DATEN = ["fs-training", "fs-stack", "fs-erinnerung"];
function syGet() { try { return Object.assign({ key: "", lokal: 0, remote: 0, zuletzt: 0, push: false, timer: true, supp: true, training: false, vor: false, tzeit: "07:00", pushStand: "" }, JSON.parse(localStorage.getItem(SY_KEY) || "{}")); } catch (e) { return { key: "" }; } }
function sySet(s) { try { localStorage.setItem(SY_KEY, JSON.stringify(s)); } catch (e) {} }
let syApi = null;
async function syApiUrl() {
  if (syApi !== null) return syApi;
  try { syApi = (await (await fetch("data/sync.json", { cache: "no-cache" })).json()).api || ""; } catch (e) { syApi = ""; }
  return syApi;
}
const syB64 = (u8) => btoa(String.fromCharCode(...u8));
const syUnB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/* Schlüssel aus dem Passwort ableiten und nicht exportierbar in IndexedDB ablegen (das Passwort selbst wird nie gespeichert) */
function syIdb(mode, fn) {
  return new Promise((ok, err) => {
    const r = indexedDB.open("fs-sync", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("k");
    r.onerror = () => err(r.error);
    r.onsuccess = () => { const tx = r.result.transaction("k", mode), q = fn(tx.objectStore("k")); tx.oncomplete = () => ok(q && q.result); tx.onerror = () => err(tx.error); };
  });
}
async function syAbleiten(pass, key) {
  const basis = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: new TextEncoder().encode("ts-performance-science:" + key), iterations: 310000, hash: "SHA-256" }, basis, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
const syCrypt = () => syIdb("readonly", (s) => s.get("aes"));
async function syVerschluesseln(obj) {
  const k = await syCrypt(), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(JSON.stringify(obj))));
  const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12); return syB64(all);
}
async function syEntschluesseln(blob, k) {
  const all = syUnB64(blob);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, k || await syCrypt(), all.slice(12))));
}
async function syAnfrage(pfad, opt = {}) {
  const api = await syApiUrl(), s = syGet();
  const r = await fetch(api + pfad, { ...opt, headers: { "Content-Type": "application/json", "X-Sync": s.key, ...(opt.headers || {}) } });
  if (!r.ok && r.status !== 404) throw new Error("Server antwortet mit " + r.status);
  return r.status === 404 ? null : r.json();
}

/* ----- Datenabgleich: zuletzt geändert gewinnt (ein Nutzer, meist ein Gerät gleichzeitig) ----- */
function syPaket() { const o = {}; SY_DATEN.forEach((k) => { o[k] = localStorage.getItem(k); }); return o; }
function syAnwenden(o) {
  SY_DATEN.forEach((k) => { try { if (o[k] === null || o[k] === undefined) localStorage.removeItem(k); else localStorage.setItem(k, o[k]); } catch (e) {} });
  /* Zustand der Seiten neu einlesen */
  try { TR = trLaden(); } catch (e) {}
  try { stack = JSON.parse(localStorage.getItem("fs-stack") || "[]"); } catch (e) {}
}
let syTimer = null, syLaeuft = false;
/* Von den Speicherstellen aufgerufen: Änderung merken und gebündelt hochladen */
function syncMerken() {
  const s = syGet(); if (!s.key) return;
  s.lokal = Date.now(); sySet(s);
  clearTimeout(syTimer); syTimer = setTimeout(() => syAbgleich(), 20000);
}
async function syAbgleich() {
  const s = syGet(); if (!s.key || syLaeuft || !navigator.onLine) return;
  syLaeuft = true;
  try {
    const r = await syAnfrage("/daten");
    if (r && r.stand > s.lokal) { syAnwenden(await syEntschluesseln(r.blob)); s.lokal = r.stand; s.remote = r.stand; if (location.hash.match(/training|stack|sync/)) load(); }
    else if (!r || s.lokal > (r ? r.stand : 0)) { const stand = s.lokal || Date.now(); await syAnfrage("/daten", { method: "PUT", body: JSON.stringify({ blob: await syVerschluesseln(syPaket()), stand }) }); s.lokal = stand; s.remote = stand; }
    s.zuletzt = Date.now(); s.fehler = ""; sySet(s);
    await syPushAbgleich();
  } catch (e) { const t = syGet(); t.fehler = String(e.message || e).slice(0, 120); sySet(t); }
  syLaeuft = false;
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syAbgleich(); else if (syTimer) { clearTimeout(syTimer); syTimer = null; syAbgleich(); } });
setTimeout(() => syAbgleich(), 2500);

/* ----- Push ----- */
const syTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin"; } catch (e) { return "Europe/Berlin"; } };
async function syAbo(neu) {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub && neu) {
    const v = await syAnfrage("/vapid");
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(v.key.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((v.key.length + 3) % 4)), (c) => c.charCodeAt(0)) });
  }
  return sub;
}
/* Für den Service Worker: Server-Adresse und Schlüssel, damit er beim Push den Meldungstext holen kann */
async function sySwInfo() { const s = syGet(); try { await (await caches.open("fs-einstellungen")).put("einstellungen/sync.json", new Response(JSON.stringify({ api: await syApiUrl(), key: s.key }))); } catch (e) {} }
async function syPushAbgleich(force) {
  const s = syGet(); if (!s.key || !s.push) return;
  const sub = await syAbo(false); if (!sub) return;
  let eri = {}; try { eri = JSON.parse(localStorage.getItem("fs-erinnerung") || "{}"); } catch (e) {}
  const tage = (typeof trPlan === "function" ? trPlan().tage : []).map((t) => t.length > 0);
  const nutz = { sub: sub.toJSON(), tz: syTz(), timer: !!s.timer, supp: { an: !!s.supp, zeit: eri.zeit || "08:00", genommen: eri.genommen || "" }, training: { an: !!s.training, zeit: s.tzeit || "07:00", tage }, vor: s.vor && typeof coVorherListe === "function" ? coVorherListe() : [] };
  const z = JSON.stringify(nutz); if (!force && z === s.pushStand) return;
  await syAnfrage("/push", { method: "PUT", body: z }); s.pushStand = z; sySet(s);
}
/* Pause im Hintergrund: Ende an den Server melden, beim Zurückkehren wieder löschen */
let syTimerGemeldet = false;
document.addEventListener("visibilitychange", () => {
  const s = syGet(); if (!s.key || !s.push || !s.timer) return;
  if (document.visibilityState === "hidden" && typeof trTimer !== "undefined" && trTimer && trTimer.ende > Date.now() + 15000) { syTimerGemeldet = true; syAnfrage("/timer", { method: "POST", body: JSON.stringify({ ende: trTimer.ende }), keepalive: true }).catch(() => {}); }
  else if (document.visibilityState === "visible" && syTimerGemeldet) { syTimerGemeldet = false; syAnfrage("/timer", { method: "DELETE" }).catch(() => {}); }
});

/* ----- Seite „Sync und Benachrichtigungen“ ----- */
let syMeldung = "";
async function renderSync() {
  page("Online-Sicherung");
  const api = await syApiUrl(), s = syGet(), push = "PushManager" in window && "serviceWorker" in navigator;
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !(matchMedia("(display-mode: standalone)").matches || navigator.standalone);
  const datum = (t) => t ? new Date(t).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) : "noch nie";
  $("main").innerHTML = `<section class="tr sy">${trReiter("sync")}<h1>Online-Sicherung und Erinnerungen</h1>
    <p class="lead">Trainingsplan, Tagebuch, Stack und Erinnerung werden verschlüsselt auf deinem eigenen Server gesichert und zwischen deinen Geräten abgeglichen. Lesen kann sie nur, wer Sync-Schlüssel <b>und</b> Passwort kennt – auch der Server nicht. Details im <a href="#datenschutz">Datenschutzhinweis</a>.</p>
    ${syMeldung ? `<div class="card tr-offen" role="status"><span>${syMeldung}</span></div>` : ""}
    ${!api ? `<div class="card"><p>Der Sync-Server ist noch nicht eingerichtet.</p></div>` : !s.key ? `
    <div class="card tr-kopf"><h2>Neu einrichten</h2>
      <p class="cap">Wähle ein Passwort mit mindestens 10 Zeichen. <b>Wichtig:</b> Ohne Passwort lassen sich die Online-Daten nicht wiederherstellen – niemand kann es zurücksetzen.</p>
      <div class="tr-felder"><label>Passwort<input type="password" id="sy-p1" autocomplete="new-password" minlength="10"></label><label>Wiederholen<input type="password" id="sy-p2" autocomplete="new-password"></label></div>
      <div class="tr-knoepfe"><button type="button" class="btn-primary" data-sy="neu">Sicherung einrichten</button></div></div>
    <div class="card tr-kopf"><h2>Mit bestehender Sicherung verbinden</h2>
      <p class="cap">Für ein zweites Gerät: Sync-Schlüssel und Passwort vom ersten Gerät eingeben. Die Daten der Sicherung ersetzen dann die auf diesem Gerät.</p>
      <div class="tr-felder"><label>Sync-Schlüssel<input type="text" id="sy-k" autocomplete="off" spellcheck="false"></label><label>Passwort<input type="password" id="sy-p3" autocomplete="current-password"></label></div>
      <div class="tr-knoepfe"><button type="button" class="btn-line" data-sy="verbinden">Verbinden</button></div></div>` : `
    <div class="card tr-kopf"><h2>Sicherung aktiv</h2>
      <p>Zuletzt abgeglichen: <b>${datum(s.zuletzt)}</b>${s.fehler ? ` · <span class="sy-fehler">Fehler: ${esc(s.fehler)}</span>` : ""}</p>
      <label>Sync-Schlüssel (für weitere Geräte, zusammen mit dem Passwort)<input type="text" id="sy-zeige" readonly value="${esc(s.key)}" spellcheck="false"></label>
      <div class="tr-knoepfe"><button type="button" class="btn-primary" data-sy="jetzt">Jetzt abgleichen</button><button type="button" class="btn-line" data-sy="kopieren">Schlüssel kopieren</button><button type="button" class="tr-x" data-sy="abmelden">${syAbmelden ? "Wirklich abmelden? Nochmal tippen" : "Auf diesem Gerät abmelden"}</button></div>
      <p class="cap">Abmelden entfernt nur die Verbindung auf diesem Gerät; deine Daten hier und online bleiben erhalten.</p></div>
    <h2>Push-Benachrichtigungen</h2>
    <div class="card tr-kopf">
      ${!push ? `<p>Dieser Browser unterstützt keine Push-Benachrichtigungen.</p>` : ios ? `<p>Auf dem iPhone funktionieren Push-Benachrichtigungen nur, wenn die App über „Teilen → Zum Home-Bildschirm“ installiert ist. Öffne sie danach vom Home-Bildschirm.</p>` : `
      <div class="tr-knoepfe"><button type="button" class="${s.push ? "btn-line" : "btn-primary"}" data-sy="push">${s.push ? "Push auf diesem Gerät ausschalten" : "🔔 Push auf diesem Gerät einschalten"}</button>${s.push ? `<button type="button" class="btn-line" data-sy="test">Test senden</button>` : ""}</div>
      ${s.push ? `<label class="eri-check"><input type="checkbox" data-syopt="supp"${s.supp ? " checked" : ""}> Supplement-Erinnerung (Uhrzeit wie im <a href="#stack">Supplement-Stack</a>)</label>
      <label class="eri-check"><input type="checkbox" data-syopt="training"${s.training ? " checked" : ""}> Trainingstag-Erinnerung an Tagen mit Einheit im Wochenplan</label>
      <label>Uhrzeit Trainingstag-Erinnerung<input type="time" id="sy-tzeit" value="${esc(s.tzeit)}"></label>
      <label class="eri-check"><input type="checkbox" data-syopt="vor"${s.vor ? " checked" : ""}> Erinnerung vor dem Training: Supplemente aus dem Stack (z. B. Koffein) zur passenden Zeit vor Einheiten mit Uhrzeit</label>
      <label class="eri-check"><input type="checkbox" data-syopt="timer"${s.timer ? " checked" : ""}> Pausenende melden, wenn die App im Hintergrund ist</label>
      <p class="cap">Der Server prüft jede Minute; Erinnerungen und Pausenende können daher bis zu etwa einer Minute später kommen.</p>` : ""}`}
    </div>`}
  </section>`;
  syMeldung = "";
}
let syAbmelden = false;
document.addEventListener("click", async (ev) => {
  const b = ev.target.closest("[data-sy]"); if (!b) return;
  const a = b.dataset.sy, s = syGet();
  if (a !== "abmelden") syAbmelden = false;
  b.disabled = true; if (["push", "test", "neu", "verbinden", "jetzt"].includes(a)) b.textContent = "Bitte warten …";
  try {
    if (a === "neu") {
      const p1 = $("sy-p1").value, p2 = $("sy-p2").value;
      if (p1.length < 10) { syMeldung = "Das Passwort braucht mindestens 10 Zeichen."; { await renderSync(); document.querySelector(".sy .tr-offen")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } }
      if (p1 !== p2) { syMeldung = "Die Passwörter stimmen nicht überein."; { await renderSync(); document.querySelector(".sy .tr-offen")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } }
      const key = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      const k = await syAbleiten(p1, key); await syIdb("readwrite", (st) => st.put(k, "aes"));
      Object.assign(s, { key, lokal: Date.now() }); sySet(s); await sySwInfo(); await syAbgleich();
      syMeldung = "Sicherung eingerichtet. Notiere dir Passwort und Sync-Schlüssel an einem sicheren Ort.";
    } else if (a === "verbinden") {
      const key = $("sy-k").value.trim(), pass = $("sy-p3").value;
      if (!/^[A-Za-z0-9_-]{32,64}$/.test(key)) { syMeldung = "Der Sync-Schlüssel hat nicht das richtige Format."; { await renderSync(); document.querySelector(".sy .tr-offen")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } }
      const k = await syAbleiten(pass, key);
      Object.assign(s, { key }); sySet(s);
      const r = await syAnfrage("/daten");
      if (!r) { s.key = ""; sySet(s); syMeldung = "Zu diesem Schlüssel gibt es keine Sicherung."; { await renderSync(); document.querySelector(".sy .tr-offen")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } }
      let daten; try { daten = await syEntschluesseln(r.blob, k); } catch (e) { s.key = ""; sySet(s); syMeldung = "Passwort oder Sync-Schlüssel ist falsch."; { await renderSync(); document.querySelector(".sy .tr-offen")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } }
      await syIdb("readwrite", (st) => st.put(k, "aes")); syAnwenden(daten);
      Object.assign(s, { lokal: r.stand, remote: r.stand, zuletzt: Date.now() }); sySet(s); await sySwInfo();
      syMeldung = "Verbunden – die Daten der Sicherung sind jetzt auf diesem Gerät.";
    } else if (a === "jetzt") { await syAbgleich(); syMeldung = syGet().fehler ? "Abgleich fehlgeschlagen." : "Abgeglichen."; }
    else if (a === "kopieren") { try { await navigator.clipboard.writeText(s.key); syMeldung = "Sync-Schlüssel kopiert."; } catch (e) { $("sy-zeige").select(); syMeldung = "Bitte den markierten Schlüssel manuell kopieren."; } }
    else if (a === "abmelden") {
      if (!syAbmelden) { syAbmelden = true; { await renderSync(); document.querySelector(".sy .tr-offen")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } }
      syAbmelden = false; if (s.push) { try { await syAnfrage("/push", { method: "DELETE" }); } catch (e) {} }
      await syIdb("readwrite", (st) => st.delete("aes")); sySet({}); try { await (await caches.open("fs-einstellungen")).delete("einstellungen/sync.json"); } catch (e) {}
      syMeldung = "Auf diesem Gerät abgemeldet.";
    } else if (a === "push") {
      if (s.push) { s.push = false; s.pushStand = ""; sySet(s); try { await syAnfrage("/push", { method: "DELETE" }); const sub = await syAbo(false); if (sub) await sub.unsubscribe(); } catch (e) {} syMeldung = "Push ausgeschaltet."; }
      else {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") { syMeldung = "Benachrichtigungen wurden nicht erlaubt. Du kannst sie in den Browser-Einstellungen für diese Seite freigeben."; { await renderSync(); document.querySelector(".sy .tr-offen")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; } }
        await syAbo(true); await sySwInfo(); s.push = true; s.pushStand = ""; sySet(s); await syPushAbgleich(true);
        syMeldung = "Push eingeschaltet.";
      }
    } else if (a === "test") { await syPushAbgleich(true); const r = await syAnfrage("/test", { method: "POST" }); syMeldung = r && r.ok ? "Test gesendet – die Benachrichtigung sollte gleich erscheinen." : `Test fehlgeschlagen${r && r.status ? ` (Push-Dienst antwortet ${r.status})` : ""}.`; }
  } catch (e) {
    const n = (e && e.name) || "";
    syMeldung = n === "NotAllowedError" || /permission denied/i.test(String(e.message)) ? "Benachrichtigungen sind für diese Seite blockiert. Erlaube sie in den Browser- bzw. Handy-Einstellungen und versuche es erneut."
      : n === "AbortError" || /push service/i.test(String(e.message)) ? "Der Browser konnte sich nicht beim Push-Dienst anmelden. In Brave: Einstellungen → Datenschutz → „Google-Dienste für Push-Nachrichten verwenden“ einschalten. Im privaten Modus funktioniert Push nicht. Technische Meldung: " + esc(String(e.message || e))
      : "Fehler: " + esc(`${n} ${e.message || e}`.trim());
  }
  await renderSync();
  const m = document.querySelector(".sy .tr-offen"); if (m) m.scrollIntoView({ behavior: "smooth", block: "center" });
});
document.addEventListener("change", (ev) => {
  const t = ev.target, s = syGet();
  if (t.dataset && t.dataset.syopt) { s[t.dataset.syopt] = t.checked; sySet(s); syPushAbgleich().catch(() => {}); }
  if (t.id === "sy-tzeit") { s.tzeit = t.value || "07:00"; sySet(s); syPushAbgleich().catch(() => {}); }
});
