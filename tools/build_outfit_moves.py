#!/usr/bin/env python3
"""Kaitlyn's kick on the map and her kneeling to stroke Dizzy, in each of her outfits (Jan 1, 2027; the user's: "in any outfit"):
python tools/build_outfit_moves.py [kick] [kneel] [sundress] [nb] [sunday] [coat] [bikini] [--check DIR]

Her everyday kick and kneel are build_mapkick.py's and build_moves.py's, the coat's kick build_coat_battle.py's. The rest is here. Its art, in the art
folder's party/Kaitlyn/outfits/<outfit>/:
  map kick/<direction>.png   a kick, all eight ways (AutoSprite, every frame, eight across)     kneel right.png   down on one knee, stroking something low, up again
      -> assets/sprites/kaitlyn_mapkick_<o>.webp (a row each in the game's dir order) and kaitlyn_kneel_<o>.webp (one row of 25, as build_moves.py's: the
      frames HOLD she goes to and fro over while she's down), each with its parts map and mixed pixels
Each frame is as tall as she stands in that outfit's own map sheet, on the same spot, its parts found by that outfit's own finder (build_sundress.py,
build_nightbloom.py's nb_hires.py, build_dress_coat.py, build_coat_battle.py). Her bikini's are made as build_outfits.py makes its sheets, and their parts by
python tools/build_style.py mapkickbikini kneelbikini --exact. Then tools/build_hats.py (the coat's knit hat stays on). js/data/outfit_moves.js:
OUTFIT_KICK, OUTFIT_KNEEL. What plays them: js/141-map-kick.js, js/66-kait-moves.js."""
import json, os, re, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_nightbloom as NB, build_sundress as S, build_dress_coat as DC, nb_hires as X, outline

ROOT, SPR, DIRS, FILE_DIR = NB.ROOT, S.SPR, NB.DIRS, NB.FILE_DIR
OUT_JS = os.path.join(ROOT, 'js', 'data', 'outfit_moves.js'); ARTS = os.path.dirname(NB.ART)
FOLDER = {'sundress': 'sundress', 'nb': 'nightbloom', 'sunday': 'sunday dress', 'coat': 'winter coat', 'bikini': 'lime bikini'}
CH, FOOT, HOLD = S.CH, S.FOOT, (8, 16)
# the kick: on the way up, the boot at its furthest (one picture, held: several bobbed), and down (as build_mapkick.py's; hit: where it lands)
HIT = {'nb': 6}; KICK = {'sundress': {}, 'nb': {}, 'bikini': {}}          # (6 if not said; Nightbloom's is a spin kick: tools/kick-technique.md)
_h = [20, 22, 24, 26, 28, 30, 32, 34, 36]; _u = [38, 40, 42, 44, 46, 48, 50, 53]
KNEEL = {'sundress': [0, 3, 5, 7, 9, 11, 13, 16] + _h + _u, 'nb': [0, 4, 6, 7, 9, 11, 13, 16] + _h + _u, 'bikini': [0, 4, 6, 8, 10, 12, 14, 17] + _h + _u,
         'sunday': [0, 12, 16, 19, 22, 26, 32, 39] + [43, 44, 46, 47, 49, 50, 52, 53, 55] + [39, 34, 28, 25, 22, 18, 14, 8], 'coat': [0, 4, 6, 8, 10, 12, 14, 17] + _h + _u}
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'outfit_kicks.json')):          # (which frames each way: picked by eye)
    KICK = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'outfit_kicks.json')))
OWN = (X.label, X.ready, X.body_of)


def finder(o):
    """the outfit's own way of telling her parts: label(frame, clear) -> (body, parts), and its part numbers"""
    X.label, X.ready, X.body_of = OWN
    if o == 'sundress': X.ready = S.as_drawn; return (lambda f, c: S.label(f, S.N, c, True)), S.N
    if o == 'nb': return (lambda f, c: OWN[0](X.neck(f, c), NB.N, False, True, c)), NB.N
    X.ready = S.as_drawn
    if o == 'sunday': return (lambda f, c: DC.label(f, NB.N, fight=False, clear=c)), NB.N
    import build_coat_battle as CB
    return (lambda f, c: CB.label(f, NB.N, c)), NB.N


def standing(o, way):
    """her first standing frame that way in the outfit's own sheet: its solid part, and the cell's width"""
    js = {'sundress': ('sundress.js', r'^const SD_ART=(.*);$'), 'nb': ('nightbloom.js', r'^const NB_META=(.*);$')}.get(o, (os.path.basename(DC.OUT_JS), r'^const DC_ART=(.*);$'))
    M = json.loads(re.search(js[1], open(os.path.join(ROOT, 'js', 'data', js[0]), encoding='utf-8').read(), re.M).group(1)); M = M if o == 'nb' else M['map'] if o == 'sundress' else M[o]['map']
    i = next(j for j, r in enumerate(M['rows']) if r['dir'] == way and r['anim'] == 'idle'); im = cv2.imread(os.path.join(ROOT, *M['img'].split('/')), -1); return im[i * M['ch']:(i + 1) * M['ch'], :M['cw'], 3] > 90, M['cw']


