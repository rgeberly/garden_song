#!/usr/bin/env python3
"""The treasure chests' list, js/data/chests.js (CHESTS; what each field means is at the head of js/53-chests.js),
as the prop editor's Chests layer reads and saves it (tools/prop-editor.html, through serve.py's /api/chests-save).
load(): the list. save(new, was): checks it and writes it; `was` is the list the editor started from, so a change
made elsewhere meanwhile is never overwritten. The old file goes to the art folder's backup/ each time."""
import os, sys, re, json, time, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = os.path.join(ROOT, 'js', 'data', 'chests.js')
HEAD = ("/* the treasure chests: where they stand and what's in them (js/53-chests.js says what each field means).\n"
        "   Made by the prop editor's Chests layer (tools/prop-editor.html); it can be edited by hand too, kept as JSON. */\n")
SOON = ('well', 'ship', 'catacombs', 'roots', 'later')       # (places not made yet; 'later': no place picked)
NEED = ('tituba', 'ivy', 'tiny', 'tex', 'song', 'dracula')
KEY = re.compile(r'^[A-Za-z0-9_]{1,40}$')


def load():
    with open(FILE, encoding='utf-8') as f: t = f.read()
    return json.loads(t[t.index('const CHESTS=') + len('const CHESTS='):t.rindex(';')])


def whole(v, lo, hi, what):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or v != int(v) or not lo <= v <= hi: raise ValueError('%s should be a whole number from %d to %d' % (what, lo, hi))
    return int(v)


def clean(q, sizes):
    """one chest, checked, its fields in a set order"""
    i = str(q.get('id', ''))
    if not KEY.match(i): raise ValueError('a chest has no proper id')
    name = 'chest ' + i; out = {'id': i}
    if q.get('soon'):
        if q['soon'] not in SOON: raise ValueError('%s: no such place to come: %s' % (name, q['soon']))
        out['soon'] = q['soon']
    else:
        if q.get('area') not in sizes: raise ValueError('%s: a chest can\'t go in "%s"' % (name, q.get('area')))
        w, h = sizes[q['area']]; out.update(area=q['area'], x=whole(q.get('x'), 0, w, name + ': x'), y=whole(q.get('y'), 0, h, name + ': y'))
    if q.get('need'):
        if q['need'] not in NEED: raise ValueError('%s: no such friend: %s' % (name, q['need']))
        out['need'] = q['need']
    if q.get('mimic'):
        if not KEY.match(str(q['mimic'])): raise ValueError(name + ': no such pest')
        out['mimic'] = q['mimic']
    g = q.get('get') or {}; kinds = [k for k in ('film', 'good', 'gear', 'coins') if g.get(k) is not None]
    if len(kinds) != 1: raise ValueError(name + ': it needs one kind of thing in it')
    k = kinds[0]
    if k == 'film': out['get'] = {'film': whole(g[k], 0, 99, name + ': film')}
    elif k == 'coins': out['get'] = {'coins': whole(g[k], 1, 99999, name + ': coins')}
    else:
        if not KEY.match(str(g[k])): raise ValueError(name + ': nothing picked to go in it')
        out['get'] = {k: g[k]}
        if k == 'good': out['get']['n'] = whole(g.get('n', 1), 1, 99, name + ': how many')
    say = re.sub(r'\s+', ' ', str(q.get('say') or '')).strip()
    if len(say) > 400: raise ValueError(name + ': its words are too long (400 letters at most)')
    if say: out['say'] = say
    return out


def places():
    """every place's size, asked of a fresh Python each time: serve.py may have been running since before a place was
    made, and then refused the whole list over a chest standing there (the user, Dec 25)"""
    code = ("import sys, json; sys.path.insert(0, 'tools'); import map_edit as ME; "
            "print('@@' + json.dumps({k: [A['game']['w'], A['game']['h']] for k, A in ME.AREAS.items() if k != 'house'}))")
    r = subprocess.run([sys.executable, '-c', code], capture_output=True, text=True, cwd=ROOT)
    if r.returncode or '@@' not in r.stdout: raise ValueError('the list of places could not be read: ' + ((r.stderr.strip().splitlines() or ['no answer'])[-1]))
    return json.loads(r.stdout.split('@@', 1)[1])


def write(L):
    t = HEAD + 'const CHESTS=[\n' + ',\n'.join(json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in L) + '\n];\n'
    with open(FILE + '.new', 'w', encoding='utf-8', newline='\n') as f: f.write(t)
    os.replace(FILE + '.new', FILE)


def save(new, was):
    import trace_places as TP
    old = load()
    if was != old: raise ValueError('the chests were changed somewhere else since this page opened. Reload the page first')
    if not isinstance(new, list) or not new or len(new) > 500: raise ValueError('that is not a list of chests')
    sizes = places()
    L = [clean(q, sizes) for q in new]; ids = [q['id'] for q in L]
    if len(set(ids)) != len(ids): raise ValueError('two chests have the same id')
    if L != old:
        shutil.copy(FILE, os.path.join(TP.ART, 'backup', 'chests (before prop editor, %s).js' % time.strftime('%Y-%m-%d %H%M%S')))
        write(L)
    return L
