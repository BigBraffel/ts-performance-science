# Regeln für die inhaltliche Auswertung

Diese Regeln gelten für jeden Aktualisierungslauf, ob automatisch oder von Hand.

## Datenformat

**Themen-JSON** (`data/topics/<id>.json`):
- Felder: id, title, stand (JJJJ-MM-TT), lead, intro (optional), rxtitle, rxlead, rx, note, varstitle, takeaways, vars, sources, timeline, changelog.
- `rx` (Ableitungen): label, value, text, cite. `cite` ist ein reiner Anzeigetext.
- `kurz`: ein Satz „Kurz gesagt“ ganz oben auf der Themenseite. Er fasst nur zusammen, was die `takeaways` belegen (keine neuen Aussagen, keine Zahlen ohne Quelle). Ändert sich eine Kernaussage, `kurz` mit anpassen.
- `takeaways`: t, ev (hoch/moderat/niedrig), p, s. `s` ist eine Liste von Quellenschlüsseln.
- `vars`: id, name, q, ev, key[], critic, figs[], s[].
- `figs`: id, title, cap, type (forest, bars, lineci, dots, tiers, richtung), data, opts. `richtung` ist eine Richtungstabelle (z. B. Defizit/Erhaltung/Überschuss × Muskeln/Kraft/Ausdauer) mit Pfeil, Kurztext und Beleg im Tooltip je Zelle. Bei Verhältnismaßen (RR, OR) gilt `opts.ref = 1`. Die genauen Formate stehen im Kommentar „Diagrammtypen“ in `js/diagramme.js`.
- `sources`: Schlüssel → short, year, type, basis („Abstract“/„Volltext“), pmid, doi, apa, optional flag.
- `timeline`: y, t, p, tag (neu/conf/rel/contra), s.
- `changelog`: d (TT.MM.JJJJ), t. Der neueste Eintrag steht zuerst.

- `def` (optional, Trainingsthemen): Definition am Seitenanfang, {t, s}; nur mit wissenschaftlicher Quelle.
- Die Reihenfolge der Befunde in `key` ist egal: Die Seite ordnet sie automatisch nach Aussagekraft der zitierten Quelle (Positionspapier/Umbrella > Metaanalyse > systematischer Review > Einzelstudie > narrativer Review), innerhalb einer Stufe nach Studienzahl („N Studien“ im Text) und Jahr. Jeder Befund muss deshalb seine Quelle im Text nennen (Nachname et al., Jahr).

`js/grundlagen.js` wird nur geändert, wenn ein neues Thema hinzukommt (NAV und AVAILABLE; ein neues Supplement zusätzlich in SUPPS).

## Wirkungsübersicht (nur Supplemente, Feld `matrix`)

`matrix` ist eine Liste von Gruppen: bereich (Leistung/Regeneration/Gesundheit), ziel, kat, items.
- `kat` ordnet die Gruppe der themenübergreifenden Ansicht „Nach Ziel“ zu: kraft, masse, ausdauer, regeneration, entzuendung, hormone, herz, stoffwechsel, infekte, knochen, gehirn, status, sicherheit.
- Jede Wirkung (`items`) hat diese Felder:
  - n: Name
  - g: Grad
  - d: Richtung (`auf`/`ab`/null)
  - m: Größe
  - b: Bewertung (`nutzen`/`schaden`/`neutral`)
  - k: Studien der größten Analyse
  - p: Teilnehmende der größten Analyse, oder null
  - s: Quellen
  - t: Befund mit den Zahlen aus den Abstracts
  - v: zugehöriger Abschnitt in `vars`

**Darstellung auf der Seite.** Der Buchstabe wird automatisch aus den Quellen der Wirkung (`s`) und deren Typ berechnet: A = mindestens zwei Metaanalysen oder ein Umbrella Review, B = eine Metaanalyse, C = nur systematische Reviews oder Positionspapiere, D = nur Einzelstudien oder narrative Übersichten, – = keine Daten. Die Farbe kommt aus Effekt (`m`) und Bewertung (`b`): dunkelgrün = Nutzen mit m ≥ 3, hellgrün = Nutzen mit m 1–2 oder −1, grau = kein Effekt (m 0) oder neutral, sandfarben = uneinheitlich (m null), hellrot/rot = Nachteil mit m 1–2 bzw. ≥ 3. Deshalb müssen `s`, `m` und `b` sorgfältig gesetzt und der Quellentyp korrekt benannt sein (z. B. „Metaanalyse“, „Systematischer Review“, „Umbrella Review“). Das Feld `g` wird intern weitergeführt (Verlässlichkeit nach den folgenden Kriterien).

