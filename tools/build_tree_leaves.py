"""The Skill Trees' foliage and thriving roots (Dec 23, 2026), for js/86-tree-leaves.js.

  python tools/build_tree_leaves.py [spring summer fall winter roots] [--check DIR]

The user's painting (the art folder's menus/skill tree.png) was painted over in AutoSprite once a season, nothing
changed but a cloud of leaves, flowers and fruit on each of its three limbs (menus/leaves/skill tree <season>.png), and
once with its roots thriving (skill tree roots.png). They line up with the painting to a fraction of a pixel, so what
differs from it is the foliage. Each is sharpened (tools/realesrgan, as upscale.py; kept in menus/leaves/sharp/) and
brought to the size the game has the painting at (SIZE). From each season:

  assets/menus/tree_<season>.webp      the foliage alone, the wood seen between the leaves left out (the game's own shows)
                                       with, below it, the leaves that join the three clouds when all are full
  assets/menus/tree_<season>_map.webp  for each px of it, in red its cluster's number (1 up, 0 none) and in green how much it's
                                       flower or fruit (tinted toward its branch's colour in the game), in blue the dark
                                       undergrowth between the leaves (left out of a part-grown branch)
and from the roots
  assets/menus/tree_roots.webp         what's new about them, soft-edged; tree_roots_map.webp: in red, which root (1 to 3)
js/data/treeleaves.js (TREE_LEAVES): where each goes on the painting, each cluster's limb, where it's joined to the wood
(measured: the pale wood thresholded and thinned to its middle line), how far out along the wood that is (0 to 1) and
the node it comes with (0 to 2; 3 with the last, which fills the limb); and the limbs' own middle lines, for the nodes.
"""
import cv2, json, os, subprocess, sys
import numpy as np
from collections import deque

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ART = r'C:\kaitlyns-garden-song-art\menus'; SRC = os.path.join(ART, 'leaves'); SHARP = os.path.join(SRC, 'sharp')
OUT = os.path.join(ROOT, 'assets', 'menus'); DATA = os.path.join(ROOT, 'js', 'data', 'treeleaves.js')
SIZE = 1536
SEASONS = ['spring', 'summer', 'fall', 'winter']
BOX = (170, 0, 1200, 860)          # x, y, w, h of the crown, painting px at SIZE (every season's clouds are inside)
CUTS = [(466, 440), (500, 400), (535, 478)]      # /1000: where each limb leaves the trunk (left, middle, right); measured on the skeleton
NODE_T = [0.3, 0.53, 0.76]          # TREE_T.b's first three (js/44-trees.js)
DARK = {'spring': .56, 'summer': .5, 'fall': .5, 'winter': .42}      # how bright the undergrowth is, of the leaves' own brightness
SPACING = 62                        # px between clusters
QUALITY = 88
FALL = {0: (7, .95, 1.06), 2: (-9, .93, .95)}      # limb: hue (OpenCV's), saturation, brightness


def painting():
    return cv2.resize(cv2.imread(os.path.join(ART, 'skill tree.png')), (SIZE, SIZE), interpolation=cv2.INTER_AREA)


def sharp(name):
    p = os.path.join(SHARP, name + '.png'); src = os.path.join(SRC, name + '.png')
    if not os.path.exists(p) or os.path.getmtime(p) < os.path.getmtime(src):
        os.makedirs(SHARP, exist_ok=True); tmp = os.path.join(os.environ['TEMP'], 'kgs_leaves4x.png')
        subprocess.run([os.path.join(HERE, 'realesrgan', 'realesrgan-ncnn-vulkan.exe'), '-i', src, '-o', tmp, '-n', 'realesrgan-x4plus'], check=True, capture_output=True)
        cv2.imwrite(p, cv2.resize(cv2.imread(tmp), (SIZE, SIZE), interpolation=cv2.INTER_AREA)); os.remove(tmp)
    return cv2.imread(p)


def biggest(m, least=0):
    n, l, s, _ = cv2.connectedComponentsWithStats(m.astype('uint8'), connectivity=8)
    if least: return np.isin(l, [i for i in range(1, n) if s[i, 4] >= least])
    return l == 1 + np.argmax(s[1:, 4])


