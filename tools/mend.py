"""Kaitlyn's parts, looked over again (the user, Dec 21: her neck or cheek counted as hair now and then, the far side of her flannel left
green): build_style.py finds each frame's parts by itself, so a dark or half-hidden bit is missed in one frame and found in the next.
Here every frame of a sheet is looked at again with the others beside it:

  - what each part's colours are, learned from the whole sheet (from each part's surest pixels);
  - what's round each pixel, and what the same spot is in the frame before and after, followed as she moves (optical flow);
  - each pixel then takes the part that fits both best, a few rounds over, and small stray bits join what they sit in;
  - her irises are found afresh (by their green, on her face), so coloured contacts don't come and go.

Her outline, her flute, its notes and the sunglasses stay no part of her. What's painted by hand in the fashion editor still has the last word.
mend(im, frames, labels, parts, ...) is called by build_style.py's parts_of."""
import cv2
import numpy as np
from scipy.ndimage import gaussian_filter

UP = 2                    # her picture enlarged this much to follow how it moves
BINS = (32, 64, 64)       # (colours are looked up by these many steps of L, a, b)
ROUNDS = 4


def lch(im):
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    return L, np.hypot(A, B), np.degrees(np.arctan2(B, A))


def hairy(L, C):
    """how much more like her hair than her skin a warm pixel is: her hair's far stronger in colour for how light it is"""
    return C - (13 + 0.17 * L)


def models(L, C, h, lab, p, solid, N, names):
    """a table of how likely each colour is in each part, from the sheet's own surest pixels"""
    out = {}
    for k in names:
        m = solid & (p == N[k]); inner = m & (cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0); m = inner if inner.sum() > 300 else m
        s = hairy(L, C)
        if k == 'hair': m &= (s > 2) & (L > 30)
        if k == 'skin': m &= s < -2
        if k == 'plaid': m &= (h > 100) & (h < 175) & (L > 28)
        if k == 'cuff': m &= (L > 100)
        if k == 'skirt': m &= (h < -60) | (L > 130)
        if m.sum() < 30: continue
        H = np.zeros(BINS, np.float32); np.add.at(H, tuple((lab[m][:, c].astype(np.int32) * BINS[c]) >> 8 for c in range(3)), 1); H /= H.sum()
        near = gaussian_filter(H, (0.9, 1.1, 1.1)); far = gaussian_filter(H, (2.6, 3.2, 3.2))      # (its colours, and a little past them)
        out[k] = np.log(near * 0.85 + far * 0.15 + 1e-12) - np.log(256.0 ** 3 / np.prod(BINS)) * 1.0
    return out