**Grad `g` (intern, Verlässlichkeit):**
- A: mehrere übereinstimmende Metaanalysen oder eine große (mind. 20 Studien bzw. 1000 Teilnehmende) mit eindeutigem Ergebnis.
- B: mindestens eine Metaanalyse mit 8 oder mehr Studien, überwiegend übereinstimmend.
- C: wenige Studien, widersprüchliche Metaanalysen, hohe Heterogenität oder eingeschränkt übertragbare Population.
- D: sehr wenige oder kleine Studien, überwiegend indirekte Hinweise.
- "0": keine Daten. Für eine relevante Wirkung wurde keine Metaanalyse oder systematische Übersicht gefunden (s = [], m = null). Wird grau dargestellt.

**Größe `m`:**
- 0: nicht signifikant
- 1: SMD unter 0,2 bzw. Risikoänderung unter 10 %
- 2: SMD 0,2–0,49 bzw. 10–24 %
- 3: SMD 0,5–0,79 bzw. 25–49 %
- 4: SMD ab 0,8 bzw. ab 50 %
- null: Metaanalysen widersprechen sich
- −1: Richtung belegt, Größe nicht berichtet

Bei Rohwerten (kg, mmHg, Tage) wird die Größe nach praktischer Bedeutung eingestuft und im Befund begründet.

**Pflege bei jedem Lauf:** Wird eine Arbeit zu einem Supplement aufgenommen, die passende Wirkung prüfen und anpassen (Grad, Effekt, Studienzahl, Befund, Quellen) oder eine neue Wirkung anlegen. Ändert sich eine Einstufung, kommt das in den changelog und, wenn es einem früheren Befund widerspricht, auch in die timeline.

## Automatische Funktionen der Seite

- **Suche, „Was ist neu?“ und Glossar** lesen die Themen-JSON direkt. „Was ist neu?“ zeigt die `changelog`-Einträge aller Themen. Ein Eintrag gilt als „Einschätzung geändert“, wenn er Wörter wie „widerlegt“, „relativiert“, „abgestuft“, „korrigiert“ oder „zurückgezogen“ enthält. Solche Änderungen deshalb im Changelog ausdrücklich so benennen.
- **Hinweis auf veraltete Studienlage:** Ist die neueste Quelle einer Wirkung oder eines Abschnitts älter als 8 Jahre, erscheint „Stand der Forschung: Jahr“. Neue Metaanalysen zu solchen Punkten haben Vorrang.
- **Für dich berechnet:** Die Werte stehen in `js/werkzeuge.js` (`DOSIS`) und müssen zu den `rx` der Themen passen. Ändert sich eine Dosisempfehlung, `DOSIS` mit anpassen.

## Navigation (neue Themen einordnen)
Die Seitenleiste hat drei Bereiche mit aufklappbaren Gruppen (`NAV` in `js/grundlagen.js`):
- **Training:** Krafttraining · Ausdauertraining · Trainingsplanung · Regeneration und Prävention
- **Ernährung:** Makronährstoffe · Ernährungspraxis
- **Supplemente:** Übersicht · Vergleich · Risiken · Leistung · Vitamine und Mineralstoffe · Weitere (innerhalb der Gruppen automatisch alphabetisch)

Zusätzlich: Startseite (`#start`) und „Mein Ziel“ (`#ziel`). Neue Themen in `GOALS` den passenden Zielen zuordnen.

Ein neues Thema kommt in die passende bestehende Gruppe; eine neue Gruppe nur, wenn mindestens drei Themen hineinpassen. Supplemente zusätzlich in `SUPPS` eintragen. Der Titel in `NAV` soll dem Feld `title` der Themendatei entsprechen (bestimmt die Sortierung der Supplement-Übersicht). Der Haftungsausschluss (`DISCLAIMER`) steht auf der Supplement-Übersicht, in jedem Abschnitt „Für dich berechnet“ und unter `#hinweis`.

