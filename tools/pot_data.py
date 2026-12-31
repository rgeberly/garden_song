#!/usr/bin/env python3
"""The pots, crates, barrels and urns there are to kick, the gumball machine and the old soccer ball: js/data/pots.js (POT_LIST; js/142-kick-things.js,
js/145-kick-fun.js), as the prop editor's Chests and pots layer reads and saves it (tools/prop-editor.html, through serve.py's /api/pots-save).
save(new, was): checks it and writes it, as chest_data.py does the chests: never over a change made elsewhere meanwhile, the old file to the art
folder's backup/ each time."""
import os, sys, re, json, time, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chest_data as CD

FILE = os.path.join(CD.ROOT, 'js', 'data', 'pots.js')
HEAD = ("/* what there is to kick: where each stands (feet, the place's own px) and its kind (js/142-kick-things.js).\n"
        "   Made by the prop editor's Chests and pots layer (tools/prop-editor.html); it can be edited by hand too, kept as JSON. */\n")
KINDS = ('pot', 'crate', 'crate2', 'barrel', 'urn'); ONES = {'gum': 'gumball machine', 'ball': 'soccer ball'}          # (just one of each of these)


def load():
    t = open(FILE, encoding='utf-8').read(); return json.loads(t[t.index('const POT_LIST=') + len('const POT_LIST='):t.rindex(';')])


def clean(q, sizes):
    i = str(q.get('id', '')); k = q.get('kind')
    if not CD.KEY.match(i): raise ValueError('a pot has no proper id')
    name = 'pot ' + i
    if k not in KINDS and k not in ONES: raise ValueError('%s: no such kind: %s' % (name, k))
    if q.get('area') not in sizes: raise ValueError('%s can\'t go in "%s"' % (name, q.get('area')))
    if k == 'ball' and q['area'] != 'bayside': raise ValueError('the soccer ball only knows Bayside Park')
    w, h = sizes[q['area']]; return {'id': i, 'area': q['area'], 'x': CD.whole(q.get('x'), 0, w, name + ': x'), 'y': CD.whole(q.get('y'), 0, h, name + ': y'), 'kind': k}


def write(L):
    with open(FILE + '.new', 'w', encoding='utf-8', newline='\n') as f: f.write(HEAD + 'const POT_LIST=[\n' + ',\n'.join(json.dumps(q, separators=(',', ':')) for q in L) + '\n];\n')
    os.replace(FILE + '.new', FILE)


def save(new, was):
    import trace_places as TP
    old = load()
    if was != old: raise ValueError('the pots were changed somewhere else since this page opened. Reload the page first')
    if not isinstance(new, list) or len(new) > 500: raise ValueError('that is not a list of pots')
    sizes = CD.places(); L = [clean(q, sizes) for q in new]; ids = [q['id'] for q in L]
    if len(set(ids)) != len(ids): raise ValueError('two pots have the same id')
    for k, n in ONES.items():
        if sum(q['kind'] == k for q in L) != 1: raise ValueError('there should be one %s' % n)
    if L != old: shutil.copy(FILE, os.path.join(TP.ART, 'backup', 'pots (before prop editor, %s).js' % time.strftime('%Y-%m-%d %H%M%S'))); write(L)
    return L
