#!/usr/bin/env python3
"""The beach, Cypress Slough and the dune trail in each season, tinted from their one painting (Dec 18, 2026, the user's wish after
Bottlenose Cove): python tools/season_tint.py [beach] [swamp] [trail] [--check FILE]

The art folder keeps one painting, one set of walls and one props file for each, all edited as before: this makes tinted copies of
the game's own built pictures, beside them, with the same layout: <name>_summer, _fall and _winter (spring is the painting as it
is) of its painting (assets/places), its props and front layer, its still water's picture, and the beach's foam and the sand under
it. The game picks one by the season (tintOf, js/17-places.js's TINTED). The colours are cove_seasons.py's (tint, SEASONS); a prop's
are worked out for where it stands, so it always matches the ground round it.
map_edit.py (the prop editor's Save, the build of the props and front layers), build_art.py --maps, build_place.py, build_waters.py
and build_sea.py run it for what they've just made (refresh), so it needs running by hand only if its colours are changed."""
import json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cove_seasons as CS
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SPR, PLC = os.path.join(ROOT, 'assets', 'sprites'), os.path.join(ROOT, 'assets', 'places')
SIZE = {'beach': (1244, 700), 'swamp': (1244, 700), 'trail': (540, 720), 'bayside': (1244, 700)}       # (world px)
# where the sea is (world px): no leaf's there, however green its shallows
SEA = {'beach': [(1244, 240), (1206, 249), (1132, 265), (1058, 276), (984, 294), (910, 331), (873, 338), (836, 353), (799, 376), (762, 358), (688, 385), (614, 404), (540, 436), (466, 466), (392, 500), (317, 534), (243, 570), (169, 616), (95, 658), (0, 692), (0, 700), (1244, 700)],
       'bayside': [(0, 0), (290, 0), (340, 45), (290, 90), (175, 125), (215, 154), (304, 172), (300, 192), (390, 200), (414, 240), (440, 280), (446, 322), (425, 415), (378, 470), (370, 480), (315, 515), (262, 535), (182, 570), (110, 588), (80, 560), (0, 540)]}

# how a place differs from the cove's SEASONS: pale sand keeps its own colour, nearly white as that coast's is (the user; winter's cool light only whitens it), and the
# dune trail's pines stay greener in the fall than leaves would
OWN = {'bayside': {s: dict(sand=0.2, **({'leaf': (22, 0.56, 0.20, 0.55, 1.06, 1.02)} if s == 'fall' else {})) for s in ('summer', 'fall')}, 'beach': {s: dict(sand=0.2) for s in ('summer', 'fall')}, 'trail': {'summer': dict(sand=0.2), 'fall': dict(sand=0.2, leaf=(22, 0.56, 0.20, 0.55, 1.06, 1.02))}}


def maps(key, w, h):
    """the drifts of turning leaves and where the sea is, for a picture of the whole place w x h"""
    W, H = SIZE[key]; d = cv2.resize(CS.drifts((round(H * 3.24), round(W * 3.24))), (w, h), interpolation=cv2.INTER_AREA); wet = np.zeros((h, w), np.float32)
    if key in SEA: cv2.fillPoly(wet, [np.round(np.array(SEA[key], float) * [w / W, h / H]).astype(np.int32)], 1); wet = cv2.GaussianBlur(wet, (0, 0), 2)
    return d, wet


def shade(im, d, wet, s, key=None):
    """a picture (with or without see-through) in a season, d and wet cut for where it goes"""
    o = np.vstack([CS.tint((im[y:y + 256, :, :3], d[y:y + 256], wet[y:y + 256]), {**CS.SEASONS[s], **OWN.get(key, {}).get(s, {})}) for y in range(0, im.shape[0], 256)])
    return np.dstack([o, im[..., 3]]) if im.shape[2] == 4 else o


def data(name, k):
    t = open(os.path.join(ROOT, 'js', 'data', name), encoding='utf-8').read(); t = t[t.index('const ' + k + '=') + 7 + len(k):]; return json.JSONDecoder().raw_decode(t)[0]


