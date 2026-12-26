#!/usr/bin/env python3
"""The Deep Forest and the Deeper Woods by season (Dec 25, 2026): python tools/carry_seasons.py [forest] [deepwoods] [--check DIR] [--write]

Their spring paintings were traced and cut at 1024 px (scene_maps.py's S['forest'] and S['deepwoods'], settled and cleared since). The
other seasons were painted over spring in Gemini, line for line, and lined up with it by align_season.py; all four are 3072 px now. So
their props aren't cut afresh: spring's own cuts, groups and feet, as they were (kept in SRC in the art folder), are carried to every
season at three times the size, their edges smoothed. No tree she can be behind there loses its leaves in winter (they're pines, bushes
under snow, logs and rocks), so the shapes hold all year. The walls stay the one set (1024 px). To change a prop now, use the prop
editor, a season at a time, or change the files in SRC and run this again (it leaves alone what the prop editor has saved since)."""
import json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_art as BA, map_edit as ME, trail_map as TM, trace_places as TP

SEASONS = ('spring', 'summer', 'fall', 'winter'); K = 3
SRC = os.path.join(os.path.dirname(TP.MAPS), 'backup', '%s (traced at 1024, before Dec 25)')


def bigger(m, k=K):
    """a mask k times the size, its edge smooth, not in steps"""
    f = cv2.resize(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.6), None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    return f > 0.5


def carry(key, chk, wr):
    src = SRC % key; d = os.path.join(TP.MAPS, key); rd = lambda n, f=cv2.IMREAD_UNCHANGED: cv2.imread(os.path.join(src, n), f)
    g0 = rd(key + '_spring_props_groups.png'); H, W = g0.shape[0] * K, g0.shape[1] * K; J = json.load(open(os.path.join(src, key + '_spring_props.json'), encoding='utf-8'))
    grp = np.zeros((H, W), np.uint8); best = np.full((H, W), 0.5, np.float32)
    for i in np.unique(g0[g0 > 0]):              # (each pixel to the piece that has most of it)
        f = cv2.resize(cv2.GaussianBlur((g0 == i).astype(np.float32), (0, 0), 0.6), (W, H), interpolation=cv2.INTER_CUBIC); q = f > best; grp[q] = i; best[q] = f[q]
    feet = {i: (float(f) + 1) * K - 1 for i, f in J['groups'].items()}; assert not J['splits']
    for i, f in feet.items(): grp[int(f) + 1:][grp[int(f) + 1:] == int(i)] = 0
    sk = rd(key + '_spring_props_skirts.png', 0) if os.path.exists(os.path.join(src, key + '_spring_props_skirts.png')) else None; small = lambda p: os.path.exists(p) and cv2.imread(p).shape[0] < H
    put = lambda n, im: cv2.imwrite(os.path.join(d, n), im) if small(os.path.join(d, n)) else TM.write(os.path.join(d, n), im, '(before the seasons)')          # (a 1024 one is what SRC keeps)
    for s in SEASONS:
        a = cv2.imread(os.path.join(d, '%s_%s.png' % (key, s)))[..., :3]; assert a.shape[:2] == (H, W), (key, s, a.shape); n = '%s_%s_props' % (key, s)
        if chk:
            p = np.zeros_like(a); p[:] = (200, 60, 255); p[grp > 0] = a[grp > 0]; cv2.imwrite(os.path.join(chk, n + '_cut.jpg'), p)
        if not wr: continue
        if put(n + '.png', np.dstack([a, np.where(grp > 0, 255, 0).astype(np.uint8)])):
            cv2.imwrite(os.path.join(d, n + '_groups.png'), grp)
            with open(os.path.join(d, n + '.json'), 'w', encoding='utf-8') as fh: json.dump({'splits': [], 'groups': feet}, fh)
            if sk is not None: cv2.imwrite(os.path.join(d, n + '_skirts.png'), np.where(bigger(sk > 0) & (grp == 0), 255, 0).astype(np.uint8))
        if not os.path.exists(os.path.join(d, '%s_%s_front.png' % (key, s))) or s == 'spring': put('%s_%s_front.png' % (key, s), np.zeros((H, W, 4), np.uint8))
        if s == 'spring':            # (the ways out: the same patches on the bigger painting)
            t0, p0, t = rd(key + '_transitions.png')[..., :3], rd(key + '_spring.png')[..., :3], a.copy(); no = np.any(t0 != p0, axis=2)
            for dest, (r, gg, b) in BA.ZONE_COLS.items():
                m = no & np.all(t0 == (b, gg, r), axis=2)
                if m.sum() > 30: t[cv2.resize(m.astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST) > 0] = (b, gg, r); print('  way to', dest, int(m.sum()))
            put(key + '_transitions.png', t)
    print(key, len(feet), 'pieces', '%.1f%%' % ((grp > 0).mean() * 100))


if __name__ == '__main__':
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    for k in [x for x in sys.argv[1:] if x in ('forest', 'deepwoods')] or ['forest', 'deepwoods']: carry(k, chk, '--write' in sys.argv)
