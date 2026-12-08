#!/usr/bin/env python3
# Quellen-Check fuer alle zitierten Arbeiten (data/topics/*.json, data/wechselwirkungen.json, data/konsens.json).
# Laeuft mit der PubMed-Abfrage (scan_all.py), kann aber auch einzeln gestartet werden: python3 tools/quellencheck.py
#
#  1. Rueckzuege und Korrekturen (PubMed): Publikationstyp UND Korrekturverweise (RetractionIn, ErratumIn,
#     ExpressionOfConcernIn, CorrectedandRepublishedIn) der zitierten Arbeit selbst.
#  2. Preprints (OpenAlex): Ist ein zitierter Preprint inzwischen in einer Zeitschrift erschienen?
#  3. Widerspruchs-Radar (OpenAlex): neue Uebersichtsarbeiten, die eine zitierte Uebersichtsarbeit zitieren und
#     noch in keinem Themenregister stehen. Sie koennen einen Befund bestaetigen, relativieren oder widerlegen.
#
# Gemeldet wird nur, was noch nicht in data/quellencheck_stand.json als gesichtet steht. Nach der inhaltlichen
# Pruefung traegt die Auswertung den Fall dort ein (Abschnitt "gesichtet"), damit er nicht erneut erscheint.
# Ergebnis: data/kandidaten/_quellencheck.json
import datetime, json, os, re, subprocess, sys, time, urllib.parse
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAND = os.path.join(ROOT, 'data', 'quellencheck_stand.json')
AUS = os.path.join(ROOT, 'data', 'kandidaten', '_quellencheck.json')
EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi'
OA = 'https://api.openalex.org/works'
FLAGPT = {'Retracted Publication', 'Expression of Concern', 'Corrected and Republished Article'}
FLAGCC = {'RetractionIn', 'ErratumIn', 'ExpressionOfConcernIn', 'CorrectedandRepublishedIn'}
PREPRINT_DOI = ('10.1101/', '10.51224/', '10.31236/', '10.31219/', '10.21203/', '10.48550/', '10.20944/')
UEBERSICHT = re.compile(r'(metaanaly|metaregress|systematisch|umbrella|netzwerk|positionspapier|konsens|leitlinie|review)', re.I)
TITEL = 'meta-analysis|meta-regression|systematic review|umbrella review|position stand'
# Wie bei der PubMed-Abfrage: Patientengruppen, Kinder und Tierversuche gehoeren nicht zum Fokus der Seite.
AUSSCHLUSS = re.compile(r'(patient|disease|cancer|stroke|diabet|obes|copd|arthritis|osteoarth|parkinson|dementia|alzheim|'
                        r'multiple sclerosis|hiv|kidney|dialys|surgery|postoperative|rehabilit|pregnan|postpartum|polycystic|'
                        r'child|children|adolescen|paediatric|pediatric|rats?\b|mice|mouse|rodent|in vitro)', re.I)


def curl(url, data=None):
    args = ['curl', '-sS', '-m', '120', url] + (['-d', data] if data else [])
    for versuch in range(5):
        out = subprocess.run(args, capture_output=True, text=True).stdout
        if out.strip():
            return out
        time.sleep(2 + 3 * versuch)
    sys.exit('Nicht erreichbar: ' + url[:80])


def oa(params):
    for versuch in range(5):
        try:
            return json.loads(curl(OA + '?' + urllib.parse.urlencode(params)))
        except json.JSONDecodeError:
            time.sleep(3 + 3 * versuch)
    sys.exit('OpenAlex liefert keine gueltige Antwort.')


def zitierte():
    """{schluessel: dict(pmid, doi, typ, jahr, zitiert=[(datei, key)])}, zusammengefasst nach PMID bzw. DOI."""
    res = {}
    dateien = [(f[:-5], os.path.join(ROOT, 'data', 'topics', f)) for f in sorted(os.listdir(os.path.join(ROOT, 'data', 'topics'))) if f.endswith('.json')]
    dateien += [(d, os.path.join(ROOT, 'data', d + '.json')) for d in ('wechselwirkungen', 'konsens')]
    for name, pfad in dateien:
        for k, s in json.load(open(pfad)).get('sources', {}).items():
            pmid, doi = str(s.get('pmid') or ''), (s.get('doi') or '').lower()
            if not (pmid or doi):
                continue
            q = res.setdefault(pmid or doi, dict(pmid=pmid, doi=doi, typ=s.get('type', ''), jahr=s.get('year'), kurz=s.get('short', k), zitiert=[]))
            q['doi'] = q['doi'] or doi
            q['zitiert'].append([name, k])
    return res


