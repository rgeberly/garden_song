#!/usr/bin/env python3
"""Where snow lies in the winter paintings, for her footprints and footsteps (Dec 2026):

    python tools/build_snow.py [--check DIR]

Reads the game's own winter paintings (assets/places/<place>_winter.*) and writes js/data/snow.js: SNOW[place] = {c, w, h, d},
a grid of cells c world px across, one bit each (1: snow), packed into base64, row by row. Snow is what's white or pale grey-blue,
in shade too: not bricks, paths, boards or bare soil. Run it again when a winter painting changes; --check saves pictures to look at.
In the game: snowAt, js/31-world.js. A place painted once for all year has no entry, so it never has snow prints."""
import os, sys, glob, json, base64
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE = {'garden': (864, 864), 'town': None, 'mountain': (1080, 1446), 'graveyard': (720, 720), 'square': (720, 720),
        'forest': (640, 640), 'deepwoods': (640, 640), 'backlane': (1244, 700), 'orchard': (864, 864)}   # (world px: PLACES' w and h)
CELL = 4
NOT = {'town': [[(150, 0), (262, 0), (285, 62), (236, 50)]]}                                      # (world px: the street at the top, its bricks painted as blue as snow)
LEAST = 12                                                                                       # (cells: a smaller patch is a gleam on a path)


def snow(a):
    lab = cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); L, A, B = cv2.split(lab); C = np.hypot(A, B)
    return ((L > 74) & (C < 19) & (B < 6)) | ((L > 92) & (B < 13)) | ((L > 50) & (B < -6) & (C < 26) & (A > -7))


def main():
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    out = {}
    for k, wh in SIZE.items():
        f = glob.glob(os.path.join(ROOT, 'assets', 'places', k + '_winter.*'))[0]; im = cv2.imread(f)
        W, H = wh or (720, 720); gw, gh = -(-W // CELL), -(-H // CELL)
        a = cv2.resize(im, (gw * 4, gh * 4), interpolation=cv2.INTER_AREA)
        m = cv2.resize(snow(a).astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA)
        m = (cv2.GaussianBlur(m, (3, 3), 0) > 0.55).astype(np.uint8)
        for P in NOT.get(k, []): cv2.fillPoly(m, [np.round(np.array(P, float) / CELL).astype(np.int32)], 0)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); m = (np.isin(lab, [i for i in range(1, n) if st[i, 4] >= LEAST])).astype(np.uint8)
        out[k] = {'c': CELL, 'w': gw, 'h': gh, 'd': base64.b64encode(np.packbits(m.ravel()).tobytes()).decode()}
        print(k, gw, gh, '%.0f%% snow' % (m.mean() * 100))
        if chk:
            b = cv2.resize(im, (gw * 5, gh * 5), interpolation=cv2.INTER_AREA); M = cv2.resize(m, (gw * 5, gh * 5), interpolation=cv2.INTER_NEAREST) > 0
            o = b.copy(); o[M] = (0.5 * o[M] + 0.5 * np.array([60, 60, 255])).astype(np.uint8); cv2.imwrite(os.path.join(chk, 'snow_%s.jpg' % k), o)
    with open(os.path.join(ROOT, 'js', 'data', 'snow.js'), 'w', encoding='utf-8') as fo:
        fo.write("/* where snow lies in the winter paintings, a bit a cell: made by tools/build_snow.py */\nconst SNOW=" + json.dumps(out, separators=(',', ':')) + ';\n')


if __name__ == '__main__': main()
