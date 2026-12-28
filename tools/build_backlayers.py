"""The battle backdrops cut into layers by how far off things are (Dec 27, 2026; the user: with the camera pushing in, the
spring garden's pergola was cut in half). The camera moves what's near more than what's far, and it used to do that along a
straight line across the painting, through whatever stood there. Now each backdrop is cut along the outlines of the things in
it (tools/backlayers_map.py has them all, traced by hand):
    near   the ground, and everything that stands on it: moves with the fighters
    mid    what's just behind (a line of trees, a far bank), where there is any
    far    the sky, hills, far woods, the back wall of a cave
An edge is traced roughly; close to it (`band`) or all over a leafy thing (`leaf`) a little classifier, taught from what's
surely on either side just there, says which side each bit is on. Behind a nearer thing the farther layer is painted on (`fill`:
pieces of its own surroundings), as far as it can ever show.

    python tools/build_backlayers.py [names] [--check DIR]     names: backlayers_map.py's, or backdrop keys (all: about 8 minutes)
    --check DIR   only pictures to look at: each layer over bright pink, and the camera pushed in at either end

It writes assets/scenes/layers_<the picture's name>.webp, the layers one under another (far, then mid and near with their edges
see-through), and js/data/backlayers.js (BACKLAYERS: where each is in it). Drawn by js/29-camera.js. The art folder's
paintings aren't touched. Run it again for a painting that has changed (build_art.py --scenes first)."""
import hashlib, json, os, pickle, re, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from numba import njit, prange
from scipy import ndimage as ndi
from sklearn.ensemble import ExtraTreesClassifier

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = 'C:/kaitlyns-garden-song-art/'
KEEP = os.path.join(tempfile.gettempdir(), 'kgs_backlayers')          # (cuts made before, as they're slow)
WORK = 2688                                                             # (how wide a wide painting is while it's cut)
el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
grow = lambda m, r: cv2.dilate(m.astype(np.uint8), el(r)) > 0 if r > 0 else m
thin = lambda m, r: cv2.erode(m.astype(np.uint8), el(r), borderValue=1) > 0 if r > 0 else m


# ---------- the cut ----------
def shapes(shape, ps, k):
    """polygons, or {'w': width, 'l': points} (a line that wide), in the painting's px, drawn at k times that"""
    m = np.zeros(shape, np.uint8)
    for p in ps:
        if isinstance(p, dict): cv2.polylines(m, [np.round(np.array(p['l'], float) * k).astype(np.int32)], False, 1, max(1, round(p['w'] * k)))
        else: cv2.fillPoly(m, [np.round(np.array(p, float) * k).astype(np.int32)], 1)
    return m > 0


def features(ims):
    F = []
    for a in ims:
        for s in (0.7, 2.2, 6.0): F.append(cv2.cvtColor(cv2.GaussianBlur(a, (0, 0), s), cv2.COLOR_BGR2LAB))
        g = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32); d = cv2.GaussianBlur(np.abs(g - cv2.GaussianBlur(g, (0, 0), 2)), (0, 0), 3)
        F.append(np.clip(d * 6, 0, 255).astype(np.uint8)[..., None])
    return np.concatenate(F, 2)


def tell(F, yes, no, ask, tile=300, look=130, seed=1):
    """for the pixels asked about: how surely each is `yes`, told from the ones known near it (tile by tile)"""
    H, W = ask.shape; P = np.zeros((H, W), np.float32); N = np.zeros((H, W), np.float32); jobs = []
    for y in range(0, H, tile):
        for x in range(0, W, tile):
            if ask[y:y + tile, x:x + tile].any(): jobs.append((y, x))
    def one(j):
        y, x = j; m = 40; a0, a1, b0, b1 = max(0, y - m), min(H, y + tile + m), max(0, x - m), min(W, x + tile + m); r = look
        while True:
            c0, c1, d0, d1 = max(0, y - r), min(H, y + tile + r), max(0, x - r), min(W, x + tile + r)
            Y, X_ = yes[c0:c1, d0:d1], no[c0:c1, d0:d1]
            if (Y.sum() > 1500 and X_.sum() > 1500) or r > 1200: break
            r *= 2
        rng = np.random.default_rng(seed); f = F[c0:c1, d0:d1].reshape(-1, F.shape[2]); w = c1 - c0, d1 - d0
        near = np.flatnonzero(Y), np.flatnonzero(X_)
        if not len(near[0]) or not len(near[1]): return j, None
        pk = [i[rng.choice(len(i), min(len(i), 5000), replace=False)] for i in near]
        pos = lambda i: np.c_[i // w[1], i % w[1]].astype(np.float32) * 0.12
        X = np.vstack([np.c_[f[i], pos(i)] for i in pk]); y_ = np.r_[np.ones(len(pk[0])), np.zeros(len(pk[1]))]
        T = ExtraTreesClassifier(40, min_samples_leaf=3, max_features=0.35, class_weight='balanced', random_state=seed, n_jobs=1).fit(X, y_)
        q = np.flatnonzero(ask[a0:a1, b0:b1]); qy, qx = q // (b1 - b0) + a0, q % (b1 - b0) + b0
        i = (qy - c0) * w[1] + (qx - d0); return j, (qy, qx, T.predict_proba(np.c_[f[i], pos(i)])[:, 1].astype(np.float32))
    with ThreadPoolExecutor(6) as ex:
        for (y, x), r in ex.map(one, jobs):
            if r is None: continue
            qy, qx, p = r; w = np.minimum(np.minimum(qy - y + 41, y + tile + 41 - qy), np.minimum(qx - x + 41, x + tile + 41 - qx)).clip(1, 60).astype(np.float32)   # (tiles run into one another)
            P[qy, qx] += p * w; N[qy, qx] += w
    return P / np.maximum(N, 1e-6)


def guided(I, p, r, eps):
    """p smoothed, its edges kept where the picture I (0..1, 3 colours' mean) has them"""
    b = lambda a: cv2.boxFilter(a, -1, (2 * r + 1,) * 2); mi, mp = b(I), b(p); a = (b(I * p) - mi * mp) / (b(I * I) - mi * mi + eps); return b(a) * I + b(mp - a * mi)


def around(a, m, s):
    """the colours of m, spread s px"""
    w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), s); return cv2.GaussianBlur(a * m[..., None], (0, 0), s) / np.maximum(w, 1e-4)[..., None], w


