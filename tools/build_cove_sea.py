#!/usr/bin/env python3
"""Bottlenose Cove's sea, ready to move (Dec 18, 2026): python tools/build_cove_sea.py [--check DIR]

From the game's own copies of its painting (assets/places/cove_<season>.jpg), for drawCoveSea in js/47-cove.js:
  cove_foam_<n>.webp            the lacy foam painted along each stretch of shore, cut out on its own (spring's shape, white):
                                the game washes it up the sand and back, column by column (the open beach) or row by row (by
                                the cave), so every bit of shore has its own moment
  cove_under_<season>.webp      the painting under that foam, filled in from round it
  cove_deep.webp, _streaks      where the open water is, and the light streaks painted in it
  js/data/cove.js               COVE_SEA: where each goes, how far its shore's swash leans along it, and lines at growing distances
                                from the whole curved shore, so the swells run in along it
All sizes are px of those copies (2160 wide); the points below are the full painting's (4032). Run it again if the painting changes."""
import json, os, sys
import cv2
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets', 'sprites'); K = 2160 / 4032
# the shore: the foam's own edge on the sand, from the painting's foot up to the rocks, round their seaward side, then up into the cave
BEACH = [(1285, 2268), (1345, 2225), (1400, 2180), (1455, 2145), (1468, 2105), (1500, 2075), (1560, 2045), (1620, 2020), (1700, 2003), (1745, 1985), (1790, 1945), (1818, 1900), (1826, 1850), (1828, 1800), (1850, 1765), (1890, 1745), (1915, 1710), (1960, 1698), (2030, 1685), (2100, 1663), (2180, 1668),
         (2280, 1662), (2350, 1648), (2400, 1625), (2440, 1595), (2490, 1585), (2560, 1590), (2620, 1580), (2670, 1572), (2705, 1590)]
ROCKS = [(2760, 1640), (2860, 1625), (2960, 1605), (3100, 1600), (3220, 1550), (3285, 1500), (3230, 1440)]
CAVE = [(3150, 1411), (3219, 1365), (3281, 1319), (3269, 1281), (3235, 1225), (3200, 1200), (3170, 1170), (3150, 1142), (3165, 1105), (3208, 1065), (3250, 1047), (3331, 1031), (3377, 988), (3382, 965), (3405, 940), (3460, 915), (3540, 895), (3620, 868)]
SEA = BEACH + ROCKS + CAVE + [(3628, 1010), (3590, 1085), (3500, 1130), (3560, 1165), (3680, 1165), (3760, 1195), (3900, 1180), (3990, 1300), (4032, 1330), (4032, 2268)]
# a wave breaking further out, a piece of its own; and the rocks standing in the open water
WAVE = [(1965, 1930), (1985, 1850), (2050, 1790), (2160, 1742), (2360, 1728), (2370, 1770), (2230, 1800), (2240, 1870), (2300, 1905), (2080, 1935), (2000, 1940)]
STAND = [[(3105, 1705), (3190, 1600), (3270, 1572), (3370, 1600), (3445, 1700), (3380, 1745), (3270, 1765), (3160, 1735)], [(3635, 1320), (3700, 1240), (3790, 1270), (3815, 1350), (3700, 1372)], [(3730, 1000), (4032, 1000), (4032, 1330), (3890, 1335), (3735, 1210)], [(2930, 1670), (2990, 1620), (3055, 1665), (2990, 1695)]]
disk = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); P = lambda q: np.array(q, float) * K


