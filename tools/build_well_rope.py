"""The rope at the bottom of the well (js/91-well.js), carried on down to the floor with a coil lying on it: the painting's own ends in the air, just
over where she stands. Made of the painted rope itself (assets/places/wellbottom.jpg) laid along a path; writes assets/sprites/well_rope.png, 2.25 px a
world px, its top left at X0,Y0 (WELL_ROPE in 91-well.js).   python tools/build_well_rope.py [--check FILE]"""
import sys, cv2, numpy as np
K = 4.5                       # the painting's px a world px
X0, Y0, W, H = 200, 156, 84, 124      # world px
im = cv2.imread('assets/places/wellbottom.jpg').astype(np.float32)
# the rope between the top and the knot: its middle, row by row (it's dark-edged and paler inside than the wall behind)
y0, y1, xc, hw = int(92 * K), int(141 * K), 240 * K, 10
rows = []
xs = []
for y in range(y0, y1):
    seg = cv2.cvtColor(im[y:y + 1, int(xc - 30):int(xc + 30)].astype(np.uint8), cv2.COLOR_BGR2GRAY)[0].astype(float)
    best = min(range(14, 46), key=lambda c: seg[c - hw] + seg[c + hw] - 0.3 * seg[c - 5:c + 6].mean() + abs(c - 30) * 0.6)
    xs.append(xc - 30 + best)
xs = cv2.GaussianBlur(np.array(xs, np.float32)[:, None], (1, 61), 0)[:, 0]
R = 12
strip = cv2.remap(im, np.array([[x + d for d in np.linspace(-R, R, 2 * R + 1)] for x in xs], np.float32), np.repeat(np.arange(y0, y1, dtype=np.float32)[:, None], 2 * R + 1, 1), cv2.INTER_LINEAR)
g = cv2.cvtColor(strip.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(float)
n = len(g)
per = min(range(60, n - 40), key=lambda p: np.abs(g[:40, 4:-4] - g[p:p + 40, 4:-4]).mean())      # (where it can be joined to itself)
strip = strip[:per]
print('rope', xs[0], xs[-1], 'length', per)
# the path, in the painting's px from X0,Y0: straight down, then round and round on the floor
fx, fy = (240.6 - X0) * K, (258 - Y0) * K
path = [(fx + 1.5 * np.sin(t / 60), t) for t in np.arange(0, fy - 26, 1.0)]
for a in np.arange(0, 2 * np.pi * 2.62, 0.004):
    q = a / (2 * np.pi * 2.62)
    rx, ry = 78 - 32 * q, 27 - 10 * q
    path.append((fx + rx * np.sin(a) * min(1, a / 0.9) + 4 * np.sin(a * 0.7), fy - ry * np.cos(a) - 9 * q))
P = np.array(path)
d = np.hypot(*np.diff(P, axis=0).T)
s = np.concatenate([[0], np.cumsum(d)])
L = np.arange(0, s[-1], 0.6)
px, py = np.interp(L, s, P[:, 0]), np.interp(L, s, P[:, 1])
tx, ty = np.gradient(px), np.gradient(py)
m = np.hypot(tx, ty)
tx, ty = tx / m, ty / m
out = np.zeros((int(H * K), int(W * K), 4), np.float32)
half = 9.4
for i in range(len(L)):
    row = strip[int(L[i]) % per]
    flat = 0.62 + 0.38 * abs(ty[i]) if py[i] > fy - 40 else 1            # (lying down, seen from above: a little thinner across)
    if i > len(L) - 60:
        flat *= 0.55 + 0.45 * (len(L) - i) / 60
    for d_ in np.arange(-half, half + 0.01, 0.5):
        x, y = px[i] - ty[i] * d_ * flat, py[i] + tx[i] * d_ * flat
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < out.shape[1] and 0 <= yi < out.shape[0]:
            c = row[int(round(d_ / half * 9)) + R]
            if abs(d_) > half - 1.9:
                c = np.array([22, 30, 38], np.float32)
            out[yi, xi] = [*c, 255]
out[:, :, :3] *= out[:, :, 3:] / 255
sm = cv2.resize(out, (int(W * K / 2), int(H * K / 2)), interpolation=cv2.INTER_AREA)
a = sm[:, :, 3:]
sm[:, :, :3] = np.where(a > 1, sm[:, :, :3] / np.maximum(a, 1) * 255, 0)
sm = np.clip(sm, 0, 255).astype(np.uint8)
cv2.imwrite('assets/sprites/well_rope.png', sm)
print(sm.shape)
if '--check' in sys.argv:
    big = cv2.resize(sm, None, fx=2, fy=2, interpolation=cv2.INTER_LINEAR).astype(np.float32)
    v = im[int((Y0 - 40) * K):int((Y0 + H + 10) * K), int((X0 - 40) * K):int((X0 + W + 40) * K)].copy()
    t = v[int(40 * K):int(40 * K) + big.shape[0], int(40 * K):int(40 * K) + big.shape[1]]
    t[:] = big[:, :, :3] * (big[:, :, 3:] / 255) + t * (1 - big[:, :, 3:] / 255)
    cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], v)