def wood(a):
    """the pale wood above the ground: the sky's always bluer"""
    b, g, r = [a[..., i].astype(int) for i in range(3)]
    m = (r - b > -28) & (np.maximum(r, g) > 70); m[int(.655 * SIZE):] = False
    m = biggest(m); m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, l, s, _ = cv2.connectedComponentsWithStats(1 - m, connectivity=4)
    for i in range(1, n):
        if s[i, 4] < 900: m[l == i] = 1
    return m > 0


def thin(m):
    """Zhang and Suen's thinning"""
    m = np.pad(m.astype(np.uint8), 1)
    while True:
        gone = 0
        for k in (0, 1):
            P = [np.roll(np.roll(m, dy, 0), dx, 1) for dy, dx in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]
            B = sum(p.astype(int) for p in P); A = sum(((P[i] == 0) & (P[(i + 1) % 8] == 1)).astype(int) for i in range(8))
            c = (P[0] * P[2] * P[4] == 0) & (P[2] * P[4] * P[6] == 0) if k == 0 else (P[0] * P[2] * P[6] == 0) & (P[0] * P[4] * P[6] == 0)
            d = (m == 1) & (B >= 2) & (B <= 6) & (A == 1) & c; gone += d.sum(); m[d] = 0
        if not gone: return m[1:-1, 1:-1] > 0


def skeleton(a):
    """the limbs' middle lines: {(x, y): (limb 0-2, px along the wood from where the limb leaves the trunk)}, and each limb's main line"""
    s = 2; w = cv2.resize(wood(a).astype('uint8'), (SIZE // s, SIZE // s), interpolation=cv2.INTER_AREA) > 0
    k = thin(w); pts = set((int(x), int(y)) for y, x in zip(*np.nonzero(k)))
    # one walk from the trunk's foot out along the wood
    foot = min(pts, key=lambda p: (p[0] - .5 * SIZE / s) ** 2 + (p[1] - .6 * SIZE / s) ** 2)
    D = {foot: 0.0}; up = {foot: None}; q = deque([foot]); order = []
    while q:
        p = q.popleft(); order.append(p)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                o = (p[0] + dx, p[1] + dy)
                if o in pts and o not in D: D[o] = D[p] + (dx * dx + dy * dy) ** .5; up[o] = p; q.append(o)
    limb = {}; base = []
    for cx, cy in CUTS: base.append(min(D, key=lambda p: (p[0] * s - cx * SIZE / 1000) ** 2 + (p[1] * s - cy * SIZE / 1000) ** 2))
    for p in order:
        if p in base: limb[p] = base.index(p)
        elif up[p] in limb: limb[p] = limb[up[p]]
    out = {(p[0] * s, p[1] * s): (li, (D[p] - D[base[li]]) * s) for p, li in limb.items()}
    ends = [(.195, .285), (.497, .07), (.785, .285)]; lines = []       # (each limb's main line: to the tip nearest these)
    for li, (ex, ey) in enumerate(ends):
        p = min((p for p in limb if limb[p] == li), key=lambda p: (p[0] * s - ex * SIZE) ** 2 + (p[1] * s - ey * SIZE) ** 2); L = []
        while p is not None and p in limb and limb[p] == li: L.append((p[0] * s, p[1] * s)); p = up[p]
        L = np.array(L[::-1], float); n = np.arange(len(L)); L = np.stack([np.convolve(np.pad(L[:, i], 12, 'edge'), np.ones(25) / 25, 'valid') for i in (0, 1)], 1)
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(L, axis=0).T))]; t = np.linspace(0, d[-1], 9); lines.append([[round(float(np.interp(v, d, L[:, i])) / SIZE, 4) for i in (0, 1)] for v in t])
    return out, lines


def at(line, u):
    P = np.array(line); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    return [float(np.interp(u * d[-1], d, P[:, i])) * SIZE for i in (0, 1)]