## Einführung (Tour)
`TOUR` in `js/werkzeuge.js`: Schritte mit optionaler Seite (`page`), hervorzuhebendem Element (`sel`) und Text. Startet beim ersten Besuch, sonst über „? Hilfe“. Bei neuen Hauptfunktionen einen Schritt ergänzen bzw. Texte anpassen; ändert sich die Tour stark, `TOUR_KEY` hochzählen, damit alle sie neu sehen.

## Für dich berechnet und App
- „Für dich berechnet“ (`DOSIS` in `js/werkzeuge.js`): Dosierungen nach Körpergewicht direkt im Thema, unter den Ableitungen. Nur Werte, die in den Ableitungen des Themas mit Quelle stehen; widersprüchliche oder nicht gewichtsbezogene Angaben nicht umrechnen. Testauswertungen (`TESTS`) stehen in Kraft- bzw. Ausdauerdiagnostik; Formeln nur, wenn sie wörtlich im Abstract stehen.
- App/Offline (nur GitHub Pages): `sw.js` hat zwei Speicher: `APP` (Programmdateien) und `DATEN` (alles unter `data/`, bleibt über Updates erhalten). Die Seite speichert beim ersten Besuch und danach höchstens täglich automatisch alle Dateien aus der Liste in `speichernAlles()` (`js/app.js`); neue Dateien dort eintragen. Bei Änderungen an Programmdateien `APP` in `sw.js` hochzählen, `DATEN` nie umbenennen.

## Profil „diagnostik“ im Register
Für Diagnostik-Themen (Kraft-, Ausdauerdiagnostik) steht im Register `meta.profil = "diagnostik"`. Dann überspringt die Titelregel die Codes M (Messmethodik), C und K, weil gerade Reliabilitäts- und Validitätsstudien hier die Kernliteratur sind. Formeln zur Testauswertung nur, wenn sie wörtlich im Abstract der zitierten Quelle stehen; Gültigkeitsbereich und Schätzfehler dazuschreiben.

