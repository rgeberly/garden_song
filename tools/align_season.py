"""Line a season's painting up with spring's, so one set of walls and props fits them all (Dec 25, 2026).

python tools/align_season.py <spring.png> <season picture> <out.png> [--check FILE] [--dense 0]

Gemini paints "the same place in another season" a little shifted, stretched or bent. Both pictures' outlines (not colours, which differ by
season) are matched: first one move for the whole picture, then a smooth bend (--dense: how much of it, 1 all, 0 none). The result is spring's
size. --check writes spring, the season and the two by turns in squares, and prints how far off they were and are (px of a 1024 px picture).
"""
import cv2, numpy as np, sys


def lines(im, w=1024):
    g = cv2.cvtColor(cv2.resize(im, (w, round(im.shape[0] * w / im.shape[1])), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
    d = cv2.GaussianBlur(g, (0, 0), 12) - cv2.GaussianBlur(g, (0, 0), 1.2)          # (the dark ink against what's round it)
    d = np.clip(d, 0, None); return np.clip(d / (cv2.GaussianBlur(d, (0, 0), 30) * 3 + 1e-3) * 90, 0, 255).astype(np.uint8)


def flow(a, b):
    D = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(1); D.setPatchSize(16); D.setPatchStride(6); return D.calc(a, b, None)


def trust(a, b, f, r=2.0):
    """where the bend there and the bend back agree, and there's outline to go by"""
    g = flow(b, a); h, w = a.shape; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    back = cv2.remap(g, X + f[..., 0], Y + f[..., 1], cv2.INTER_LINEAR); return (np.hypot(*(f + back).transpose(2, 0, 1)) < r) & (cv2.blur(a, (15, 15)) > 12)


def off(a, b):
    f = flow(a, b); ok = trust(a, b, f); return f, ok, np.hypot(f[..., 0], f[..., 1])[ok] if ok.any() else np.array([99.])


def align(spring, new, dense=1.0):
    H, W = spring.shape[:2]; A = lines(spring); h, w = A.shape; s = W / w
    new = cv2.resize(new, (W, H), interpolation=cv2.INTER_LANCZOS4); f, ok, d0 = off(A, lines(new)); print('at first: off by %.1f px in the middle of the run, %.1f at worst (9 in 10); %d%% could be matched' % (np.median(d0), np.percentile(d0, 90), 100 * ok.mean()))
    M = np.eye(3)
    for _ in range(3):          # (one move for all of it)
        cur = cv2.warpPerspective(new, M, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT); f, ok, d = off(A, lines(cur))
        y, x = np.nonzero(ok); k = np.random.default_rng(1).choice(len(x), min(6000, len(x)), replace=False); p = np.stack([x[k], y[k]], 1).astype(np.float32); q = p + f[y[k], x[k]]
        N, _m = cv2.findHomography(p * s, q * s, cv2.RANSAC, 3 * s); M = M @ N
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); P = np.stack([X, Y, np.ones_like(X)], -1) @ M.T.astype(np.float32); mx, my = P[..., 0] / P[..., 2], P[..., 1] / P[..., 2]
    if dense:
        for _ in range(2):
            cur = cv2.remap(new, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); f, ok, d = off(A, lines(cur)); k = ok.astype(np.float32); G = lambda a: cv2.GaussianBlur(a, (0, 0), 16)
            bend = np.stack([G(f[..., i] * k) / (G(k) + 0.05) for i in (0, 1)], -1) * dense; B = cv2.resize(bend, (W, H), interpolation=cv2.INTER_CUBIC) * s
            mx, my = cv2.remap(mx, X + B[..., 0], Y + B[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), cv2.remap(my, X + B[..., 0], Y + B[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    out = cv2.remap(new, mx, my, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT); f, ok, d1 = off(A, lines(out)); print('now: %.1f, %.1f; %d%%' % (np.median(d1), np.percentile(d1, 90), 100 * ok.mean())); return out


def checker(a, b, n=8, w=1000):
    a, b = [cv2.resize(i, (w, round(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_AREA) for i in (a, b)]; h = a.shape[0]; Y, X = np.mgrid[:h, :w]; m = ((X * n // w + Y * n // w) % 2).astype(bool); c = a.copy(); c[m] = b[m]; return np.hstack([a, b, c])


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: a[a.index(k) + 1] if k in a else d; S, N = cv2.imread(a[0]), cv2.imread(a[1]); o = align(S, N, float(opt('--dense', 1))); cv2.imwrite(a[2], o)
    if '--check' in a: cv2.imwrite(opt('--check', ''), checker(S, o))
