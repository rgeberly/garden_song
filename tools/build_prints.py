"""Prints for Kaitlyn's bikini (and outfits to come): seamless tiles drawn here, each pixel which of
the print's colours it is (0, 1, 2...), so an outfit option gives the colours and one print can be
any palette (35-boutique.js: PRINTS, bikiniAt).

  python tools/build_prints.py      writes assets/sprites/print_<name>.png (the colour's number in red)
                                    and overnight/prints_preview.png to look at

Leopard (the jaguar bikini; the user, Dec 14: leopard's the print people know): 0 the gold ground,
1 the deeper gold inside a rosette, 2 the dark spots. Rosettes are broken rings of irregular dark
blotches round a deeper middle, a few with a spot in it (the jaguar's), small solid spots between.
Hibiscus: 0 the ground, 1 petals, 2 the dark eye and veins, 3 the stamen and pollen, 4 leaves.
"""
import os
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'sprites')
N = 512                                   # (a tile's size; drawn on a 3x3 copy so it wraps seamlessly)


def scatter(rng, n, gap, tries=4000):
    """up to n points on the tile at least gap apart, wrapping round"""
    pts = []
    for _ in range(tries):
        p = rng.uniform(0, N, 2)
        if all(np.hypot(*((p - q + N / 2) % N - N / 2)) >= gap for q in pts): pts.append(p)
        if len(pts) >= n: break
    return pts


def wobble(rng, k=4, amp=1.0):
    """a smooth random function of an angle (a few sine waves)"""
    f = rng.integers(1, k + 1, 3); ph = rng.uniform(0, 2 * np.pi, 3); a = rng.uniform(0.4, 1.0, 3) * amp / 3
    return lambda t: sum(a[i] * np.sin(f[i] * t + ph[i]) for i in range(3))


def canvas():
    return np.zeros((3 * N, 3 * N), np.uint8)


def each_copy(pts):
    for p in pts:
        for dy in (0, N, 2 * N):
            for dx in (0, N, 2 * N): yield p + (dx, dy)


def polar(c, r):
    """angle and distance from c, over a box round it (slices into the 3x3 canvas)"""
    x0, y0 = int(c[0] - r), int(c[1] - r); x1, y1 = int(c[0] + r) + 1, int(c[1] + r) + 1
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, 3 * N), min(y1, 3 * N)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(float)
    return (slice(y0, y1), slice(x0, x1)), np.arctan2(yy - c[1], xx - c[0]), np.hypot(xx - c[0], yy - c[1])


def organic(mask, rng, px=3):
    """roughen a drawn shape's edges a little, as a brush would"""
    m = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), px)
    noise = cv2.GaussianBlur(rng.uniform(-1, 1, mask.shape).astype(np.float32), (0, 0), px * 1.5)
    return m + noise * 0.35 > 0.5


def leopard(seed=7):
    rng = np.random.default_rng(seed)
    inner, dark = np.zeros((3 * N, 3 * N), bool), np.zeros((3 * N, 3 * N), bool)
    ros = scatter(rng, 44, 70)
    specs = []
    for p in ros:
        r = rng.uniform(20, 28); asp = rng.uniform(0.7, 1.0); rot = rng.uniform(0, np.pi)
        shape, thick = wobble(rng, 3, 0.25), wobble(rng, 5, 0.9)
        k = int(rng.integers(3, 6)); ph = rng.uniform(0, 2 * np.pi); jit = wobble(rng, 3, 0.8)
        gaps = lambda t, k=k, ph=ph, jit=jit: np.sin(k * t + ph + jit(t))     # (a ring of k blotches, broken between)
        cut = rng.uniform(-0.75, -0.45); dot = rng.random() < 0.35
        specs.append((p, r, asp, rot, shape, thick, gaps, cut, dot))
    for p, r, asp, rot, shape, thick, gaps, cut, dot in [(c,) + s[1:] for s in specs for c in each_copy([s[0]])]:
        sl, th, d = polar(p, r * 1.6)
        t = th - rot; d = d * np.sqrt(np.cos(t) ** 2 + (np.sin(t) / asp) ** 2)       # (an ellipse)
        R = r * (1 + shape(th)); w = r * 0.42 * (0.8 + 0.6 * (thick(th) + 0.5)) * (0.75 + 0.35 * np.clip(gaps(th), 0, 1))
        ring = (d > R - w / 2) & (d < R + w / 2) & (gaps(th) > cut)
        dark[sl] |= ring; inner[sl] |= d < R - w / 2 + 1
        if dot: dark[sl] |= np.hypot(*np.meshgrid(np.arange(sl[1].start, sl[1].stop) - p[0], np.arange(sl[0].start, sl[0].stop) - p[1])) < r * 0.16
    # small spots between, round or a little long
    for p in each_copy(scatter(rng, 110, 30)):
        sl, th, d = polar(p, 12)
        r = rng.uniform(3, 7.5); f = wobble(rng, 3, 0.35)
        dark[sl] |= (d < r * (1 + f(th))) & ~inner[sl]
    dark, inner = organic(dark, rng, 2.2), organic(inner, rng, 3)
    out = np.zeros((3 * N, 3 * N), np.uint8); out[inner] = 1; out[dark] = 2
    return out[N:2 * N, N:2 * N]


