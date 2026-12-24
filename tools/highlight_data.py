#!/usr/bin/env python3
"""The gold outlines round what A will act on, js/data/highlights.js (HIGHLIGHTS; js/49-highlights.js draws them and
says what each field means), as the prop editor's Highlights layer reads and saves it (tools/prop-editor.html,
through serve.py's /api/highlights-save).
load(): {place: {name: {pts, foot?, over?, note?}}}. save(new, was): checks it and writes it; `was` is what the
editor started from, so a change made elsewhere meanwhile is never overwritten. The old file goes to the art
folder's backup/ each time."""
import os, sys, re, json, time, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = os.path.join(ROOT, 'js', 'data', 'highlights.js')
HEAD = ("/* the gold outlines round what A will act on (js/49-highlights.js): by place, then by name, in that place's own px\n"
        "   (the house's 512 x 683, a room's 600 square, the garden's 864...). pts: the outline; foot: the y it stands at,\n"
        "   when she can be behind it; over: drawn over everything (a door behind a post, a room's near wall); note: for us.\n"
        "   A door's name is the place it leads to, a room's way out is \"out\"; any other name shows once the game asks for it.\n"
        "   Made by the prop editor's Highlights layer (tools/prop-editor.html); it can be edited by hand too, kept as JSON. */\n")
START = 'const HIGHLIGHTS='
KEY = re.compile(r'^[A-Za-z0-9_]{1,40}$')
EDGE = 60        # (how far past a place's edge a point may be)


def load():
    with open(FILE, encoding='utf-8') as f: t = f.read()
    return json.loads(t[t.index(START) + len(START):t.rindex(';')])


def num(v, lo, hi, what):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or v != v or not lo <= v <= hi: raise ValueError('%s should be a number from %d to %d' % (what, lo, hi))
    v = round(float(v), 2)
    return int(v) if v == int(v) else v


def clean(S, w, h, name):
    """one outline, checked, its fields in a set order"""
    if not isinstance(S, dict): raise ValueError(name + ' is not an outline')
    P = S.get('pts')
    if not isinstance(P, list) or not 3 <= len(P) <= 400: raise ValueError(name + ': an outline needs 3 points or more')
    out = {'pts': []}
    for p in P:
        if not isinstance(p, list) or len(p) != 2: raise ValueError(name + ': a point that is not x and y')
        out['pts'].append([num(p[0], -EDGE, w + EDGE, name + ': x'), num(p[1], -EDGE, h + EDGE, name + ': y')])
    if S.get('foot') is not None: out['foot'] = num(S['foot'], -EDGE, h + EDGE, name + ': its foot')
    if S.get('over'): out['over'] = True
    note = re.sub(r'\s+', ' ', str(S.get('note') or '')).strip()
    if len(note) > 300: raise ValueError(name + ': its note is too long (300 letters at most)')
    if note: out['note'] = note
    return out


def write(D):
    one = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    t = HEAD + START + '{\n' + ',\n'.join('%s:{\n%s\n}' % (one(a), ',\n'.join('  %s:%s' % (one(k), one(S)) for k, S in D[a].items())) for a in D) + '\n};\n'
    with open(FILE + '.new', 'w', encoding='utf-8', newline='\n') as f: f.write(t)
    os.replace(FILE + '.new', FILE)


def save(new, was):
    import map_edit as ME, trace_places as TP
    old = load()
    if was != old: raise ValueError('the highlights were changed somewhere else since this page opened. Reload the page first')
    if not isinstance(new, dict) or not new or len(new) > 100: raise ValueError('that is not the list of highlights')
    D = {}
    for a, shapes in new.items():
        if a not in ME.AREAS: raise ValueError('no such place: %s' % a)
        if not isinstance(shapes, dict) or len(shapes) > 200: raise ValueError('%s: not a list of outlines' % a)
        g = ME.AREAS[a]['game']; D[a] = {}
        for k, S in shapes.items():
            if not KEY.match(str(k)): raise ValueError('%s: "%s" is not a name (letters, numbers and _ only)' % (a, k))
            D[a][k] = clean(S, g['w'], g['h'], '%s, %s' % (ME.AREAS[a]['name'], k))
        if not D[a]: del D[a]
    if not D: raise ValueError('that would leave no highlights at all')
    if json.dumps(D) != json.dumps(old):        # (their order too)
        shutil.copy(FILE, os.path.join(TP.ART, 'backup', 'highlights (before prop editor, %s).js' % time.strftime('%Y-%m-%d %H%M%S')))
        write(D)
    return D
