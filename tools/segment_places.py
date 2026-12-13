#!/usr/bin/env python3
"""Sorting a painting's pixels into ground she can walk on, things standing on it, and void
(water, walls, the dark round a room): python tools/segment_places.py <place> [--check]

A few sure spots of each kind are marked by hand (SCRIBBLES, in the painting's own px); a
random forest learns them from colour and texture at a few sizes (features), sorts every
pixel, and the result is smoothed into clean regions (classes). trace_places.py turns it into
walls and a front layer. --check writes the sorting over the painting to look at."""
import os, sys
import cv2, numpy as np
from sklearn.ensemble import RandomForestClassifier

GROUND, OBJECT, VOID = 1, 2, 3
# place: {class: [box or polygon, ...]}
SCRIBBLES = {
    'square': {
        GROUND: [[420, 60, 470, 120], [520, 260, 580, 300], [300, 640, 560, 760], [600, 800, 680, 860], [700, 900, 780, 960],
                 [60, 662, 200, 700], [520, 440, 560, 520], [200, 575, 500, 610], [560, 140, 620, 180], [450, 272, 500, 298],
                 [740, 690, 800, 740], [880, 780, 1000, 860], [200, 720, 280, 770], [340, 170, 400, 260], [630, 200, 680, 260],
                 [380, 360, 450, 430], [900, 960, 1000, 1020], [262, 540, 318, 580], [560, 960, 640, 1010],
                 [736, 584, 790, 630], [600, 190, 640, 238], [700, 236, 740, 266], [592, 64, 618, 96]],
        OBJECT: [[100, 150, 300, 400], [0, 150, 90, 350], [330, 280, 380, 330], [800, 320, 1000, 500], [700, 330, 780, 380],
                 [600, 0, 700, 36], [730, 40, 850, 110], [880, 40, 1000, 130], [528, 40, 552, 110], [662, 110, 688, 175],
                 [600, 400, 680, 500], [0, 800, 240, 1000], [430, 900, 600, 1000], [870, 770, 960, 840], [1000, 700, 1024, 760],
                 [352, 500, 420, 556], [40, 566, 190, 616], [694, 524, 756, 576], [824, 596, 896, 646], [944, 624, 1000, 680],
                 [140, 0, 280, 20], [0, 0, 100, 120]],
    },
    'beach': {
        GROUND: [[300, 420, 500, 520], [520, 380, 620, 430], [700, 250, 850, 300], [900, 200, 1000, 260], [1050, 180, 1150, 240],
                 [200, 600, 300, 650], [20, 650, 90, 690], [60, 380, 200, 430], [400, 190, 440, 230], [380, 530, 450, 560],
                 [20, 100, 56, 140], [118, 168, 156, 200], [160, 252, 228, 278], [276, 334, 318, 358], [762, 360, 800, 378],
                 [904, 432, 956, 458], [1240, 242, 1320, 262], [640, 330, 700, 360], [560, 140, 600, 180], [240, 450, 330, 500],
                 [(950, 462), (1000, 486), (994, 500), (944, 476)], [(820, 400), (900, 440), (894, 452), (814, 412)],
                 [1066, 128, 1130, 176], [880, 132, 930, 168], [700, 160, 760, 200], [1260, 80, 1330, 110]],
        OBJECT: [[200, 0, 400, 130], [800, 0, 1000, 90], [1000, 0, 1200, 50], [0, 190, 56, 320], [490, 110, 640, 240],
                 [580, 250, 700, 330], [440, 244, 540, 320], [52, 446, 136, 556], [792, 206, 858, 232], [982, 146, 1036, 186],
                 [1152, 94, 1228, 126], [1206, 202, 1286, 226], [334, 54, 398, 76], [432, 266, 496, 306], [700, 60, 780, 150],
                 [196, 280, 236, 296]],
        VOID: [[500, 600, 1300, 740], [1000, 350, 1300, 500], [100, 722, 400, 752], [690, 440, 750, 520], [1000, 460, 1100, 520],
               [1236, 162, 1296, 186], [344, 122, 378, 138], [1100, 300, 1340, 340]],
    },
}


# open whatever the sorting makes of it (her feet), after the walls are worked out: the beach's
# boardwalk, its deck between the railings and its stairs down to the sand
FORCE_WALK = {
    'square': [[200, 496, 350, 600], [(694, 596), (752, 570), (806, 600), (806, 652), (742, 664), (694, 640)]],     # (the church's and clinic's steps up to their doors)
    'beach': [[(56, 150), (100, 150), (150, 236), (156, 280), (118, 286), (70, 214)],                # (the path from the garden down onto it)
              [(140, 254), (200, 244), (330, 300), (404, 324), (440, 334), (428, 366), (404, 382), (348, 382), (318, 336),
               (250, 304), (150, 284)]],
}