def trim(m, a, ask, passes):
    """the light rim taken off: pixels along the edge that are more like what's outside than like what's inside"""
    a = cv2.cvtColor(cv2.GaussianBlur(a, (0, 0), 0.6), cv2.COLOR_BGR2LAB).astype(np.float32)
    for _ in range(passes):
        rim = m & ~thin(m, 1) & ask
        if not rim.any(): break
        B, wb = around(a, ~grow(m, 1), 5.0); F, wf = around(a, thin(m, 4), 6.0); dF, dB = np.linalg.norm(a - F, axis=2), np.linalg.norm(a - B, axis=2)
        off = rim & (dB < dF * 0.8) & (wb > 0.02) & (wf > 0.02) & (a[..., 0] > 70)
        if not off.any(): break
        m = m & ~off
    return m


def with_also(D, key, which):
    """a layer's tracing, with what's drawn otherwise in this season (`also`): more `in`, `must`..., and `yes` and `no` for every leafy part"""
    d = dict(D[which]); e = D.get('also', {}).get(key, {}).get(which, {})
    for n, v in e.items():
        if n in ('yes', 'no'): d['leaf'] = [{**l, n: list(l.get(n, ())) + list(v)} for l in d.get('leaf', ())]
        elif n.endswith('='): d[n[:-1]] = v          # (instead of the others')
        elif isinstance(v, list): d[n] = list(d.get(n, ())) + v
        else: d[n] = v
    return d


