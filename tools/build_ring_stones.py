"""The clearing's ring of stones in the garden, one by one, for the Heartwood's last growth (the user, Dec 21: a tree coming up
from under them should lift them onto its roots and push them away, not cover them).

    python tools/build_ring_stones.py [--check DIR]

From the garden's paintings (the art folder's maps/garden/garden_<look>.png, 3072 px, all lined up): each stone is found in winter's
(tan, ringed dark, on snow) and cut from every look into assets/sprites/ring_stones.webp, and the ground under the ring, grass from
just inside it mirrored out over the band, into assets/sprites/ring_ground_<look>.webp. js/data/ringstones.js: RING_STONES = {looks,
box: [x, y, w, h] garden px the ground covers, k: sheet px a garden px, s: [[x, y, w, h, gx, gy]...] each stone's place in the first
look's row and its middle in the garden, dy: how far down the next look's row is}. js/44-trees.js draws them (hwRing)."""
import json, os, sys
import cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = 'C:/kaitlyns-garden-song-art/maps/garden/garden_%s.png'
LOOKS = ['spring', 'summer', 'fall', 'winter', 'withered']; S = 3072 / 864
BOX = (316, 140, 240, 160)                              # (garden px)
CX, CY, RX, RY = 119.0, 78.5, 102.0, 63.2               # the ring's middle line, in BOX's garden px


def main():
    x0, y0, w, h = [int(round(v * S)) for v in BOX]; C = {k: cv2.imread(SRC % k)[y0:y0 + h, x0:x0 + w] for k in LOOKS}
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u, v = (xx / S - CX) / RX, (yy / S - CY) / RY; r = np.hypot(u, v)
    win = C['winter']; hsv = cv2.cvtColor(win, cv2.COLOR_BGR2HSV); lab = cv2.cvtColor(win, cv2.COLOR_BGR2LAB).astype(int)
    band = (r > 0.87) & (r < 1.14)
    tan = band & (lab[..., 2] > 131) & (hsv[..., 2] > 90)                         # warm: a stone's face
    dark = band & (hsv[..., 2] < 120)                                             # its outline
    core = cv2.morphologyEx((tan & ~dark).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    # (stones that touch, cut apart where the row of them is thinnest)
    th = np.arctan2(v, u); n, lb, st, ce = cv2.connectedComponentsWithStats(core, connectivity=4)
    for i in range(1, n):
        if st[i, 4] < 420: continue
        m = lb == i; t0 = np.median(th[m]); d = np.angle(np.exp(1j * (th - t0))); q = np.linspace(d[m].min(), d[m].max(), 1 + max(2, int((d[m].max() - d[m].min()) / 0.012)))
        W = cv2.GaussianBlur(np.histogram(d[m], q)[0].astype(np.float32).reshape(1, -1), (5, 1), 0)[0]; top = np.percentile(W, 85)
        for j in range(3, len(W) - 3):
            if W[j] == W[max(0, j - 6):j + 7].min() and W[j] < top * (0.86 if len(W) > 24 else 0.62): core[m & (np.abs(d - (q[j] + q[j + 1]) / 2) < 0.008)] = 0
    n, lb, st, ce = cv2.connectedComponentsWithStats(core, connectivity=4); L = []
    for i in range(1, n):
        if st[i, 4] < 420: continue
        q = r[lb == i]
        if np.median(q) < 0.9 or np.median(q) > 1.09: continue
        m = (lb == i).astype(np.uint8); m = cv2.morphologyEx(cv2.copyMakeBorder(m, 9, 9, 9, 9, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))[9:-9, 9:-9]
        c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m[:] = 0; cv2.drawContours(m, [cv2.convexHull(max(c, key=cv2.contourArea))], -1, 1, -1)
        L.append(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))))        # (and its outline)
    P = []; x = 0; H = 0
    for m in L:
        ys, xs = np.nonzero(m); b = (xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3); P.append((m, b)); H = max(H, b[3] - b[1])
    rows = [[]]; wsum = 0
    for m, b in P:
        if wsum + b[2] - b[0] + 2 > 1400: rows.append([]); wsum = 0
        rows[-1].append((m, b)); wsum += b[2] - b[0] + 2
    RH = H + 2; DY = RH * len(rows); sheet = np.zeros((DY * len(LOOKS), 1400, 4), np.uint8); out = []
    for li, k in enumerate(LOOKS):
        for ri, R in enumerate(rows):
            x = 0
            for m, b in R:
                bx0, by0, bx1, by1 = max(0, b[0]), max(0, b[1]), min(w, b[2]), min(h, b[3]); p = C[k][by0:by1, bx0:bx1]; a = cv2.GaussianBlur(m[by0:by1, bx0:bx1].astype(np.float32), (3, 3), 0) * 255
                sheet[li * DY + ri * RH:li * DY + ri * RH + p.shape[0], x:x + p.shape[1]] = np.dstack([p, a.astype(np.uint8)])
                if li == 0: out.append([x, ri * RH, p.shape[1], p.shape[0], round(BOX[0] + (bx0 + bx1) / 2 / S, 1), round(BOX[1] + (by0 + by1) / 2 / S, 1)])
                x += p.shape[1] + 2
    cv2.imwrite(os.path.join(ROOT, 'assets/sprites/ring_stones.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 90])
    # the ground: from inside the ring, mirrored about r = R0, its broad light kept to what's round it
    R0, IN, OUT = 0.855, 0.86, 1.15; al = np.clip((r - IN) / 0.03, 0, 1) * np.clip((OUT - r) / 0.045, 0, 1)
    rr = np.where(r > R0, 2 * R0 - r, r); f = rr / np.maximum(r, 1e-3); mx = ((u * f) * RX + CX) * S; my = ((v * f) * RY + CY) * S
    for k in LOOKS:
        g = cv2.remap(C[k], mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        known = r < R0; kf = known.astype(np.float32)[..., None]; q = C[k].astype(np.float32); sz = (0, 0)
        kb = cv2.GaussianBlur(np.repeat(kf, 3, 2), sz, 26); low = cv2.GaussianBlur(q * kf, sz, 26) / np.maximum(kb, 1e-3); glow = cv2.GaussianBlur(g, sz, 26); g = np.clip(g + (low - glow) * 0.55 * np.clip((kb - 0.12) * 5, 0, 1), 0, 255)
        cv2.imwrite(os.path.join(ROOT, f'assets/sprites/ring_ground_{k}.webp'), np.dstack([g, al * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
        if '--check' in sys.argv:
            a = al[..., None]; cv2.imwrite(os.path.join(sys.argv[sys.argv.index('--check') + 1], f'ring_{k}.jpg'), (q * (1 - a) + g * a).astype(np.uint8))
    with open(os.path.join(ROOT, 'js/data/ringstones.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* the clearing\'s ring of stones, each on its own (tools/build_ring_stones.py) */\nconst RING_STONES=%s;\n' % json.dumps({'looks': LOOKS, 'box': BOX, 'k': round(S, 4), 'dy': int(DY), 's': out}, separators=(',', ':'), default=float))
    print(len(out), 'stones', sheet.shape, 'row', DY)
    if '--check' in sys.argv:
        a = sheet[:DY, :, 3:] / 255.; cv2.imwrite(os.path.join(sys.argv[sys.argv.index('--check') + 1], 'ring_stones.jpg'), (sheet[:DY, :, :3] * a + np.array([200, 120, 220]) * (1 - a)).astype(np.uint8))


if __name__ == '__main__': main()