def features(a):
    """per pixel: Lab at two blurs, how much the lightness varies round it at two sizes, how
    strong its edges are, and how much of round it is dark (leaves' shading, outlines)"""
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(np.float32)
    F = []
    for s in (1.0, 4.0, 10.0):
        F.append(cv2.GaussianBlur(lab, (0, 0), s))
    L = lab[..., 0]
    for s in (3.0, 8.0):
        m = cv2.GaussianBlur(L, (0, 0), s); v = cv2.GaussianBlur(L * L, (0, 0), s) - m * m
        F.append(np.sqrt(np.maximum(v, 0))[..., None])
    gx = cv2.Sobel(L, cv2.CV_32F, 1, 0); gy = cv2.Sobel(L, cv2.CV_32F, 0, 1)
    g = np.hypot(gx, gy)
    for s in (3.0, 8.0):
        F.append(cv2.GaussianBlur(g, (0, 0), s)[..., None])
    for s in (4.0, 10.0):
        F.append(cv2.GaussianBlur((L < 70).astype(np.float32), (0, 0), s)[..., None])
    return np.concatenate(F, axis=2)


def poly(m, p, v):
    if len(p) == 4 and isinstance(p[0], (int, float)):
        x0, y0, x1, y1 = p; p = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    cv2.fillPoly(m, [np.array(p, np.int32)], v)


