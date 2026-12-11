# TS Performance Science

*Thesaurus Scientiae* – „Schatzkammer des Wissens“ für Training und Ernährung.

Eine sich selbst aktualisierende Website und App, die den Forschungsstand zu Trainings- und Ernährungswissenschaft auf Deutsch zusammenfasst. Sie stützt sich ausschließlich auf wissenschaftliche Quellen (Metaanalysen zuerst, auch Abstracts), bewertet sie kritisch, zeigt den Forschungsverlauf und zitiert nach APA 7 (deutsche Fassung).

**Website:** https://bigbraffel.github.io/ts-performance-science/ (installierbar als App, offline lesbar)

## Inhalte und Funktionen

- **Training:** Maximalkraft, Hypertrophie, Kraftausdauer, Körpergewichtstraining, Diagnostik, Ausdauer und HIIT, Aufwärmen, Periodisierung, Regeneration, Schlaf, Dehnen, Verletzungsprävention u. a. – mit Kosten-Nutzen-Grafiken (z. B. abnehmender Nutzen bei mehr Sätzen) unter „Das Wichtigste in Grafiken“.
- **Ernährung:** Makronährstoffe, Energiebilanz, Flüssigkeit, Timing, vegetarisch, vegan, histaminarm.
- **Supplemente:** über 90 Supplemente mit Wirkungsübersicht (Evidenz A–D, Effektfarbe, Zielgruppen), Dosis-Lineal (Mindestdosis, Obergrenze des Nutzens, Sicherheitsgrenze), Expertenkonsens (IOC, AIS), EU-Gesundheitsangaben, Vergleich, Risiken und Wechselwirkungs-Check.
- **Werkzeuge:** Mein Ziel, Mythen-Check, Studie im Fokus, Glossar, Suche.
- **Trainingstagebuch:** Wochenplan mit Kacheln, vorab eingerichtete Einheiten, Sätze mit Wiederholungen, Gewicht und RPE, Pausentimer, Hinweise aus der Studienlage bei zu viel Volumen, Laufeinträge, Supplement-Stack mit täglicher Erinnerung.
- **Coach:** verbindet Tagebuch und Enzyklopädie – Wochenbilanz auf der Kosten-Nutzen-Kurve, geschätztes 1RM mit Trend und Gewichtsvorschlag, Plan-Check (Volumen, Verteilung, Abstand Laufen/Kraft), Ermüdungshinweise, Tagesplan mit Stack (Dosis und Einnahmezeit), persönlicher Forschungs-Feed, Ziele mit Rückwärtsplan und Taper, Critical Speed und Intensitätsverteilung beim Laufen, Calisthenics-Stufen und verblindete Selbstexperimente mit Randomisierungstest. Jeder Hinweis verlinkt seinen Abschnitt mit Evidenzstufe; das Regelwerk steht in `data/coach.json`.
- **Online-Sicherung (freiwillig):** Ende-zu-Ende-verschlüsselter Abgleich zwischen Geräten und Push-Erinnerungen über einen eigenen Cloudflare Worker.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Gerüst der Website; lädt `css/` und die Skripte in `js/`. Keine externen Abhängigkeiten (Schriften liegen in `fonts/`). |
| `js/` | Programmcode, nach Aufgaben getrennt: `frueh` (Farbschema, Content-Security-Policy), `grundlagen` (Navigation, Hilfsfunktionen), `themen` (Themenseite, Wirkungsübersicht), `seiten` (Werkzeugseiten, Stack), `werkzeuge` (Tour, Glossar, Dosierungen, Hinweise, Datenschutz), `training` (Trainingstagebuch), `coach` (Auswertung und Hinweise), `sync` (Online-Sicherung, Push), `diagramme`, `app` (Offline-App, Start). Übersicht: `docs/CODEKARTE.md`. |
| `css/style.css`, `css/fonts.css`, `fonts/` | Gestaltung und lokal ausgelieferte Schrift IBM Plex (SIL Open Font License, `fonts/OFL.txt`). |
| `data/topics/<thema>.json` | Inhalt je Thema: Kurzfazit, Ableitungen, Kernaussagen, Abschnitte mit Abbildungen, Einordnung, Quellen, Forschungsverlauf, Änderungsprotokoll. |
| `data/screening/<thema>.json` | Screening-Register: jede PubMed-Arbeit zur Suchanfrage des Themas mit Entscheidung (A aufgenommen, V vorgemerkt, X ausgeschlossen, S/P/E/C/M/K regelbasiert). Gesichtete Arbeiten werden nie erneut geprüft. |
| `data/kandidaten/` | Von der automatischen Abfrage gefundene neue oder geänderte Arbeiten, Quellen-Check und Volltext-Liste. |
| `data/mythen.json`, `wechselwirkungen.json`, `konsens.json`, `fokus.json`, `coach.json` | Mythen-Check, Wechselwirkungen, Expertenkonsens, Studie im Fokus, Regelwerk des Coachs. |
| `tools/` | `pubmed_update.py` (Abgleich `scan`/`set`/`init`), `scan_all.py` (alle Themen), `quellencheck.py` (Rückzüge, Korrekturen, Preprints, Widerspruchs-Radar über OpenAlex), `volltext.py` (Europe PMC), `pruefen.py` (formale Prüfung, ungenutzter Code), `codekarte.py`. |
| `worker/` | Sync- und Erinnerungs-Server (Cloudflare Worker, kostenloser Tarif). Veröffentlichung über `.github/workflows/cloudflare-deploy.yml`. |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | Installierbare App mit Offline-Speicher und Push-Empfang. |
| `docs/AUSWERTUNG.md` | Verbindliche Regeln für die inhaltliche Auswertung. |

## Automatischer Ablauf (wöchentlich)

1. **Sonntag, 19:07 Uhr – PubMed-Abfrage** (GitHub Actions, `pubmed-abfrage.yml`): neue und geänderte Arbeiten mit den Registern abgleichen, eindeutige Fälle per Titelregel kodieren, Übersichtsarbeiten als Kandidaten ablegen; danach Quellen-Check und Volltext-Suche.
2. **Montag, 0:00 Uhr – Inhaltliche Auswertung** (Claude, geplante Aufgabe): Abstracts lesen, aufnehmen oder ausschließen, Inhalte, Abbildungen, Wirkungsübersicht und Forschungsverlauf aktualisieren, Meldungen und Update-Vorschläge prüfen, speichern und die claude.ai-Fassung aktualisieren.
3. **Bei jeder Änderung:** Datenprüfung (`pruefen.yml`), Veröffentlichung über GitHub Pages, wöchentliche Code-Prüfung (CodeQL).

Die Abfrage lässt sich jederzeit von Hand starten: *Actions → PubMed-Abfrage → Run workflow*.

## Lokal ansehen

```
python3 -m http.server 8000
```
Dann `http://localhost:8000` öffnen. Direkt als Datei geöffnet funktioniert die Seite nicht, weil die Themen nachgeladen werden.

## Hinweise

Inhalte werden mit Hilfe künstlicher Intelligenz recherchiert und zusammengefasst; Fehler sind möglich. Keine medizinische Beratung. Haftungsausschluss und Datenschutzhinweis stehen in der App unter „Haftungsausschluss“ und „Datenschutz“.
