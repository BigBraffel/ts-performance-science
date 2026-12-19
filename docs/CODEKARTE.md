# Codekarte

Automatisch erzeugt mit `python3 tools/codekarte.py` – nicht von Hand bearbeiten.
Ladereihenfolge: js/frueh.js → js/grundlagen.js → js/themen.js → js/seiten.js → js/werkzeuge.js → js/training.js → js/coach.js → js/sync.js → js/diagramme.js → js/app.js (app.js zuletzt).

## js/frueh.js (11 Zeilen)
Läuft vor dem Rendern: gespeichertes Farbschema setzen und – nur auf GitHub Pages – eine Content-Security-Policy aktivieren.


## js/grundlagen.js (199 Zeilen)
Konfiguration (Navigation, Themenliste), Hilfsfunktionen und globaler Zustand

- `NAV` – Z. 3 – ===== Themenverzeichnis: neue Themen hier eintragen (Datei data/topics/<id>.json, Register data/screening/<id>
- `NAV_WERKZEUGE` – Z. 157 – Werkzeuge im Menü: [Seite, Symbol, Name, nur auf breiten Bildschirmen (auf dem Handy in der unteren Leiste)]
- `TOOLS` – Z. 159 – Alle Seiten ohne Themendatei (für die Suche)
- `AVAILABLE` – Z. 161
- `PAGES` – Z. 163
- `SUPPS` – Z. 164
- `TAGS` – Z. 168
- `MEHR_OFFEN` – Z. 182
- `mehrBuendeln(root)` – Z. 183

## js/themen.js (388 Zeilen)
Navigation, Laden und Darstellung eines Themas inkl. Wirkungsübersicht und Zielgruppen

- `routeOf(hash)` – Z. 3 – ----- Navigation -----
- `navItem(it, cur)` – Z. 12
- `renderNav(cur)` – Z. 17
- `scrollToId(id)` – Z. 28
- `WIDE` – Z. 37 – Inhaltsverzeichnis: ab 1400 px als rechte Spalte, sonst in der Seitenleiste; der aktuelle Abschnitt wird marki
- `placeToc()` – Z. 38
- `tocSpy()` – Z. 41
- `spyUpdate()` – Z. 42
- `load()` – Z. 51 – ----- Laden -----
- `setMenu(open)` – Z. 76
- `findTitle(id)` – Z. 78
- `renderPlanned(id)` – Z. 79
- `citeList(keys)` – Z. 85 – ----- Thema rendern -----
- `LV_NAMES` – Z. 86
- `srcLevel(type)` – Z. 87
- `rankFindings(v, t)` – Z. 95
- `DOS_ART` – Z. 110 – Dosierung: Mindestdosis, Obergrenze des Nutzens, Nebenwirkungen, Sicherheitsgrenze – nur Werte aus den zitiert
- `dosisHTML(t)` – Z. 111
- `kernFigs(t)` – Z. 122 – Wichtigste Abbildungen eines Themas (Feld kern: Abbildungs-IDs aus vars) – erscheinen zusätzlich im Kurzfazit
- `kernHTML(t)` – Z. 123
- `renderTopic(t)` – Z. 139
- `LT_TEXT` – Z. 254 – ----- Wirkungsübersicht -----
- `evLetter(it, sources)` – Z. 255
- `EFF_TEXT` – Z. 265
- `effClass(it)` – Z. 266
- `ltHTML(it, sources, small)` – Z. 273
- `AREAS` – Z. 278
- `KAT` – Z. 279
- `ICON_DOC` – Z. 283
- `ICON_PERS` – Z. 284
- `effLabel(it)` – Z. 285
- `effGlyph(it)` – Z. 293
- `newestYear(keys, sources)` – Z. 303
- `oldNote(keys, sources)` – Z. 304
- `ZG` – Z. 312
- `ZG_KURZ` – Z. 313
- `zgButtons(id)` – Z. 318
- `mergeRows(items, sources, kat)` – Z. 322
- `mxRow(it, opt)` – Z. 344
- `mxGroup(title, sub, items, opt, open = true)` – Z. 354
- `MX_COLS` – Z. 361
- `renderMx()` – Z. 362
- `mxLegend()` – Z. 368

## js/seiten.js (610 Zeilen)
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
- `renderStart()` – Z. 311
- `renderVergleich()` – Z. 358
- `RISK_RX` – Z. 385
- `renderSicherheit()` – Z. 386
- `WW_ART` – Z. 413 – --- Wechselwirkungen (data/wechselwirkungen.json) und Stack-Baukasten ---
- `WW` – Z. 414
- `loadWW()` – Z. 415
- `wwCard(i)` – Z. 417
- `renderWW()` – Z. 425
- `MINERALE` – Z. 444
- `renderStack()` – Z. 445
- `ERI_KEY` – Z. 496
- `eriGet()` – Z. 497
- `eriSet(e)` – Z. 498
- `NOTIF` – Z. 505
- `erinnerungHTML()` – Z. 506
- `eriMelden(force)` – Z. 516
- `eriIcs()` – Z. 526
- `VERDICT` – Z. 556
- `renderMythen()` – Z. 557
- `DISCLAIMER` – Z. 575 – --- Hinweise und Haftungsausschluss ---
- `disclaimerHTML(short)` – Z. 581
- `SITE` – Z. 586 – --- Teilen: feste Adresse, damit es auch aus der installierten App und der claude.ai-Fassung klappt ---
- `REPO` – Z. 596 – --- Melden: schwebender Knopf; Meldungen werden als GitHub-Issues gesammelt und bei der nächsten Aktualisierun
- `fabText()` – Z. 598
- `fabOpen(open)` – Z. 602

## js/werkzeuge.js (406 Zeilen)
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
- `THEMES` – Z. 190 – --- Farbschema: automatisch (Systemeinstellung), hell oder dunkel ---
- `themeSet(v, save)` – Z. 193
- `DOSIS` – Z. 209
- `TESTS` – Z. 228 – Testauswertung: nur Formeln, die wörtlich im Abstract der zitierten Quelle stehen
- `drawTests(kg)` – Z. 242
- `selbstHTML(t)` – Z. 260
- `mountSelbst(t)` – Z. 272
- `GLOSSAR` – Z. 285 – --- Glossar ---
- `SKIP` – Z. 310
- `applyGlossar(root)` – Z. 311
- `GL_MAP` – Z. 332
- `showGl(el)` – Z. 333
- `renderGlossar()` – Z. 346
- `renderTimeline()` – Z. 355
- `KONSENS` – Z. 365 – ----- Abgleich mit Expertenkonsens und Verunreinigung (data/konsens.json) -----
- `ABGLEICH` – Z. 366
- `loadKonsensData()` – Z. 367
- `EU_ART` – Z. 370 – Zugelassene Gesundheitsangaben der EU (Verordnung 432/2012)
- `euHTML(e)` – Z. 371
- `verunreinigungHTML()` – Z. 378
- `loadKonsens(id)` – Z. 382
- `loadScreening(id)` – Z. 391

## js/training.js (448 Zeilen)
Trainingstagebuch: Wochenplan mit Kacheln (Ziehen oder Antippen), vorab eingerichtete Einheiten, Einheiten mit Ziel (Kraft, Hypertrophie, Kraftausdauer) oder Lauf,

- `TR_KEY` – Z. 3
- `TR_GRUPPEN` – Z. 4
- `TR_UEBUNGEN` – Z. 6 – Übungsbibliothek: g = Hauptmuskelgruppen (zählen je Arbeitssatz voll), kg = Körpergewicht (Gewicht = Zusatzlas
- `TR_U` – Z. 30
- `TR_ALIAS` – Z. 32 – Suchbegriffe je Übung (englische Namen, Abkürzungen, Umgangssprache); die Suche toleriert zusätzlich Tippfehle
- `trLev(a, b)` – Z. 57
- `trTokenScore(q, t)` – Z. 65
- `trSuche(q)` – Z. 72
- `TR_ZIELE` – Z. 83
- `TR_PAUSE` – Z. 85 – Pausenvorgaben: Kraft > 2 min für Trainierte (Grgic et al., 2018b), Hypertrophie > 60–90 s (Singer et al., 202
- `trLaden()` – Z. 87
- `TR` – Z. 88
- `trSpeichern()` – Z. 91
- `trWoche(iso)` – Z. 96
- `TR_TAGE` – Z. 103 – ----- Wochenplan: Kacheln per Ziehen (oder Antippen) auf Wochentage legen; der Plan wiederholt sich jede Woche
- `TR_KACHELN` – Z. 105 – Farbklassen der Kacheln: k-kraft, k-hypertrophie, k-kraftausdauer, k-lauf
- `trMontag(offset)` – Z. 108
- `trEinplanen(kachel, tag)` – Z. 110
- `trVerschieben(id, von, nach)` – Z. 114
- `trGruppenSaetze(liste, nurOk)` – Z. 117
- `trHinweise(e, plan)` – Z. 127 – Hinweise beim Eintragen und Planen; Texte und Schwellen aus dem Regelwerk des Coachs (data/coach.json, js/coac
- `trLetztes(ue, ohne)` – Z. 143
- `trSatzHTML(u, s, i, plan)` – Z. 149
- `trEinheitHTML(e, plan)` – Z. 160 – Editor für eine Einheit (plan = Planvorlage ohne Haken und Timer)
- `trPlanHTML()` – Z. 190
- `trVerlaufHTML()` – Z. 207
- `TR_PAUSE_TXT` – Z. 219
- `trSitzungHTML(e)` – Z. 223
- `trVorlageHTML(pe)` – Z. 237
- `renderTraining()` – Z. 247
- `trBeenden(e)` – Z. 265 – Beenden: nur abgehakte Sätze bleiben; ohne einen einzigen abgehakten Satz wird die Krafteinheit nicht gespeich
- `trStarten(vorlage, datum)` – Z. 281 – Einheit aus Planvorlage oder Kachel anlegen
- `trTimerStart(sek)` – Z. 319
- `trTimerStopp()` – Z. 326
- `trTimerZeigen()` – Z. 327
- `trTimerEnde()` – Z. 339

## js/coach.js (614 Zeilen)
Coach: verbindet Trainingstagebuch und Enzyklopädie.

- `CO` – Z. 7
- `coLaden()` – Z. 8
- `coWarum(k)` – Z. 28
- `CO_APP` – Z. 35
- `coD()` – Z. 38 – ----- Hilfsfunktionen -----
- `coE1rm(s, ue)` – Z. 56
- `coVerlauf(id)` – Z. 62
- `coMaxVerlauf(id, mitKg)` – Z. 71 – Höchste Wiederholungs- bzw. Sekundenzahl je Einheit (Körpergewicht ohne Zusatzlast bzw. mit mindestens „mitKg“
- `coTrend(pts, tage = 56)` – Z. 80 – Linearer Trend der letzten Wochen; x = Tage relativ zu heute (Zukunft positiv)
- `coStatus(pts)` – Z. 87
- `coLinie(id, pts, o = {})` – Z. 94 – ----- Diagramme (eigene, schlichte SVGs im Stil der Seite) -----
- `coBalken(id, rows, o = {})` – Z. 112
- `coWoche(woche)` – Z. 125 – ----- Wochenbilanz -----
- `coSkala(n, ziel)` – Z. 137
- `coBilanzHTML(woche)` – Z. 142
- `coSumme(von, bis, lauf)` – Z. 158 – Summe harter Sätze bzw. Laufkilometer in einem Zeitfenster (Tage vor heute, Ende ausschließlich)
- `coSpitze(lauf)` – Z. 163
- `coWochenReihe(lauf)` – Z. 169
- `coErmuedung()` – Z. 176 – ----- Ermüdung -----
- `coErmuedungHTML()` – Z. 189
- `coVorschlag(id, ziel)` – Z. 202 – ----- Vorschlag für die nächste Einheit -----
- `coVorschlagHTML(id, ziel)` – Z. 211
- `coUebungswahl(einheiten)` – Z. 220 – Übungswahl je Muskel: Regeln mit „wenn“ (eine dieser Übungen kommt in Hypertrophie-Einheiten vor) und „fehlt“ 
- `coPlanCheckHTML()` – Z. 225
- `CO_VOR` – Z. 261 – ----- Tagesplan: Einheit und Stack verbinden -----
- `CO_TAEGLICH` – Z. 262
- `coVorherFuer(x, kg, stack, schon = new Set()` – Z. 265
- `coVorherListe()` – Z. 279 – Für Push-Erinnerungen (sync.js): Einnahme vor geplanten Einheiten mit Uhrzeit
- `coHeuteHTML()` – Z. 288
- `CO_PHASEN` – Z. 319 – ----- Ernährungsphase: Diät, Erhaltung oder Aufbau verändert die Erwartung an Muskeln, Kraft und Ausdauer ----
- `coPhaseTipps()` – Z. 320
- `coPhaseHTML()` – Z. 324
- `coMeineThemen()` – Z. 332 – ----- Persönlicher Forschungs-Feed -----
- `coFeedHTML()` – Z. 354
- `coFortschrittHTML()` – Z. 367
- `CO_STUFEN` – Z. 386 – Stufen: [Übung, Ziel, Art („wdh“, „sek“ oder Zusatzlast in kg)]; Kriterien sind Faustregeln der App
- `coStufenHTML()` – Z. 393
- `CO_ZIELARTEN` – Z. 410 – ----- Ziele mit Rückwärtsplanung -----
- `coZielDaten(z)` – Z. 411
- `coZielHTML(z, i)` – Z. 418
- `coZielFormHTML()` – Z. 436
- `coCS()` – Z. 451 – ----- Laufen -----
- `coLaufHTML()` – Z. 458
- `CO_EXP` – Z. 476 – ----- Selbstexperimente (A/B im Wechsel, optional verblindet) -----
- `coExpWerte(x)` – Z. 483
- `coExpAnalyse(x, w)` – Z. 493 – Randomisierungstest: alle Zuordnungen, die das Blockschema (je zwei Einheiten AB oder BA) erlaubt
- `coExpHTML(x, i)` – Z. 505
- `coExpFormHTML()` – Z. 524
- `CO_TABS` – Z. 541
- `renderCoach()` – Z. 542
- `coZeichnen()` – Z. 563

## js/sync.js (200 Zeilen)
Online-Sicherung und Push-Erinnerungen über den eigenen Sync-Server (worker/, Cloudflare).

- `SY_KEY` – Z. 4
- `syGet()` – Z. 5
- `sySet(s)` – Z. 6
- `syApiUrl()` – Z. 8
- `syIdb(mode, fn)` – Z. 17 – Schlüssel aus dem Passwort ableiten und nicht exportierbar in IndexedDB ablegen (das Passwort selbst wird nie 
- `syAbleiten(pass, key)` – Z. 25
- `syVerschluesseln(obj)` – Z. 30
- `syEntschluesseln(blob, k)` – Z. 35
- `syAnfrage(pfad, opt = {})` – Z. 39
- `syPaket()` – Z. 47 – ----- Datenabgleich: zuletzt geändert gewinnt (ein Nutzer, meist ein Gerät gleichzeitig) -----
- `syAnwenden(o)` – Z. 48
- `syncMerken()` – Z. 56 – Von den Speicherstellen aufgerufen: Änderung merken und gebündelt hochladen
- `syAbgleich()` – Z. 61
- `syAbo(neu)` – Z. 78
- `sySwInfo()` – Z. 88 – Für den Service Worker: Server-Adresse und Schlüssel, damit er beim Push den Meldungstext holen kann
- `syPushAbgleich(force)` – Z. 89
- `renderSync()` – Z. 108

## js/diagramme.js (211 Zeilen)
Tooltip, Tabellen und Diagrammtypen (CHARTS)

- `showTip(evt, html)` – Z. 5
- `hideTip()` – Z. 12
- `mount(id, svg, tbl)` – Z. 13
- `CHARTS` – Z. 37

## js/app.js (46 Zeilen)
App (PWA, Offline) und Start der Seite – muss als letzte Datei geladen werden

- `PWA` – Z. 2 – App (PWA, Offline) und Start der Seite – muss als letzte Datei geladen werden
- `SPEICHER_V` – Z. 4 – Läuft die Seite als installierte App? Dann braucht es keinen Installieren-Knopf.
- `STANDALONE` – Z. 5
- `offlineInfo()` – Z. 9
- `speichernAlles()` – Z. 10
- `appButton()` – Z. 14
- `offlineHinweis()` – Z. 20 – Offline-Hinweis: zeigt, dass der gespeicherte Stand angezeigt wird
