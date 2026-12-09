# Sicherheit

## Sicherheitslücke melden

Bitte Sicherheitslücken **nicht** als öffentliches Issue melden, sondern vertraulich über
**Security → Report a vulnerability** in diesem Repository (private Meldung an den Betreiber).

Inhaltliche Fehler (falsche Zahlen, Zitate, Einordnungen) bitte weiterhin über den Knopf „⚑ Melden“ auf der Website.

## Aufbau

- Die Website ist rein statisch (GitHub Pages): kein Server, keine Datenbank, keine Anmeldung, keine Cookies, kein Tracking.
- Eigene Einstellungen (Farbschema, Ziele, Stack) bleiben im Browser des Nutzers (localStorage).
- Auf GitHub Pages gilt eine Content-Security-Policy (`js/frueh.js`): Skripte nur von dieser Seite, Schriften nur von Google Fonts.
- Die GitHub Actions laufen mit minimalen Rechten; nur die PubMed-Abfrage darf Daten in `data/` zurückschreiben.
