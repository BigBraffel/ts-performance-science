# Codekarte

Automatisch erzeugt mit `python3 tools/codekarte.py` – nicht von Hand bearbeiten.
Ladereihenfolge: js/frueh.js → js/grundlagen.js → js/themen.js → js/seiten.js → js/werkzeuge.js → js/diagramme.js → js/app.js (app.js zuletzt).

## js/frueh.js (11 Zeilen)
Läuft vor dem Rendern: gespeichertes Farbschema setzen und – nur auf GitHub Pages – eine Content-Security-Policy aktivieren.


## js/grundlagen.js (130 Zeilen)
Konfiguration (Navigation, Themenliste), Hilfsfunktionen und globaler Zustand

- `NAV` – Z. 3 – ===== Themenverzeichnis: neue Themen hier eintragen (Datei data/topics/<id>.json, Register data/screening/<id>
- `TOOLS` – Z. 111 – Werkzeuge: als kompakte Leiste unter der Suche
- `AVAILABLE` – Z. 113
- `PAGES` – Z. 115
- `SUPPS` – Z. 116
- `TAGS` – Z. 120

## js/themen.js (352 Zeilen)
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
- `renderTopic(t)` – Z. 107
- `LT_TEXT` – Z. 220 – ----- Wirkungsübersicht -----
- `evLetter(it, sources)` – Z. 221
- `EFF_TEXT` – Z. 231
- `effClass(it)` – Z. 232
- `ltHTML(it, sources, small)` – Z. 239
- `AREAS` – Z. 244
- `KAT` – Z. 245
- `ICON_DOC` – Z. 249
- `ICON_PERS` – Z. 250
- `effLabel(it)` – Z. 251
- `effGlyph(it)` – Z. 259
- `newestYear(keys, sources)` – Z. 269
- `oldNote(keys, sources)` – Z. 270
- `ZG` – Z. 278
- `ZG_KURZ` – Z. 279
- `zgButtons(id)` – Z. 282
- `mergeRows(items, sources, kat)` – Z. 286
- `mxRow(it, opt)` – Z. 308
- `mxGroup(title, sub, items, opt, open = true)` – Z. 318
- `MX_COLS` – Z. 325
- `renderMx()` – Z. 326
- `mxLegend()` – Z. 332

## js/seiten.js (587 Zeilen)
Werkzeugseiten: Übersicht, Suche, Neu, Mein Ziel, Start, Vergleich, Risiken, Wechselwirkungen, Stack, Mythen, Teilen, Melden

- `renderSupOverview()` – Z. 4
- `evidenzKarte(items)` – Z. 39
- `ballonLayout()` – Z. 62 – Ballons anordnen: Zielposition aus Evidenz und Effekt, Überlappungen werden auseinandergeschoben (seitlich inn
- `supItems()` – Z. 101
- `supOpt()` – Z. 111
- `drawSup()` – Z. 116
- `loadAll()` – Z. 154 – ===== Werkzeuge =====
- `NOW_YEAR` – Z. 162
- `OLD_AFTER` – Z. 163
- `searchEntries(t)` – Z. 167
- `snippet(text, words)` – Z. 180
- `renderSearch()` – Z. 190
- `SUG` – Z. 221
- `sugIndex()` – Z. 222
- `sugShow(list)` – Z. 232
- `sugUpdate()` – Z. 237
- `sugGo(li)` – Z. 246
- `fokusHTML(F)` – Z. 274 – Studie im Fokus (data/fokus.json): neueste Besprechung offen, ältere eingeklappt
- `renderNews()` – Z. 286
- `allItems(tops)` – Z. 310
- `GOALS` – Z. 318 – Ziele: Themen sind redaktionell zugeordnet, Supplement-Wirkungen werden über die Kategorie (kat) der Wirkungsü
- `renderZiel()` – Z. 327
- `renderStart()` – Z. 354
- `renderVergleich()` – Z. 400
- `RISK_RX` – Z. 427
- `renderSicherheit()` – Z. 428
- `WW_ART` – Z. 456 – --- Wechselwirkungen (data/wechselwirkungen.json) und Stack-Baukasten ---
- `WW` – Z. 457
- `loadWW()` – Z. 458
- `wwCard(i)` – Z. 460
- `renderWW()` – Z. 468
- `MINERALE` – Z. 487
- `renderStack()` – Z. 488
- `VERDICT` – Z. 534
- `renderMythen()` – Z. 535
- `DISCLAIMER` – Z. 553 – --- Hinweise und Haftungsausschluss ---
- `disclaimerHTML(short)` – Z. 558
- `SITE` – Z. 563 – --- Teilen: feste Adresse, damit es auch aus der installierten App und der claude.ai-Fassung klappt ---
- `REPO` – Z. 573 – --- Melden: schwebender Knopf; Meldungen werden als GitHub-Issues gesammelt und bei der nächsten Aktualisierun
- `fabText()` – Z. 575
- `fabOpen(open)` – Z. 579

## js/werkzeuge.js (381 Zeilen)
Einführung (Tour), Haftungsausschluss, „Für dich berechnet“, Glossar, Forschungsverlauf

- `TOUR_KEY` – Z. 2 – Einführung (Tour), Haftungsausschluss, „Für dich berechnet“, Glossar, Forschungsverlauf
- `TOUR` – Z. 3
- `tourRect(els)` – Z. 22
- `startTour()` – Z. 28
- `endTour()` – Z. 34
- `showStep(i)` – Z. 38
- `placeTour()` – Z. 57
- `renderHinweis()` – Z. 87
- `renderArbeitsweise()` – Z. 94 – --- So arbeiten wir: Methodik der ganzen Seite ---
- `THEMES` – Z. 165 – --- Farbschema: automatisch (Systemeinstellung), hell oder dunkel ---
- `themeSet(v, save)` – Z. 168
- `DOSIS` – Z. 184
- `TESTS` – Z. 203 – Testauswertung: nur Formeln, die wörtlich im Abstract der zitierten Quelle stehen
- `drawTests(kg)` – Z. 217
- `selbstHTML(t)` – Z. 235
- `mountSelbst(t)` – Z. 247
- `GLOSSAR` – Z. 260 – --- Glossar ---
- `SKIP` – Z. 285
- `applyGlossar(root)` – Z. 286
- `GL_MAP` – Z. 307
- `showGl(el)` – Z. 308
- `renderGlossar()` – Z. 321
- `renderTimeline()` – Z. 330
- `KONSENS` – Z. 340 – ----- Abgleich mit Expertenkonsens und Verunreinigung (data/konsens.json) -----
- `ABGLEICH` – Z. 341
- `loadKonsensData()` – Z. 342
- `EU_ART` – Z. 345 – Zugelassene Gesundheitsangaben der EU (Verordnung 432/2012)
- `euHTML(e)` – Z. 346
- `verunreinigungHTML()` – Z. 353
- `loadKonsens(id)` – Z. 357
- `loadScreening(id)` – Z. 366

## js/diagramme.js (147 Zeilen)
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