def cut(ims, D, k, hide=None):
    """one layer's edge: 0..1, how much of each pixel is this layer (or nearer). ims: the painting (and the other seasons
    that line up with it, which help to tell things apart), at k times the size D was traced at.
      in     polygons (or lines) in it: true but for `band` px either side of their edges, where it's worked out
      out    polygons cut out of those (what's seen through it), likewise; also_in: put back in those
      leaf   [{'reach': polygons, 'yes': lines or polygons surely it, 'no': surely not}]: worked out all over
      twig   px: twigs and leaves drawn in line are followed that far out; loose: polygons where any bit of ink is one
      must, never   polygons, as they are, whatever's found
    hide: what's in front of this layer (there it's as traced, and nothing's learnt from it)
      soft   px: how gradually it fades (mist)          ink  px: a dark outline just outside is taken in"""
    H, W = ims[0].shape[:2]; sh = (H, W); S = lambda n: shapes(sh, D.get(n, ()), k); r = max(1, round(D.get('band', 14) * k))
    base = S('in'); holes = S('out'); base = base & ~holes | S('also_in'); yes = thin(base, r); no = ~grow(base, r)
    for L in D.get('leaf', ()):
        R = shapes(sh, L['reach'], k); a, b = shapes(sh, L.get('yes', ()), k), shapes(sh, L.get('no', ()), k); keep = yes if not L.get('over') else np.zeros(sh, bool)
        yes = (yes & (~R | keep)) | (a & R); no = (no & ~R) | (b & R)
    must, never = S('must'), S('never'); yes = (yes | must) & ~never; no = (no | never) & ~must
    if hide is not None: hid = grow(hide, 3); yes = yes & ~hid; no = no & ~hid
    ask = ~yes & ~no; F = features(ims)
    if hide is not None: ask &= ~hid
    p = np.where(yes, 1, 0).astype(np.float32)
    # (taught from what's within reach of the edges only)
    q = tell(F, yes & grow(ask, 60), no & grow(ask, 60), ask); p[ask] = q[ask]
    if hide is not None: p[hid] = (base | must)[hid]; no = no | hid & ~base; ask0 = ask; ask = ask & ~grow(hide, 6)
    I = cv2.cvtColor(ims[0], cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    inked = np.zeros(sh, bool); s = guided(I, p, D.get('smooth', 3), 0.002); m = (s > 0.5) & ~no | yes
    if D.get('ink', 3):          # (its own dark outline, just outside what was found)
        n = max(1, round(D.get('ink', 3) * k)); m |= grow(m, n) & (I * 255 < D.get('dark', 80)) & ask
        # (and twigs and leaves drawn in line, standing out from it: followed along their ink, and filled)
        t = D.get('twig', 0)
        if t:
            f = cv2.cvtColor(ims[0], cv2.COLOR_BGR2GRAY).astype(np.float32); line = (cv2.GaussianBlur(f, (0, 0), 7) - cv2.GaussianBlur(f, (0, 0), 0.7) > 16) & (f < 150); w = m.copy(); loose = S('loose') & ~yes; ask1 = ask; ask = ask | loose & ~(hid if hide is not None else np.zeros(sh, bool)); line &= ask
            w |= line & loose          # (leaves and twigs drawn a little apart from it, against the sky)
            for _ in range(round(t * k)): w |= grow(w, 1) & (line | grow(line, 1) & grow(m, 1))
            w = cv2.morphologyEx(w.astype(np.uint8), cv2.MORPH_CLOSE, el(2)) > 0; z, lab, st, _ = cv2.connectedComponentsWithStats((~w).astype(np.uint8), connectivity=4); w |= (st[:, 4] < 900)[lab] & ask; m |= w; inked = grow(line & m, 3)
    least = D.get('least', 60)   # (specks, and pinholes, go to whatever's round them)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); m = m & (st[:, 4] >= least)[lab]
    n, lab, st, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4); m = m | (st[:, 4] < D.get('hole', least))[lab]
    m = trim(m, ims[0], ask & ~inked, D.get('trim', 3))
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), max(1.0, D.get('soft', 0) * k))
    if D.get('fade'):            # (parts of it that fade away softly: {'poly', 'px', 'but': what in them doesn't})
        for f in D['fade']:
            z = cv2.GaussianBlur((shapes(sh, [f['poly']], k) & ~shapes(sh, f.get('but', ()), k)).astype(np.float32), (0, 0), min(4, f['px'] / 2) * k); g = cv2.GaussianBlur(m, (0, 0), f['px'] * k); m = m * (1 - z) + g * z
    return np.clip(m, 0, 1)


# ---------- painting on behind ----------
@njit(parallel=True, cache=True)
def _best(A, known, ok, y, x, r, ry, rx, up):
    """the piece of the picture most like what's known round (y, x), not far off, and better at the same height"""
    H, W = ok.shape; n = 2 * ry + 1; best = np.full(n, 1e30); bu = np.zeros(n, np.int64)
    for i in prange(n):
        v = y - ry + i
        if v < r or v >= H - r: continue
        for u in range(max(r, x - rx), min(W - r, x + rx + 1)):
            if not ok[v, u]: continue
            pen = 1.0 + up * abs(v - y) + 0.0015 * abs(u - x); s = 0.0
            for d in range(-r, r + 1):
                for e in range(-r, r + 1):
                    if known[y + d, x + e]:
                        for c in range(3): t = A[y + d, x + e, c] - A[v + d, u + e, c]; s += t * t
                if s * pen >= best[i]: break
            s = (s + 40.0) * pen
            if s < best[i]: best[i] = s; bu[i] = u
    k = np.argmin(best); return best[k], y - ry + k, bu[k]


