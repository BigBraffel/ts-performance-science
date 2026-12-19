#!/usr/bin/env python3
# Formale Pruefung: gueltiges JSON, alle zitierten Quellen vorhanden, Abbildungen vollstaendig, kein ungenutzter Code.
# Laeuft bei jeder Aenderung automatisch (GitHub Actions); Fehler werden im Lauf angezeigt.
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fehler = []

def keys_in(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k == 's' and isinstance(v, list):
                yield from (x for x in v if isinstance(x, str))
            elif k != 'cite':
                yield from keys_in(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from keys_in(v)

for sub in ('topics', 'screening', 'kandidaten'):
    d = os.path.join(ROOT, 'data', sub)
    if not os.path.isdir(d):
        continue
    for f in sorted(os.listdir(d)):
        if not f.endswith('.json'):
            continue
        p = os.path.join(d, f)
        try:
            j = json.load(open(p))
        except Exception as e:
            fehler.append(f'{sub}/{f}: kein gültiges JSON ({e})'); continue
        if sub != 'topics':
            continue
        src = j.get('sources', {})
        if not (j.get('kurz') or '').strip():
            fehler.append(f'{sub}/{f}: Ein-Satz-Fazit "kurz" fehlt')
        for k in set(keys_in({x: j.get(x) for x in ('rx', 'takeaways', 'vars', 'timeline', 'def')})):
            if k not in src:
                fehler.append(f'{sub}/{f}: Quelle "{k}" wird zitiert, fehlt aber in sources')
        for k, s in src.items():
            if not s.get('apa'):
                fehler.append(f'{sub}/{f}: Quelle "{k}" ohne APA-Angabe')
        for e in j.get('timeline', []):
            if e.get('tag') not in ('neu', 'conf', 'rel', 'contra'): fehler.append(f'{sub}/{f}: Forschungsverlauf {e.get("y")} mit unbekanntem Tag "{e.get("tag")}"')
        for v in j.get('vars', []):
            for fg in v.get('figs', []):
                if fg.get('type') not in ('trend', 'forest', 'dots', 'bars', 'lineci', 'tiers', 'dosis', 'richtung', 'paare'): fehler.append(f'{sub}/{f}: Abbildung "{fg.get("id")}" mit unbekanntem Typ "{fg.get("type")}"')
        for fg in j.get('trend', []):
            for pt in fg.get('data', []):
                if pt.get('s') not in src: fehler.append(f'{sub}/{f}: Verlaufsdiagramm "{fg.get("id")}" zitiert fehlende Quelle "{pt.get("s")}"')
        vids = {v['id'] for v in j.get('vars', [])}
        for g in j.get('matrix', []):
            for k in ('bereich', 'ziel', 'kat', 'items'):
                if k not in g: fehler.append(f'{sub}/{f}: Matrix-Gruppe ohne Feld "{k}"')
            if g.get('bereich') not in ('Leistung', 'Regeneration', 'Gesundheit'):
                fehler.append(f'{sub}/{f}: Matrix-Gruppe "{g.get("ziel")}" mit unbekanntem Bereich')
            for it in g.get('items', []):
                n = it.get('n', '?')
                if it.get('g') not in ('A', 'B', 'C', 'D', '0'): fehler.append(f'{sub}/{f}: Wirkung "{n}" ohne gültigen Grad')
                if it.get('m') not in (None, -1, 0, 1, 2, 3, 4): fehler.append(f'{sub}/{f}: Wirkung "{n}" mit ungültiger Effektgröße')
                if it.get('m') not in (0, None) and it.get('d') not in ('auf', 'ab'): fehler.append(f'{sub}/{f}: Wirkung "{n}" ohne Richtung')
                if it.get('b') not in ('nutzen', 'schaden', 'neutral'): fehler.append(f'{sub}/{f}: Wirkung "{n}" ohne Bewertung')
                if it.get('v') not in vids: fehler.append(f'{sub}/{f}: Wirkung "{n}" verweist auf unbekannten Abschnitt')
                if it.get('pop', 'alle') not in ('alle', 'einsteiger', 'trainiert', 'aelter'): fehler.append(f'{sub}/{f}: Wirkung "{n}" mit unbekannter Zielgruppe "{it.get("pop")}"')
                if 'w' in it and not str(it['w']).strip(): fehler.append(f'{sub}/{f}: Wirkung "{n}" mit leerem Oberbegriff')
                for k in it.get('s', []):
                    if k not in src: fehler.append(f'{sub}/{f}: Wirkung "{n}" zitiert fehlende Quelle "{k}"')
        for v in j.get('vars', []):
            for fig in v.get('figs', []):
                if not fig.get('data'):
                    fehler.append(f'{sub}/{f}: Abbildung "{fig.get("id")}" ohne Daten')
                for m in (fig.get('data') if fig.get('type') == 'dosis' else []):
                    for k in m.get('s', []):
                        if k not in src: fehler.append(f'{sub}/{f}: Kosten-Nutzen-Abbildung "{fig.get("id")}" zitiert fehlende Quelle "{k}"')
        fids = {fg['id'] for v in j.get('vars', []) for fg in v.get('figs', [])}
        for k in j.get('kern', []):
            if k not in fids: fehler.append(f'{sub}/{f}: Kernabbildung "{k}" gibt es nicht')
        for dz in j.get('dosis', []):
            for m in dz.get('marks', []):
                if m.get('art') not in ('med', 'max', 'nw', 'safe'): fehler.append(f'{sub}/{f}: Dosis-Marke mit unbekannter Art "{m.get("art")}"')
                for k in m.get('s', []):
                    if k not in src: fehler.append(f'{sub}/{f}: Dosis-Marke zitiert fehlende Quelle "{k}"')

for m in json.load(open(os.path.join(ROOT, 'data', 'mythen.json')))['items']:
    tp = os.path.join(ROOT, 'data', 'topics', m['topic'] + '.json')
    src = json.load(open(tp))['sources'] if os.path.exists(tp) else {}
    for k in m['s']:
        if k not in src: fehler.append(f'mythen.json: „{m["m"][:40]}…“ zitiert fehlende Quelle "{k}" ({m["topic"]})')

ww = json.load(open(os.path.join(ROOT, 'data', 'wechselwirkungen.json')))
for i in ww['items']:
    nm = f'wechselwirkungen.json: {i["a"]} + {i["b"]}'
    for t in (i['a'], i['b']):
        if not os.path.exists(os.path.join(ROOT, 'data', 'topics', t + '.json')): fehler.append(f'{nm}: unbekanntes Thema "{t}"')
    if i.get('art') not in ('ergaenzt', 'kein', 'achtung', 'hemmt', 'unklar'): fehler.append(f'{nm}: unbekannte Art "{i.get("art")}"')
    if i.get('ev') not in ('hoch', 'moderat', 'niedrig'): fehler.append(f'{nm}: unbekannte Evidenz "{i.get("ev")}"')
    for k in i['s']:
        if k not in ww['sources']: fehler.append(f'{nm}: zitiert fehlende Quelle "{k}"')
    for x in i['t']:
        for sh in re.findall(r'\(([^()]*?, \d{4})\)', x):
            if not any(ww['sources'][k]['short'].replace('&', '&amp;') == sh or ww['sources'][k]['short'] == sh for k in i['s']): fehler.append(f'{nm}: Zitat "({sh})" ohne passende Quelle')

# Die Seite besteht aus index.html (Gerüst), css/style.css und js/*.js (in der Reihenfolge der <script>-Tags).
ks = json.load(open(os.path.join(ROOT, 'data', 'konsens.json')))
for t, k in ks['items'].items():
    if not os.path.exists(os.path.join(ROOT, 'data', 'topics', t + '.json')): fehler.append(f'konsens.json: unbekanntes Thema "{t}"')
    if k.get('abgleich') not in ('passt', 'teilweise', 'abweichend', 'keine'): fehler.append(f'konsens.json: {t}: unbekannter Abgleich "{k.get("abgleich")}"')
for k in ks['verunreinigung']['s']:
    if k not in ks['sources']: fehler.append(f'konsens.json: Verunreinigung zitiert fehlende Quelle "{k}"')
for x in ks['verunreinigung']['t'] + [ks['verunreinigung']['rat']]:
    for sh in re.findall(r'\(([^()]*?, \d{4})\)', x):
        if not any(ks['sources'][k]['short'].replace('&', '&amp;') == sh or ks['sources'][k]['short'] == sh for k in ks['verunreinigung']['s']): fehler.append(f'konsens.json: Zitat "({sh})" ohne passende Quelle')
fk = json.load(open(os.path.join(ROOT, 'data', 'fokus.json')))
for f in fk['items']:
    if not os.path.exists(os.path.join(ROOT, 'data', 'topics', f['thema'] + '.json')): fehler.append(f'fokus.json: unbekanntes Thema "{f["thema"]}"')
    for feld in ('titel', 'quelle', 'frage', 'methode', 'ergebnis', 'staerken', 'schwaechen', 'praxis'):
        if not f.get(feld): fehler.append(f'fokus.json: {f.get("datum")}: Feld "{feld}" fehlt')
if [f['datum'] for f in fk['items']] != sorted((f['datum'] for f in fk['items']), reverse=True): fehler.append('fokus.json: Einträge nicht nach Datum absteigend sortiert')

# Coach-Regelwerk: jede Regel verweist auf einen vorhandenen Abschnitt, dessen Quellen und (bei "aus") auf eine vorhandene Markierung
co = json.load(open(os.path.join(ROOT, 'data', 'coach.json')))
for k, r in co['regeln'].items():
    tp = os.path.join(ROOT, 'data', 'topics', r.get('thema', '') + '.json')
    if not os.path.exists(tp): fehler.append(f'coach.json: {k}: unbekanntes Thema "{r.get("thema")}"'); continue
    t = json.load(open(tp))
    if r.get('var') not in {v['id'] for v in t.get('vars', [])}: fehler.append(f'coach.json: {k}: Abschnitt "{r.get("var")}" fehlt in {r["thema"]}')
    for s in r.get('s', []):
        if s not in t.get('sources', {}): fehler.append(f'coach.json: {k}: Quelle "{s}" fehlt in {r["thema"]}')
    if not r.get('text'): fehler.append(f'coach.json: {k}: Text fehlt')
    a = r.get('aus')
    if a:
        if 'dosis' in a: marks = (t.get('dosis') or [{}])[a['dosis']].get('marks', []) if len(t.get('dosis') or []) > a['dosis'] else []
        else: marks = next((f['data'] for v in t.get('vars', []) for f in v.get('figs', []) if f['id'] == a.get('fig')), [])
        if not any(m.get('art') == a.get('art') if 'art' in a else m.get('l') == a.get('l') for m in marks): fehler.append(f'coach.json: {k}: Markierung für "aus" nicht gefunden')

html = open(os.path.join(ROOT, 'index.html')).read()
JS = re.findall(r'<script src="(js/[\w-]+\.js)"></script>', html)
for f in sorted(os.listdir(os.path.join(ROOT, 'js'))):
    if f'js/{f}' not in JS: fehler.append(f'js/{f} wird in index.html nicht geladen')
code = {f: open(os.path.join(ROOT, f)).read() for f in JS}
alljs = '\n'.join(code.values())
m = re.search(r'const AVAILABLE = \[(.*?)\]', alljs)
if m:
    for t in re.findall(r'"([^"]+)"', m.group(1)):
        if not os.path.exists(os.path.join(ROOT, 'data', 'topics', t + '.json')):
            fehler.append(f'js/grundlagen.js: Thema "{t}" freigeschaltet, aber data/topics/{t}.json fehlt')

# Ungenutzter Code: Funktionen/Konstanten, die nur deklariert, und CSS-Klassen, die nirgends verwendet werden.
# Klassen, die per Vorlage zusammengesetzt werden (z. B. `lv${n}`, `e${x}`), stehen in DYN.
DYN = re.compile(r'^(e[0-4m]|lv\d|chart-\w+|tag-\w+|ev-\w+|co-v\d|co-z-\w+)$')
css = open(os.path.join(ROOT, 'css', 'style.css')).read()
rest = html + '\n' + alljs
daten = ''.join(open(os.path.join(ROOT, 'data', 'topics', f)).read() for f in os.listdir(os.path.join(ROOT, 'data', 'topics')))
for n in sorted(set(re.findall(r'(?:function\s+|(?:const|let)\s+)([A-Za-z_$][\w$]*)', rest))):
    if len(re.findall(r'(?<![\w$])(?<![\w$)\]]\.)' + re.escape(n) + r'(?![\w$])', rest)) < 2:
        wo = next((f for f, c in code.items() if re.search(r'(?:function\s+|(?:const|let)\s+)' + re.escape(n) + r'(?![\w$])', c)), 'index.html')
        fehler.append(f'{wo}: "{n}" wird deklariert, aber nirgends verwendet')
for c in sorted(set(re.findall(r'\.([a-zA-Z][\w-]*)', re.sub(r'\d+\.\d+|url\([^)]*\)', '', css)))):
    if not DYN.match(c) and not re.search(r'(?<![\w-])' + re.escape(c) + r'(?![\w-])', rest + daten):
        fehler.append(f'css/style.css: Klasse ".{c}" wird nirgends verwendet')

# Offline-Cache: jede js/*.js-Datei muss in sw.js (SHELL) und in js/app.js (speichernAlles) stehen, sonst fehlt sie offline
sw = open(os.path.join(ROOT, 'sw.js')).read(); app = open(os.path.join(ROOT, 'js', 'app.js')).read()
for f in sorted(os.listdir(os.path.join(ROOT, 'js'))):
    for name, txt in (('sw.js', sw), ('js/app.js', app)):
        if f.endswith('.js') and f'"js/{f}"' not in txt: fehler.append(f'{name}: js/{f} fehlt in der Offline-Dateiliste')

if fehler:
    print('\n'.join(fehler)); sys.exit(1)
print('Alle Daten formal in Ordnung.')
