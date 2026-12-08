#!/usr/bin/env python3
# Volltext-Abgleich über Europe PMC: Welche zitierten Arbeiten sind als freier Volltext verfügbar?
# Läuft mit der PubMed-Abfrage (scan_all.py), kann aber auch einzeln gestartet werden: python3 tools/volltext.py
#
#  - Trägt bei jeder zitierten Quelle mit PMID die PMCID ein (Feld "pmcid"), wenn der Volltext frei lesbar ist;
#    die Seite verlinkt ihn im Literaturverzeichnis („Volltext frei“).
#  - Listet Quellen, die bisher nur nach Abstract ausgewertet wurden ("basis": "Abstract"), obwohl ein freier
#    Volltext existiert, nach data/kandidaten/_volltext.json. Die Auswertung prüft daran die Zahlen auf der Seite
#    (genauere Effektgrößen, Untergruppen, Dosierungen) und setzt danach "basis": "Volltext".
#    Erledigte oder bewusst übergangene Quellen stehen in data/quellencheck_stand.json unter gesichtet.volltext.
# Europe PMC (https://www.ebi.ac.uk/europepmc/webservices/rest) braucht keinen Schlüssel. Ist es nicht erreichbar,
# liefert PubMed die PMCIDs (ohne Lizenzangabe).
import datetime, json, os, subprocess, sys, time, urllib.parse
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EPMC = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search'
EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi'
STAND = os.path.join(ROOT, 'data', 'quellencheck_stand.json')
AUS = os.path.join(ROOT, 'data', 'kandidaten', '_volltext.json')


def curl(url, data=None):
    for versuch in range(4):
        out = subprocess.run(['curl', '-sS', '-m', '90', url] + (['-d', data] if data else []), capture_output=True, text=True).stdout
        if out.strip():
            return out
        time.sleep(2 + 3 * versuch)
    return ''


def dateien():
    d = [os.path.join(ROOT, 'data', 'topics', f) for f in sorted(os.listdir(os.path.join(ROOT, 'data', 'topics'))) if f.endswith('.json')]
    return d + [os.path.join(ROOT, 'data', x + '.json') for x in ('wechselwirkungen', 'konsens')]


def europepmc(pmids):
    """{pmid: (pmcid, offen)} über Europe PMC; None, wenn nicht erreichbar."""
    res = {}
    for i in range(0, len(pmids), 80):
        q = 'SRC:MED AND (' + ' OR '.join(f'EXT_ID:{p}' for p in pmids[i:i + 80]) + ')'
        out = curl(EPMC + '?' + urllib.parse.urlencode({'query': q, 'format': 'json', 'resultType': 'lite', 'pageSize': 1000}))
        try:
            for r in json.loads(out)['resultList']['result']:
                if r.get('pmid') and r.get('pmcid') and (r.get('inEPMC') == 'Y' or r.get('inPMC') == 'Y'):
                    res[r['pmid']] = (r['pmcid'], r.get('isOpenAccess') == 'Y')
        except (ValueError, KeyError):
            return None
        time.sleep(0.3)
    return res


def pubmed(pmids):
    res = {}
    for i in range(0, len(pmids), 150):
        try:
            root = ET.fromstring(curl(EU, 'db=pubmed&retmode=xml&id=' + ','.join(pmids[i:i + 150])))
        except ET.ParseError:
            continue
        for a in root.findall('.//PubmedArticle'):
            p = a.findtext('MedlineCitation/PMID')
            pmc = next((e.text for e in a.findall('PubmedData/ArticleIdList/ArticleId') if e.get('IdType') == 'pmc'), None)
            if pmc:
                res[p] = (pmc, None)
        time.sleep(0.4)
    return res


def main():
    daten = {p: json.load(open(p)) for p in dateien()}
    pmids = sorted({str(s['pmid']) for d in daten.values() for s in d.get('sources', {}).values() if s.get('pmid')})
    info = europepmc(pmids)
    quelle = 'Europe PMC'
    if info is None:
        info, quelle = pubmed(pmids), 'PubMed (Europe PMC nicht erreichbar)'
    stand = json.load(open(STAND)) if os.path.exists(STAND) else {}
    gesichtet = stand.setdefault('gesichtet', {}).setdefault('volltext', {})
    offen, geaendert = {}, 0
    for pfad, d in daten.items():
        neu = False
        name = os.path.basename(pfad)[:-5]
        in_kern = {k for x in d.get('takeaways', []) for k in x.get('s', [])}
        for k, s in d.get('sources', {}).items():
            p = str(s.get('pmid') or '')
            if p in info and s.get('pmcid') != info[p][0]:
                s['pmcid'] = info[p][0]; neu = True
            if p in info and s.get('basis') == 'Abstract' and p not in gesichtet:
                e = offen.setdefault(p, dict(pmid=p, pmcid=info[p][0], offene_lizenz=info[p][1], kurz=s.get('short'), typ=s.get('type'), zitiert=[], kernaussage=False))
                e['zitiert'].append([name, k]); e['kernaussage'] |= k in in_kern
        if neu:
            geaendert += 1
            open(pfad, 'w').write(json.dumps(d, ensure_ascii=False, indent=1))
    # Zuerst Übersichtsarbeiten, die eine Kernaussage stützen
    liste = sorted(offen.values(), key=lambda e: (not e['kernaussage'], 'meta' not in (e['typ'] or '').lower() and 'umbrella' not in (e['typ'] or '').lower(), e['kurz'] or ''))
    os.makedirs(os.path.dirname(AUS), exist_ok=True)
    json.dump(dict(datum=datetime.date.today().isoformat(), quelle=quelle, bearbeitet=False, mit_volltext=len(info), geprueft=len(pmids), nur_abstract_mit_volltext=liste),
              open(AUS, 'w'), ensure_ascii=False, indent=1)
    json.dump(stand, open(STAND, 'w'), ensure_ascii=False, indent=1)
    print(f'{quelle}: {len(info)} von {len(pmids)} zitierten Arbeiten frei als Volltext; {geaendert} Dateien aktualisiert; '
          f'{len(liste)} bisher nur nach Abstract ausgewertet ({sum(e["kernaussage"] for e in liste)} davon mit Kernaussage).')


if __name__ == '__main__':
    main()