@njit(cache=True)
def _grow(A, hole, known, ok, OV, OU, r, ry, rx, up):
    """the hole filled a piece at a time from its edges in, where lines run into it first (Criminisi's way); OV, OU: where each pixel came from"""
    H, W = hole.shape; C = known.astype(np.float32); left = hole.sum()
    P = np.full((H, W), -1.0, np.float32); dirty = np.ones((H, W), np.bool_)
    while left > 0:
        by = bx = -1; bp = -1.0
        for y in range(r, H - r):
            for x in range(r, W - r):
                if known[y, x] or not hole[y, x]: continue
                if dirty[y, x]:
                    dirty[y, x] = False; P[y, x] = -1.0
                    if not (known[y - 1, x] or known[y + 1, x] or known[y, x - 1] or known[y, x + 1]): continue
                    s = 0.0; gx = gy = gm = 0.0; ny = nx = 0.0
                    for d in range(-r, r + 1):
                        for e in range(-r, r + 1):
                            yy, xx = y + d, x + e
                            if not known[yy, xx]: continue
                            s += C[yy, xx]; ny += d; nx += e
                            if 0 < yy < H - 1 and 0 < xx < W - 1 and known[yy - 1, xx] and known[yy + 1, xx] and known[yy, xx - 1] and known[yy, xx + 1]:
                                a = b = 0.0
                                for c in range(3): a += A[yy, xx + 1, c] - A[yy, xx - 1, c]; b += A[yy + 1, xx, c] - A[yy - 1, xx, c]
                                if a * a + b * b > gm: gm = a * a + b * b; gx = a; gy = b
                    nn = np.sqrt(ny * ny + nx * nx) + 1e-6; D = abs(-gy * nx + gx * ny) / nn / 765.0
                    P[y, x] = s / ((2 * r + 1) ** 2) * (D + 0.02)
                if P[y, x] > bp: bp = P[y, x]; by = y; bx = x
        if by < 0: break
        y, x = by, bx; _, v, u = _best(A, known, ok, y, x, r, ry, rx, up)
        if u == 0: _, v, u = _best(A, known, ok, y, x, r, H, W, up)
        if u == 0: break
        s = 0.0
        for d in range(-r, r + 1):
            for e in range(-r, r + 1):
                if known[y + d, x + e]: s += C[y + d, x + e]
        s /= (2 * r + 1) ** 2
        for d in range(-r, r + 1):
            for e in range(-r, r + 1):
                yy, xx = y + d, x + e
                if known[yy, xx] or not hole[yy, xx]: continue
                known[yy, xx] = True; C[yy, xx] = s; left -= 1; OV[yy, xx] = v + d - yy; OU[yy, xx] = u + e - xx
                for c in range(3): A[yy, xx, c] = A[v + d, u + e, c]
        for yy in range(max(0, y - 2 * r - 1), min(H, y + 2 * r + 2)):
            for xx in range(max(0, x - 2 * r - 1), min(W, x + 2 * r + 2)): dirty[yy, xx] = True


