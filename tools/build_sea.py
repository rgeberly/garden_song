#!/usr/bin/env python3
"""The beach's water, ready to move (Dec 13, 2026): python tools/build_sea.py

From the beach painting (the art folder's maps/beach/), writes:
  assets/sprites/beach_foam.webp   the foam painted where the water meets the sand (and the
                                   short foam streaks just inside it), cut out on its own: the
                                   game washes it a few px up the sand and back (drawSea)
  assets/sprites/beach_shore.webp  the painting under that foam, filled in (inpainted) where the
                                   foam was, so the foam can move off it without leaving a copy
  assets/sprites/beach_deep.webp   the water further out (not the foam's strip, not the dock),
                                   as a see-through mask: where the game ripples the painted
                                   water and runs faint crests of light in toward the shore
  assets/sprites/beach_streaks.webp the light wave streaks painted out in that water (white,
                                   see-through), which those crests light up as they pass
  js/data/sea.js                   SEA_FOAM: each foam piece's box (painting px) and which way
                                   is up the beach there (its shore's normal), and the sizes
Run it again if the beach painting changes."""
import os, sys, json
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP, place_maps as PM

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'sprites')
DOCK = [(750, 360), (805, 338), (1040, 480), (1035, 520), (995, 550), (985, 550), (760, 396)]
SPLITS = [0, 470, 760, 960, 1344]        # (foam pieces by x, each washing along its own shore's normal)


