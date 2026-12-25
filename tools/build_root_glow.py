#!/usr/bin/env python3
"""The Heartwood's glowing veins and mushrooms, under the garden (Dec 24, 2026): python tools/build_root_glow.py [places] [--check DIR]

Finds what's painted pale green and bright in each painting (maps/roots/), softens it, and writes it small and see-through as
assets/sprites/glow_<place>.webp, for PLACE_GLOW in js/27-lights.js: the dark is thinned under it and it's laid on as light, coming and going slowly.
IN: only what's inside these boxes (painting px), where moss and stones in the sun are the same green. Run it again if a painting changes."""
import os, sys
import cv2, numpy as np
import dungeon_places as DP, trace_places as TP
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN = {'rootfall': None,
      'knots': [(300, 0, 1600, 700), (2300, 0, 3420, 640), (200, 1300, 1500, 2010), (2250, 1300, 3420, 1960), (1650, 1740, 1790, 1810)],
      'mossgarden': [(700, 90, 1060, 740), (880, 560, 1200, 930), (1940, 640, 2120, 930), (1900, 90, 2460, 800), (2300, 640, 2480, 1010), (2530, 620, 2680, 790), (2630, 960, 2790, 1150), (290, 2390, 460, 2470), (1050, 2830, 1190, 2950), (2050, 2800, 2160, 2870)],
      'nest': None}
CAPS = {'mossgarden': [(917, 620, 46, 36), (947, 682, 25, 25), (1117, 787, 46, 33), (1074, 828, 22, 18), (1157, 848, 28, 25),
                       (2200, 652, 56, 37), (2183, 715, 21, 21), (1988, 779, 47, 33), (1951, 852, 28, 23), (2040, 824, 24, 20)]}          # mushrooms' caps too pale to be found: (x, y, half width, half height), painting px
K = 1.5          # px of the picture a world px


def build(key, check):
    n, f, p, (w, h), _, _ = DP.PLACES[key]; a = cv2.imread(os.path.join(TP.MAPS, f, p + '.png')); W, H = round(w * K), round(h * K); k = a.shape[1] / 1300
    s = cv2.resize(a, (1300, round(a.shape[0] / k)), interpolation=cv2.INTER_AREA); L, A, B = cv2.split(cv2.cvtColor(s.astype(np.float32) / 255, cv2.COLOR_BGR2LAB))
    m = ((L > 72) & (A < -9) & (B > 6)).astype(np.uint8)
    if IN[key]:
        z = np.zeros_like(m)
        for x0, y0, x1, y1 in IN[key]: z[round(y0 / k):round(y1 / k), round(x0 / k):round(x1 / k)] = 1
        m &= z
    for x, y, u, v in CAPS.get(key, []): e = np.zeros_like(m); cv2.ellipse(e, (round(x / k), round(y / k)), (round(u / k), round(v / k)), 0, 0, 360, 1, -1); m |= e & (L > 62).astype(np.uint8)
    c, lb, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); m = np.isin(lb, [i for i in range(1, c) if st[i, 4] >= 7]).astype(np.float32)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA); g = np.clip(1.15 * cv2.GaussianBlur(m, (0, 0), 1.6 * K) + 2.2 * cv2.GaussianBlur(m, (0, 0), 6 * K) + 1.6 * cv2.GaussianBlur(m, (0, 0), 14 * K), 0, 1)
    col = np.zeros((H, W, 3), np.uint8); col[:] = (120, 235, 176)          # (the veins' own pale green)
    out = os.path.join(ROOT, 'assets', 'sprites', 'glow_%s.webp' % key); cv2.imwrite(out, np.dstack([col, (g * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 80]); print(key, W, 'x', H, os.path.getsize(out) // 1024, 'KB')
    if check: v = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) * 0.45 + col * g[..., None] * 0.6; cv2.imwrite(os.path.join(check, 'glow_%s.png' % key), np.clip(v, 0, 255).astype(np.uint8))


if __name__ == '__main__':
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    for q in [x for x in sys.argv[1:] if x in IN] or list(IN): build(q, chk)