def hibiscus(seed=11):
    rng = np.random.default_rng(seed)
    out = canvas()
    flowers = scatter(rng, 15, 118)
    specs = [(p, rng.uniform(42, 54), rng.uniform(0, 2 * np.pi)) for p in flowers]
    for p, R, rot in [(c,) + s[1:] for s in specs for c in each_copy([s[0]])]:       # (leaves first, tucked behind each flower)
        for _ in range(int(rng.integers(2, 4))):
            a = rot + rng.uniform(0, 2 * np.pi); L = rng.uniform(1.15, 1.5) * R; W = L * 0.36
            sl, th, d = polar(p, L * 1.05)
            u = d * np.cos(th - a); v = d * np.sin(th - a)
            prof = W * np.sin(np.clip(u / L, 0, 1) * np.pi) ** 0.9 * (1 - 0.35 * np.clip(u / L, 0, 1))
            leaf = (u > R * 0.3) & (u < L) & (np.abs(v) < prof)
            o = out[sl]; o[leaf] = 4; o[leaf & (np.abs(v) < 1.2) & (u < L * 0.92)] = 0          # (its midrib)
    for p, R, rot in [(c,) + s[1:] for s in specs for c in each_copy([s[0]])]:
        sl, th, d = polar(p, R * 1.3); o = out[sl]
        for k in range(5):                            # (five broad petals, each outlined where it lies over the last)
            a = rot + k * 2 * np.pi / 5 + rng.uniform(-0.12, 0.12); edge = wobble(rng, 6, 0.06)
            u = d * np.cos(th - a); v = d * np.sin(th - a)
            pr = np.hypot((u - R * 0.5) / (R * 0.52), v / (R * 0.44))
            pr = pr * (1 + edge(np.arctan2(v, u - R * 0.5) * 3))
            o[pr < 1.0] = 2; o[pr < 0.93] = 1
            o[(pr < 0.8) & (np.abs(v) < 0.9) & (u > R * 0.2) & (u < R * 0.7)] = 2              # (a vein down it)
        t = th - rot
        o[d < R * (0.24 + 0.05 * np.cos(5 * t))] = 2   # (the dark eye)
        a = rot + rng.uniform(0, 2 * np.pi); L = R * rng.uniform(0.8, 1.0)
        u = d * np.cos(th - a); v = d * np.sin(th - a)
        o[(u > 0) & (u < L) & (np.abs(v) < 2.0)] = 3   # (the stamen, pollen at its tip)
        for k in range(7):
            tip = (L + rng.uniform(-7, 5), rng.uniform(-6, 6))
            o[np.hypot(u - tip[0], v - tip[1]) < rng.uniform(2.0, 3.2)] = 3
    out = out[N:2 * N, N:2 * N]
    best = np.zeros((N, N), np.float32) - 1; res = np.zeros((N, N), np.uint8)
    for k in range(5):                                # (each colour's edges smoothed, keeping the numbers)
        m = cv2.GaussianBlur(np.tile((out == k).astype(np.float32), (3, 3)), (0, 0), 0.9)[N:2 * N, N:2 * N]
        res[m > best] = k; best = np.maximum(best, m)
    return res


PRINTS = {'leopard': leopard, 'hibiscus': hibiscus}
PREVIEW = {'leopard': [(214, 166, 92), (178, 114, 52), (36, 26, 20)],
           'hibiscus': [(242, 240, 234), (214, 38, 52), (120, 14, 30), (250, 200, 60), (64, 140, 84)]}

if __name__ == '__main__':
    shows = []
    for name, f in PRINTS.items():
        idx = f()
        cv2.imwrite(os.path.join(OUT, 'print_%s.png' % name), np.dstack([np.zeros_like(idx), np.zeros_like(idx), idx]))
        pal = np.array([c[::-1] for c in PREVIEW[name]], np.uint8)
        shows.append(np.tile(pal[idx], (1, 2, 1)))
        print(name, {int(k): int((idx == k).sum()) for k in np.unique(idx)})
    os.makedirs(os.path.join(ROOT, 'overnight'), exist_ok=True)
    cv2.imwrite(os.path.join(ROOT, 'overnight', 'prints_preview.png'), np.vstack(shows))
