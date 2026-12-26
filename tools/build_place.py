#!/usr/bin/env python3
"""Just one place's files for the game, in seconds (Dec 18, 2026): python tools/build_place.py <area> [area ...]

As build_art.py --maps makes them all in several minutes: its paintings (assets/places), walls, ways in and out, and props,
with their lines of js/data/art.js and its own entries in js/data/props.js; nothing else is touched. For the outdoor places
(the beach's strict walls, the rooms, the house and front layers stay build_art.py's)."""
import json, os, re, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_art as BA, map_edit as ME


def lines(change):
    """js/data/art.js's lists, each changed as change[name](the list) says"""
    p = os.path.join(ME.ROOT, 'js', 'data', 'art.js'); t = open(p, encoding='utf-8', newline='').read(); was = t
    for k, f in change.items():
        m = re.search(r'^const ' + k + r'=([^\r\n]*);(?=\r?$)', t, re.M); v = f(json.loads(m.group(1)))
        t = t[:m.start(1)] + (json.dumps(v, separators=(',', ':')) if k == 'PLACE_MAPS' else json.dumps(v)) + t[m.end(1):]
    if t != was: open(p, 'w', encoding='utf-8', newline='').write(t); print('art.js')


def props(areas):
    """the props of these, put back into the whole list (map_edit.assets writes the file afresh with only what it made)"""
    p = os.path.join(ME.ROOT, 'js', 'data', 'props.js'); was = open(p, encoding='utf-8', newline='').read(); i = was.index('const PROPS=') + 12; order, txt = ME.ORDER, was
    get = lambda t: json.loads(t[t.index('const PROPS=') + 12:t.rstrip().rindex(';')]); old = get(was)
    try:
        ME.ORDER = [k for k in order if k in areas]; ME.assets(); new = get(open(p, encoding='utf-8').read())
        mine = {ME.pkey(a, s) for a in areas for s in ME.AREAS[a]['seasons'] or [None]}; old = {k: v for k, v in old.items() if k not in mine or k in new}; old.update(new)
        rank = [ME.pkey(a, s) for a in order for s in ME.AREAS[a]['seasons'] or [None]]; old = {k: v for k, v in old.items() if k in rank}; old = dict(sorted(old.items(), key=lambda kv: rank.index(kv[0])))
        txt = was[:i] + json.dumps(old, separators=(',', ':')) + ';\n'
    finally: ME.ORDER = order; open(p, 'w', encoding='utf-8', newline='').write(txt)


def place(key):
    A = ME.AREAS[key]; ss = A['seasons'] or [None]; W, H = BA.AREA_ZONE_SIZE[key]
    if key != 'garden':           # (the garden's paintings are full size, as WebP: build_art.py --maps)
      for s in ss: BA.save_jpg(ME.TP.find_map(A['paint'](s)), os.path.join(ME.ROOT, 'assets', 'places', (key + '_' + s if s else key) + '.jpg'), 2160)
    for n in dict.fromkeys(A['walls'](s) for s in ss): ME.game_walls(key, next(s for s in ss if A['walls'](s) == n), cv2.imread(ME.TP.find_map(n), cv2.IMREAD_GRAYSCALE))
    cv2.imwrite(os.path.join(ME.SPRITES, key + '_zones.png'), cv2.resize(ME.ways_index(key, ss[0]), (W // 4, H // 4), interpolation=cv2.INTER_NEAREST))
    byrank = lambda D, table: dict(sorted(D.items(), key=lambda kv: list(table).index(kv[0])))
    lines({'ZONE_DESTS': lambda v: list(BA.ZONE_DESTS), 'PLACE_COLS': lambda v: sorted(set(v) | {key}, key=list(BA.PLACE_SIZE).index),
           'AREA_ZONES': lambda v: byrank({**v, key: [W // 4, H // 4]}, BA.AREA_ZONE_SIZE), 'PLACE_MAPS': lambda v: {**v, key: v.get(key) if key == 'garden' and v.get(key) else sorted(A['seasons']) if A['seasons'] else ['all']}})
    print(key, 'built')


def alone():
    """one at a time: two at once lost each other's lines of art.js and props.js (Dec 24)"""
    import time, atexit, tempfile
    f = os.path.join(tempfile.gettempdir(), 'kgs_build_place.lock'); t = time.time()
    while True:
        try:
            if os.path.exists(f) and time.time() - os.path.getmtime(f) > 600: os.remove(f)
            os.close(os.open(f, os.O_CREAT | os.O_EXCL)); atexit.register(lambda: os.path.exists(f) and os.remove(f)); return
        except (FileExistsError, PermissionError, FileNotFoundError):
            if time.time() - t > 900: sys.exit('build_place.py is busy: ' + f)
            time.sleep(1)


if __name__ == '__main__':
    alone(); L = [a for a in sys.argv[1:] if a in ME.AREAS]
    for a in L: place(a)
    if L: props(L)
    import season_tint; T = [a for a in L if a in season_tint.SIZE]
    if T: season_tint.refresh(T)
