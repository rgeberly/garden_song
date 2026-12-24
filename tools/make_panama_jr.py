"""Panama Jr.'s pictures for a fight, made from his one design picture (Dec 23, 2026): a stand-in until he has animations of his own from
AutoSprite. The art folder's enemies/panama jr (design)/design A.png is cut from its white and moved about whole, as stiff as a wooden toy:

    python tools/make_panama_jr.py          then  python tools/build_art.py --enemies "panama jr"

writes enemies/panama jr.png (the still) and enemies/panama jr/panama jr-<kind>-spritesheet.png, 512 px cells, five across: stance (a slow
weave), walk (a hop from foot to foot), attack (leans back, then a flying kick) and attack2 (Crown Spin: round he goes). Once real sheets are
in that folder, don't run this again: it won't write over a sheet it didn't make (it keeps the names of its own in made.txt).
Since Dec 24 they are: AutoSprite's, cut both ways (their every-frame copies are in the design's folder, source/). cut() is still used, by build_cart.py."""
import os, cv2, numpy as np
from math import sin, cos, pi
A = 'C:/kaitlyns-garden-song-art/enemies/'; D = A + 'panama jr/'; C, TALL, FOOT = 512, 300, 470


def cut():
    im = cv2.imread(A + 'panama jr (design)/design A.png')[..., :3]; h, w = im.shape[:2]
    m = np.zeros((h + 2, w + 2), np.uint8); f = im.copy()
    for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)): cv2.floodFill(f, m, p, 0, (14,) * 3, (14,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    out = m[1:-1, 1:-1] > 0
    # (white the outline rings, between leaves or under an arm, is background too)
    n, lab, st, _ = cv2.connectedComponentsWithStats(((im.min(2) > 246) & ~out).astype(np.uint8), connectivity=4)
    for i in range(1, n):
        if st[i, 4] > 60: out |= lab == i
    a = cv2.erode((~out).astype(np.uint8) * 255, np.ones((3, 3), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0).astype(np.uint8))
    a[lab != 1 + int(np.argmax(st[1:, 4]))] = 0; a = cv2.GaussianBlur(a, (3, 3), 0)
    ys, xs = np.nonzero(a > 40); return np.dstack([im, a])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def pose(im, x=0, y=0, turn=0, wide=1, tall=1):
    """him in a cell, about the foot he stands on: moved, turned (degrees, left is minus), squashed"""
    h, w = im.shape[:2]; k = TALL / h; px, py = w * 0.51, h - 2; t = turn * pi / 180; a = k * wide; b = k * tall
    M = np.float32([[a * cos(t), -b * sin(t), 0], [a * sin(t), b * cos(t), 0]]); M[:, 2] = [C / 2 + x - M[0, 0] * px - M[0, 1] * py, FOOT + y - M[1, 0] * px - M[1, 1] * py]
    p = im.astype(np.float32); p[..., :3] *= p[..., 3:] / 255
    # (made at twice the size and halved, so his edges stay smooth)
    q = cv2.warpAffine(p, M * 2, (C * 2, C * 2), flags=cv2.INTER_AREA if abs(a) > .2 else cv2.INTER_LINEAR); q = cv2.resize(q, (C, C), interpolation=cv2.INTER_AREA)
    q[..., :3] = q[..., :3] * 255 / np.maximum(q[..., 3:], 1); return np.clip(q, 0, 255).astype(np.uint8)


def ease(t): return t * t * (3 - 2 * t)


def moves(im):
    st = [pose(im, x=3 * sin(i / 24 * 2 * pi), turn=2.4 * sin(i / 24 * 2 * pi), tall=1 + .012 * sin(i / 12 * 2 * pi), wide=1 - .012 * sin(i / 12 * 2 * pi)) for i in range(24)]
    wk = []
    for i in range(16):
        s = 1 if i < 8 else -1; t = i % 8 / 8; up = sin(t * pi); sq = .07 * max(0, 1 - t * 5) + .05 * max(0, t * 5 - 4)
        wk.append(pose(im, y=-34 * up, turn=9 * s * up, tall=1 - sq, wide=1 + sq))
    K = [(0, 0, 0, 0, 0), (5, 10, 0, -9, .06), (8, 14, 0, -13, .12), (10, -34, -62, 10, -.06), (12, -118, -78, 36, -.05), (13, -140, -70, 44, .0), (15, -132, -56, 40, .0), (18, -56, -46, 14, 0), (21, 0, 0, 0, .1), (24, 0, 0, 0, 0)]
    at = []
    for i in range(25):
        j = max(n for n, q in enumerate(K[:-1]) if q[0] <= i); a, b = K[j], K[j + 1]; t = ease((i - a[0]) / (b[0] - a[0])); x, y, r, s = (a[n] + (b[n] - a[n]) * t for n in (1, 2, 3, 4)); at.append(pose(im, x, y, r, 1 + s, 1 - s))
    sp = []
    for i in range(25):
        t = i / 24; up = sin(min(1, max(0, (t - .16) / .7)) * pi); r = ease(min(1, max(0, (t - .12) / .74))) * 5; w = cos(r * 2 * pi); w = w if abs(w) > .16 else (.16 if w >= 0 else -.16)
        dn = .09 * sin(min(1, t / .16) * pi) + .09 * sin(min(1, max(0, (t - .86) / .14)) * pi); sp.append(pose(im, -56 * up, -46 * up, 7 * sin(r * 2 * pi) * up, w * (1 + dn), 1 - dn))
    return {'stance': st, 'walk': wk, 'attack': at, 'attack2': sp}


if __name__ == '__main__':
    os.makedirs(D, exist_ok=True); note = D + 'made.txt'; mine = open(note).read().split('\n') if os.path.exists(note) else []
    im = cut(); s = pose(im); ys, xs = np.nonzero(s[..., 3] > 40); cv2.imwrite(A + 'panama jr.png', s[max(0, ys.min() - 4):ys.max() + 5, xs.min() - 4:xs.max() + 5])
    for kind, F in moves(im).items():
        name = 'panama jr-%s-spritesheet.png' % kind
        if os.path.exists(D + name) and name not in mine: print('kept (not one of these):', name); continue
        sheet = np.zeros((-(-len(F) // 5) * C, 5 * C, 4), np.uint8)
        for i, f in enumerate(F):
            e = f[..., 3] > 40
            if e[0].any() or e[-1].any() or e[:, 0].any() or e[:, -1].any(): print('  over the edge:', kind, i)
            sheet[i // 5 * C:i // 5 * C + C, i % 5 * C:i % 5 * C + C] = f
        cv2.imwrite(D + name, sheet); mine.append(name); print(name, len(F))
    open(note, 'w').write('\n'.join(sorted(set(filter(None, mine)))))