def leaves(a, e, w):
    """what of the season's painting is foliage, 0 to 1"""
    d = np.abs(cv2.GaussianBlur(a, (0, 0), .8).astype(int) - cv2.GaussianBlur(e, (0, 0), .8).astype(int)).max(2); d[int(.56 * SIZE):] = 0
    m = d > 26; m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0
    big = biggest(cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), 4000)
    near = cv2.dilate(big.astype('uint8'), np.ones((41, 41), np.uint8)) > 0
    n, l, s, c = cv2.connectedComponentsWithStats(m.astype('uint8'), connectivity=8)
    keep = np.array([False] + [s[i, 4] >= 45 and near[int(c[i][1]), int(c[i][0])] for i in range(1, n)]); m = keep[l]
    # leaves as dark or blue as the sky: small gaps in the clouds are leaf, unless they're the game's own wood
    pale = cv2.erode(w.astype('uint8'), np.ones((3, 3), np.uint8)) > 0
    n, l, s, _ = cv2.connectedComponentsWithStats((~m).astype('uint8'), connectivity=4)
    for i in range(1, n):
        if s[i, 4] < 260:
            q = l == i
            if s[i, 4] > 24 and d[q].mean() < 13: continue          # (the sky itself, seen between leaves)
            m |= q & ~pale if (pale & q).sum() > .3 * s[i, 4] else q
    al = np.where(m, 1.0, np.clip((d - 10) / 22, 0, 1) * (cv2.dilate(m.astype('uint8'), np.ones((3, 3), np.uint8)) > 0) * .9)
    return al * ~(pale & (d < 20) & ~m)


def bloom(season, e):
    """how much each px is flower or fruit"""
    h = cv2.cvtColor(e, cv2.COLOR_BGR2HSV).astype(int); H, S, V = h[..., 0], h[..., 1], h[..., 2]; b, g, r = [e[..., i].astype(int) for i in range(3)]
    if season == 'spring': m = (r > 150) & (r >= g + 2) & (V > 165) & (r - g > -4) & ((b > g - 34) | (S < 60)) & ~((H > 20) & (H < 90) & (S > 45))
    elif season == 'summer': m = ((H < 19) | (H > 172)) & (S > 110) & (V > 120)
    elif season == 'fall': m = ((H < 7) | (H > 172)) & (S > 150) & (V > 95) & (g < 80)
    else:      # (a flower: the pale round its golden middle)
        mid = biggest(cv2.morphologyEx(((H > 10) & (H < 38) & (S > 45) & (V > 110)).astype('uint8'), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), 70); n, l, s, c = cv2.connectedComponentsWithStats(mid.astype('uint8'), connectivity=8)
        near = np.zeros(mid.shape, np.uint8); pale = ((V > 165) & (S < 42)).astype('uint8')
        for i in range(1, n):
            x, y = int(c[i][0]), int(c[i][1])
            if pale[max(0, y - 22):y + 23, max(0, x - 22):x + 23].mean() > .5: cv2.circle(near, (x, y), 37, 1, -1)
        return cv2.GaussianBlur((biggest(cv2.morphologyEx(pale & near, cv2.MORPH_OPEN, np.ones((4, 4), np.uint8)), 300)).astype('float32'), (0, 0), .8)
    big = {'spring': 40, 'summer': 160, 'fall': 420}[season]; o = np.ones((3, 3), np.uint8)
    m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_OPEN, o); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); m = biggest(m, big)
    if season == 'fall':      # (round things, not a red leaf)
        n, l, s, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))), connectivity=8); m = m * 0 > 0
        for i in range(1, n):
            q = l == i; x, y, ww, hh, ar = s[i]
            c, _ = cv2.findContours(q[y:y + hh, x:x + ww].astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); hull = cv2.contourArea(cv2.convexHull(c[0]))
            if ar >= big and .62 < ww / hh < 1.6 and ar / max(1, hull) > .8: m |= q
    return cv2.GaussianBlur(m.astype('float32'), (0, 0), .8)


def clusters(e, m, sk):
    """leaf-edged clusters: seeds spread evenly over the clouds, grown to the dark ink between leaves"""
    x0, y0, w, h = BOX; c = m[y0:y0 + h, x0:x0 + w]; rng = np.random.RandomState(7); S = []
    dist = cv2.distanceTransform(c.astype('uint8'), cv2.DIST_L2, 5); ys, xs = np.nonzero(dist > 9); o = rng.permutation(len(xs))
    for i in o:
        p = (xs[i], ys[i])
        if all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 > SPACING ** 2 for q in S): S.append(p)
    mk = np.zeros((h, w), np.int32); im = cv2.bilateralFilter(e[y0:y0 + h, x0:x0 + w], 7, 40, 5)
    for i, p in enumerate(S): cv2.circle(mk, (int(p[0]), int(p[1])), 7, i + 1, -1)
    mk[~c] = 0; bg = ~(cv2.dilate(c.astype('uint8'), np.ones((5, 5), np.uint8)) > 0); mk[bg] = 9999
    cv2.watershed(im, mk); mk[(mk == 9999) | (mk < 0)] = 0
    # the ridges, and anything missed: the nearest cluster's
    from scipy import ndimage
    ix = ndimage.distance_transform_edt(mk == 0, return_distances=False, return_indices=True); lab = mk[tuple(ix)]; lab[~c] = 0
    K = np.array(list(sk)); inf = [sk[tuple(p)] for p in K]; L = []; new = np.zeros(len(S) + 1, int)
    for i in range(1, len(S) + 1):
        q = lab == i
        if q.sum() < 60: continue
        yy, xx = np.nonzero(q); cx, cy = xx.mean() + x0, yy.mean() + y0; j = int(np.argmin(((K - (cx, cy)) ** 2).sum(1)))
        L.append({'li': inf[j][0], 'c': (cx, cy), 'a': (int(K[j][0]), int(K[j][1])), 'd': inf[j][1] + np.hypot(K[j][0] - cx, K[j][1] - cy), 'n': int(q.sum())}); new[i] = len(L)
    return new[lab].astype('uint8'), L