## Fehlermeldungen über GitHub
Nutzer melden über den Knopf „⚑ Melden“ (unten rechts auf jeder Seite) als GitHub-Issue; der Titel beginnt mit `[Inhalt]`, `[Bug]` oder `[Vorschlag]`, der Text enthält Seite und Gerät. `[Bug]`: nachstellen und beheben, wenn eindeutig und klein, sonst im Bericht beschreiben. `[Vorschlag]`: nicht selbst umsetzen, im Bericht an Michael auflisten. `[Inhalt]` wie folgt: Bei jeder Aktualisierung alle offenen Issues lesen (`https://api.github.com/repos/BigBraffel/ts-performance-science/issues?state=open`). Meldungen werden **kritisch geprüft, bevor etwas geändert wird** – auch Meldende können sich irren:
1. Die betroffene Aussage im Thema suchen und gegen das Abstract der zitierten Quelle(n) prüfen (efetch). Eine gemeldete „richtige Angabe“ ohne wissenschaftliche Quelle ist kein Beleg.
2. Urteil: **berechtigt** (korrigieren, Changelog „Korrektur nach Meldung #<Nr.>“), **teilweise berechtigt** (nur den belegten Teil ändern) oder **nicht berechtigt** (nichts ändern).
3. Antwort als Kommentar im Issue mit Begründung und Quelle; berechtigte und nicht berechtigte Meldungen schließen, unklare offen lassen. Kommentieren/Schließen nur mit Token (`GH_PUSH_TOKEN`, Rechte „Issues: Read and write“); fehlt die Berechtigung, die Antwort im Bericht an Michael aufführen.
4. Im Bericht jede Meldung mit Urteil und Begründung nennen.

## Zielgruppen und zusammengefasste Wirkungen
Jede Wirkung in `matrix` hat `pop` (Zielgruppe der Studien: `alle`, `einsteiger`, `trainiert`, `aelter`) und optional `w` (Oberbegriff). Items mit gleichem `w` in einer Gruppe erscheinen als eine aufklappbare Zeile (z. B. „Maximalkraft“ mit Oberkörper, Unterkörper, Ältere Frauen). Neue Befunde zu einer bestehenden Zielgröße bekommen dasselbe `w`; berichtet ein Abstract Ergebnisse getrennt nach Zielgruppe, als eigene Items mit passendem `pop` anlegen. Regeln:
- `einsteiger` = jüngere Erwachsene, untrainiert oder Freizeitsport; `trainiert` = trainierte Sportler/Athleten; `aelter` = etwa ab 60 Jahren; gemischte oder klinische Populationen = `alle` (Population dann im Namen/Text).
- Zusammenfassen nur bei derselben Zielgröße (Körperregion, Test, Untergruppe); verschiedene Zielgrößen bleiben getrennt. Ein `w` mit nur einem Item ist überflüssig.
- Aufteilen nach Zielgruppe nur, wenn das Abstract die Untergruppenergebnisse ausdrücklich berichtet; jede Zahl muss dort stehen.
- Die Zeile zeigt bei gewählter Zielgruppe deren eigenen Befund, sonst den Befund aus gemischten Gruppen; nur wenn beides fehlt und sich Befunde widersprechen, erscheint „uneinheitlich“.

## Mythen-Check und Verlaufsdiagramme
- `data/mythen.json`: Behauptung (`m`), Urteil (`v`: falsch, stark übertrieben, nicht belegt, teilweise, stimmt), Erklärung (`t`), Thema (`topic`), Quellenschlüssel dieses Themas (`s`), Evidenz (`ev`). Ändert sich die Einschätzung eines Themas, den passenden Mythos mit anpassen.
- Feld `trend` im Thema: Schätzer derselben Zielgröße und desselben Maßes über die Jahre (`data`: y, es, lo?, hi?, l, s). Nur aufnehmen, wenn die Werte wirklich vergleichbar sind; Abweichungen (anderes Maß, andere Population) in `cap` benennen. Neue Metaanalysen zur selben Zielgröße als Punkt ergänzen.

## Wechselwirkungs-Check und Stack-Baukasten
- `data/wechselwirkungen.json` enthält eigene Quellen (`sources`, gleiches Format wie in den Themen) und Paare (`items`): `a`, `b` (Themen-IDs), `art` (ergaenzt, kein, achtung, hemmt, unklar), `ev` (hoch, moderat, niedrig), `titel`, `t` (Befunde mit Zitat im Text), `rat` (Praxis), `s` (Quellenschlüssel).
- Nur Paare aufnehmen, zu denen Studien zur gemeinsamen Einnahme vorliegen. Fehlende Paare bedeuten „nicht untersucht“, nicht „keine Wechselwirkung“.
- Bei jeder Aktualisierung: Neue Übersichtsarbeiten oder RCTs zu einer Kombination zweier Supplemente der Seite (Titel mit beiden Stoffen, z. B. „co-supplementation“, „combined“, „co-ingestion“) gegen die Paare prüfen und Befunde, Art und Evidenz anpassen. Medikamenten-Wechselwirkungen werden nicht aufgenommen.
- Der Stack-Baukasten liest Wirkungen, Einnahme (`rx`-Einträge mit „Dosis“, „Form“, „Zeitpunkt“, „Rhythmus“, „Dauer“), Warnhinweise und `DOSIS` aus den Themen; dort ist nichts zusätzlich zu pflegen.

## Expertenkonsens, Verunreinigung und Studie im Fokus
- `data/konsens.json`: je Supplement die Einstufung im IOC-Konsensus (Maughan et al., 2018) und im AIS-ABCD-System (`ais`: A, B, C oder null) sowie `abgleich` (passt, teilweise, abweichend, keine) mit kurzer Begründung `t`. Wenn sich die Einstufung eines Supplements auf der Seite deutlich ändert oder eine neue AIS-Fassung bzw. ein neuer IOC-Konsens erscheint, `abgleich` und `t` prüfen und anpassen. Neue Supplemente hier ergänzen. `verunreinigung` ist der allgemeine Hinweis zu verunreinigten Produkten (auf allen Supplement-Seiten und unter „Risiken“).
- `data/fokus.json`: Bei jeder Aktualisierung, bei der mindestens eine neue Metaanalyse, ein Umbrella Review oder ein großes RCT aufgenommen wurde, die wichtigste davon als „Studie im Fokus“ vorn in `items` einfügen (neueste zuerst): `datum`, `thema`, `titel` (verständliche Überschrift), `quelle` (wie im Thema), `frage`, `methode`, `ergebnis`, `staerken`, `schwaechen`, `praxis`. Nur Angaben aus dem Abstract; Schwächen ehrlich benennen (Studienqualität, Überschneidung, fehlende Effektgrößen, Finanzierung, Population).
- Die Evidenz-Karte auf der Supplement-Übersicht wird aus der Wirkungsübersicht berechnet; dort ist nichts zusätzlich zu pflegen.

## Quellen-Check: Rückzüge, Korrekturen, Preprints, Widerspruchs-Radar
`tools/quellencheck.py` läuft mit jeder PubMed-Abfrage und schreibt nach `data/kandidaten/_quellencheck.json` (`"bearbeitet": false`). Gemeldet wird nur, was in `data/quellencheck_stand.json` noch nicht unter `gesichtet` steht. Nach der Prüfung jeden Fall dort eintragen und `"bearbeitet": true` setzen.
- **Rückzug** (`publikationstyp` „Retracted Publication“ oder Hinweis `RetractionIn`): Quelle aus Befunden, Wirkungsübersicht und Kurzfazit entfernen; stützt sie einen Befund allein, den Befund entfernen. Forschungsverlauf: Eintrag behalten, Titel mit „– zurückgezogen“, `tag` = `contra`. APA-Eintrag um „(Rückzug veröffentlicht JJJJ, *Zeitschrift, Band*(Heft), Seiten)“ ergänzen. Im Register `set … X "zurückgezogen"`. Changelog-Eintrag. Eintrag in `gesichtet.korrekturen` (PMID der Arbeit → Liste der Hinweis-PMIDs).
- **Korrektur** (`ErratumIn`, `CorrectedandRepublishedIn`): Korrekturhinweis lesen (PubMed; bei leerem Abstract den Hinweis über DOI bzw. Verlagsseite). Nur Formales (Namen, Affiliationen, Satz, Tabellenlayout): nur in `gesichtet` eintragen. Geänderte Zahlen oder Schlüsse: Werte auf der Seite korrigieren, Hinweis „Werte nach der Korrektur der Autoren“, Forschungsverlauf ergänzen, APA-Eintrag um „(Korrektur veröffentlicht JJJJ, …)“ ergänzen, Changelog.
- **Bedenken** (`ExpressionOfConcernIn`): Befund mit „(mit Expression of Concern)“ kennzeichnen und die Evidenz nicht allein darauf stützen.
- **Preprints** (`preprints`): Ist ein zitierter Preprint in einer Zeitschrift erschienen, die Zeitschriftenfassung (PubMed-Abstract) als Quelle übernehmen, Ergebnisse vergleichen und Abweichungen im Forschungsverlauf vermerken. Eintrag in `gesichtet.preprints` (Preprint-DOI → Zeitschriften-DOI mit Notiz).
- **Widerspruchs-Radar** (`radar`): neue Übersichtsarbeiten, die mindestens zwei zitierte Übersichtsarbeiten eines Themas zitieren und in keinem Register stehen (die Themen-Suchanfrage hat sie also nicht gefunden). Wie Kandidaten der PubMed-Abfrage behandeln: nach Titel sichten, im Fokus nach Abstract bewerten und aufnehmen (`set … A`) oder vormerken/ausschließen (`V`/`X`); ohne PMID (nicht in PubMed) nur aufnehmen, wenn ein Abstract über DOI oder OpenAlex verfügbar ist. Widerspricht eine Arbeit einem Befund der Seite, Forschungsverlauf und Einordnung anpassen. Häufen sich Treffer, die die Suchanfrage eines Themas verfehlt, die Suchanfrage erweitern. Jede gesichtete Arbeit in `gesichtet.radar` (OpenAlex-ID → Entscheidung) eintragen.
- OpenAlex wird ohne API-Schlüssel abgefragt (eine Ergebnisseite pro Abfrage; das Skript teilt zu volle Abfragen selbst auf).

## Volltexte (Europe PMC)
`tools/volltext.py` läuft mit jeder PubMed-Abfrage, trägt bei frei verfügbaren Volltexten die `pmcid` in die Quelle ein und schreibt nach `data/kandidaten/_volltext.json` alle Quellen mit `"basis": "Abstract"`, für die ein freier Volltext existiert (zuerst Übersichtsarbeiten, die eine Kernaussage stützen).
- Je Aktualisierung höchstens **10** Einträge von oben abarbeiten: Volltext lesen (Europe PMC: `https://www.ebi.ac.uk/europepmc/webservices/rest/<PMCID>/fullTextXML` oder `https://europepmc.org/article/PMC/<Nummer>`, sonst PMC bei NCBI), die Zahlen der Quelle auf der Seite vergleichen und, wo der Volltext genauer ist (Effektgröße mit KI, Studienzahl, Untergruppen, Dosis, Dauer), präzisieren. Nichts übernehmen, was nur in Abbildungen steht oder umgerechnet werden müsste.
- Danach `"basis": "Volltext"` setzen und die PMID in `data/quellencheck_stand.json` unter `gesichtet.volltext` mit kurzer Notiz eintragen (z. B. „Werte bestätigt“ oder „Subgruppe Trainierte ergänzt“). Änderungen an Aussagen kommen ins Changelog des Themas.
- Die Lizenz (`offene_lizenz`) erlaubt nicht, Text oder Abbildungen zu kopieren; zusammenfassen und zitieren wie bei Abstracts.

## Dosierung und Kosten-Nutzen (Feld `dosis`, Abbildungstyp `dosis`)

- Supplementseiten können `dosis: [{titel, opts:{min,max,ticks,unit,vor?}, marks:[{art,w,l,t,s,zone?}], hinweis}]` haben. `art`: `med` (Mindestdosis mit belegtem Effekt), `max` (darüber kein Zusatznutzen), `nw` (mehr Nebenwirkungen ab), `safe` (Höchstmenge/UL bzw. untersuchte sichere Menge). `zone` überschreibt Farbe und Text des Bereichs rechts der Marke, `opts.vor` den Bereich links der ersten Marke.
- Nur Werte, die eine zitierte Quelle wörtlich nennt (Abstract oder Positionspapier); fehlt eine Grenze, wird sie weggelassen, nicht geschätzt. Höchstmengen bevorzugt aus EFSA-Gutachten (UL, „safe level“), mit Hinweis, ob sie für die Gesamtzufuhr gelten.
- Neue Erkenntnisse (z. B. neue Dosis-Wirkungs-Metaanalysen, neue EFSA-Gutachten) ändern die Marken; widersprechen Studiendosen der Höchstmenge, steht das im `hinweis`.
- Trainingsvariablen nutzen denselben Typ als Abbildung (`type: "dosis"`, `data` = Marken), z. B. Wochensätze für Kraft; abnehmenden Nutzen zeigen `lineci`-Abbildungen aus berichteten Stufenwerten.

- Trainingsthemen haben ein Feld `kern` (2–5 Abbildungs-IDs aus `vars`): diese erscheinen zusätzlich unter „Das Wichtigste in Grafiken“ direkt nach dem Kurzfazit. Vorrang haben Dosis-Wirkungs- und Kosten-Nutzen-Abbildungen (Volumen, Frequenz, Pausen, Versagen). Neue wichtige Abbildungen dort ergänzen, veraltete ersetzen; `pruefen.py` meldet IDs, die es nicht gibt.
- „Im Detail“-Abschnitte starten in der App und am Handy geschlossen.
- Das Trainingstagebuch (`js/training.js`) nutzt dieselben Grenzen für seine Hinweise (Kraft: > 5 Wochensätze pro Muskelgruppe; Hypertrophie: > 6 Sätze pro Übung und Einheit; Pausenvorgaben 180 s / 90 s). Ändert sich die Studienlage dazu, Texte und Grenzwerte dort mit anpassen.

## Online-Sicherung und Push (Sync-Server)
- `worker/index.js` ist ein Cloudflare Worker (kostenloser Tarif) unter `https://ts-sync.ts-performance.workers.dev`; veröffentlicht wird er automatisch über `.github/workflows/cloudflare-deploy.yml` bei Änderungen in `worker/` (Secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; nie ausgeben). Die Adresse steht in `data/sync.json`, die CSP in `js/frueh.js` erlaubt nur diesen Host.
- `js/sync.js`: Daten werden im Browser mit dem Passwort des Nutzers verschlüsselt (PBKDF2 + AES-GCM); der Server speichert nur den verschlüsselten Block, Push-Uhrzeiten und Wochentage. Bei Aktualisierungsläufen nichts daran ändern, außer ein [Bug]-Issue betrifft es.
- Kostenloser Tarif: höchstens 1000 Schreibvorgänge pro Tag in KV; deshalb wird gebündelt (20 s) hochgeladen und das Push-Abo nur bei Änderungen gesendet.

## Coach (data/coach.json, js/coach.js)
Der Coach im Trainingstagebuch gibt Hinweise ausschließlich aus dem Regelwerk `data/coach.json`. Jede Regel nennt `thema`, `var` (Abschnitt) und `s` (Quellenschlüssel dieses Themas), einen `text` mit Platzhaltern ({wert}, {von}, {bis}) und Zahlen. Werte mit `aus` werden beim Laden aus der Abbildung (`fig` + Markierung `art`/`l`) oder dem Dosis-Lineal (`dosis`) des Themas gelesen – sie folgen Änderungen dort automatisch. Schwellen mit `"app": true` sind Auslöser der App, keine Studienwerte; die App kennzeichnet sie.
- Bei jeder Aktualisierung prüfen: Hat sich in einem Abschnitt, auf den eine Regel zeigt, die Kernaussage oder eine Zahl geändert, Text und Werte der Regel anpassen (Werte mit `aus` nur, wenn die Markierung umbenannt wurde). Neue Quellen in `s` nur, wenn sie im Thema stehen.
- Neue Regeln nur mit Abschnitt und Quellen aus der Enzyklopädie; keine Empfehlung, die dort nicht steht.
- `tools/pruefen.py` prüft Thema, Abschnitt, Quellen und `aus`-Markierungen.
- Geschätztes 1RM: Epley mit Wiederholungen in Reserve (10 − RPE), nur Sätze bis zur Schätzgrenze (`schaetz_wdh`); Fortschritt gilt erst, wenn er den Messfehler (`messfehler`) übersteigt.

## Code sauber halten
Aufbau: `index.html` ist nur das Gerüst; Gestaltung in `css/style.css`, Programmcode in `js/` (`grundlagen` → `themen` → `seiten` → `werkzeuge` → `diagramme` → `app`, in dieser Reihenfolge geladen; `app.js` startet die Seite und bleibt die letzte). Neue Dateien in `index.html`, `sw.js` und der Liste in `js/app.js` (`speichernAlles`) eintragen und `CACHE` in `sw.js` hochzählen.
Graphify: Das Repository ist bei Graphify indexiert (Codegraph aus Funktionen, Aufrufen und Abhängigkeiten). Vor dem Löschen oder Umbauen einer Funktion mit `graphify_callers` bzw. `graphify_impact` prüfen, wer sie nutzt; der Graph beschreibt den Stand des angegebenen Commits, bei neueren Änderungen die Datei selbst lesen. Ist Graphify nicht verfügbar, genügt `tools/pruefen.py` plus Textsuche.

Codekarte: `docs/CODEKARTE.md` listet alle Funktionen und Konstanten aus `js/*.js` mit Zeilennummer und Kurzkommentar. Zuerst dort nachsehen und dann gezielt die betroffenen Zeilen lesen, statt ganze Dateien zu öffnen (spart Kontext). Nach Änderungen an `js/*.js` mit `python3 tools/codekarte.py` neu erzeugen. Neue JS-Dateien müssen in `sw.js` (SHELL) und `js/app.js` stehen; `pruefen.py` meldet fehlende Einträge.

Sicherheit: Kein Inline-JavaScript und keine `onclick`-Attribute (die Content-Security-Policy in `js/frueh.js` blockiert sie auf GitHub Pages); Ereignisse per `addEventListener` mit `data-*`-Attributen. Texte aus URL oder Eingaben immer mit `esc()` ausgeben. Externe Links mit `rel="noopener"`.
`tools/pruefen.py` meldet ungenutzte Funktionen, Konstanten (in `js/*.js`) und CSS-Klassen (in `css/style.css`) mit Dateiname. Ungenutzten Code löschen, nicht auskommentieren; doppelte Regeln zusammenführen. Bei neuen Funktionen bestehende Hilfsfunktionen wiederverwenden.

## Ablauf je Thema

1. `data/kandidaten/<id>.json` lesen. Ausgewertet werden nur `neu_manuell`, `geaendert` und `vormerkungen`; alles andere wird nicht erneut geprüft.
2. Für jeden Eintrag den Abstract per efetch lesen: `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=xml&id=<PMID>`.
3. Entscheiden und eintragen mit `python3 tools/pubmed_update.py set data/screening/<id>.json <PMID> <A|V|X> [kurze deutsche Notiz]`:
   - **A (aufnehmen):** Die Arbeit passt zur Fragestellung des Themas.
     - Training: gesunde Erwachsene und eine relevante Zielgröße.
     - Ernährung und Supplemente: Leistung, Regeneration und Gesundheit bei Erwachsenen ohne spezielle Erkrankung; Gesundheitsendpunkte auch aus größeren Populationen.
     - Bevorzugt werden Metaanalysen, Metaregressionen, Netzwerk-Metaanalysen, systematische Reviews und Positionspapiere.
   - **V:** relevant, aber in diesem Lauf nicht ausgewertet.
   - **X:** nicht im Fokus.
4. `geaendert`: Ist eine aufgenommene Arbeit zurückgezogen oder korrigiert, die Aussage prüfen, gegebenenfalls entfernen oder anpassen und mit `flag` markieren.
5. Je aufgenommener Arbeit:
   - Quelle mit APA-7-Zitat (deutsche Fassung) anlegen.
   - Den Befund in der passenden Variable ergänzen; nur wenn keine passt, eine neue Variable anlegen.
   - Wenn sinnvoll, eine Abbildung mit den im Abstract berichteten Zahlen ergänzen.
   - Einordnung und Evidenzgrad überprüfen; takeaways und rx anpassen, wenn sich eine Kernaussage ändert.
   - Einen Eintrag im Forschungsverlauf (timeline) ergänzen.
6. Hat sich ein Thema geändert, den changelog vorne ergänzen („PubMed: X neue Einträge gesichtet, Y aufgenommen, Z Vormerkungen ausgewertet“ plus Kurzbeschreibung) und `stand` auf das heutige Datum setzen.
7. Danach in der Kandidatendatei `"bearbeitet": true` setzen.

Zusätzlich gehört zu jedem Lauf eine kurze Websuche nach neuen Positionspapieren und Preprints, die nicht in PubMed stehen. Außerdem wird geprüft, ob für Quellen mit `flag` inzwischen vollständige Angaben oder begutachtete Fassungen vorliegen.

## APA 7 (deutsche Fassung)

- **Autoren:** „Nachname, I. I.“, verbunden mit „&amp;“, ohne Komma vor dem letzten Namen, bis 20 Autoren.
- **Titel:** in Satzschreibung. Nach einem Doppelpunkt wird großgeschrieben.
- **Zeitschrift:** großgeschrieben und kursiv, mit Band: `<em>Zeitschrift, Band</em>(Heft), Seiten`.
- **Seitenzahlen** werden ausgeschrieben (157–175, nicht 157–75); bei elektronischen Artikeln steht „Artikel N“.
- **DOI** steht separat im Feld `doi`.
- **short:** „Nachname et al., Jahr“ bzw. „A &amp; B, Jahr“.
- **Zeitschriftenname** immer aus den PubMed-Metadaten (efetch, Feld Journal/Title) übernehmen, nie raten.

## Verbindliche Regeln

- Nur wissenschaftliche Quellen; Abstracts genügen. Blogs oder News sind kein Beleg.
- Jede Zahl muss aus der Quelle stammen. Nichts schätzen oder erfinden; unsichere Angaben sichtbar markieren (`flag`).
- Kritisch nach der Evidenzhierarchie bewerten: Positionspapier/Umbrella > Netzwerk-MA/MA/Metaregression > systematischer Review > RCT > Sonstiges. Bei Widersprüchen begründen, welcher Befund wahrscheinlicher zutrifft (Studienzahl, Methodik, Aktualität, Population).
- Auf der Seite ausschließlich deutsche Sprache. Keine Originalabbildungen übernehmen. Design und Aufbau nicht verändern.
- Alte Studien bleiben erhalten. Widerlegte Befunde werden nicht gelöscht, sondern im Forschungsverlauf als überholt (`contra`/`rel`) eingeordnet.
- Vor dem Speichern muss `python3 tools/pruefen.py` fehlerfrei durchlaufen.
