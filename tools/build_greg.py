#!/usr/bin/env python3
"""Greg in his fight (Dec 24, 2026; the user's pick, draft A, less his two outer swords): AutoSprite's sheets in the art folder's
enemies/greg (making)/<kind> cut.png (facing left, 8 across, cells of any size), packed trimmed into assets/sprites/enemy_greg.webp and
js/data/greg.js (GREG_ART: k, a sheet px in a fight's size 1; each move's frames [x,y,w,h,dx,dy], its feet's middle ax, ay; drawn by
js/92-fermata.js). Every sheet's first frame is the same picture of him on guard, so each is sized and placed by it.
PICK: the frames kept; HIT: the one a blow lands on, put LAND of the way through (he waits on guard before a quick one).

    python tools/build_greg.py [--check FILE]"""
import os, sys, json
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = 'C:/kaitlyns-garden-song-art/enemies/greg (making)/'
TALL, SHEET, LAND = 409.0, 306.0, 0.55          # (how high he stands on guard to the top of his hair in a fight at size 1; and in the sheet, px)
R_ = lambda *a: list(range(*a))
# (his stance: the frames where the sword's tip leaves the picture are left out, and the rest played there and back)
_s = R_(20, 56, 3) + R_(0, 8, 3)
PICK = {'stance': _s + _s[-2:0:-1], 'attack': [4, 7, 9, 11, 13, 15, 17, 19, 20, 21, 22, 23, 24, 26, 29, 32, 35, 38, 42], 'attack2': [4, 6, 7, 8, 9, 10, 11, 11, 11, 21, 22, 23, 24, 26, 29, 32, 35, 38, 42], 'eat': R_(0, 56, 3)}
HIT = {'attack': 11, 'attack2': 11}
SWEEP = {'attack': (9, 36), 'attack2': (6, 34), 'eat': (0, 55)}          # (the frames whose blade is put back from the grey copy: backed)


def cells(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED); C = a.shape[1] // 8; L = [a[j * C:j * C + C, i * C:i * C + C] for j in range(a.shape[0] // C) for i in range(8)]
    while L and L[-1][..., 3].max() == 0: L.pop()
    return L