def whole(s, e, al, lab):
    """the clusters made of whole leaves, flowers and fruit (each piece the painted ink rings goes to the cluster most of it's in), and
    which px are the dark undergrowth between them, left out of a part-grown branch"""
    from scipy import ndimage
    x0, y0, w, h = BOX; q = e[y0:y0 + h, x0:x0 + w]; c = lab > 0; V = cv2.GaussianBlur(q, (0, 0), .7).max(2)
    hat = cv2.morphologyEx(V, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(int) - V; core = c & (hat < 14)
    d = cv2.GaussianBlur(cv2.distanceTransform(core.astype('uint8'), cv2.DIST_L2, 5), (0, 0), 1); pk = (d >= cv2.dilate(d, np.ones((13, 13), np.uint8)) - 1e-6) & (d > 1.5)      # (the middles of the leaves, a big one in a few parts)
    n, mk, _, _ = cv2.connectedComponentsWithStats(pk.astype('uint8'), connectivity=8); mk[~c] = 0; mk[mk == 0] = 0; l = ndimage.watershed_ift(np.clip(hat * 2 + np.where(c, 0, 200), 0, 255).astype('uint8'), np.where(c, mk, -1).astype(np.int32)); l = np.where(c & (l > 0), l, 0)
    f = cv2.dilate((bloom(s, e)[y0:y0 + h, x0:x0 + w] > .4).astype('uint8'), np.ones((5, 5), np.uint8)); f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) if s == 'winter' else f
    fn, fl, fs, _ = cv2.connectedComponentsWithStats(f, connectivity=8); fl[np.isin(fl, [i for i in range(1, fn) if fs[i, 4] > (2600 if s == "spring" else 6000)])] = 0; l = np.where((fl > 0) & c, fl + n, l)      # (a flower or fruit is one piece)
    ix = ndimage.distance_transform_edt(l == 0, return_distances=False, return_indices=True); l = np.where(c, l[tuple(ix)], 0)
    H = np.zeros((l.max() + 1, 256), int); np.add.at(H, (l[c], lab[c]), 1); best = H.argmax(1); new = np.where(c, best[l], 0).astype('uint8')
    med = ndimage.median(V, l, np.arange(l.max() + 1)); top = np.percentile(V[c & (fl == 0)], 88); red = ndimage.mean((q[..., 2].astype(int) > q[..., 1] * 1.9) & (q[..., 2] > 80), l, np.arange(l.max() + 1)); dark = ((med < DARK[s] * top) & ((red < .35) | (s != 'winter')))[l] & c & (l <= n)
    return new, dark