def pictures(key):
    """[(file, quality, [(x, y, w, h in it, where that goes in the place, as fractions: x, y, w, h)])] of what the game has of a place"""
    L = [(os.path.join(PLC, key + '.jpg'), 88, None), (os.path.join(SPR, 'front_%s.webp' % key), 90, None)]; W, H = SIZE[key]
    P = data('props.js', 'PROPS').get(key)
    if P: k = P['w']; L.append((os.path.join(SPR, 'props_%s.webp' % key), 92, [((sx, sy, w, h), (x / k, y / k * W / H, w / k, h / k * W / H)) for sx, sy, w, h, x, y, _ in P['list']]))
    C = data('waters.js', 'STILLS').get(key)
    if C: k, c = C['w'], C['calm']; L.append((os.path.join(SPR, 'calm_%s.webp' % key), 86, [((0, 0, c['w'], c['h']), (c['x'] / k, c['y'] / k * W / H, c['w'] / k, c['h'] / k * W / H))]))
    if key == 'beach':
        A = data('sea.js', 'SEA_ART'); k, kh = A['paint']
        for f in A['foam'] + [A['shore']]: L.append((os.path.join(ROOT, *f['img'].split('/')), 95, [((0, 0, f['w'], f['h']), (f['x'] / k, f['y'] / kh, f['w'] / k, f['h'] / kh))]))
    return [q for q in L if os.path.exists(q[0])]


def refresh(keys=None, only=None):
    """the tinted copies of these places' pictures made again (only: just the files whose names start so)"""
    for key in keys or SIZE:
        if key not in SIZE: continue
        big = cv2.imread(os.path.join(PLC, key + '.jpg')).shape; D, S = maps(key, big[1], big[0]); n = 0
        for f, q, parts in pictures(key):
            if only and not os.path.basename(f).startswith(tuple(only)): continue
            im = cv2.imread(f, cv2.IMREAD_UNCHANGED); h, w = im.shape[:2]; d, wet = np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
            for (x, y, pw, ph), (X, Y, a, b) in parts or [((0, 0, w, h), (0, 0, 1, 1))]:
                pw, ph = min(pw, w - x), min(ph, h - y)                         # (a picture can be a px short of its listing)
                y0, x0 = int(Y * big[0]), int(X * big[1]); y1, x1 = max(y0 + 1, int(np.ceil((Y + b) * big[0]))), max(x0 + 1, int(np.ceil((X + a) * big[1])))
                for m, M in ((d, D), (wet, S)): m[y:y + ph, x:x + pw] = cv2.resize(M[y0:y1, x0:x1], (pw, ph), interpolation=cv2.INTER_LINEAR)
            base, ext = os.path.splitext(f)
            for s in CS.SEASONS: cv2.imwrite('%s_%s%s' % (base, s, ext), shade(im, d, wet, s, key), [cv2.IMWRITE_JPEG_QUALITY if ext == '.jpg' else cv2.IMWRITE_WEBP_QUALITY, q]); n += 1
        print('tinted', key, n)


if __name__ == '__main__':
    K = [k for k in SIZE if k in sys.argv[1:]] or list(SIZE)
    if '--check' in sys.argv:
        rows = []
        for k in K:
            a = cv2.imread(os.path.join(PLC, k + '.jpg')); hh = 520; a = cv2.resize(a, (round(a.shape[1] * hh / a.shape[0]), hh), interpolation=cv2.INTER_AREA); d, w = maps(k, a.shape[1], a.shape[0]); t = [a] + [shade(a, d, w, s, k) for s in CS.SEASONS]
            rows.append(np.hstack(t) if k == 'trail' else np.vstack([np.hstack(t[:2]), np.hstack(t[2:])]))
        for k, r in zip(K, rows): cv2.imwrite(sys.argv[sys.argv.index('--check') + 1].replace('*', k), r)
    else: refresh(K)