@njit(parallel=True, cache=True)
def _settle(A, band, ok, OV, OU, r, ry, rx, up, times):
    """the pieces settled into one another: again and again each finds what's most like it now, and all that cover a pixel are averaged there"""
    H, W = band.shape; cost = np.full((H, W), 1e30, np.float32)
    ys, xs = np.nonzero(band); n = len(ys)
    def_d = np.zeros(n, np.float32)
    for it in range(times):
        NV, NU = OV.copy(), OU.copy()
        for i in prange(n):
            y, x = ys[i], xs[i]
            if y < r or x < r or y >= H - r or x >= W - r: continue
            seed = np.uint32(i * 7919 + it * 104729 + 1); bv = bu = 0; b = 1e30
            for c in range(26):
                if c < 9:
                    yy, xx = y + (c // 3 - 1) * (1 if it % 2 else 3), x + (c % 3 - 1) * (1 if it % 2 else 3)
                    if yy < 0 or xx < 0 or yy >= H or xx >= W or not band[yy, xx]: continue
                    dv, du = OV[yy, xx], OU[yy, xx]
                else:
                    seed = np.uint32(seed * np.uint32(1664525) + np.uint32(1013904223)); s1 = (seed >> np.uint32(8)) / 16777216.0
                    seed = np.uint32(seed * np.uint32(1664525) + np.uint32(1013904223)); s2 = (seed >> np.uint32(8)) / 16777216.0
                    k = 0.5 ** ((c - 9) % 9); dv = bv + int((s1 * 2 - 1) * ry * k); du = bu + int((s2 * 2 - 1) * rx * k)
                v, u = y + dv, x + du
                if v < r or u < r or v >= H - r or u >= W - r or not ok[v, u] or abs(dv) > ry * 2: continue
                pen = 1.0 + up * abs(dv) + 0.0015 * abs(du); s = 0.0
                for d in range(-r, r + 1):
                    for e in range(-r, r + 1):
                        for q in range(3): t = A[y + d, x + e, q] - A[v + d, u + e, q]; s += t * t
                    if s * pen >= b: break
                s = (s + 40.0) * pen
                if s < b: b = s; bv = dv; bu = du
            NV[y, x] = bv; NU[y, x] = bu; cost[y, x] = b
        OV[:] = NV; OU[:] = NU
        for i in range(n): def_d[i] = min(cost[ys[i], xs[i]], 1e9)
        g = np.percentile(def_d, 60) + 1.0; B = A.copy()
        for i in prange(n):
            y, x = ys[i], xs[i]; w = 0.0; c0 = c1 = c2 = 0.0
            for d in range(-r, r + 1):
                for e in range(-r, r + 1):
                    yy, xx = y + d, x + e
                    if yy < 0 or xx < 0 or yy >= H or xx >= W or not band[yy, xx] or cost[yy, xx] > 1e29: continue
                    v, u = y + OV[yy, xx], x + OU[yy, xx]
                    if v < 0 or u < 0 or v >= H or u >= W: continue
                    k = np.exp(-cost[yy, xx] / g - (d * d + e * e) / (r * r * 0.8)); w += k; c0 += A[v, u, 0] * k; c1 += A[v, u, 1] * k; c2 += A[v, u, 2] * k
            if w > 0: B[y, x, 0] = c0 / w; B[y, x, 1] = c1 / w; B[y, x, 2] = c2 / w
        A[:] = B


def spread(a, ok):
    """the known colours carried smoothly into the rest"""
    A, w = [a * ok[..., None]], [ok.astype(np.float32)]
    while min(A[-1].shape[:2]) > 2:
        s = A[-1].shape[1] // 2, A[-1].shape[0] // 2; A.append(cv2.resize(A[-1], s, interpolation=cv2.INTER_AREA)); w.append(cv2.resize(w[-1], s, interpolation=cv2.INTER_AREA))
    all_ = (a * ok[..., None]).sum((0, 1)) / max(1, ok.sum()); o = np.where(w[-1][..., None] > 1e-4, A[-1] / np.maximum(w[-1], 1e-6)[..., None], all_).astype(np.float32)
    for i in range(len(A) - 2, -1, -1):
        s = A[i].shape[1], A[i].shape[0]; up = cv2.resize(o, s, interpolation=cv2.INTER_LINEAR); v = np.clip(w[i], 0, 1)[..., None]
        o = A[i] + up * (1 - v)
    return o


def fill(a, hole, src, deep, reach=420, up=0.12, plain=None, void=None):
    """a (float) with `hole` painted in from pieces of `src` (what of the picture is this layer), as far in as `deep` px;
    further in, only smooth colour (it never shows); plain: [(x, y, how far)] lamps, whose glow is carried on behind them; void: not known yet, and left alone"""
    H, W = hole.shape; dist = cv2.distanceTransform(hole.astype(np.uint8), cv2.DIST_L2, 5); out = spread(a, src & ~hole); s = 4; r = 4
    w, h = W // s, H // s; small = lambda m, i=cv2.INTER_AREA: cv2.resize(m.astype(np.float32), (w, h), interpolation=i)
    A = small(np.where(hole[..., None], out, a)); gone = small(hole) > 0.01; band = gone & (small(dist) <= deep); known = ~gone
    if void is not None: v = small(void) > 0.01; known &= ~v; band &= ~v
    ok = ~(cv2.dilate((small(~src | hole) > 0.01).astype(np.uint8), np.ones((2 * r + 1,) * 2, np.uint8)) > 0)
    if not ok.any() or not band.any(): return np.where(hole[..., None], out, a).astype(np.float32)
    P = r + 1; pad = lambda m, v: cv2.copyMakeBorder(m, P, P, P, P, cv2.BORDER_CONSTANT, value=v)          # (so that it fills right to the picture's edges)
    A = pad(A.astype(np.float32), 0); band, known, ok = [pad(m.astype(np.uint8), 0) > 0 for m in (band, known, ok)]; OV = np.zeros(band.shape, np.int64); OU = OV.copy()
    _grow(A, band, known, ok, OV, OU, r, min(h // 4, 34), reach // s, up); done = band & known; _settle(A, done, ok, OV, OU, r, min(h // 4, 34), reach // s, up, 8)
    OV, OU, got = OV[P:-P, P:-P], OU[P:-P, P:-P], (known & band)[P:-P, P:-P]
    # each bit copied over again at full size: of what the cells round it would copy, whichever looks most like the small picture
    # there, so an edge runs smoothly on and not in steps
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32); want = cv2.resize(A[P:-P, P:-P], (W, H), interpolation=cv2.INTER_CUBIC); lost = np.full((H, W), 1e9, np.float32); o = out.copy(); af = a.astype(np.float32); soft = cv2.GaussianBlur(af, (0, 0), 1.2)
    cy, cx = np.clip((Y / s).astype(int), 0, h - 1), np.clip((X / s).astype(int), 0, w - 1); live = np.flatnonzero((hole & (dist <= deep + 2 * s)).ravel()); cy, cx, yy, xx, wt = cy.ravel()[live], cx.ravel()[live], Y.ravel()[live], X.ravel()[live], want.reshape(-1, 3)[live]
    best = np.full(len(live), 1e9, np.float32); val = out.reshape(-1, 3)[live].copy(); hf = hole.ravel(); sf, aa = soft.reshape(-1, 3), af.reshape(-1, 3)
    for dy in (0, -1, 1, -2, 2):
        for dx in (0, -1, 1, -2, 2):
            v, u = np.clip(cy + dy, 0, h - 1), np.clip(cx + dx, 0, w - 1); y, x = (yy + OV[v, u] * s).astype(np.int64), (xx + OU[v, u] * s).astype(np.int64); inn = got[v, u] & (y >= 0) & (y < H) & (x >= 0) & (x < W); q = np.clip(y, 0, H - 1) * W + np.clip(x, 0, W - 1); inn &= ~hf[q]
            c = ((sf[q] - wt) ** 2).sum(1) * (1 + 0.08 * (dy * dy + dx * dx)) + 3 * (dy * dy + dx * dx); c[~inn] = 1e9; b = c < best; best[b] = c[b]; val[b] = aa[q[b]]
    o.reshape(-1, 3)[live] = val; z = np.clip((deep - dist) / (deep * 0.25), 0, 1)[..., None]; o = o * z + out * (1 - z)
    for px, py, pr in plain or ():          # (a lamp's own glow: what's round the lamp carried smoothly across behind it)
        y0, y1, x0, x1 = [int(v) for v in (max(0, py - pr), min(H, py + pr), max(0, px - pr), min(W, px + pr))]; h_ = grow(hole[y0:y1, x0:x1], 9); v = np.where(h_[..., None], cv2.GaussianBlur(out[y0:y1, x0:x1], (0, 0), 9), a[y0:y1, x0:x1]).astype(np.float32)
        for step in (16, 8, 4, 2, 1):
            for _ in range(120): v = np.where(h_[..., None], (np.roll(v, step, 0) + np.roll(v, -step, 0) + np.roll(v, step, 1) + np.roll(v, -step, 1)) / 4, v)
        q = np.clip((pr - np.hypot(X[y0:y1, x0:x1] - px, Y[y0:y1, x0:x1] - py)) / (pr * 0.3), 0, 1)[..., None] * h_[..., None]; o[y0:y1, x0:x1] = o[y0:y1, x0:x1] * (1 - q) + v * q; a = a.copy(); z = h_ & ~hole[y0:y1, x0:x1] & (q[..., 0] > 0); a[y0:y1, x0:x1][z] = o[y0:y1, x0:x1][z]
    return np.where(hole[..., None], o, a).astype(np.float32)


def bleed(a, m):
    """a layer's colours carried on a little past its edge"""
    return np.where(m[..., None], a, spread(a, m)).astype(np.float32)


def scraps(a, hole):
    """loose leaves and twigs left behind near an edge (they'd stay when their tree moved)"""
    L = cv2.cvtColor(a.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB); m = np.abs(L.astype(np.float32) - cv2.medianBlur(L, 41)).max(2) > 11; m &= grow(~hole, 0) & grow(hole, 26)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); return grow(((st[:, 4] < 700) & (st[:, 2:4].max(1) < 34))[lab] & m, 3)


def where_tidy(D, shape, k):
    """where scraps are looked for: everywhere (tidy: True), nowhere, or in its polygons"""
    t = D.get('tidy', False); return shapes(shape, t, k) if isinstance(t, list) else np.ones(shape, bool) if t else False


def layers(a, near, mid, deep, tidy=False, wipe=None, plain=None, only=(), up=0.12):
    """[(colours, how solid)] far first, the nearest last; tidy: scraps taken out of the far one; wipe: more to paint out of it; plain: see fill; only: [(a part of what's painted on, where alone its pieces may come from)], done first; a: the painting (float), near, mid: their edges (0..1)"""
    nm = near > 0.02; out = []; top = near if mid is None else np.maximum(near, mid); hole = grow(top > 0.02, 3); hole |= scraps(a, hole) & tidy if tidy is not False else False
    if wipe is not None: hole |= wipe
    b, h = a, hole
    for part, frm in only: b = fill(b, h & part, ~hole & frm, deep, up=up, plain=plain, void=h & ~part); h = grow(h & ~part, 3) & hole
    far = fill(b, h, ~h, deep, up=up, plain=plain) if len(only) == 0 else np.where(h[..., None], fill(b, h, ~hole, deep, up=up, plain=plain), b).astype(np.float32); out.append((far, np.ones(near.shape, np.float32))); under = far
    if mid is not None:
        hole = grow(nm, 3) & (mid > 0); see = (mid > 0.6) & ~grow(nm, 3); m = fill(a, hole, see, deep, up=up)
        m = np.where(hole[..., None], m, whole(a, mid, under)); m = bleed(m, mid > 0.3); out.append((m, mid)); under = under * (1 - mid[..., None]) + m * mid[..., None]
    n = whole(a, near, under); out.append((bleed(n, near > 0.3), near)); return out


def whole(a, m, under):
    """the colours of a see-through edge without what's behind mixed into them"""
    B, n = around(a, m < 0.02, 3.0); n = np.clip(n * 12, 0, 1)[..., None]; under = B * n + under * (1 - n)          # (what's really behind just there, in the painting)
    w = np.clip(m, 0.3, 1)[..., None]; return np.clip((a - (1 - w) * under) / w, 0, 255)


# ---------- the layers ----------
def load(path, k=None, w=None):
    a = cv2.imread(path)
    if a is None: raise SystemExit('no picture ' + path)
    w = w or round(a.shape[1] * k); return cv2.resize(a, (w, round(a.shape[0] * w / a.shape[1])), interpolation=cv2.INTER_AREA if w < a.shape[1] else cv2.INTER_CUBIC)


# ---------- the game's files ----------
OUT = os.path.join(ROOT, 'assets', 'scenes')
WIDE_W, WIDE_EDGE, TALL_W = 1920, 0.016, 1080                          # (as build_art.py's build_wide makes the paintings themselves)
FEATHER = 8                                                             # (rows over which the near layer passes into the painting itself, which carries it on down)


def made(D, key):
    """[(colours, how solid, how much of the camera it moves with)] far first, for one painting of a layout, at the size it's cut"""
    ks = [k for k in D['keys'] if k not in D.get('apart', ())]; ks = [key] + [k for k in ks if k != key] if key in ks else [key]
    fold = 'backdrops/' if D.get('tall') else 'backdrops wide/'; w = D.get('work', WORK); ims = [load(ART + D.get('file', fold + k + '.png'), w=w) for k in ks]; k = w / D['size']
    near = cut(ims, with_also(D, key, 'near'), k); mid = cut(ims, with_also(D, key, 'mid'), k, near > 0.02) if 'mid' in D else None; S = lambda ps: shapes(near.shape, ps, k)
    Ls = layers(ims[0].astype(np.float32), near, mid, D.get('deep', 150), where_tidy(D, near.shape, k), S(D['wipe']) if 'wipe' in D else None,
                [tuple(v * k for v in q) for q in D.get('plain', ())], [tuple(S([p]) for p in q) for q in D.get('only', ())], D.get('up', .12))
    return [(c, m, f) for (c, m), f in zip(Ls, [D['far']] + ([D['midk']] if mid is not None else []) + [1])]


def small(c, m, w, h):
    """a layer made smaller, its see-through edge as it should be"""
    M = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA); C = cv2.resize(c * m[..., None], (w, h), interpolation=cv2.INTER_AREA); P = cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA)
    return np.where(M[..., None] > 0.02, C / np.maximum(M, 0.02)[..., None], P).clip(0, 255), np.where(M < 0.012, 0, np.where(M > 0.988, 1, M))