def main():
    a = cv2.imread(os.path.join(TP.MAPS, TP.PAINT['beach'])); H, W = a.shape[:2]
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    dock = PM.mask(H, W, [DOCK], 0)
    sh = PM.shoreline(a)
    line = np.zeros((H, W), np.uint8); cv2.polylines(line, [np.array(sh, np.int32)], False, 1, 1)
    band = cv2.dilate(line, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))) > 0
    # the foam: thin, bright, pale lines along the shore (brighter than what's round them)
    vv = v.astype(np.float32)
    top = vv - cv2.morphologyEx(vv, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    cand = band & (v > 200) & (s < 60) & (top > 8) & ~dock
    n, lab, st, _ = cv2.connectedComponentsWithStats(cand.astype(np.uint8), connectivity=8)
    foam = np.zeros((H, W), bool)
    for i in range(1, n):
        x, y, w, hh, ar = st[i]
        if ar >= 25 and max(w, hh) >= 18: foam |= lab == i
    soft = cv2.GaussianBlur(cv2.dilate(foam.astype(np.uint8) * 255, np.ones((3, 3), np.uint8)), (0, 0), 0.8)
    # under it: the painting with the foam filled in from round it
    hole = cv2.dilate(foam.astype(np.uint8), np.ones((5, 5), np.uint8))
    under = cv2.inpaint(a, hole * 255, 6, cv2.INPAINT_TELEA)
    shore_al = cv2.GaussianBlur(cv2.dilate(hole, np.ones((5, 5), np.uint8)) * 255, (0, 0), 1.5)
    # the water further out: the sea (its blues, holes filled), less the foam's strip and the dock
    water = (h >= 72) & (h <= 112) & (s > 40)
    water = cv2.morphologyEx(water.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(water); water = lab == (np.argmax(st[1:, 4]) + 1)
    sea = cv2.morphologyEx(water.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0
    ff = sea.astype(np.uint8).copy(); fl = np.zeros((H + 2, W + 2), np.uint8); cv2.floodFill(ff, fl, (0, 0), 2); sea |= ff == 0
    near = cv2.dilate(foam.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))) > 0
    deep = sea & ~near & ~(cv2.dilate(dock.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
    deep_al = cv2.GaussianBlur(deep.astype(np.uint8) * 255, (0, 0), 4)
    # its painted streaks: lighter than the water round them
    blur = cv2.GaussianBlur(vv, (0, 0), 6)
    st_al = np.clip((vv - blur - 6) * 14, 0, 255).astype(np.uint8)
    st_al[~deep] = 0
    st_al = cv2.GaussianBlur(st_al, (0, 0), 0.7)
    # write them: the foam in pieces along the shore, each with its own up-the-beach direction
    os.makedirs(OUT, exist_ok=True)
    full = np.dstack([a, soft]); pieces = []
    for i in range(len(SPLITS) - 1):
        x0, x1 = SPLITS[i], SPLITS[i + 1]
        m = foam[:, x0:x1]
        if not m.any(): continue
        ys, xs = np.nonzero(m); bx0, bx1, by0, by1 = xs.min() + x0 - 3, xs.max() + x0 + 4, ys.min() - 3, ys.max() + 4
        bx0, by0 = max(0, bx0), max(0, by0)
        pts = [(x, y) for x, y in sh if bx0 <= x <= bx1]
        (xa, ya), (xb, yb) = pts[-1], pts[0]                    # (shoreline runs right to left)
        d = np.array([xb - xa, yb - ya], float); d /= np.linalg.norm(d) or 1
        up = [round(float(d[1]), 3), round(float(-d[0]), 3)]     # (along the shore turned a quarter: up the sand)
        if up[1] > 0: up = [-up[0], -up[1]]
        name = 'beach_foam_%d' % len(pieces)
        cv2.imwrite(os.path.join(OUT, name + '.webp'), full[by0:by1, bx0:bx1], [cv2.IMWRITE_WEBP_QUALITY, 95])
        pieces.append(dict(img='assets/sprites/' + name + '.webp', x=int(bx0), y=int(by0), w=int(bx1 - bx0), h=int(by1 - by0), up=up))
    ys, xs = np.nonzero(shore_al > 0); sx0, sx1, sy0, sy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cv2.imwrite(os.path.join(OUT, 'beach_shore.webp'), np.dstack([under, shore_al])[sy0:sy1, sx0:sx1], [cv2.IMWRITE_WEBP_QUALITY, 95])
    ys, xs = np.nonzero(deep_al > 0); dx0, dx1, dy0, dy1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    half = lambda im: cv2.resize(im, ((dx1 - dx0) // 2, (dy1 - dy0) // 2), interpolation=cv2.INTER_AREA)
    white = np.full((dy1 - dy0, dx1 - dx0, 3), 255, np.uint8)
    cv2.imwrite(os.path.join(OUT, 'beach_deep.webp'), half(np.dstack([white, deep_al[dy0:dy1, dx0:dx1]])), [cv2.IMWRITE_WEBP_QUALITY, 90])
    cv2.imwrite(os.path.join(OUT, 'beach_streaks.webp'), half(np.dstack([white, st_al[dy0:dy1, dx0:dx1]])), [cv2.IMWRITE_WEBP_QUALITY, 90])
    data = dict(paint=[W, H], foam=pieces, shore=dict(img='assets/sprites/beach_shore.webp', x=int(sx0), y=int(sy0), w=int(sx1 - sx0), h=int(sy1 - sy0)),
                deep=dict(img='assets/sprites/beach_deep.webp', streaks='assets/sprites/beach_streaks.webp', x=int(dx0), y=int(dy0), w=int(dx1 - dx0), h=int(dy1 - dy0)))
    with open(os.path.join(ROOT, 'js', 'data', 'sea.js'), 'w', encoding='utf-8') as f:
        f.write('/* made by tools/build_sea.py: the beach painting\'s own foam and water, cut out so they can move (28-water.js) */\n')
        f.write('const SEA_ART=' + json.dumps(data) + ';\n')
    print('foam pieces', len(pieces), [p['up'] for p in pieces], 'foam px', int(foam.sum()), 'streak px', int((st_al > 40).sum()))


if __name__ == '__main__':
    main()
    import season_tint; season_tint.refresh(['beach'], ['beach_'])
