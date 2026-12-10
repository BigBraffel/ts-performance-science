# Sicherheit

## Sicherheitslücke melden

Bitte Sicherheitslücken **nicht** als öffentliches Issue melden, sondern vertraulich über
**Security → Report a vulnerability** in diesem Repository (private Meldung an den Betreiber).

Inhaltliche Fehler (falsche Zahlen, Zitate, Einordnungen) bitte über den Knopf „⚑ Melden“ auf der Website.

## Aufbau und Schutzmaßnahmen

**Website (GitHub Pages)**
- Rein statisch: keine Anmeldung, keine Cookies, kein Tracking, keine Analyse- oder Werbedienste, keine Inhalte von Drittanbietern (auch die Schriften liegen im Repository).
- Content-Security-Policy auf GitHub Pages (`js/frueh.js`): Skripte, Stile, Schriften und Bilder nur von dieser Seite; Netzwerkverbindungen nur zur Seite selbst und zum eigenen Sync-Server; keine eingebetteten Objekte, kein Formular-Versand an fremde Adressen.
- Keine Inline-Skripte und keine `onclick`-Attribute; Inhalte aus Daten werden vor der Ausgabe maskiert (`esc()`).
- Eingaben im Trainingstagebuch, Stack und Erinnerungen bleiben im Browser (localStorage, IndexedDB).

**Online-Sicherung und Push (`worker/`, `js/sync.js`, freiwillig)**
- Daten werden im Browser mit einem Passwort verschlüsselt (PBKDF2-SHA-256 mit 310 000 Runden, AES-GCM 256 Bit); der Server speichert nur den verschlüsselten Block. Das Passwort wird weder gespeichert noch übertragen; der abgeleitete Schlüssel liegt nicht exportierbar in IndexedDB.
- Zugriff nur mit einem zufälligen 256-Bit-Sync-Schlüssel; der Server legt nur dessen SHA-256-Hash als Speicherschlüssel ab.
- CORS nur für `https://bigbraffel.github.io` (und `localhost` zum Testen), Größenbegrenzung der Anfragen, Eingaben werden geprüft.
- Push-Nachrichten ohne Inhalt (VAPID, Schlüsselpaar im Server-Speicher); der Text wird erst auf dem Gerät abgerufen.

**Repository und Abläufe**
- Branch-Regel für `main`: kein Löschen, keine Force-Pushes.
- Secret Scanning mit Push-Schutz, Dependabot-Warnungen und -Sicherheitsupdates (monatliche Updates der GitHub Actions), CodeQL-Code-Prüfung (wöchentlich; JavaScript, Python, Actions).
- GitHub Actions mit minimalen Rechten (standardmäßig nur Lesen); Schreibrechte haben nur die PubMed-Abfrage (`data/`) und die Server-Veröffentlichung (`data/sync.json`).
- Zugangsdaten (Cloudflare-Token, Konto-ID, Push-Token der Auswertung) liegen ausschließlich als Repository-Secrets vor und werden nie ausgegeben.