def pack(Ls, w, h, name):
    """the layers of one of the game's pictures (w x h), each only as much as can show, one under another in assets/scenes/layers_<name>.webp; what backlayers.js says of it"""
    Ls = [small(c, m, w, h) + (f,) for c, m, f in Ls]; top = np.zeros((h, w), np.float32); out, rows = [], []; seen = np.zeros((h, w), np.float32)
    for i, (c, m, f) in enumerate(Ls):
        ys, xs = np.flatnonzero((m > 0).any(1)), np.flatnonzero((m > 0).any(0)); y0, y1, x0, x1 = int(ys[0]), int(ys[-1]) + 1, int(xs[0]), int(xs[-1]) + 1; m = m.copy()
        if i == len(Ls) - 1:            # (the near one: down to where it's all there, then the painting itself)
            gone = np.flatnonzero((m < 0.999).any(1)); y1 = min(h, int(gone[-1]) + 3 + FEATHER) if len(gone) else y0 + FEATHER; m[y1 - FEATHER:y1] *= np.linspace(1, 0, FEATHER + 2)[1:-1, None]
        else:            # (down to where the nearer ones hide it, and a bit)
            low = np.flatnonzero((np.max([q for _, q, _ in Ls[i + 1:]], axis=0) < 0.999).any(1)); y1 = min(y1, (int(low[-1]) + 1 if len(low) else 0) + round(h * 0.06))
        seen[y0:y1, x0:x1] = np.maximum(seen[y0:y1, x0:x1], m[y0:y1, x0:x1])
        c, m = c[y0:y1, x0:x1], m[y0:y1, x0:x1]; c = np.where(m[..., None] > 0, c, spread(c, grow(m > 0, 3))) if i else c
        out.append(np.dstack([c, m * 255]).clip(0, 255).round().astype(np.uint8)); rows.append([f, x0, y0, x1 - x0, y1 - y0])
    if (seen[:y1 - FEATHER] < 0.99).any(): print('  %s: %d px WITH NOTHING THERE' % (name, (seen[:y1 - FEATHER] < 0.99).sum()))
    W = max(o.shape[1] for o in out); sheet = np.vstack([cv2.copyMakeBorder(o, 0, 0, 0, W - o.shape[1], cv2.BORDER_REPLICATE) for o in out]); path = os.path.join(OUT, 'layers_' + name + '.webp')
    for o, (y, x) in zip(out, zip(np.cumsum([0] + [o.shape[0] for o in out]), [0] * 9)): sheet[y:y + o.shape[0], o.shape[1]:, 3] = 0
    if not cv2.imwrite(path + '.tmp.webp', sheet, [cv2.IMWRITE_WEBP_QUALITY, 88]): raise SystemExit("couldn't write " + path)
    os.replace(path + '.tmp.webp', path); print('  %s  %d x %d, %d KB' % (name, sheet.shape[1], sheet.shape[0], os.path.getsize(path) // 1024)); return dict(w=w, h=h, l=rows)


def build(name, D, key, own_tall):
    """the game's pictures of one painting: {picture's file name: its layers}"""
    Ls = made(D, key); H, W = Ls[0][1].shape
    base = {'cavern': 'heartwood_cavern'}.get(key, 'backdrop_' + key)
    if D.get('tall'):
        w = min(TALL_W, cv2.imread(ART + 'backdrops/' + key + '.png').shape[1]); return {base: pack(Ls, w, round(H * w / W), base)}
    # (the painting's edges are trimmed first, as build_art.py does)
    P = cv2.imread(ART + D.get('file', 'backdrops wide/' + key + '.png')); PH, PW = P.shape[:2]; ex, ey = round(PW * WIDE_EDGE), round(PH * WIDE_EDGE); k = W / PW
    part = lambda x0, y0, x1, y1: [(c[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)], m[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)], f) for c, m, f in Ls]
    th, tw = PH - 2 * ey, PW - 2 * ex; got = {base + '_wide': pack(part(ex, ey, PW - ex, PH - ey), WIDE_W, round(th * WIDE_W / tw), base + '_wide')}
    if key not in own_tall:            # (its tall one's a piece of it)
        w = round(th * 3 / 4); x = ex + round(min(max(0.5 * tw - w / 2, 0), tw - w)); got[base] = pack(part(x, ey, x + w, PH - ey), TALL_W, TALL_W * 4 // 3, base)
    return got


def write_js(new, all_):
    """js/data/backlayers.js, keeping what's there for the ones not made now"""
    path = os.path.join(ROOT, 'js', 'data', 'backlayers.js'); old = {}
    if os.path.exists(path): old = json.loads(re.search(r'const BACKLAYERS=(\{.*\});', open(path, encoding='utf-8').read(), re.S).group(1))
    old.update(new); old = {k: v for k, v in sorted(old.items()) if k in all_ and os.path.exists(os.path.join(OUT, 'layers_' + k + '.webp'))}
    txt = ("/* Made by tools/build_backlayers.py: the battle backdrops cut into layers by how far off things are, for the camera (js/29-camera.js).\n"
           "   By the picture's file name: w, h its size; l the layers, far first, [how much of the camera it moves with, x, y, w, h (where in the picture)],\n"
           "   one under another in assets/scenes/layers_<name>.webp. The last, the near one, goes on down as the picture itself. */\n"
           "const BACKLAYERS={\n" + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in old.items()) + '\n};\n')
    with open(path + '.tmp', 'w', encoding='utf-8', newline='\n') as fh: fh.write(txt)
    os.replace(path + '.tmp', path); print('js/data/backlayers.js:', len(old), 'pictures')