def iris(im, face, head, plaid=None):
    """her irises: small green patches on her face"""
    L, C, h = lch(im); a = im[..., 3] > 200
    seed = a & head & (h >= 98) & (h < 200) & (C >= 8) & (L >= 38) & (L <= 200)
    more = a & head & (h >= 74) & (h < 200) & (C >= 7) & (L >= 45) & (L <= 200)
    near = cv2.dilate(face.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    g = seed.copy()
    for _ in range(2): g = g | (more & (cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0))
    n, lb, st, _ = cv2.connectedComponentsWithStats(g.astype(np.uint8), connectivity=8); out = np.zeros_like(g); got = []
    for i in range(1, n):
        m = lb == i
        if not (2 <= st[i, 4] <= 40 and near[m].mean() > 0.6 and (seed & m).any()): continue
        if plaid is not None and (plaid & (cv2.dilate(m.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) & ~m).sum() > 3: continue      # (a bit of her collar)
        got.append((st[i, 1], m))
    top = min([y for y, _ in got], default=0)
    for y, m in got:
        if y - top <= 7: out |= m             # (the two are level, or nearly)
    return out


def shades(im, down=0.17):
    """her sunglasses on a small sprite: the orange lenses, yellower than her hair, by their white frames, and the frames' own whites; in
    the top of her figure only (down: how far). No part of her, so a dye leaves them"""
    L, C, h = lch(im); a = im[..., 3] > 150; ys = np.nonzero(a.any(1))[0]; out = np.zeros(a.shape, bool)
    if not len(ys): return out
    top = np.zeros_like(a); top[ys.min():ys.min() + int((ys.max() - ys.min()) * down)] = True; a = a & top
    smooth = cv2.blur(np.where(a & (C > 20), h, 40).astype(np.float32), (3, 3))
    white = a & (C < 32) & (L > 170); near = cv2.dilate(white.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    red = a & (C > 38) & (h < 60); base = min(42.0, float(np.median(h[red]))) if red.sum() > 40 else 42.0       # (against her own hair: some sheets are redder)
    tall = np.ptp(np.nonzero(im[..., 3].max(1) > 150)[0])
    wide = cv2.dilate(white.astype(np.uint8), np.ones((11, 11), np.uint8)) > 0
    cand = a & (C >= 25) & (h < 72) & (L <= 195) & ((smooth >= base + 9) & (h >= base + 6) & near & (L >= 55) | (smooth >= base + 3.5) & wide & (L < 98) & (L > 30) & (C < 50))
    k = max(3, int(round(tall * 0.026)))             # (a lens is round: not the thin streaks of light on her hair)
    core = cv2.morphologyEx(cv2.morphologyEx(cand.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(core, connectivity=4)
    for i in range(1, n):
        if st[i, 4] >= 9 and (near & (lb == i)).any(): out |= lb == i
    out = out | (cand & (cv2.dilate(out.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0))
    by = cv2.dilate(out.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    return out | (a & by & (C < 17) & (L > 170))


def bar(im):
    """her wooden flute (in her bikini): the straight dark bar, as dark red as the shade in her hair"""
    L, C, h = lch(im); a = im[..., 3] > 150; out = np.zeros(a.shape, bool)
    ys, xs = np.nonzero(a & (L < 92) & (L > 22) & (C > 14) & (C < 48) & (h > 10) & (h < 48))
    if len(ys) < 60: return out
    rs = np.random.RandomState(3); best = (0, None); X = xs.astype(np.float32); Y = ys.astype(np.float32)
    for _ in range(900):
        i, j = rs.randint(0, len(xs), 2); dx, dy = X[j] - X[i], Y[j] - Y[i]; d = np.hypot(dx, dy)
        if d < 35: continue
        r = np.abs((X - X[i]) * dy - (Y - Y[i]) * dx) / d; on = r < 2.2; t = ((X[on] - X[i]) * dx + (Y[on] - Y[i]) * dy) / d
        u = len(np.unique(np.round(t))); k = u - 0.25 * max(0, np.ptp(t) - u)                      # (how much of its length is there, not how thick it is)
        if k > best[0]: best = (k, (X[i], Y[i], dx / d, dy / d, t.min(), t.max()))
    if best[0] < 45: return out
    x0, y0, ux, uy, t0, t1 = best[1]; yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    t = (xx - x0) * ux + (yy - y0) * uy; r = np.abs((xx - x0) * uy - (yy - y0) * ux)
    out = a & (r < 4.2) & (t > t0 - 5) & (t < t1 + 5) & ((L < 108) & (C < 52) | (C < 12))
    return cv2.morphologyEx(out.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool) & a & (r < 4.2)


def mend(im, frames, labels, parts, loop=True, keep=None, offs=None, only=None, swim=False):
    """im: the sheet; frames: [(x, y, w, h, group)]; labels: a parts map for each frame (changed in place); keep: for each frame, what's no
    part of her whatever its colour (the sunglasses) or None; offs: each frame's top left from her feet, where they're packed trimmed.
    only: the parts this sheet can have; swim: she's lying in the water, her head anywhere. Returns how many pixels changed."""
    N = {k: i + 1 for i, k in enumerate(parts)}
    names = [k for k in ('skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'boots', 'bikini') if not only or k in only]
    n = len(frames)
    # every frame on a cloth of one size, her feet in one place
    if offs is None: offs = [(0, 0)] * n
    x0, y0 = min(o[0] for o in offs), min(o[1] for o in offs)
    W = max(o[0] - x0 + f[2] for o, f in zip(offs, frames)); H = max(o[1] - y0 + f[3] for o, f in zip(offs, frames))
    F = np.zeros((n, H, W, 4), np.uint8); P = np.zeros((n, H, W), np.uint8); Kp = np.zeros((n, H, W), bool); at = []
    for i, ((x, y, w, h, _), (ox, oy)) in enumerate(zip(frames, offs)):
        s = (slice(oy - y0, oy - y0 + h), slice(ox - x0, ox - x0 + w)); at.append(s)
        F[i][s] = im[y:y + h, x:x + w]; P[i][s] = labels[i]
        if keep is not None and keep[i] is not None: Kp[i][s] = keep[i]
    before = P.copy(); flat = F.reshape(n * H, W, 4); solid = flat[..., 3] > 150
    L, C, h = lch(flat); lab = np.clip(cv2.cvtColor(flat[..., :3], cv2.COLOR_BGR2LAB), 0, 255)
    T = models(L, C, h, lab, P.reshape(n * H, W), solid, N, names); names = [k for k in names if k in T]
    ix = tuple((lab[..., c].astype(np.int32) * BINS[c]) >> 8 for c in range(3))
    LL = np.stack([T[k][ix] for k in names], -1).reshape(n, H, W, len(names)); del T
    solid = solid.reshape(n, H, W); L, C, h = (v.reshape(n, H, W) for v in (L, C, h)); s = hairy(L, C)
    # what a colour can't be, whatever the odds
    idx = {k: i for i, k in enumerate(names)}; NO = -40.0; warm = (h > -20) & (h < 88); green = (h > 96) & (h < 178) & (C > 5)
    if 'hair' in idx: LL[..., idx['hair']][(s < -7) | ~warm] = NO
    if 'skin' in idx: LL[..., idx['skin']][(s > 7) | green | (C < 4.5) & (L > 140)] = NO
    if 'plaid' in idx: LL[..., idx['plaid']][~green & (L > 40)] = NO
    if 'cuff' in idx: LL[..., idx['cuff']][(L < 70) | (warm & (C > 14))] = NO
    if 'shirt' in idx: LL[..., idx['shirt']][(C > 17) | (L < 90)] = NO
    if 'skirt' in idx: LL[..., idx['skirt']][green & (C > 7) | (h > -50) & (L < 130) | (h > 0) & (C > 9)] = NO
    if 'boots' in idx: LL[..., idx['boots']][(L > 114) | ~warm | (L > 96) & (C / np.maximum(L, 1) < 0.24)] = NO
    if 'boots' in idx:        # (nor her boots anywhere but round a boot; and a boot kicked up and taken for hair is one: big, duller than her hair, on her leg)
        for i in range(n):
            bt = P[i] == N['boots']; m, lb, st, _ = cv2.connectedComponentsWithStats((P[i] == N['hair']).astype(np.uint8), connectivity=8)
            if m > 2:
                big = 1 + int(np.argmax(st[1:, 4])); fig = np.ptp(np.nonzero(solid[i].any(1))[0]); away = cv2.distanceTransform((lb != big).astype(np.uint8), cv2.DIST_L2, 5)
                for j in range(1, m):
                    q = lb == j
                    if j != big and st[j, 4] >= 40 and away[q].min() > fig * 0.16 and np.median(C[i][q]) < 41 and np.median(L[i][q]) < 105 and ((P[i] == N['skin']) & (cv2.dilate(q.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)).sum() >= 4: P[i][q] = N['boots']; bt |= q
            m, lb, st, _ = cv2.connectedComponentsWithStats(bt.astype(np.uint8), connectivity=8)
            bt = np.isin(lb, [j for j in range(1, m) if st[j, 4] >= 20])
            LL[i][..., idx['boots']][~(cv2.dilate(bt.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0)] = NO
            if 'hair' in idx: LL[i][..., idx['hair']][bt] -= 6
    LL = np.maximum(LL, NO)
    # who's before and after whom, and how she moves between them
    nb = [[] for _ in range(n)]; groups = {}
    for i, f in enumerate(frames): groups.setdefault(f[4], []).append(i)
    grey = [cv2.resize(cv2.cvtColor((F[i][..., :3] * (F[i][..., 3:] / 255.0) + 128 * (1 - F[i][..., 3:] / 255.0)).astype(np.uint8), cv2.COLOR_BGR2GRAY), None, fx=UP, fy=UP, interpolation=cv2.INTER_LINEAR) for i in range(n)]
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    labf = lab.reshape(n, H, W, 3).astype(np.float32)
    for g in groups.values():
        if len(g) < 3: continue
        for j, i in enumerate(g):
            for d in (-1, 1):
                k = j + d
                if not loop and not 0 <= k < len(g): continue
                o = g[k % len(g)]
                fl = cv2.resize(cv2.calcOpticalFlowFarneback(grey[i], grey[o], None, 0.5, 4, 19, 3, 7, 1.5, 0), (W, H), interpolation=cv2.INTER_AREA) / UP
                mx, my = X + fl[..., 0], Y + fl[..., 1]
                diff = np.abs(cv2.remap(labf[o], mx, my, cv2.INTER_LINEAR) - labf[i]).sum(-1)       # (only where it's plainly the same spot)
                nb[i].append((o, mx, my, (diff < 34).astype(np.float32)))
    # her irises, afresh: on her face, by her hair, not her fist or her collar
    if 'skin' in idx and 'hair' in idx and not swim:
        for i in range(n):
            hr = P[i] == N['hair']; ys = np.nonzero(solid[i].any(1))[0]; hy = np.nonzero(hr.any(1))[0]
            if not len(ys) or not len(hy): continue
            face = (P[i] == N['skin']) & (cv2.dilate(hr.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0); head = np.zeros((H, W), bool)
            head[hy.min():hy.min() + max(12, int((ys.max() - ys.min()) * 0.2))] = True
            e = iris(F[i], face, head & ~Kp[i], np.isin(P[i], [N['plaid'], N['bikini']])); P[i][(P[i] == N['eyes']) & ~e] = 0; P[i][e] = N['eyes']
    cur = np.zeros((n, H, W), np.int16) - 1
    for k, i in idx.items(): cur[P == N[k]] = i
    fixed = Kp | np.isin(P, [N[k] for k in N if k not in names and k not in ('skin', 'legs')]) | (P == N['eyes']) | (P == N['glasses']) | (P == N['freckles'])
    cand = solid & ~fixed & (L > 30)
    K = len(names); eye9 = np.eye(K + 1, dtype=np.float32)
    ker = cv2.getGaussianKernel(7, 1.6); ker = (ker @ ker.T).astype(np.float32); ker[3, 3] = 0; ker /= ker.sum()
    for r in range(ROUNDS):
        hot = eye9[cur][..., :K]                    # (-1, no part: none of them)
        new = cur.copy()
        for i in range(n):
            if not cand[i].any(): continue
            pr = cv2.filter2D(hot[i], -1, ker, borderType=cv2.BORDER_CONSTANT)
            for o, mx, my, ok in nb[i]: pr = pr + 0.55 * ok[..., None] * cv2.remap(hot[o], mx, my, cv2.INTER_LINEAR)
            score = 0.55 * LL[i] + 2.2 * np.log(pr + 0.03)
            c = cur[i]; own = c >= 0
            np.put_along_axis(score, np.maximum(c, 0)[..., None], np.take_along_axis(score, np.maximum(c, 0)[..., None], -1) + own[..., None] * 0.8, -1)
            best = score.argmax(-1); top = np.take_along_axis(LL[i], best[..., None], -1)[..., 0]; by = np.take_along_axis(pr, best[..., None], -1)[..., 0]
            good = cand[i] & (top > -24)
            take = good & (own | (by > 0.22))       # (what was no part only joins what it's by)
            new[i][take] = best[take]
        cur = new
    # the plaid's own dark green, wherever it is on her (the far side of her flannel, her collar under her hair)
    if 'plaid' in idx:
        far = solid & ~fixed & (cur < 0) & (h > 102) & (h < 178) & (C > 5.5) & (L > 15) & (L < 185)
        for i in range(n):
            if not far[i].any(): continue
            m, lb, st, _ = cv2.connectedComponentsWithStats(far[i].astype(np.uint8), connectivity=8)
            on = cv2.dilate(((cur[i] >= 0)).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
            for j in range(1, m):
                q = lb == j
                if st[j, 4] >= 4 and np.median(C[i][q]) > 7 and (on[q].mean() > 0.5 or st[j, 4] >= 12 and on[q].any()): cur[i][q] = idx['cuff'] if 'cuff' in idx and L[i][q].mean() > 140 else idx['plaid']
    # a pale bit with green in it, away from her undershirt, is a rolled cuff (her far wrist, running)
    if 'shirt' in idx and 'cuff' in idx:
        for i in range(n):
            m, lb, st, _ = cv2.connectedComponentsWithStats((cur[i] == idx['shirt']).astype(np.uint8), connectivity=8)
            for j in range(1, m):
                q = lb == j
                if st[j, 4] < 130 and (105 < np.median(h[i][q]) < 175 and np.median(C[i][q]) > 3.4 or 40 < np.median(h[i][q]) < 178 and np.median(C[i][q]) > 5): cur[i][q] = idx['cuff']
            g = ((cur[i] == idx['shirt']) & (C[i] > 4.2) & (h[i] > 105) & (h[i] < 175)).astype(np.uint8); g = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
            m, lb, st, _ = cv2.connectedComponentsWithStats(g, connectivity=8)          # (or where the two touch: by her wrist)
            for j in range(1, m):
                q = lb == j; ring = cv2.dilate(q.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
                if st[j, 4] >= 10 and 'skin' in idx and (ring & (cur[i] == idx['skin'])).sum() >= 5: cur[i][(cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (cur[i] == idx['shirt']) & (C[i] > 2.5)] = idx['cuff']
    # her undershirt is one piece on her front: pale bits above it are her flute, by her face, or its notes
    if 'shirt' in idx:
        for i in range(n):
            m, lb, st, ce = cv2.connectedComponentsWithStats((cur[i] == idx['shirt']).astype(np.uint8), connectivity=8)
            if m > 2:
                big = 1 + int(np.argmax(st[1:, 4]))
                for j in range(1, m):
                    if j != big and (ce[j][1] < st[big, 1] - 1 or st[j, 4] > 60 and max(st[j, 2], st[j, 3]) > 3 * min(st[j, 2], st[j, 3])): cur[i][lb == j] = -1
    # far from her head, hair colour is the shading of a foot or a knee (bare in her bikini, where there are no boots)
    if 'hair' in idx and 'skin' in idx and 'boots' not in idx:
        for i in range(n):
            m, lb, st, _ = cv2.connectedComponentsWithStats((cur[i] == idx['hair']).astype(np.uint8), connectivity=8)
            if m <= 2 or swim: continue
            big = 1 + int(np.argmax(st[1:, 4])); tall = np.ptp(np.nonzero(solid[i].any(1))[0]); away = cv2.distanceTransform((lb != big).astype(np.uint8), cv2.DIST_L2, 5)
            for j in range(1, m):
                q = lb == j
                if j != big and (away[q].min() > 0.15 * tall or away[q].min() > 4 and np.median(s[i][q]) < 6): cur[i][q] = idx['skin']
    # small bits in the middle of something else join it, if they could be it at all
    for i in range(n):
        for a in range(K):
            m, lb, st, _ = cv2.connectedComponentsWithStats((cur[i] == a).astype(np.uint8), connectivity=8)
            if m <= 2: continue
            big = st[1:, 4].max()
            for j in range(1, m):
                if st[j, 4] >= (min(60, big * 0.12) if names[a] == 'hair' else min(14, big * 0.2)): continue
                x, y, w, hh, _ = st[j]; sl = (slice(max(0, y - 2), y + hh + 2), slice(max(0, x - 2), x + w + 2)); q = lb[sl] == j
                ring = (cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~q; c = cur[i][sl][ring]; c = c[c >= 0]
                if len(c) < 3: continue
                b = np.bincount(c, minlength=K); t = int(b.argmax())
                if names[a] == 'hair' and names[t] == 'skin' and b[t] >= 0.55 * ring.sum() and np.median(s[i][sl][q]) > 4 and hh < 0.07 * H and y < np.nonzero(solid[i].any(1))[0].min() + 0.3 * H and not (P[i][min(H - 1, y + hh + 6), max(0, x - 1):x + w + 1] == N['hair']).any(): cur[i][sl][q] = -1; continue      # (her open mouth, no part of her)
                if t != a and b[t] >= 0.7 * ring.sum() and LL[i][sl][q][:, t].mean() > -20: cur[i][sl][q] = t
    for i in range(n):
        out = P[i].copy(); has = solid[i] & ~fixed[i] & (cur[i] >= 0)
        for k, j in idx.items(): out[has & (cur[i] == j)] = N[k]
        lost = cand[i] & (cur[i] < 0); out[lost] = 0
        P[i] = out
    for i, sl in enumerate(at): labels[i][...] = P[i][sl]
    return int((P != before).sum())


def portrait(im, p, parts):
    """a portrait's parts looked over: her hair's bright and dark patches the finder left, her eyebrows (they dye with her hair, both of
    them, whatever her expression) and the sunflower on her necklace, which is no part of her. p is changed in place"""
    N = {k: i + 1 for i, k in enumerate(parts)}; L, C, h = lch(im); a = im[..., 3] > 150; s = hairy(L, C); H, W = p.shape
    ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); ys = np.nonzero(a.any(1))[0]; y0, tall = ys.min(), np.ptp(ys)
    n, lb, st, ce = cv2.connectedComponentsWithStats((p == N['eyes']).astype(np.uint8), connectivity=8)          # (her eyes: the biggest, and what's level with it)
    ey = np.zeros(0, int)
    if n > 1:
        ok = [i for i in range(1, n) if abs(ce[i][0] - W / 2) < W * 0.24 and y0 + tall * 0.25 < ce[i][1] < y0 + tall * 0.62]
        if ok:
            j = max(ok, key=lambda i: st[i, 4]); keep = np.isin(lb, [i for i in ok if abs(ce[i][1] - ce[j][1]) < tall * 0.05]); p[(p == N['eyes']) & ~keep] = 0
            ey = np.nonzero(keep.any(1))[0]
    # the sunflower, by its gold, under her chin
    if (p == N['bikini']).sum() > 500:
        gold = a & (h > 60) & (h < 96) & (C > 38) & (L > 95); gold[:y0 + int(tall * 0.62)] = False
        gold[:, :W // 2 - W // 12] = False; gold[:, W // 2 + W // 12:] = False
        n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(gold.astype(np.uint8), np.ones((3, 3), np.uint8)), connectivity=8)
        if n > 1:
            j = 1 + int(np.argmax(st[1:, 4])); x, y, w, hh, _ = st[j]
            box = np.zeros_like(a); box[max(0, y - 6):y + hh + int(hh * 1.1), max(0, x - 8):x + w + 8] = True
            for k in ('hair', 'bikini', 'plaid'):
                n2, lb2, st2, _ = cv2.connectedComponentsWithStats((p == N[k]).astype(np.uint8), connectivity=8)
                for i in range(1, n2):
                    q = lb2 == i
                    if box[q].mean() > 0.6: p[q] = 0
    # her hair's own colour, left out
    up = np.zeros_like(a); up[:y0 + int(tall * 0.55)] = True
    ring_ = cv2.dilate((a & (h > 57) & (h < 96) & (C > 34) & (L > 85) & ~(p == N['hair'])).astype(np.uint8), ell(9)) > 0       # (not her earrings)
    want = a & ~ring_ & ((p == 0) & (s > 5) | (p == N['skin']) & (s > 9) & (C > 42) & up) & (h > 22) & (h < 57) & (C > 30) & (L > 38)
    n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(want.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)), connectivity=8)
    hair = p == N['hair']
    for i in range(1, n):
        if st[i, 4] < 25: continue
        x, y, w, hh, _ = st[i]; sl = (slice(max(0, y - 4), y + hh + 4), slice(max(0, x - 4), x + w + 4)); q = lb[sl] == i
        ring = (cv2.dilate(q.astype(np.uint8), ell(5)) > 0) & ~q & a[sl]; rp = p[sl][ring]
        if (rp == N['hair']).mean() > 0.25 and (rp == N['skin']).mean() < 0.3: p[sl][q] = N['hair']
    hair = p == N['hair']                        # (and the soft edge between a patch and the rest)
    p[a & (p == 0) & (cv2.morphologyEx(hair.astype(np.uint8), cv2.MORPH_CLOSE, ell(5)) > 0) & (s > 0) & (h > 20) & (h < 58) & (L > 40)] = N['hair']
    # her eyebrows: the dark warm strokes on her skin just above her eyes
    skin = cv2.dilate(((p == N['skin']) | (p == N['freckles'])).astype(np.uint8), ell(3)) > 0
    top = ey.min() if len(ey) else y0 + int(tall * 0.36); band = np.zeros_like(a); band[max(0, top - int(tall * 0.13)):top + int(tall * 0.015)] = True
    band[:, :W // 2 - int(W * 0.24)] = False; band[:, W // 2 + int(W * 0.24):] = False
    local = cv2.GaussianBlur(np.where(p == N['skin'], L, 0).astype(np.float32), (0, 0), 9) / np.maximum(cv2.GaussianBlur((p == N['skin']).astype(np.float32), (0, 0), 9), 1e-3)
    stroke = a & band & (p != N['hair']) & (p != N['eyes']) & (L < local - 34) & (h > 15) & (h < 62) & (C > 17)
    n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(stroke.astype(np.uint8), cv2.MORPH_CLOSE, ell(3)), connectivity=8)
    brow = {}
    for i in range(1, n):
        x, y, w, hh, m = st[i]
        if m < 36 or w < 12: continue
        q = lb == i; ring = (cv2.dilate(q.astype(np.uint8), ell(5)) > 0) & ~q
        if np.median(C[q]) > 22 and (p[ring] == N['skin']).mean() > 0.3:
            side = x + w / 2 > W / 2                     # (one a side, the upper: under it there's the crease over her eye)
            if m / w > 1.5 and (side not in brow or y < brow[side][0]): brow[side] = (y, q)
    for _, q in brow.values(): p[q & a] = N['hair']
    return p
