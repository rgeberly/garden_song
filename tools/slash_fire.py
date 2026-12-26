"""The blue fire of Dracula's sword as the boss (Dec 26, 2026; used by build_dracboss.py): it burns where the blade has just been, all along
the arc it cut, hottest behind the blade and going out from its start (the user: the fire didn't follow the sword).
BLADE: where the sword is through the swing (video frame: its hilt, its tip; px of the 512 cell), measured, but for 17 to 18, where it goes
round under too fast to be seen. fire(size, pad, now, at): the picture (BGRA) with the blade at video frame `now`, `at` pictures after the
blow; the same every time."""
import cv2, numpy as np
BLADE = [(17, (279, 314), (367, 343)), (17.3, (262, 345), (318, 452)), (17.55, (212, 345), (178, 468)), (17.8, (163, 318), (58, 398)), (18, (133, 273), (1, 281)), (19, (138, 240), (6, 188)), (20, (149, 207), (26, 105)), (21, (156, 192), (60, 72)), (22, (161, 181), (101, 53)), (24, (161, 167), (125, 46)), (32, (160, 172), (130, 48))]
BORN = [(17, -0.7), (18, 0), (20, 2), (22, 4), (24, 6), (32, 14)]         # (which picture after the blow the blade passes there)
LIFE, FROM = 6.2, 17.15


def noise(seed, h, w, cell):
    r = np.random.RandomState(seed); out = np.zeros((h, w), np.float32); a = 1.0; tot = 0
    for o in range(3):
        g = r.rand(max(2, int(h / cell) + 2), max(2, int(w / cell) + 2)).astype(np.float32); out += a * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); tot += a; a *= .55; cell = max(2, cell / 2)
    return out / tot


def fire(size, pad, now, at, k=2):
    ts = np.array([b[0] for b in BLADE]); H = np.array([b[1] for b in BLADE], np.float32); T = np.array([b[2] for b in BLADE], np.float32); P = lambda A, t: np.array([np.interp(t, ts, A[:, 0]), np.interp(t, ts, A[:, 1])])
    N, M = 220, 44; V = np.linspace(FROM, min(now, 24), N); U = np.linspace(.12, 1.26, M); full = (size + 2 * pad) * k
    # smooth path: the arc, not straight pieces between what was measured
    hx = np.stack([P(H, v) for v in V]); tx = np.stack([P(T, v) for v in V]); ker = cv2.getGaussianKernel(41, 9).ravel()
    sm = lambda A: np.stack([np.convolve(np.pad(A[:, c], 20, mode='edge'), ker, 'valid') for c in (0, 1)], 1); w = np.clip(np.minimum(np.arange(N), np.arange(N)[::-1]) / 24, 0, 1)[:, None]; hx = hx * (1 - w) + sm(hx) * w; tx = tx * (1 - w) + sm(tx) * w
    age = at - np.interp(V, [b[0] for b in BORN], [b[1] for b in BORN]); tau = np.full((full, full), -1, np.float32); uu = np.zeros_like(tau); aa = np.zeros_like(tau)
    pt = (hx[:, None] + (tx - hx)[:, None] * U[None, :, None] + pad) * k
    for i in range(N - 1):
        for j in range(M - 1):
            q = np.array([pt[i, j], pt[i + 1, j], pt[i + 1, j + 1], pt[i, j + 1]]).round().astype(np.int32); cv2.fillConvexPoly(tau, q, float(i)); cv2.fillConvexPoly(uu, q, float(U[j])); cv2.fillConvexPoly(aa, q, float(max(0, age[i])))
    on = (tau >= 0).astype(np.float32); f = lambda A: cv2.GaussianBlur(A * on, (0, 0), 2.2) / np.maximum(cv2.GaussianBlur(on, (0, 0), 2.2), .05); u, a = f(uu), f(aa)
    n1 = noise(11 + int(at * 3), full, full, 46); n2 = noise(5 + int(at * 3), full, full, 18); n1 = np.clip((n1 - .28) / .44, 0, 1); n2 = np.clip((n2 - .28) / .44, 0, 1)
    old = np.clip(a / LIFE, 0, 1); inner = .34 + .46 * old ** .8; outer = 1.0 + .22 * n2 * (0.35 + old)
    body = np.clip((u - inner) / .3, 0, 1) * np.clip((outer - u) / .07, 0, 1); eat = np.clip((1.12 - old * 1.25 - .75 * old ** .5 * n1) * 2.6, 0, 1); tail = np.clip(tau / (N * .16), 0, 1); heat = body * eat * tail
    al = np.clip(heat * 1.25, 0, 1) * on; h = np.clip(heat * (1.15 - .95 * old) * (1 - .55 * np.abs(u - .84) / .5) + .12 * (n2 - .5), 0, 1)[..., None]
    c = np.where(h < .5, np.array([190, 52, 22]) + (np.array([255, 138, 46]) - np.array([190, 52, 22])) * (h / .5), np.array([255, 138, 46]) + (np.array([255, 250, 226]) - np.array([255, 138, 46])) * ((h - .5) / .5))
    glow = cv2.GaussianBlur(al, (0, 0), 9 * k) * .5; A = al + glow * (1 - al); col = np.where(A[..., None] > .01, (c * al[..., None] + np.array([255, 110, 40]) * (glow * (1 - al))[..., None]) / np.maximum(A[..., None], .01), 0)
    # sparks off its outer edge
    r = np.random.RandomState(40); 
    for _ in range(34):
        i = r.randint(int(N * .1), N - 1); g = age[i]; 
        if g < .3 or g > LIFE: continue
        p = pt[i, min(M - 1, int(M * .82))] + (r.rand(2) * 2 - 1) * 10 * k + np.array([-(6 + 9 * r.rand()) * g, -(5 + 8 * r.rand()) * g]) * k; s = (1 - g / LIFE) * (1.2 + 1.8 * r.rand()) * k
        if s > .7: m = np.zeros((full, full), np.uint8); cv2.circle(m, (int(p[0] * 8), int(p[1] * 8)), int(s * 8), 255, -1, cv2.LINE_AA, 3); z = m[..., None] / 255.; col = col * (1 - z) + np.array([255, 205, 140]) * z; A = np.maximum(A, m / 255.)
    o = np.dstack([col * A[..., None], A * 255]); o = cv2.resize(o.astype(np.float32), None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA); z = o[..., 3:] / 255
    return np.dstack([np.where(z > .008, o[..., :3] / np.maximum(z, .008), 0), o[..., 3]]).clip(0, 255)


def burn(f, pad, now, at):
    """frame f with room round it, and the fire behind him"""
    g = cv2.copyMakeBorder(f, pad, pad, pad, pad, cv2.BORDER_CONSTANT).astype(np.float32)
    if at is None or at > 8: return g.round().astype(np.uint8)
    F = fire(f.shape[0], pad, now, at); a, z = g[..., 3:] / 255, F[..., 3:] / 255; A = a + z * (1 - a); return np.dstack([np.where(A > .004, (g[..., :3] * a + F[..., :3] * z * (1 - a)) / np.maximum(A, .004), 0), A * 255]).clip(0, 255).round().astype(np.uint8)