def classes(a, scribbles, smooth=7, lab=None):
    """every pixel's kind (GROUND, OBJECT, VOID), learned from the scribbles (or a ready-made
    map of sure spots, lab), then smoothed: a majority over a small disc, and specks of one kind
    inside another taken in"""
    H, W = a.shape[:2]
    F = features(a)
    if lab is None:
        lab = np.zeros((H, W), np.uint8)
        for c, L in scribbles.items():
            for p in L: poly(lab, p, c)
    ys, xs = np.nonzero(lab)
    pick = np.random.RandomState(1).choice(len(ys), min(len(ys), 60000), replace=False)
    rf = RandomForestClassifier(n_estimators=60, min_samples_leaf=4, n_jobs=-1, random_state=1)
    rf.fit(F[ys[pick], xs[pick]], lab[ys[pick], xs[pick]])
    P = rf.predict_proba(F.reshape(-1, F.shape[2])).reshape(H, W, -1)
    for k in range(P.shape[2]): P[..., k] = cv2.GaussianBlur(P[..., k], (0, 0), smooth / 2)
    cls = rf.classes_[np.argmax(P, axis=2)].astype(np.uint8)
    for c in rf.classes_:                                  # (specks: under 300 px, the kind round them)
        m = (cls == c).astype(np.uint8)
        n, lb, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4)
        for i in range(1, n):
            if st[i, 4] < 300:
                sel = lb == i
                ring = (cv2.dilate(sel.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & ~sel
                vals = cls[ring]; vals = vals[vals != c]
                if len(vals): cls[sel] = np.bincount(vals).argmax()
    return cls


def check(a, cls, out):
    o = a.copy().astype(np.float32)
    tint = {GROUND: (60, 220, 60), OBJECT: (220, 60, 220), VOID: (220, 120, 40)}
    for c, col in tint.items(): o[cls == c] = o[cls == c] * 0.55 + np.array(col) * 0.45
    edge = cv2.morphologyEx(cls, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
    o[edge] = (255, 255, 255)
    cv2.imwrite(out, o.astype(np.uint8))


def auto_scribbles(D, shape):
    """sure spots from a rough tracing (trace_places.py's WALK and BLOCK): the floor well inside
    what's open, each piece of furniture well inside its box, and the walls and dark well outside
    the floor; the sorting then finds the true edges between them"""
    H, W = shape
    walk = np.zeros((H, W), np.uint8); blk = np.zeros((H, W), np.uint8)
    for p in D['WALK']: poly(walk, p, 1)
    for p in D.get('BLOCK', []): poly(blk, p, 1)
    er = lambda m, k: cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    floor = er(walk & (1 - cv2.dilate(blk, np.ones((25, 25), np.uint8))), 21)
    objs = np.zeros((H, W), np.uint8)
    for p in D.get('BLOCK', []):
        m = np.zeros((H, W), np.uint8); poly(m, p, 1); objs |= er(m, 25)
    void = er(1 - cv2.dilate(walk, np.ones((41, 41), np.uint8)), 3) & (1 - cv2.dilate(blk, np.ones((31, 31), np.uint8)))
    lab = np.zeros((H, W), np.uint8); lab[void > 0] = VOID; lab[floor > 0] = GROUND; lab[objs > 0] = OBJECT
    return lab


def place_masks(place, a, hk, D=None):
    """the walls and front layer for a place's painting a: sorted (classes), by the user's rule
    (walls_and_front), with FORCE_WALK opened. Without SCRIBBLES of its own, sure spots come from
    its rough tracing D (auto_scribbles)"""
    cls = classes(a, SCRIBBLES[place]) if place in SCRIBBLES else room_classes(a, D)
    blk, fr = walls_and_front(cls, hk)
    fw = np.zeros(blk.shape, np.uint8)
    for p in FORCE_WALK.get(place, []): poly(fw, p, 1)
    if fw.any():
        fw = cv2.GaussianBlur(fw.astype(np.float32), (0, 0), 2) > 0.5
        blk = blk & ~fw
    return cls, blk, fr


def walls_and_front(cls, hk, margin=8, behind=12):
    """the walls (True: blocked, for her feet) and the front layer (True: drawn over her), by the
    user's rule, column by column for each run of OBJECT: its foot, her height (hk) plus a margin
    up from its bottom, is blocked; what's above that is in the front layer, and open to walk
    behind where there's ground just behind (above) the object, so she's hidden there; VOID is
    blocked. Then smoothed, so the edges are curves, not steps."""
    H, W = cls.shape
    obj = cls == OBJECT; gnd = cls == GROUND
    block = (cls == VOID).copy(); front = np.zeros((H, W), bool); behindok = np.zeros((H, W), bool)
    for x in range(W):
        col = obj[:, x]
        if not col.any(): continue
        d = np.diff(np.concatenate([[0], col.astype(np.int8), [0]]))
        tops, bots = np.nonzero(d == 1)[0], np.nonzero(d == -1)[0] - 1
        for t, b in zip(tops, bots):
            s = max(t, b + margin - hk)
            block[s:min(H, b + margin + 1), x] = True
            if s > t:
                front[t:s, x] = True
                # (she can go behind it only as far as her own height in from its top edge:
                # deeper than that would be inside it)
                deep = min(s, t + int(hk * 0.8))
                if gnd[max(0, t - behind):t, x].any(): behindok[t:deep, x] = True; block[deep:s, x] = True
                else: block[t:s, x] = True
    # (a little room either side of each foot too)
    block = block | (cv2.dilate(block.astype(np.uint8), np.ones((1, 9), np.uint8)) > 0) & ~behindok
    walk = (gnd | behindok) & ~block
    walk = cv2.morphologyEx(walk.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    walk = cv2.GaussianBlur(walk.astype(np.float32), (0, 0), 3) > 0.5
    f = cv2.GaussianBlur((front & obj).astype(np.float32), (0, 0), 0.8)
    return ~walk, np.clip(f * 255, 0, 255).astype(np.uint8)


def room_classes(a, D, dark=38):
    """a room's kinds from its painting and rough tracing (trace_places.py's P): the furniture is
    drawn with bold dark outlines and the floor has none (its plank seams are lighter), so the
    floor is the open space inside WALK that joins up with the middle of the room without
    crossing an outline (the outlines thickened a little, to close small gaps); whatever is cut
    off from it, and the outlines themselves, is furniture; outside WALK are the walls and the
    dark round the room"""
    H, W = a.shape[:2]
    walk = np.zeros((H, W), np.uint8)
    for p in D['WALK']: poly(walk, p, 1)
    for p in D.get('STEPS', []): poly(walk, p, 1)
    L = cv2.cvtColor(cv2.GaussianBlur(a, (3, 3), 0), cv2.COLOR_BGR2LAB)[..., 0]
    line = cv2.dilate((L < dark).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    open_ = (walk > 0) & (line == 0)
    n, lb = cv2.connectedComponents(open_.astype(np.uint8), connectivity=4)
    seeds = [lb[y, x] for (x0, y0, x1, y1) in D['ZONES'].values() for x, y in [((x0 + x1) // 2, max(0, y0 - 30))] if lb[y, x]]
    sizes = np.bincount(lb.ravel()); sizes[0] = 0
    keep = set(seeds) | {int(np.argmax(sizes))}
    floor = np.isin(lb, list(keep))
    floor = cv2.dilate(floor.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0   # (back over the outlines' thickening)
    floor &= walk > 0
    obj = (walk > 0) & ~floor
    obj = cv2.morphologyEx(obj.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0   # (no slivers)
    cls = np.full((H, W), VOID, np.uint8)
    cls[floor] = GROUND
    cls[obj] = OBJECT
    return cls