def join(e, al, lab, dark, bl, L, w):
    """leaves from the clouds' own edges again, behind and in their shade, over the gaps either side of the middle limb"""
    x0, y0, bw, bh = BOX; W = np.zeros((bh, bw, 4), np.float32); rng = np.random.RandomState(3); P = []
    spots = [(.395, .305), (.425, .345), (.375, .335), (.445, .375), (.41, .375), (.655, .31), (.625, .345), (.60, .375), (.645, .355), (.575, .355)]
    for i in range(1, len(L) + 1):      # (leaves alone, no flower or fruit, whole and in one piece)
        q = (lab == i) & ~dark & (al > .5); o = (cv2.morphologyEx(q.astype('uint8'), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))) > 0
        if o.sum() < 900: continue
        o = biggest(o); n = o.sum()
        if n > 1100 and bl[o].mean() < .04: P.append(o)
    P = sorted(P, key=lambda o: -o.sum())[:14]
    for k in range(5):
        for u, v in spots:
            yy, xx = np.nonzero((o := P[rng.randint(len(P))])); a, b, c, d = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
            q = np.dstack([e[b:d, a:c].astype(np.float32), o[b:d, a:c].astype(np.float32) * 255]); q = cv2.copyMakeBorder(q, 3, 3, 3, 3, cv2.BORDER_CONSTANT)
            M = cv2.getRotationMatrix2D((q.shape[1] / 2, q.shape[0] / 2), rng.randint(-50, 51), 1); q = cv2.warpAffine(q, M, (q.shape[1], q.shape[0]), flags=cv2.INTER_LINEAR)
            if rng.rand() < .5: q = q[:, ::-1]
            f = .52 + .07 * k; q[..., :3] *= f; q[..., 0] = q[..., 0] * .85 + 24 * (1 - f) * 2
            px, py = int(u * SIZE - x0 - q.shape[1] / 2 + rng.randint(-30, 31)), int(v * SIZE - y0 - q.shape[0] / 2 + rng.randint(-24, 25)); t = W[py:py + q.shape[0], px:px + q.shape[1]]; m = cv2.GaussianBlur(q[..., 3], (0, 0), .8) / 255
            rim = np.clip(cv2.GaussianBlur(cv2.dilate((q[..., 3] > 128).astype('float32'), np.ones((3, 3), np.uint8)), (0, 0), .7), 0, 1); t[..., :3] = t[..., :3] * (1 - rim[..., None]) + np.array((34, 26, 22)) * rim[..., None]
            t[..., :3] = t[..., :3] * (1 - m[..., None]) + q[..., :3] * m[..., None]; t[..., 3] = np.maximum(t[..., 3], rim * 255)
    hide = cv2.GaussianBlur(cv2.dilate(w.astype('uint8'), np.ones((7, 7), np.uint8)).astype('float32'), (0, 0), .8)[y0:y0 + bh, x0:x0 + bw]; W[..., 3] *= 1 - hide
    return W


def rgba(e, a): return np.dstack([e, np.clip(a * 255, 0, 255).astype('uint8')])


