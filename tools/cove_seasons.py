#!/usr/bin/env python3
"""Bottlenose Cove's four seasons, tinted from its one painting (Dec 18, 2026): python tools/cove_seasons.py [--check FILE]

The user painted the cove once (the art folder's maps/cove/cove.png) and asked for a seasonal tint. This writes
cove_<season>.png beside it: spring is the painting as it is; the others change its colours only, never a line, so one set
of walls and props fits all four. The leaves turn (found by their green, softly), the light over everything shifts a
little, and the water goes with it. It never snows in there: it's the warm end of the coast.
Run it again if cove.png changes, then scene_maps.py cove, build_waters.py's and the build."""
import os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP

# for each season: leaves = (hue turned toward, how far for a yellow-green leaf, for a deep green one, how much of that comes
# in drifts, their colour's strength, their lightness); water the same without drifts; light = what everything's multiplied by (b, g, r),
# and strength, how strong all its colours are
SEASONS = {
    'summer': dict(leaf=(46, 0.22, 0.10, 0.0, 1.12, 0.97), water=(0, 1.08, 1.0), light=(0.955, 1.0, 1.02), strength=1.05),
    'fall': dict(leaf=(20, 0.72, 0.30, 0.40, 1.08, 1.02), water=(3, 0.90, 0.96), light=(0.90, 0.975, 1.02), strength=0.99),
    'winter': dict(leaf=(31, 0.34, 0.24, 0.15, 0.70, 1.0), water=(3, 0.74, 0.97), light=(1.035, 1.0, 0.965), strength=0.86)}

# where the sea and its shallows are, and the big rocks standing in it (painting px): no leaf is there, however green the water
SEA = [(1280, 2268), (1400, 2165), (1460, 2090), (1700, 2000), (1800, 1930), (1830, 1790), (1920, 1705), (2100, 1660), (2300, 1655), (2440, 1595), (2700, 1570), (3230, 1440), (3265, 1330), (3150, 1170), (3170, 1090), (3360, 985), (3390, 925), (3630, 860), (3620, 1080), (4032, 1300), (4032, 2268)]
ROCKS = [[(2705, 1480), (2760, 1400), (2890, 1320), (3000, 1325), (3110, 1375), (3150, 1425), (3230, 1440), (3270, 1500), (3220, 1580), (2900, 1600), (2860, 1625), (2700, 1620)], [(3120, 1700), (3200, 1610), (3270, 1580), (3350, 1600), (3420, 1690), (3290, 1750)], [(2940, 1660), (2990, 1625), (3040, 1660), (2990, 1690)]]


def smooth(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def tint(a, S):
    """a strip of the painting (BGR) in a season; the drifts are worked out from the whole painting's noise beforehand"""
    im, drift, wet = a
    hsv = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2HSV); H, s, v = hsv[..., 0] / 2, hsv[..., 1], hsv[..., 2]
    leaf = smooth(H, 22, 29) * (1 - smooth(H, 74, 86)) * smooth(s, 0.16, 0.34) * (1 - wet); sea = smooth(H, 76, 86) * (1 - smooth(H, 112, 122)) * smooth(s, 0.12, 0.3); sea = np.maximum(sea, wet * smooth(H, 30, 60) * smooth(s, 0.1, 0.25))
    to, near, deep, dr, ks, kv = S['leaf']; k = near + (deep - near) * smooth(H, 34, 62); k = k * (1 - dr + dr * drift)
    h2 = H + (to - H) * k * leaf; w = S['water']; h2 = h2 + w[0] * sea
    s2 = s * (1 + (ks - 1) * leaf + (w[1] - 1) * sea) * S['strength']; v2 = v * (1 + (kv - 1) * leaf + (w[2] - 1) * sea)
    out = cv2.cvtColor(np.dstack([h2 * 2, np.clip(s2, 0, 1), np.clip(v2, 0, 1)]).astype(np.float32), cv2.COLOR_HSV2BGR)
    light = np.array(S['light'], np.float32)
    if S.get('sand') is not None:           # (pale sand keeps its own colour but for this share of the light: season_tint.py's places)
        pale = (1 - smooth(H, 26, 32)) * (1 - smooth(s, 0.30, 0.46)) * smooth(v, 0.58, 0.74); light = 1 + (light - 1) * (1 - pale[..., None] * (1 - S['sand']))
    return np.clip(out * light * 255, 0, 255).astype(np.uint8)


def drifts(shape):
    """soft patches, 0 to 1.6, so some of the leaves turn before the rest"""
    h, w = shape; r = np.random.default_rng(7).random((h // 32 + 2, w // 32 + 2)).astype(np.float32); r = cv2.GaussianBlur(r, (0, 0), 2.2)
    r = (r - r.mean()) / r.std(); return cv2.resize(np.clip(0.9 + 0.45 * r, 0, 1.6), (w, h), interpolation=cv2.INTER_CUBIC)


def main():
    src = TP.find_map('cove'); a = cv2.imread(src); d = drifts(a.shape[:2]); wet = np.zeros(a.shape[:2], np.float32); cv2.fillPoly(wet, [np.array(SEA)], 1); cv2.fillPoly(wet, [np.array(p) for p in ROCKS], 0); wet = cv2.GaussianBlur(wet, (0, 0), 5); chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; small = []
    if chk: f = 1100 / a.shape[1]; a = cv2.resize(a, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); d, wet = (cv2.resize(x, (a.shape[1], a.shape[0])) for x in (d, wet))
    for s in ('spring', 'summer', 'fall', 'winter'):
        o = a if s == 'spring' else np.vstack([tint((a[y:y + 256], d[y:y + 256], wet[y:y + 256]), SEASONS[s]) for y in range(0, a.shape[0], 256)])
        if chk: small.append(o)
        else: cv2.imwrite(os.path.join(os.path.dirname(src), 'cove_%s.png' % s), o); print('cove_%s.png' % s)
    if chk: cv2.imwrite(chk, np.vstack([np.hstack(small[:2]), np.hstack(small[2:])]))


if __name__ == '__main__': main()