def feet_of(m):
    ys = np.nonzero(m.any(1))[0]; b = np.nonzero(m[ys[-1] - max(3, round((ys[-1] - ys[0]) * .05)):ys[-1] + 1].any(0))[0]; return int(ys[0]), int(ys[-1]), (b[0] + b[-1] + 1) / 2


def cells(path):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im is None: raise SystemExit('missing ' + path)
    c = im.shape[1] // 8; return [np.ascontiguousarray(im[i // 8 * c:i // 8 * c + c, i % 8 * c:i % 8 * c + c]) for i in range(56)]


def over_top(F, o):
    """seen from behind, what she kicks with came up over her head: whatever's above her hair goes"""
    for q in F:
        h = cv2.cvtColor(q[..., :3], cv2.COLOR_BGR2HSV).astype(int); hair = (q[..., 3] > 90) & (h[..., 1] > 130) & (h[..., 2] > 110) & (h[..., 0] < 16); y = np.nonzero(hair.sum(1) > q.shape[0] * .045)[0]
        if len(y): q[:max(0, y[0] - max(2, q.shape[0] // 130))] = 0
    return F


def one_row(o, path, way, pick, w):
    """(for a worker) a row: [(picture, its first part, second's colours, second part, how much)]"""
    cv2.setNumThreads(1); find, N = finder(o); st, cw0 = standing(o, way); t0, b0, x0 = feet_of(st); F = [S.ungrey(q) for q in cells(path)] if o == 'sundress' else cells(path); t1, b1, x1 = feet_of(F[0][..., 3] > 90)
    z = S.TALL / (b1 - t1 + 1); k = (b0 - t0 + 1 - 2 * outline.MAP_T) / (b1 - t1 + 1); cx = x1 - (x0 - cw0 / 2) / k; gy = b1 + 1 + outline.MAP_T / k - (b0 - FOOT) / k; F = [F[i].copy() for i in pick]
    G = [S.on_grey(q, z, S.BP) for q in F]; fr = [g for g, _ in G]; lb = [find(g, c) for g, c in G]; same = {}; fr2 = []
    st_ = X.steady_move(fr, lb, N, False) if len(set(pick)) == len(pick) else None
    if st_ is None:          # (a picture held for several frames: settled among the different ones)
        u = sorted(set(range(len(pick))) - {i for i in range(1, len(pick)) if pick[i] == pick[i - 1]}); s = X.steady_move([fr[i] for i in u], [lb[i] for i in u], N, False); st_ = [s[max(j for j, q in enumerate(u) if q <= i)] for i in range(len(pick))]
    return [X.shrink(f, k / z, (cx + S.BP) * z, (gy + S.BP) * z, w, CH, FOOT + 1, outline.MAP_T, N, known=(a, p)) for f, a, p in st_]


def still(im, P, B, w):
    """while she's down only her arms move (build_moves.py's hold_still): all the rest is the first of those frames', or her line pulsed"""
    c = lambda q, j: q[:, j * w:(j + 1) * w]; a = c(im, HOLD[0]).copy(); pa = a.astype(np.float32); pa[..., :3] *= pa[..., 3:] / 255; a1, a2 = c(P, HOLD[0]).copy(), c(B, HOLD[0]).copy()
    for j in range(HOLD[0] + 1, HOLD[1] + 1):
        b = c(im, j); pb = b.astype(np.float32); pb[..., :3] *= pb[..., 3:] / 255; d = (np.abs(pa - pb).max(2) > 30).astype(np.uint8); d = cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(d, connectivity=8); m = np.zeros_like(d)
        for q in range(1, n):
            if st[q, 4] > 60: m |= (lb == q).astype(np.uint8)
        m = cv2.dilate(m, np.ones((5, 5), np.uint8)) > 0; b[~m] = a[~m]; c(P, j)[~m] = a1[~m]; c(B, j)[~m] = a2[~m]


def dressed(o, what, pool, chk):
    w = (320 if o == 'nb' else 256) if what == 'kick' else 232; rows = [(d, way, os.path.join(ARTS, FOLDER[o], 'map kick', FILE_DIR[way] + '.png'), KICK[o].get(FILE_DIR[way]) or KICK[o]['all']) for d, way in enumerate(DIRS)] if what == 'kick' else [(2, 'east', os.path.join(ARTS, FOLDER[o], 'kneel right.png'), KNEEL[o])]
    n = len(rows[0][3]); im = np.zeros((CH * len(rows), w * n, 4), np.uint8); P = np.zeros(im.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros_like(P)
    for r, job in enumerate([pool.submit(one_row, o, p, way, pick, w) for _, way, p, pick in rows]):
        for j, (q, pa, bc, pb, m) in enumerate(job.result()):
            s = np.s_[r * CH:(r + 1) * CH, j * w:(j + 1) * w]; im[s] = q; P[s] = np.dstack([m, pb, pa]); B[s] = bc; e = q[..., 3] > 90
            if e[:, 0].any() or e[:, -1].any() or e[0].any(): print('  cut off', o, what, r, j)
    if what == 'kneel': still(im, P, B, w)
    # (trimmed to what she needs, the same both sides of her middle)
    xs = [np.nonzero((im[:, j * w:(j + 1) * w, 3] > 0).any(0))[0] for j in range(n)]; half = int(max(max(w / 2 - x[0], x[-1] + 1 - w / 2) for x in xs if len(x))) + 2; c = lambda q: np.hstack([q[:, j * w + w // 2 - half:j * w + w // 2 + half] for j in range(n)]); im, P, B = c(im), c(P), c(B)
    f = 'kaitlyn_%s_%s.webp' % ('mapkick' if what == 'kick' else 'kneel', o); S.save(f, im, P, B, im.shape[1]); chk and look(chk, f, im, P, half * 2)
    return {'img': 'assets/sprites/' + f, 'cw': half * 2, 'ch': CH, 'foot': FOOT, 'rows': [dict({'dir': d, 'n': n}, **({'hit': HIT.get(o, 6)} if what == 'kick' else {})) for d, *_ in rows]}


LOUD = {'skin': (150, 190, 255), 'hair': (0, 100, 255), 'eyes': (0, 255, 0), 'dress': (60, 60, 60), 'sash': (255, 0, 0), 'flower': (255, 0, 255), 'gloves': (255, 255, 0), 'stockings': (0, 200, 120), 'nbboots': (0, 0, 255), 'sundress': (255, 200, 0)}
def look(d, f, im, P, w):
    on = lambda q, bg: (q[..., :3] * (q[..., 3:] / 255.) + np.array(bg) * (1 - q[..., 3:] / 255.)).astype(np.uint8); v = np.full(P.shape, 90, np.uint8)
    for k, n in S.N.items():
        if k in LOUD: v[P[..., 2] == n] = LOUD[k]
    v[im[..., 3] < 20] = (200, 80, 255); cv2.imwrite(os.path.join(d, f[:-5] + '.png'), on(im, (200, 80, 255))); cv2.imwrite(os.path.join(d, f[:-5] + '_p.png'), v)


def peel(q, deep=4, v=168):
    """the pack's frames have a soft brownish band all round her where its dark outline was: reached from outside, it goes (an even line's drawn after)"""
    al = q[..., 3] > 128; d = cv2.distanceTransform(al.astype(np.uint8), cv2.DIST_L2, 5); px = q[..., :3].astype(int); band = al & (d <= deep) & (px.max(2) < v); ring = (~al) | (al & (d <= 1.5) & (px.max(2) < 205))
    out = X.reach(ring & (band | ~al), band | ~al) if hasattr(X, 'reach') else band; q = q.copy(); q[out | (q[..., 3] <= 128)] = 0; return q


def bikini(what, chk):
    import build_outfits as O, build_kaitlyn as K
    meta = json.loads(re.search(r'const BIKINI_META=(\{.*?\});', open(os.path.join(ROOT, 'js', 'data', 'outfits.js'), encoding='utf-8').read()).group(1)); sh = cv2.imread(os.path.join(SPR, 'kaitlyn_bikini.webp'), -1); ch, foot = meta['ch'], meta['foot']
    rows = [(d, way, os.path.join(ARTS, FOLDER['bikini'], 'map kick', FILE_DIR[way] + '.png'), KICK['bikini'].get(FILE_DIR[way]) or KICK['bikini']['all']) for d, way in enumerate(DIRS)] if what == 'kick' else [(2, 'east', os.path.join(ARTS, FOLDER['bikini'], 'kneel right.png'), KNEEL['bikini'])]
    n = len(rows[0][3]); w = 256; im = np.zeros((ch * len(rows), w * n, 4), np.uint8)
    for r, (d, way, p, pick) in enumerate(rows):
        i = next(j for j, q in enumerate(meta['rows']) if q['dir'] in (d, way) and q.get('anim', 'idle') == 'idle'); st = sh[i * ch:(i + 1) * ch, :meta['cw'], 3] > 90; t0, b0, x0 = feet_of(st); F = cells(p); t1, b1, x1 = feet_of(F[0][..., 3] > 90); k = (b0 - t0 + 1) / (b1 - t1 + 1 + 2 * outline.MAP_T / ((b0 - t0 + 1) / (b1 - t1 + 1)))
        F = [peel(F[j]) if F[j].shape[0] == 256 else F[j].copy() for j in pick]; F = over_top(F, 'bikini') if way == 'up' else F; cx = x1 - (x0 - meta['cw'] / 2) / k; gy = b1 + 1 + outline.MAP_T / k - (b0 + 1 - foot) / k
        for j, q in enumerate(F):
            f = q.astype(np.float32); f[..., :3] *= f[..., 3:] / 255; f = cv2.warpAffine(cv2.resize(f, None, fx=k * 4 if k * 4 < 1 else 1, fy=k * 4 if k * 4 < 1 else 1, interpolation=cv2.INTER_AREA), np.float32([[1, 0, 0], [0, 1, 0]]), (q.shape[1], q.shape[0])) if False else f
            M = np.float32([[k * 4, 0, w * 2 - cx * k * 4], [0, k * 4, foot * 4 - gy * k * 4]]); g = cv2.resize(cv2.warpAffine(f, M, (w * 4, ch * 4), flags=cv2.INTER_LINEAR), (w, ch), interpolation=cv2.INTER_AREA); g[..., :3] /= np.maximum(g[..., 3:], 1) / 255
            im[r * ch:(r + 1) * ch, j * w:(j + 1) * w] = outline.clear_grey(np.clip(g, 0, 255).round().astype(np.uint8))
    outline.even_sheet(im, outline.cells(im, w, ch), outline.MAP_T)
    if what == 'kneel': z = np.zeros(im.shape[:2] + (3,), np.uint8); still(im, z, z.copy(), w)
    xs = [np.nonzero((im[:, j * w:(j + 1) * w, 3] > 0).any(0))[0] for j in range(n)]; half = int(max(max(w / 2 - x[0], x[-1] + 1 - w / 2) for x in xs if len(x))) + 2; im = np.hstack([im[:, j * w + w // 2 - half:j * w + w // 2 + half] for j in range(n)])
    f = 'kaitlyn_%s_bikini.webp' % ('mapkick' if what == 'kick' else 'kneel'); cv2.imwrite(os.path.join(SPR, f), im, [cv2.IMWRITE_WEBP_QUALITY, 101]); print(f, im.shape)
    if chk: a = im[..., 3:] / 255.; cv2.imwrite(os.path.join(chk, f[:-5] + '.png'), (im[..., :3] * a + np.array((200, 80, 255)) * (1 - a)).astype(np.uint8))
    return {'img': 'assets/sprites/' + f, 'cw': half * 2, 'ch': ch, 'foot': foot, 'rows': [dict({'dir': d, 'n': n}, **({'hit': HIT.get('bikini', 6)} if what == 'kick' else {})) for d, *_ in rows]}


def main():
    from concurrent.futures import ProcessPoolExecutor
    argv = sys.argv[1:]; chk = argv[argv.index('--check') + 1] if '--check' in argv else None; what = [a for a in ('kick', 'kneel') if a in argv] or ['kick', 'kneel']; who = [o for o in FOLDER if o in argv] or list(FOLDER); data = {'kick': {}, 'kneel': {}}
    if os.path.exists(OUT_JS): t = open(OUT_JS, encoding='utf-8').read(); data = {k: json.loads(re.search(r'^const OUTFIT_%s=(.*);$' % k.upper(), t, re.M).group(1)) for k in data}
    with ProcessPoolExecutor(int(os.environ.get('NB_WORKERS', 4))) as pool:
        for k in what:
            for o in who:
                if k == 'kick' and o not in KICK: continue
                if not os.path.exists(os.path.join(ARTS, FOLDER[o], 'kneel right.png' if k == 'kneel' else 'map kick/southwest.png')): print('no art yet:', o, k); continue
                data[k][o] = bikini(k, chk) if o == 'bikini' else dressed(o, k, pool, chk)
    names = [('mapkick' if k == 'kick' else 'kneel', o) for k in data for o in data[k]]; has = lambda e: {a + o: 'kaitlyn_%s_%s%s' % (a, o, e) for a, o in names if os.path.exists(os.path.join(SPR, 'kaitlyn_%s_%s%s' % (a, o, e)))}; J = lambda q: json.dumps(q, separators=(',', ':'))
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_outfit_moves.py: her kick on the map and her kneeling, in each outfit that has its own (141-map-kick.js, 66-kait-moves.js) */\nconst OUTFIT_KICK=%s;\nconst OUTFIT_KNEEL=%s;\nif(typeof STYLE_SETS!=="undefined") Object.assign(STYLE_SETS,%s);\nif(typeof NB_MIX!=="undefined") Object.assign(NB_MIX,%s);\n' % (J(data['kick']), J(data['kneel']), J(has('_parts.png')), J(has('_mix.png'))))
    print('wrote', OUT_JS, has('_parts.png'))


if __name__ == '__main__': main()