def season(s, a, w, sk, lines, check):
    e = sharp('skill tree ' + s); al = leaves(a, e, w); x0, y0, bw, bh = BOX; m = al > .5
    yy, xx = np.nonzero(m); print(s, 'reaches', xx.min(), yy.min(), xx.max(), yy.max())
    assert not m[:, :x0].any() and not m[:, x0 + bw:].any() and not m[:y0].any() and not m[y0 + bh:].any(), 'a cloud past BOX'
    lab, L = clusters(e, m, sk)
    from scipy import ndimage
    ix = ndimage.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); lab = np.where(al[y0:y0 + bh, x0:x0 + bw] > 0, lab[tuple(ix)], 0).astype('uint8')
    lab, dark = whole(s, e, al, lab); bright = np.bincount(lab[~dark], minlength=len(L) + 1)
    for i, c in enumerate(L): c['i'] = i + 1
    li = np.array([9] + [c['li'] for c in L]); near = li[lab]      # (one hanging among another limb's leaves is that limb's)
    for i, c in enumerate(L):
        q = lab == i + 1; r = (cv2.dilate(q.astype('uint8'), np.ones((13, 13), np.uint8)) > 0) & ~q & (lab > 0)
        if not r.any(): continue
        v = np.bincount(near[r], minlength=3)[:3]
        if v.argmax() != c['li'] and v.max() > 1.05 * v[c['li']]: c['li'] = int(v.argmax()); print('  moved to limb', c['li'], [int(o) for o in c['c']]); T = [p for p, o in sk.items() if o[0] == c['li']]; j = min(T, key=lambda p: (p[0] - c['c'][0]) ** 2 + (p[1] - c['c'][1]) ** 2); c['a'] = (int(j[0]), int(j[1])); c['d'] = sk[j][1] + np.hypot(j[0] - c['c'][0], j[1] - c['c'][1])
    far = [max(c['d'] for c in L if c['li'] == li) for li in range(3)]
    for li in range(3):      # the sprigs that come with the first three nodes: the leafiest of the clusters by each
        left = [c for c in L if c['li'] == li]
        for c in left: c['s'] = 3
        for k, t in enumerate(NODE_T):
            nx, ny = at(lines[li], t); near = sorted((c for c in left if c['s'] == 3), key=lambda c: (c['c'][0] - nx) ** 2 + (c['c'][1] - ny) ** 2)
            for c in sorted(near[:6], key=lambda c: -bright[c['i']])[:3]: c['s'] = k
    if s == 'fall':          # each limb its own fall colour: gold, amber (as painted), crimson
        li = np.array([1] + [c['li'] for c in L])[lab]; e = e.copy(); q = e[y0:y0 + bh, x0:x0 + bw]; hs = cv2.cvtColor(q, cv2.COLOR_BGR2HSV).astype(np.float32); k = (np.clip((hs[..., 1] - 70) / 60, 0, 1) * (1 - bloom(s, e)[y0:y0 + bh, x0:x0 + bw]))[..., None]
        for i, (dh, sat, val) in FALL.items():
            o = hs.copy(); H = np.where(o[..., 0] > 90, o[..., 0] - 180, o[..., 0]); o[..., 0] = (H + dh * np.clip(H / 12 + .35, .35, 1)) % 180; o[..., 1] = np.clip(o[..., 1] * sat, 0, 255); o[..., 2] = np.clip(o[..., 2] * val, 0, 255)
            o = cv2.cvtColor(o.astype('uint8'), cv2.COLOR_HSV2BGR); q[:] = np.where((li == i)[..., None], o * k + q * (1 - k), q).astype('uint8')
    fol = rgba(e, al)[y0:y0 + bh, x0:x0 + bw]; cut = np.s_[y0:y0 + bh, x0:x0 + bw]; J = join(e[cut], al[cut], lab, dark, bloom(s, e)[cut], L, w); jy, jx = np.nonzero(J[..., 3] > 0); jb = [int(jx.min()), int(jy.min()), int(jx.max() - jx.min() + 1), int(jy.max() - jy.min() + 1)]
    sheet = np.zeros((bh + jb[3], bw, 4), np.uint8); sheet[:bh] = fol; sheet[bh:, :jb[2]] = np.clip(J, 0, 255).astype('uint8')[jb[1]:jb[1] + jb[3], jb[0]:jb[0] + jb[2]]
    sheet[..., :3] = bleed(sheet)
    cv2.imwrite(os.path.join(OUT, f'tree_{s}.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, QUALITY])
    bl = bloom(s, e)[y0:y0 + bh, x0:x0 + bw] * (al[y0:y0 + bh, x0:x0 + bw] > .5)
    cv2.imwrite(os.path.join(OUT, f'tree_{s}_map.webp'), np.dstack([dark.astype('uint8') * 255, (bl * 255).astype('uint8'), lab]), [cv2.IMWRITE_WEBP_QUALITY, 101])
    print(s, [sum(c['li'] == li for c in L) for li in range(3)], 'clusters', os.path.getsize(os.path.join(OUT, f'tree_{s}.webp')) // 1024, '+', os.path.getsize(os.path.join(OUT, f'tree_{s}_map.webp')) // 1024, 'KB')
    if check:
        for nm, bgc in (('night', (60, 28, 14)), ('pink', (180, 60, 255))):
            k = sheet[..., 3:] / 255.; cv2.imwrite(os.path.join(check, f'{s}_{nm}.png'), (sheet[..., :3] * k + np.array(bgc) * (1 - k)).astype('uint8'))
        v = e[y0:y0 + bh, x0:x0 + bw].copy(); R = np.random.RandomState(1).randint(60, 255, (256, 3)); v = (v * .45 + R[lab] * .55 * (lab > 0)[..., None]).astype('uint8'); v[bl > .5] = (255, 255, 255); v[dark] = (0, 0, 0)
        for c in L: cv2.circle(v, (int(c['a'][0] - x0), int(c['a'][1] - y0)), 3, (0, 0, 255), -1); cv2.putText(v, str(c['s']), (int(c['c'][0] - x0), int(c['c'][1] - y0)), 0, .6, (0, 0, 0), 2)
        for li in range(3):
            for t in NODE_T + [1]: p = at(lines[li], t); cv2.circle(v, (int(p[0] - x0), int(p[1] - y0)), 12, (0, 255, 255), 2)
        cv2.imwrite(os.path.join(check, f'{s}_map.jpg'), v)
    return {'join': [jb[0], jb[1], bh, jb[2], jb[3]], 'c': [[c['li'], c['a'][0] - x0, c['a'][1] - y0, round(min(1, c['d'] / far[c['li']]), 3), c['s']] for c in L]}


def bleed(sheet):
    """the colour of the nearest leaf under what's see-through, so nothing pale creeps in at an edge"""
    from scipy import ndimage
    ix = ndimage.distance_transform_edt(sheet[..., 3] < 20, return_distances=False, return_indices=True); return sheet[..., :3][tuple(ix)]


def roots(a, check):
    e = sharp('skill tree roots'); y0 = int(.70 * SIZE); d = np.abs(cv2.GaussianBlur(a, (0, 0), 1).astype(int) - cv2.GaussianBlur(e, (0, 0), 1).astype(int)).max(2); d[:y0] = 0
    m = biggest(d > 24, 30).astype('uint8'); al = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))).astype('float32'), (0, 0), 3)
    al *= np.clip((np.arange(SIZE) - y0) / 14, 0, 1)[:, None]
    ys, xs = np.nonzero(al > .02); b = [int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]; x, y, w, h = b
    s = rgba(e, al)[y:y + h, x:x + w]; cv2.imwrite(os.path.join(OUT, 'tree_roots.webp'), s, [cv2.IMWRITE_WEBP_QUALITY, QUALITY])
    # which root: by the lines between them, straight down from under the trunk (measured between the painted roots' own lines)
    S = [np.array(r) * SIZE for r in ROOT_AT]; D = [cv2.distanceTransform(255 - cv2.polylines(np.zeros((SIZE, SIZE), np.uint8), [r.astype(np.int32)], False, 255, 1), cv2.DIST_L2, 5) for r in S]
    lab = np.argmin(D, 0) + 1; cv2.imwrite(os.path.join(OUT, 'tree_roots_map.webp'), np.dstack([lab * 0, lab * 0, lab]).astype('uint8')[y:y + h, x:x + w], [cv2.IMWRITE_WEBP_QUALITY, 101])
    print('roots', b, os.path.getsize(os.path.join(OUT, 'tree_roots.webp')) // 1024, 'KB')
    if check: k = s[..., 3:] / 255.; cv2.imwrite(os.path.join(check, 'roots.jpg'), (s[..., :3] * k + np.array((180, 60, 255)) * (1 - k)).astype('uint8'))
    return {'box': b}


# the painted roots' middle lines and their side roots (fractions of the painting; the outer two fork)
ROOT_AT = [[[.47, .73], [.43, .76], [.385, .81], [.32, .84], [.27, .90], [.22, .945], [.27, .90], [.32, .84], [.385, .81], [.40, .77], [.33, .772], [.28, .775], [.40, .77], [.405, .82], [.385, .875]],
           [[.50, .72], [.503, .80], [.50, .90], [.502, .98], [.50, .85], [.45, .89], [.50, .82], [.55, .86], [.50, .88], [.53, .94]],
           [[.53, .73], [.565, .76], [.61, .81], [.68, .835], [.73, .89], [.79, .945], [.73, .89], [.68, .835], [.61, .81], [.60, .77], [.67, .77], [.73, .785], [.60, .77], [.592, .81], [.61, .875]]]


def main():
    A = sys.argv[1:]; check = None
    if '--check' in A: i = A.index('--check'); check = A[i + 1]; del A[i:i + 2]; os.makedirs(check, exist_ok=True)
    D = {}
    if os.path.exists(DATA): D = json.loads(open(DATA, encoding='utf8').read().split('=', 1)[1].rstrip().rstrip(';'))
    a = painting(); w = wood(a); sk, lines = skeleton(a); D.update({'size': SIZE, 'box': list(BOX), 'limbs': lines})
    for s in SEASONS:
        if not A or s in A: D[s] = season(s, a, w, sk, lines, check)
    if not A or 'roots' in A: D['roots'] = roots(a, check)
    if check:
        v = a.copy()
        for (x, y), (li, d) in sk.items(): cv2.circle(v, (x, y), 2, ((0, 0, 255), (0, 255, 0), (0, 255, 255))[li], -1)
        for L in lines: cv2.polylines(v, [(np.array(L) * SIZE).astype(np.int32)], False, (255, 0, 255), 2)
        cv2.imwrite(os.path.join(check, 'skeleton.jpg'), v[60:1000, 280:1280])
    open(DATA, 'w', encoding='utf8', newline='\n').write('/* made by tools/build_tree_leaves.py */\nconst TREE_LEAVES=' + json.dumps(D, separators=(',', ':')) + ';\n')


if __name__ == '__main__': main()