def korrekturen(Q, gesichtet):
    ids = sorted({q['pmid'] for q in Q.values() if q['pmid']})
    treffer = []
    for i in range(0, len(ids), 150):
        for versuch in range(5):
            try:
                root = ET.fromstring(curl(EU, 'db=pubmed&retmode=xml&id=' + ','.join(ids[i:i + 150]))); break
            except ET.ParseError:  # PubMed antwortet bei Ueberlast mit einer Fehlermeldung statt XML
                time.sleep(3 + 3 * versuch)
        else:
            sys.exit('PubMed liefert kein gueltiges XML.')
        for a in root.findall('.//PubmedArticle'):
            m = a.find('MedlineCitation'); p = m.findtext('PMID')
            pt = {e.text for e in m.findall('Article/PublicationTypeList/PublicationType')} & FLAGPT
            cc = [dict(art=c.get('RefType'), pmid=c.findtext('PMID'), quelle=c.findtext('RefSource'))
                  for c in m.findall('CommentsCorrectionsList/CommentsCorrections') if c.get('RefType') in FLAGCC]
            neu = [c for c in cc if (c['pmid'] or c['quelle']) not in gesichtet.get(p, [])]
            if neu or (pt and not gesichtet.get(p)):
                treffer.append(dict(pmid=p, titel=''.join(m.find('Article/ArticleTitle').itertext()),
                                    publikationstyp=sorted(pt), hinweise=neu, zitiert=Q[p]['zitiert']))
        time.sleep(0.4)
    return len(ids), treffer


def preprints(Q, gesichtet):
    treffer = []
    for q in Q.values():
        if not q['doi'] or not ('preprint' in q['typ'].lower() or q['doi'].startswith(PREPRINT_DOI)) or q['doi'] in gesichtet:
            continue
        w = oa({'filter': 'doi:' + q['doi'], 'select': 'id,doi,type,title,publication_year,primary_location'})['results']
        if w and w[0]['type'] != 'preprint' and (w[0]['doi'] or '').lower().replace('https://doi.org/', '') != q['doi']:
            neu_doi = w[0]['doi'].lower().replace('https://doi.org/', '')
            bereits = [x['zitiert'] for x in Q.values() if x['doi'] == neu_doi]
            treffer.append(dict(preprint_doi=q['doi'], kurz=q['kurz'], zitiert=q['zitiert'], erschienen_doi=neu_doi,
                                titel=w[0]['title'], jahr=w[0]['publication_year'],
                                zeitschrift=((w[0].get('primary_location') or {}).get('source') or {}).get('display_name'),
                                zeitschriftenfassung_schon_zitiert=bereits[0] if bereits else None))
        time.sleep(0.15)
    return treffer