def main():
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; place = lambda s: cv2.imread(os.path.join(ROOT, 'assets', 'places', 'cove_%s.jpg' % s))
    a = place('spring'); H, W = a.shape[:2]; hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    sea = np.zeros((H, W), np.uint8); cv2.fillPoly(sea, [P(SEA).astype(np.int32)], 1)
    # the foam: whiter than what's round it, softly, joined to the shore
    lo = a.min(2); rise = lo.astype(np.float32) - cv2.GaussianBlur(cv2.morphologyEx(lo, cv2.MORPH_OPEN, disk(11)), (0, 0), 3).astype(np.float32); white = np.clip((rise - 14) / 52, 0, 1) * np.clip((lo.astype(np.float32) - 128) / 60, 0, 1)
    wet = cv2.dilate(sea, disk(7)); foam = {}; every = np.zeros((H, W), np.float32)
    for name, line, reach in (('beach', BEACH, 112), ('cave', CAVE, 74)):
        l = np.ones((H, W), np.uint8); cv2.polylines(l, [P(line).astype(np.int32)], False, 0, 1); d = cv2.distanceTransform(l, cv2.DIST_L2, 5); m = ((white > 0.22) & (wet > 0) & (d < reach)).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), connectivity=8); near = {int(x) for x in np.unique(lab[(d < 26) & (m > 0)])} - {0}
        ok = np.isin(lab, [i for i in near if st[i, 4] > 12]); f = white * cv2.GaussianBlur(cv2.dilate(ok.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.8) * np.clip((reach - d) / 18, 0, 1); foam[name] = f; every = np.maximum(every, f)
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [P(WAVE).astype(np.int32)], 1); foam['wave'] = white * cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2) * (every < 0.02); every = np.maximum(every, foam['wave'])
    data = {'paint': [W, H], 'foam': []}
    for name in ('wave', 'beach', 'cave'):
        f = foam[name]; ys, xs = np.nonzero(f > 0.02); x0, x1, y0, y1 = max(0, xs.min() - 3), min(W, xs.max() + 4), max(0, ys.min() - 3), min(H, ys.max() + 4); al = (np.clip(f * 1.12, 0, 1) * 255).astype(np.uint8)[y0:y1, x0:x1]
        c = np.full(al.shape + (3,), (252, 254, 252), np.uint8); cv2.imwrite(os.path.join(OUT, 'cove_foam_%s.webp' % name), np.dstack([c, al]), [cv2.IMWRITE_WEBP_QUALITY, 92]); 
        # where its edge on the sand is, every 8 px along it (from the top down for the beach's, from the left for the cave's), smoothed
        t = al > 70; t = t if name != 'cave' else t.T; e = np.array([(np.flatnonzero(t[:, i:i + 8].any(1))[:1].tolist() or [-1])[0] for i in range(0, t.shape[1], 8)], float); ok = e >= 0; e = np.interp(np.arange(len(e)), np.flatnonzero(ok), e[ok]); e = np.minimum(e, cv2.GaussianBlur(e.reshape(1, -1).astype(np.float32), (0, 0), 2)[0] + 4)
        data['foam'].append(dict(n=name, x=int(x0), y=int(y0), w=int(x1 - x0), h=int(y1 - y0), edge=[int(round(float(q))) for q in e]))
    hole = cv2.dilate((every > 0.08).astype(np.uint8), np.ones((5, 5), np.uint8)); ual = cv2.GaussianBlur(cv2.dilate(hole, np.ones((5, 5), np.uint8)).astype(np.float32) * 255, (0, 0), 1.5); ys, xs = np.nonzero(ual > 2); ux0, ux1, uy0, uy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    for q in ('spring', 'summer', 'fall', 'winter'):
        b = place(q)[uy0:uy1, ux0:ux1]; u = cv2.inpaint(b, hole[uy0:uy1, ux0:ux1] * 255, 5, cv2.INPAINT_TELEA); near = cv2.dilate(hole[uy0:uy1, ux0:ux1], np.ones((15, 15), np.uint8)) > 0; u[~near] = u[near].mean(0)
        cv2.imwrite(os.path.join(OUT, 'cove_under_%s.webp' % q), np.dstack([u, ual[uy0:uy1, ux0:ux1].astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 86])
    data['under'] = [int(ux0), int(uy0), int(ux1 - ux0), int(uy1 - uy0)]
    # the open water, less the foam, the rocks and their dark edges; and the light streaks painted in it
    water = ((h >= 68) & (h <= 114) & (s > 36) & (v > 60) & (sea > 0)).astype(np.uint8); water = cv2.morphologyEx(cv2.morphologyEx(water, cv2.MORPH_OPEN, disk(2)), cv2.MORPH_CLOSE, disk(5)); rock = cv2.morphologyEx(((s < 60) & (v < 150) & (h < 80) | (v < 48)).astype(np.uint8), cv2.MORPH_OPEN, disk(3))
    deep = (water > 0) & (cv2.dilate(rock, disk(5)) == 0) & (cv2.dilate((every > 0.1).astype(np.uint8), disk(5)) == 0) & (cv2.erode(sea, disk(4)) > 0); deep = cv2.morphologyEx(deep.astype(np.uint8), cv2.MORPH_OPEN, disk(3)); dal = cv2.GaussianBlur(deep * 255.0, (0, 0), 4) * (deep > 0)
    for q in STAND: cv2.fillPoly(deep, [P(q).astype(np.int32)], 0)
    dal = cv2.GaussianBlur(deep * 255.0, (0, 0), 4) * (deep > 0)
    vv = v.astype(np.float32); stk = np.clip((vv - cv2.GaussianBlur(vv, (0, 0), 7) - 4) * 12, 0, 255) * (deep > 0); stk = cv2.GaussianBlur(stk, (0, 0), 0.8); ys, xs = np.nonzero(dal > 2); dx0, dx1, dy0, dy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    for n, m in (('deep', dal), ('streaks', stk)):
        m = cv2.resize(m[dy0:dy1, dx0:dx1], None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA); cv2.imwrite(os.path.join(OUT, 'cove_%s.webp' % n), np.dstack([np.full(m.shape + (3,), 255, np.uint8), m.astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 88])
    data['deep'] = [int(dx0), int(dy0), int(dx1 - dx0), int(dy1 - dy0)]
    # lines at growing distances from the whole shore, smoothed, each in as many points, for the swells to run in along
    shore = P(BEACH + ROCKS + CAVE); l = np.ones((H, W), np.uint8); cv2.polylines(l, [shore.astype(np.int32)], False, 0, 1); d = cv2.GaussianBlur(cv2.distanceTransform(l, cv2.DIST_L2, 5), (0, 0), 6); lines = []
    for q in range(16, 520, 36):
        m = ((d > q) & (sea > 0)).astype(np.uint8); cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=len)[:, 0].astype(float); on = (np.abs(d[c[:, 1].astype(int), c[:, 0].astype(int)] - q) < 3) & (c[:, 1] < H - 2) & (c[:, 0] < W - 2)
        if on.sum() < 60: break
        i = int(np.argmax(~on)); c, on = np.roll(c, -i, 0), np.roll(on, -i); e = np.flatnonzero(np.diff(np.concatenate([[0], on.astype(int), [0]]))); k = int(np.argmax(e[1::2] - e[::2])); c = c[e[2 * k]:e[2 * k + 1]]
        if c[0, 1] < c[-1, 1]: c = c[::-1]
        t = np.linspace(0, len(c) - 1, 40); sm = cv2.GaussianBlur(c.reshape(-1, 1, 2).astype(np.float32), (1, 0 or 31), 0, sigmaY=10, borderType=cv2.BORDER_REPLICATE)[:, 0]; lines.append([[int(round(np.interp(u, np.arange(len(c)), sm[:, 0]))), int(round(np.interp(u, np.arange(len(c)), sm[:, 1])))] for u in t])
    data['lines'] = {'from': 16, 'step': 36, 'list': lines}; r = np.random.default_rng(4); Y, X = np.nonzero(dal > 200); pick = r.choice(len(X), 260, replace=False); data['glints'] = [[int(X[i]), int(Y[i])] for i in pick]
    with open(os.path.join(ROOT, 'js', 'data', 'cove.js'), 'w', encoding='utf8', newline='\n') as fh: fh.write('/* Bottlenose Cove\'s sea (tools/build_cove_sea.py): its foam, the painting under it, its open water, and lines at growing\n   distances from its curved shore (px of its 2160-wide painting); drawn by drawCoveSea in 47-cove.js */\nconst COVE_SEA=' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('foam', [(x['n'], x['w'], x['h']) for x in data['foam']], 'lines', len(lines), 'sizes KB', {n: os.path.getsize(os.path.join(OUT, n)) // 1024 for n in sorted(os.listdir(OUT)) if n.startswith('cove_') and n.endswith('.webp')})
    if chk:
        o = a.copy(); o[deep > 0] = (o[deep > 0] * 0.6 + np.array((255, 60, 60)) * 0.4).astype(np.uint8); o = (o * (1 - every[..., None]) + np.array((60, 0, 255)) * every[..., None]).astype(np.uint8)
        for c in lines: cv2.polylines(o, [np.array(c, np.int32)], False, (0, 255, 255), 1)
        u = cv2.imread(os.path.join(OUT, 'cove_under_spring.webp'), -1); g = a.copy(); z = g[uy0:uy1, ux0:ux1]; z[:] = (z * (1 - u[..., 3:] / 255.0) + u[..., :3] * (u[..., 3:] / 255.0)).astype(np.uint8)
        cv2.imwrite(os.path.join(chk, 'sea.jpg'), np.vstack([o[440:, 660:], g[440:, 660:]]))


if __name__ == '__main__': main()
