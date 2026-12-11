#!/usr/bin/env python3
"""Erzeugt docs/CODEKARTE.md: alle Funktionen und Konstanten in js/*.js mit Zeile und Kurzkommentar.
Zweck: schneller Überblick, ohne die Dateien ganz lesen zu müssen. Aufruf: python3 tools/codekarte.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER = re.findall(r'<script src="js/([\w-]+)\.js"></script>', open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read())  # Reihenfolge wie in index.html
out = ['# Codekarte', '', 'Automatisch erzeugt mit `python3 tools/codekarte.py` – nicht von Hand bearbeiten.',
       'Ladereihenfolge: ' + ' → '.join(f'js/{n}.js' for n in ORDER) + ' (app.js zuletzt).', '']
for n in ORDER:
    p = os.path.join(ROOT, 'js', n + '.js'); lines = open(p, encoding='utf-8').read().split('\n')
    head = lines[0].strip().strip('/* ').strip(' */') if lines[0].startswith('/*') else ''
    out += [f'## js/{n}.js ({len(lines)} Zeilen)', head, '']
    for i, l in enumerate(lines, 1):
        m = re.match(r'(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)|(?:const|let)\s+([A-Z][A-Z0-9_]+)\s*=', l)
        if not m: continue
        name = m.group(1) or m.group(3); args = f'({m.group(2)})' if m.group(1) else ''
        prev = lines[i - 2].strip() if i > 1 else ''
        note = re.sub(r'^/\*+|\*+/$|^//', '', prev).strip() if prev.startswith(('/*', '//')) else ''
        out.append(f'- `{name}{args}` – Z. {i}' + (f' – {note[:110]}' if note else ''))
    out.append('')
open(os.path.join(ROOT, 'docs', 'CODEKARTE.md'), 'w', encoding='utf-8').write('\n'.join(out))
print('docs/CODEKARTE.md:', sum(1 for l in out if l.startswith('- ')), 'Einträge')
