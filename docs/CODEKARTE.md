# Codekarte

Automatisch erzeugt mit `python3 tools/codekarte.py` – nicht von Hand bearbeiten.
Ladereihenfolge: js/frueh.js → js/grundlagen.js → js/themen.js → js/seiten.js → js/werkzeuge.js → js/diagramme.js → js/app.js (app.js zuletzt).

## js/frueh.js (11 Zeilen)
Läuft vor dem Rendern: gespeichertes Farbschema setzen und – nur auf GitHub Pages – eine Content-Security-Policy aktivieren.


## js/grundlagen.js (176 Zeilen)
Konfiguration (Navigation, Themenliste), Hilfsfunktionen und globaler Zustand

- `NAV` – Z. 3 – ===== Themenverzeichnis: neue Themen hier eintragen (Datei data/topics/<id>.json, Register data/screening/<id>
- `TOOLS` – Z. 157 – Werkzeuge: als kompakte Leiste unter der Suche
- `AVAILABLE` – Z. 159
- `PAGES` – Z. 161
- `SUPPS` – Z. 162
- `TAGS` – Z. 166

## js/themen.js (382 Zeilen)
Navigation, Laden und Darstellung eines Themas inkl. Wirkungsübersicht und Zielgruppen

- `routeOf(hash)` – Z. 3 – ----- Navigation -----
- `navItem(it, cur)` – Z. 12
- `renderNav(cur)` – Z. 17
- `scrollToId(id)` – Z. 26
- `WIDE` – Z. 35 – Inhaltsverzeichnis: ab 1400 px als rechte Spalte, sonst in der Seitenleiste; der aktuelle Abschnitt wird marki
- `placeToc()` – Z. 36
- `tocSpy()` – Z. 39
- `spyUpdate()` – Z. 40
- `load()` – Z. 49 – ----- Laden -----
- `setMenu(open)` – Z. 74
- `findTitle(id)` – Z. 76
- `renderPlanned(id)` – Z. 77
- `citeList(keys)` – Z. 83 – ----- Thema rendern -----
- `LV_NAMES` – Z. 84
- `srcLevel(type)` – Z. 85
- `rankFindings(v, t)` – Z. 93
- `DOS_ART` – Z. 108 – Dosierung: Mindestdosis, Obergrenze des Nutzens, Nebenwirkungen, Sicherheitsgrenze – nur Werte aus den zitiert
- `dosisHTML(t)` – Z. 109
- `kernFigs(t)` – Z. 120 – Wichtigste Abbildungen eines Themas (Feld kern: Abbildungs-IDs aus vars) – erscheinen zusätzlich im Kurzfazit
- `kernHTML(t)` – Z. 121
- `renderTopic(t)` – Z. 130
- `LT_TEXT` – Z. 248 – ----- Wirkungsübersicht -----
- `evLetter(it, sources)` – Z. 249
- `EFF_TEXT` – Z. 259
- `effClass(it)` – Z. 260
- `ltHTML(it, sources, small)` – Z. 267
- `AREAS` – Z. 272
- `KAT` – Z. 273
- `ICON_DOC` – Z. 277
- `ICON_PERS` – Z. 278
- `effLabel(it)` – Z. 279
- `effGlyph(it)` – Z. 287
- `newestYear(keys, sources)` – Z. 297
- `oldNote(keys, sources)` – Z. 298
- `ZG` – Z. 306
- `ZG_KURZ` – Z. 307
- `zgButtons(id)` – Z. 312
- `mergeRows(items, sources, kat)` – Z. 316
- `mxRow(it, opt)` – Z. 338
- `mxGroup(title, sub, items, opt, open = true)` – Z. 348
- `MX_COLS` – Z. 355
- `renderMx()` – Z. 356
- `mxLegend()` – Z. 362

## js/seiten.js (607 Zeilen)
Werkzeugseiten: Übersicht, Suche, Neu, Mein Ziel, Start, Vergleich, Risiken, Wechselwirkungen, Stack, Mythen, Teilen, Melden

- `renderSupOverview()` – Z. 4
- `evidenzKarte(items)` – Z. 38
- `supItems()` – Z. 58
- `supOpt()` – Z. 68
- `drawSup()` – Z. 73
- `loadAll()` – Z. 111 – ===== Werkzeuge =====
- `NOW_YEAR` – Z. 119
- `OLD_AFTER` – Z. 120
- `searchEntries(t)` – Z. 124
- `snippet(text, words)` – Z. 137
- `renderSearch()` – Z. 147
- `SUG` – Z. 178
- `sugIndex()` – Z. 179
- `sugShow(list)` – Z. 189
- `sugUpdate()` – Z. 194
- `sugGo(li)` – Z. 203
- `fokusHTML(F)` – Z. 231 – Studie im Fokus (data/fokus.json): neueste Besprechung offen, ältere eingeklappt
- `renderNews()` – Z. 243
- `allItems(tops)` – Z. 267
- `GOALS` – Z. 275 – Ziele: Themen sind redaktionell zugeordnet, Supplement-Wirkungen werden über die Kategorie (kat) der Wirkungsü
- `renderZiel()` – Z. 284
- `renderStart()` – Z. 310
- `renderVergleich()` – Z. 356
- `RISK_RX` – Z. 383
- `renderSicherheit()` – Z. 384
- `WW_ART` – Z. 411 – --- Wechselwirkungen (data/wechselwirkungen.json) und Stack-Baukasten ---
- `WW` – Z. 412
- `loadWW()` – Z. 413
- `wwCard(i)` – Z. 415
- `renderWW()` – Z. 423
- `MINERALE` – Z. 442
- `renderStack()` – Z. 443
- `ERI_KEY` – Z. 494
- `eriGet()` – Z. 495
- `eriSet(e)` – Z. 496
- `NOTIF` – Z. 503
- `erinnerungHTML()` – Z. 504
- `eriMelden(force)` – Z. 514
- `eriIcs()` – Z. 524
- `VERDICT` – Z. 554
- `renderMythen()` – Z. 555
- `DISCLAIMER` – Z. 573 – --- Hinweise und Haftungsausschluss ---
- `disclaimerHTML(short)` – Z. 578
- `SITE` – Z. 583 – --- Teilen: feste Adresse, damit es auch aus der installierten App und der claude.ai-Fassung klappt ---
- `REPO` – Z. 593 – --- Melden: schwebender Knopf; Meldungen werden als GitHub-Issues gesammelt und bei der nächsten Aktualisierun
- `fabText()` – Z. 595
- `fabOpen(open)` – Z. 599

## js/werkzeuge.js (401 Zeilen)
Einführung (Tour), Haftungsausschluss, „Für dich berechnet“, Glossar, Forschungsverlauf

- `TOUR_KEY` – Z. 2 – Einführung (Tour), Haftungsausschluss, „Für dich berechnet“, Glossar, Forschungsverlauf
- `TOUR` – Z. 3
- `tourRect(els)` – Z. 22
- `startTour()` – Z. 28
- `endTour()` – Z. 34
- `showStep(i)` – Z. 38
- `placeTour()` – Z. 57
- `renderHinweis()` – Z. 87
- `renderDatenschutz()` – Z. 94 – Datenschutzhinweis (DSGVO, TDDDG). Stand bei Änderungen an Diensten oder Speicherung anpassen.
- `renderArbeitsweise()` – Z. 114 – --- So arbeiten wir: Methodik der ganzen Seite ---
- `THEMES` – Z. 185 – --- Farbschema: automatisch (Systemeinstellung), hell oder dunkel ---
- `themeSet(v, save)` – Z. 188
- `DOSIS` – Z. 204
- `TESTS` – Z. 223 – Testauswertung: nur Formeln, die wörtlich im Abstract der zitierten Quelle stehen
- `drawTests(kg)` – Z. 237
- `selbstHTML(t)` – Z. 255
- `mountSelbst(t)` – Z. 267
- `GLOSSAR` – Z. 280 – --- Glossar ---
- `SKIP` – Z. 305
- `applyGlossar(root)` – Z. 306
- `GL_MAP` – Z. 327
- `showGl(el)` – Z. 328
- `renderGlossar()` – Z. 341
- `renderTimeline()` – Z. 350
- `KONSENS` – Z. 360 – ----- Abgleich mit Expertenkonsens und Verunreinigung (data/konsens.json) -----
- `ABGLEICH` – Z. 361
- `loadKonsensData()` – Z. 362
- `EU_ART` – Z. 365 – Zugelassene Gesundheitsangaben der EU (Verordnung 432/2012)
- `euHTML(e)` – Z. 366
- `verunreinigungHTML()` – Z. 373
- `loadKonsens(id)` – Z. 377
- `loadScreening(id)` – Z. 386

## js/diagramme.js (169 Zeilen)
Tooltip, Tabellen und Diagrammtypen (CHARTS)

- `showTip(evt, html)` – Z. 5
- `hideTip()` – Z. 12
- `mount(id, svg, tbl)` – Z. 13
- `CHARTS` – Z. 34

## js/app.js (46 Zeilen)
App (PWA, Offline) und Start der Seite – muss als letzte Datei geladen werden

- `PWA` – Z. 2 – App (PWA, Offline) und Start der Seite – muss als letzte Datei geladen werden
- `SPEICHER_V` – Z. 4 – Läuft die Seite als installierte App? Dann braucht es keinen Installieren-Knopf.
- `STANDALONE` – Z. 5
- `offlineInfo()` – Z. 9
- `speichernAlles()` – Z. 10
- `appButton()` – Z. 14
- `offlineHinweis()` – Z. 20 – Offline-Hinweis: zeigt, dass der gespeicherte Stand angezeigt wird