def radar(Q, stand, gesichtet):
    """Neue Uebersichtsarbeiten, die zitierte Uebersichtsarbeiten zitieren und in keinem Register stehen."""
    cache = stand.setdefault('openalex_ids', {})
    kern = [q for q in Q.values() if q['doi'] and UEBERSICHT.search(q['typ'])]
    offen = [q['doi'] for q in kern if q['doi'] not in cache]
    for i in range(0, len(offen), 50):
        for w in oa({'filter': 'doi:' + '|'.join(offen[i:i + 50]), 'select': 'id,doi', 'per-page': 50})['results']:
            cache[(w['doi'] or '').lower().replace('https://doi.org/', '')] = w['id'].rsplit('/', 1)[-1]
        time.sleep(0.15)
    w2q = {cache[q['doi']]: q for q in kern if cache.get(q['doi'])}
    bekannt = set(Q) | {q['doi'] for q in Q.values()}
    regdir = os.path.join(ROOT, 'data', 'screening')
    for f in os.listdir(regdir):
        if f.endswith('.json'):
            bekannt |= set(json.load(open(os.path.join(regdir, f)))['r'])
    seit = stand.get('radar_seit', (datetime.date.today() - datetime.timedelta(days=14)).isoformat())
    funde = {}
    def abfrage(gruppe):
        # Ohne API-Schluessel liefert OpenAlex nur eine Seite (max. 200). Zu volle Gruppen werden geteilt.
        r = oa({'filter': f"cites:{'|'.join(gruppe)},from_publication_date:{seit},title.search:{TITEL}",
                'select': 'id,doi,ids,title,publication_year,referenced_works', 'per-page': 200})
        time.sleep(0.15)
        if r['meta']['count'] > 200 and len(gruppe) > 1:
            return abfrage(gruppe[:len(gruppe) // 2]) + abfrage(gruppe[len(gruppe) // 2:])
        return r['results']

    ws = sorted(w2q)
    for i in range(0, len(ws), 50):
        for w in abfrage(ws[i:i + 50]):
            pmid = ((w.get('ids') or {}).get('pmid') or '').rsplit('/', 1)[-1]
            doi = (w['doi'] or '').lower().replace('https://doi.org/', '')
            wid = w['id'].rsplit('/', 1)[-1]
            if wid in funde or (pmid and pmid in bekannt) or (doi and doi in bekannt) or wid in gesichtet or AUSSCHLUSS.search(w['title'] or ''):
                continue
            # Relevant ist eine Arbeit fuer ein Thema, wenn sie mindestens zwei seiner zitierten Uebersichtsarbeiten zitiert.
            je_thema = {}
            for x in w.get('referenced_works', []):
                q = w2q.get(x.rsplit('/', 1)[-1])
                for t in {t for t, _ in q['zitiert']} if q else ():
                    je_thema.setdefault(t, []).append(q['kurz'])
            themen = {t: v for t, v in je_thema.items() if len(v) >= 2}
            if themen:
                funde[wid] = dict(titel=w['title'], jahr=w['publication_year'], pmid=pmid or None, doi=doi or None,
                                  themen=sorted(themen), zitiert_unsere=sorted({k for v in themen.values() for k in v}))
    return seit, len(w2q), dict(sorted(funde.items(), key=lambda x: (x[1]['themen'], x[1]['titel'] or '')))


def main():
    stand = json.load(open(STAND)) if os.path.exists(STAND) else {}
    gs = stand.setdefault('gesichtet', {})
    Q = zitierte()
    n, korr = korrekturen(Q, gs.setdefault('korrekturen', {}))
    pre = preprints(Q, gs.setdefault('preprints', {}))
    seit, nk, rad = radar(Q, stand, gs.setdefault('radar', {}))
    heute = datetime.date.today().isoformat()
    # Ergebnisse eines nicht ausgewerteten Laufs bleiben erhalten (wie bei den Themen-Kandidaten).
    alt = json.load(open(AUS)) if os.path.exists(AUS) else {}
    if alt and not alt.get('bearbeitet', False):
        rad = {**alt.get('radar', {}), **rad}
    os.makedirs(os.path.dirname(AUS), exist_ok=True)
    json.dump(dict(datum=heute, bearbeitet=False, geprueft=dict(pmids=n, preprints_und_quellen=len(Q), radar_uebersichtsarbeiten=nk, radar_seit=seit),
                   korrekturen=korr, preprints=pre, radar=rad), open(AUS, 'w'), ensure_ascii=False, indent=1)
    stand['radar_seit'] = heute
    json.dump(stand, open(STAND, 'w'), ensure_ascii=False, indent=1)
    print(f'{n} PMIDs geprüft: {len(korr)} neue Rückzüge/Korrekturen/Bedenken, {len(pre)} Preprints inzwischen erschienen, '
          f'{len(rad)} neue Übersichtsarbeiten im Radar ({nk} zitierte Übersichtsarbeiten, seit {seit}).')


if __name__ == '__main__':
    main()