def show(Ls, name, folder):
    """pictures to look at: each layer over bright pink, and the camera pushed in at either end"""
    H, W = Ls[0][1].shape; pink = np.array([200, 60, 255], np.float32); s = 1400 / W if W > H else 1000 / W
    put = lambda o, n: cv2.imwrite(os.path.join(folder, '%s_%s.jpg' % (name, n)), cv2.resize(o.clip(0, 255).astype(np.uint8), None, fx=s, fy=s, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
    for (c, m, f), n in zip(Ls, ['far', 'mid', 'near'] if len(Ls) == 3 else ['far', 'near']): put(c * m[..., None] + pink * (1 - m[..., None]), n)
    for n, fx in (('left', .12), ('right', .88)):
        o = np.zeros((H, W, 3), np.float32)
        for c, m, f in Ls:
            z = 1 + .27 * f; A = np.float32([[z, 0, fx * W * (1 - z)], [0, z, .75 * H * (1 - z)]]); at = lambda q: cv2.warpAffine(q.astype(np.float32), A, (W, H), borderMode=cv2.BORDER_REPLICATE); M = at(m)[..., None]; o = o * (1 - M) + at(c) * M
        put(o, n)


def main():
    import backlayers_map as MAP
    args = sys.argv[1:]; check = None
    if '--check' in args: i = args.index('--check'); check = args[i + 1]; del args[i:i + 2]; os.makedirs(check, exist_ok=True)
    own = {k for D in MAP.L.values() if D.get('tall') for k in D['keys']}; new = {}; every = set()
    for D in MAP.L.values():
        for k in D['keys']:
            b = {'cavern': 'heartwood_cavern'}.get(k, 'backdrop_' + k); every |= {b} if D.get('tall') else {b + '_wide', b}
    todo = [(n, D, k) for n, D in MAP.L.items() for k in D['keys'] if not args or n in args or k in args]
    if args and not todo: raise SystemExit('no such backdrop: ' + ' '.join(args) + '\nthere are: ' + ', '.join(MAP.L))
    for n, D, k in todo:
        t = time.time(); print(n + ':', k)
        if check: show(made(D, k), k + ('_tall' if D.get('tall') else ''), check)
        else: got = build(n, D, k, own); new.update(got); write_js(got, every)
        print('  %.0f s' % (time.time() - t))


if __name__ == '__main__': main()
