"""Cutting a thing out of a painting along its own dark outline (Dec 18, 2026, for the village): its outline is traced by
hand as points round it, and between two of them the cut follows the cheapest path along the painted line, as the prop
editor's Smart shape does, never more than REACH px from the straight way. A point's third number (x, y, 1) makes the way
to the next one straight (where one thing hides another, or there's no line painted). Then the cut takes in the rest of
the dark line it's on, so its last pixel is the outline."""
import cv2
import numpy as np
from numba import njit

REACH = 9


@njit(cache=True)
def _path(C, ax, ay, bx, by):
    h, w = C.shape; INF = 1e18
    D = np.full((h, w), INF); P = np.full((h, w), -1, np.int32); done = np.zeros((h, w), np.uint8)
    n = 0; hk = np.empty(h * w * 8 + 8); hv = np.empty(h * w * 8 + 8, np.int32)
    D[ay, ax] = 0; hk[0] = 0; hv[0] = ay * w + ax; n = 1
    while n:
        v = hv[0]; n -= 1
        if n:
            k = hk[n]; u = hv[n]; i = 0
            while True:
                c = 2 * i + 1
                if c >= n: break
                if c + 1 < n and hk[c + 1] < hk[c]: c += 1
                if hk[c] >= k: break
                hk[i] = hk[c]; hv[i] = hv[c]; i = c
            hk[i] = k; hv[i] = u
        y, x = v // w, v % w
        if done[y, x]: continue
        done[y, x] = 1
        if x == bx and y == by: break
        for dy in range(-1, 2):
            for dx in range(-1, 2):
                if not (dx or dy): continue
                Y, X = y + dy, x + dx
                if Y < 0 or X < 0 or Y >= h or X >= w or done[Y, X] or C[Y, X] >= 1e9: continue
                d = D[y, x] + (C[Y, X] + C[y, x]) * 0.5 * (1.41421356 if dx and dy else 1.0)
                if d < D[Y, X]:
                    D[Y, X] = d; P[Y, X] = v; i = n; n += 1
                    while i and hk[(i - 1) // 2] > d:
                        hk[i] = hk[(i - 1) // 2]; hv[i] = hv[(i - 1) // 2]; i = (i - 1) // 2
                    hk[i] = d; hv[i] = Y * w + X
    out = []; v = by * w + bx
    while v >= 0:
        out.append((v % w, v // w)); v = P[v // w, v % w]
    return out[::-1]


def grey(a): return cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32)


def settle(V, p, r=5):
    """a point moved onto the darkest of the line near it"""
    x, y = int(round(p[0])), int(round(p[1])); H, W = V.shape
    if x <= 2 or y <= 2 or x >= W - 3 or y >= H - 3: return min(max(x, 0), W - 1), min(max(y, 0), H - 1)
    x0, y0, x1, y1 = max(0, x - r), max(0, y - r), min(W, x + r + 1), min(H, y + r + 1)
    yy, xx = np.mgrid[y0:y1, x0:x1]; s = V[y0:y1, x0:x1] + 4.0 * np.hypot(yy - y, xx - x)
    i = np.unravel_index(s.argmin(), s.shape); return x0 + int(i[1]), y0 + int(i[0])


def trace(a, pts, reach=REACH, V=None):
    """the whole way round: [(x, y)], along the painted outline"""
    V = cv2.GaussianBlur(grey(a), (0, 0), 1.2) if V is None else V; H, W = V.shape; out = []
    P = [((int(p[0]), int(p[1])) if len(p) > 2 else settle(V, p), len(p) > 2) for p in pts]
    for i, ((x0, y0), st) in enumerate(P):
        (x1, y1), st1 = P[(i + 1) % len(P)]
        edge = (x0 <= 2 and x1 <= 2) or (y0 <= 2 and y1 <= 2) or (x0 >= W - 3 and x1 >= W - 3) or (y0 >= H - 3 and y1 >= H - 3)
        if st or edge or (x0, y0) == (x1, y1): out.append((x0, y0)); continue
        X0, Y0, X1, Y1 = max(0, min(x0, x1) - reach - 2), max(0, min(y0, y1) - reach - 2), min(W, max(x0, x1) + reach + 3), min(H, max(y0, y1) + reach + 3)
        band = np.zeros((Y1 - Y0, X1 - X0), np.uint8); cv2.line(band, (x0 - X0, y0 - Y0), (x1 - X0, y1 - Y0), 1, 2 * reach + 1)
        C = 0.04 + (np.clip(V[Y0:Y1, X0:X1] - 25, 0, 255) / 120.0) ** 2; C = np.where(band > 0, C, 1e9).astype(np.float64)
        C[y0 - Y0, x0 - X0] = 0.05; C[y1 - Y0, x1 - X0] = 0.05
        out += [(x + X0, y + Y0) for x, y in _path(C, x0 - X0, y0 - Y0, x1 - X0, y1 - Y0)[:-1]]
    return out


class Cut:
    """a mask kept as just its own patch of the painting: m, with its top left corner at (x, y)"""
    def __init__(self, m, x=0, y=0):
        m = m > 0; ys, xs = np.nonzero(m.any(1))[0], np.nonzero(m.any(0))[0]
        if not len(ys): self.x, self.y, self.m = x, y, np.zeros((1, 1), bool); return
        self.x, self.y = x + int(xs.min()), y + int(ys.min()); self.m = np.ascontiguousarray(m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).copy()

    @property
    def box(self): return slice(self.y, self.y + self.m.shape[0]), slice(self.x, self.x + self.m.shape[1])

    def full(self, shape): o = np.zeros(shape, bool); o[self.box] = self.m; return o

    def columns(self, x0, x1):
        a, b = max(0, x0 - self.x), max(0, x1 - self.x); return Cut(self.m[:, a:b], self.x + a, self.y)

    def above(self, y): return Cut(self.m[:max(0, y - self.y)], self.x, self.y)


def wire(a, outlines, holes=(), reach=REACH, dark=105, grow=4):
    """a thing's Cut: its outlines (each a list of points), less its holes (where what's behind shows through it)"""
    H, W = a.shape[:2]; P = np.array([p[:2] for o in outlines for p in o]); pad = reach + 24
    x0, y0, x1, y1 = max(0, P[:, 0].min() - pad), max(0, P[:, 1].min() - pad), min(W, P[:, 0].max() + pad), min(H, P[:, 1].max() + pad)
    a = a[y0:y1, x0:x1]; V = cv2.GaussianBlur(grey(a), (0, 0), 1.2); off = lambda o: [(p[0] - x0, p[1] - y0) + tuple(p[2:]) for p in o]
    m = np.zeros(a.shape[:2], np.uint8)
    for p in outlines: cv2.fillPoly(m, [np.array(trace(a, off(p), reach, V), np.int32)], 1)
    k = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8); D = (grey(a) < dark).astype(np.uint8)
    for _ in range(grow): m |= cv2.dilate(m, k) & D          # (out to the far side of the line it ran along)
    if holes:
        h = np.zeros_like(m)
        for p in holes: cv2.fillPoly(h, [np.array(trace(a, off(p), reach, V), np.int32)], 1)
        h = cv2.erode(h, k)
        for _ in range(grow): h &= 1 - (cv2.dilate(1 - h, k) & D)     # (and the line round a hole is the thing's)
        m &= 1 - h
    return Cut(m, x0, y0)
