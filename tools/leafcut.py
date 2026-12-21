"""Cutting leafy things out of a painting that comes in several seasons (Dec 18, 2026, for Mount Smoky). Its seasons line up
to the pixel, so each pixel has a colour in every season, and the ground behind a tree changes from season to season in a
way the tree doesn't: a little classifier, taught from a few places that are surely the tree and the ring just outside
its reach, tells every needle from the grass behind it. Then its light fringe is trimmed back to its dark outline.
    reach   polygons it lies within, drawn loosely round it
    sure    polygons (or {'w': width, 'l': points}, a branch) that are surely it
    off     polygons that are surely not it, though they're in reach: taught, not cut away
    must    polygons all in it, whatever its colours
    ink     px: its painted outline is taken in from as far outside what was found
    cut     polygons never in it"""
import hashlib, os, pickle, tempfile
import cv2
import numpy as np
import place_maps as PM
from livewire import Cut

KEEP = os.path.join(tempfile.gettempdir(), 'kgs_leafcuts')      # (cuts made before, as it's slow: by what they were made from)


def polys(shape, ps, x0, y0):
    m = np.zeros(shape, np.uint8)
    for p in ps:
        if isinstance(p, dict): cv2.polylines(m, [np.round(np.array(p['l']) - [x0, y0]).astype(np.int32)], False, 1, p['w'])
        else: cv2.fillPoly(m, [np.round(np.array(p) - [x0, y0]).astype(np.int32)], 1)
    return m > 0


def leaf(pics, reach, sure, off=(), must=(), cut=(), ring=26, thr=0.5, least=80, hole=20, trim=4, at=None, ink=0):
    """pics: the painting in each season (functions, read only if it has to be made)"""
    key = hashlib.md5(repr((reach, sure, off, must, cut, ring, thr, least, hole, trim, len(pics), 5) + ((ink,) if ink else ())).encode()).hexdigest(); f = os.path.join(KEEP, key + '.pkl')
    if os.path.exists(f): return Cut(*pickle.load(open(f, 'rb')))
    from sklearn.ensemble import RandomForestClassifier
    ims = [p() for p in pics]; H, W = ims[0].shape[:2]; P = np.array([p for r in reach for p in r]); x0, y0 = np.maximum(P.min(0) - ring - 4, 0); x1, y1 = np.minimum(P.max(0) + ring + 4, (W, H))
    F = []
    for a in ims:
        a = a[y0:y1, x0:x1]; F += [cv2.cvtColor(cv2.GaussianBlur(a, (0, 0), s), cv2.COLOR_BGR2LAB).astype(np.float32) for s in (0.8, 3.0)]
    F = np.concatenate(F, 2); sh = F.shape[:2]; R = polys(sh, reach, x0, y0); C = polys(sh, cut, x0, y0); S = polys(sh, sure, x0, y0) & R & ~C; N = polys(sh, off, x0, y0)
    out = (cv2.dilate(R.astype(np.uint8), np.ones((2 * ring + 1,) * 2, np.uint8)) > 0) & ~R
    rng = np.random.default_rng(1); pick = lambda m, n: (lambda i: i[rng.choice(len(i), min(n, len(i)), replace=False)])(np.flatnonzero(m))
    i, j = pick(S, 9000), np.r_[pick(out, 8000), pick(N, 3000)]; X = F.reshape(-1, F.shape[2])
    T = RandomForestClassifier(60, min_samples_leaf=4, n_jobs=2, random_state=1).fit(np.vstack([X[i], X[j]]), np.r_[np.ones(len(i)), np.zeros(len(j))])
    q = np.zeros(sh, np.float32); k = np.flatnonzero(R & ~C); q.flat[k] = T.predict_proba(X[k])[:, 1]
    bones = polys(sh, [p for p in sure if isinstance(p, dict)] + list(must), x0, y0) & ~C
    m = (cv2.GaussianBlur(q, (0, 0), 1.0) > thr) & R & ~C | bones
    g = cv2.cvtColor(ims[0][y0:y1, x0:x1], cv2.COLOR_BGR2GRAY); m |= (cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (g < 70) & R & ~C      # (its dark line, just outside)
    if trim: m = PM.trim_halo(m, ims[0][y0:y1, x0:x1], passes=trim)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); m = np.isin(lab, [t for t in range(1, n) if st[t, 4] >= least])
    if ink:         # (its painted outline, up to so many px outside what was found, and what's between)
        el = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * ink + 1,) * 2); near = cv2.dilate(m.astype(np.uint8), el) > 0; m = (cv2.morphologyEx((m | near & (g < 105)).astype(np.uint8), cv2.MORPH_CLOSE, el) > 0) & R & ~C
    n, lab, st, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4); m |= np.isin(lab, [t for t in range(1, n) if st[t, 4] < hole])
    os.makedirs(KEEP, exist_ok=True); pickle.dump((m, int(x0), int(y0)), open(f, 'wb')); return Cut(m, int(x0), int(y0))