def clean(f):
    """scraps apart from him, and the faint haze round him"""
    al = f[..., 3]; f = f.copy(); al = f[..., 3]; al[al < 14] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 40).astype(np.uint8), connectivity=8); big = st[1:, 4].max()
    for i in range(1, n):
        if st[i, 4] < 26 * (f.shape[0] / 512) ** 2: al[cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    return f


def backed(L, G):
    """what AutoSprite's cut lost of his blade as it swings: its white sweep and its gold edge, from the same video with its plain grey left in
    (<kind> grey.png, free). The sweep is light laid over the grey, so how much lighter it is is how solid it is; anything coloured, or far from the
    grey, joined to it or to him is solid"""
    out = []
    for u, g in zip(L, G):
        n = g.shape[0]; g = g[..., :3].astype(np.float32); yy, xx = np.mgrid[0:n, 0:n] / n; A = np.dstack([np.ones_like(xx), xx, yy, xx * yy, xx ** 2, yy ** 2]).reshape(-1, 6).astype(np.float32)
        away = cv2.dilate((u[..., 3] > 0).astype(np.uint8), np.ones((9, 9), np.uint8)) == 0; m = away & (np.abs(g - np.median(g[away], 0)).max(2) < 9)       # (the grey itself, which isn't quite even)
        k = np.linalg.lstsq(A[m.ravel()][::17], g[m][::17], rcond=None)[0]; bg = (A @ k).reshape(g.shape); d = g - bg; lo = d.min(2)
        a = (d / np.maximum(255 - bg, 1)).max(2); a[lo < 4] = 0; a = np.clip((a - .05) / .87, 0, 1)                                                          # (light over it)
        sat = g.max(2) - g.min(2); gold = (sat > 38) & (np.abs(d).max(2) > 30) & (g[..., 2] > g[..., 0] + 24); dark = (d.max(2) < -34)
        near = cv2.dilate((a > .2).astype(np.uint8), np.ones((15, 15), np.uint8)) > 0; solid = cv2.morphologyEx(((gold | dark) & near).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0
        soft = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), .7); a = np.maximum(a, soft); c = np.clip(bg + d / np.maximum(a, .06)[..., None], 0, 255); c[solid] = g[solid]
        n2, lab, st, _ = cv2.connectedComponentsWithStats((a > .12).astype(np.uint8), connectivity=8); keep = np.zeros(n2, bool)
        body = cv2.dilate((u[..., 3] > 120).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
        for i in range(1, n2): q = lab == i if st[i, 4] > 60 else None; keep[i] = q is not None and (st[i, 4] > 500 or (q & body).any())
        keep_ = cv2.dilate(keep[lab].astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; a = a * keep_
        ua = u[..., 3].astype(np.float32) / 255; use = a > ua; f = u.copy(); f[..., :3][use] = c[use]; f[..., 3] = np.maximum(ua, a) * 255; out.append(f.astype(np.uint8))
    return out


def blade(src):
    """his blade by itself, from a frame where he holds it out flat to the left: pointing right, its root at the left edge's middle"""
    q = src[355:402, 84:276][:, ::-1].copy(); return q


def whole(f, B, x, y, deg, k=1.0):
    """a frame where the blade ran off the picture's right edge: his own blade laid from the guard at x, y, deg down from level, in a wider picture"""
    n = f.shape[0]; F = np.zeros((n, n + WIDER, 4), np.uint8); F[:, :n] = f; r = np.radians(deg)
    # (what was left of the old one, past the guard, goes)
    yy, xx = np.mgrid[0:n, 0:n + WIDER]; along = (xx - x) * np.cos(r) + (yy - y) * np.sin(r); off = np.abs(-(xx - x) * np.sin(r) + (yy - y) * np.cos(r)); F[(along > 0) & (off < 26)] = 0
    h, w = B.shape[:2]; ry = ROOT_Y; M = np.float32([[k * np.cos(r), -k * np.sin(r), 0], [k * np.sin(r), k * np.cos(r), 0]]); M[:, 2] = np.float32([x, y]) - M[:, :2] @ np.float32([4, ry])
    p = B.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; q = cv2.warpAffine(p, M, (n + WIDER, n), flags=cv2.INTER_CUBIC); q = np.clip(q, 0, 255); a = q[..., 3:] / 255
    o = F.astype(np.float32); oa = o[..., 3:] / 255; al = oa + a * (1 - oa); c = (o[..., :3] * oa + q[..., :3] * (1 - oa)) / np.maximum(al, 1e-3); return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)      # (behind his hand and the guard)


WIDER, ROOT_Y = 200, 33
# (attack2's wind-up: where the blade starts, by frame; the blade itself is frame BLADE_OF's)
WHOLE = {9: (632, 407, 3), 10: (690, 389, -2), 11: (664, 379, -13), 21: (586, 368, -4)}; BLADE_OF = 27


def measure(f):
    """his feet's middle, their line, and how far down the top of his hair is (red, near his middle)"""
    al = f[..., 3] > 128; ys, xs = np.nonzero(al); y1 = ys.max(); low = ys > y1 - f.shape[0] * .05; cx = (xs[low].min() + xs[low].max()) / 2
    b, g, r = [f[..., i].astype(int) for i in range(3)]; red = al & (r - g > 60) & (r - b > 50) & (r > 100); x0 = int(cx - f.shape[0] * .12); x1 = int(cx + f.shape[0] * .12)
    q = red[:, x0:x1].sum(1); top = np.nonzero(q > 4 * f.shape[0] / 512)[0][0]; return cx, y1 + 1, y1 + 1 - top


def small(f, s):
    k = f[..., 3:].astype(np.float32) / 255; q = np.dstack([f[..., :3] * k, k * 255]); n, n2 = int(round(f.shape[0] * s)), int(round(f.shape[1] * s)); q = cv2.resize(q, (n2, n), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    a = np.clip(q[..., 3:], 0, 255); return np.dstack([np.clip(q[..., :3] / np.maximum(a / 255, 1e-3), 0, 255) * (a > 0), a]).round().astype(np.uint8)


def main():
    F, W = {}, 2048; at, seen, out = [], {}, {'k': round(TALL / SHEET, 4)}; x = y = line = 0
    for k in PICK:
        p = R + k + ' cut.png'
        if not os.path.exists(p): continue
        L = [clean(f) for f in cells(p)]; q = R + k + ' grey.png'; L0 = L
        if k in SWEEP and os.path.exists(q): G = cells(q); L = [backed([L[i]], [G[i]])[0] if SWEEP[k][0] <= i <= SWEEP[k][1] else f for i, f in enumerate(L)]
        if k == 'attack2': B_ = blade(L[BLADE_OF]); L = [whole(f, B_, *WHOLE[i]) if i in WHOLE else np.dstack([cv2.copyMakeBorder(f, 0, 0, 0, WIDER, cv2.BORDER_CONSTANT)]) for i, f in enumerate(L)]
        cx, fy, tall = measure(L[0]); s = SHEET / tall; print(k, len(L), L[0].shape, 'feet', cx, fy, 'tall', tall, 'scale', round(s, 3)); pick = PICK[k] or R_(0, len(L), 2)
        m = out[k] = {'ax': round(cx * s, 1), 'ay': round(fy * s, 1), 'f': []}; F[k] = []
        if k in HIT: m['hit'] = HIT[k]
        for i in pick:
            f = small(L[i], s); F[k].append(f); ys, xs = np.nonzero(f[..., 3] > 6); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; q = f[y0:y1, x0:x1]; h, w = q.shape[:2]; key = q.tobytes()
            if key not in seen: seen[key] = [0, 0, q]
            m['f'].append([key, w, h, int(x0), int(y0)])
    for z in sorted(seen.values(), key=lambda z: -z[2].shape[0]):                              # (the tallest first: less room lost)
        h, w = z[2].shape[:2]
        if x + w > W: x, y, line = 0, y + line + 2, 0
        z[0], z[1] = x, y; at.append((z[2], x, y)); x += w + 2; line = max(line, h)
    for k in F: out[k]['f'] = [[*seen[q[0]][:2], *q[1:]] for q in out[k]['f']]
    S = np.zeros((y + line, W, 4), np.uint8)
    for q, a, b in at: S[b:b + q.shape[0], a:a + q.shape[1]] = q
    cv2.imwrite(os.path.join(HERE, 'assets/sprites/enemy_greg.webp'), S, [cv2.IMWRITE_WEBP_QUALITY, 90])
    with open(os.path.join(HERE, 'js/data/greg.js'), 'w', encoding='utf8', newline='\n') as f: f.write('/* made by tools/build_greg.py: Greg in his fight */\nconst GREG_ART=' + json.dumps(out, separators=(',', ':')) + ';\n')
    print('enemy_greg.webp', S.shape, round(S.size / 1e6, 1), 'MB unpacked', {k: len(v) for k, v in F.items()})
    if '--check' in sys.argv:
        on = lambda f: (f[..., :3] * (f[..., 3:] / 255.) + np.array([255, 60, 255]) * (1 - f[..., 3:] / 255.)).astype(np.uint8); T = []
        for k, L in F.items(): L = L[::max(1, len(L) // 10)][:10]; T.append(np.hstack([cv2.resize(on(f), (260, 260), interpolation=cv2.INTER_AREA) for f in L] + [np.zeros((260, 260, 3), np.uint8)] * (10 - len(L))))
        cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack(T))


if __name__ == '__main__': main()
