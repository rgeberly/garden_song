"""Lisa in Dracula's memory (js/93-catacombs.js, drawCatMemory): Kaitlyn's own shape in her Sunday Dress, all but black against a low sun
(the user, Dec 24: so it's plain how he took one for the other). She walks in, kneels and holds a hand out to the snake.
From the art folder's party/Kaitlyn/outfits/sunday dress/: full size/walk_right.png (on its grey) and "kneel right (autosprite cut).png"
(AutoSprite, 56 frames). Writes assets/sprites/lisa.webp and js/data/lisa.js (LISA_ART: h, how tall she stands; walk, kneel, and folk, who looks over the wall,
frames [x, y, w, h, ox, oy] from the middle of her feet; rim: how far down the sheet the same frames' sunlit edges are).
    python tools/build_lisa.py [--check FILE]"""
import cv2, json, sys, numpy as np
D = 'C:/kaitlyns-garden-song-art/party/Kaitlyn/outfits/sunday dress/'
TALL, INK, KEEP = 330, np.array([22, 16, 34], float), 0.13     # her height standing, px; the shadow's colour (BGR); how much of her own colours is left in it
def cells(im, n, cols, trim=0):
    c = im.shape[1] // cols
    return [im[(i // cols) * c + trim:(i // cols + 1) * c - trim, (i % cols) * c + trim:(i % cols + 1) * c - trim] for i in range(n)]
def off_grey(f):
    """a figure with a dark outline on plain grey: the grey reached from the edges, and what of it is shut in between her legs and arms"""
    g = f[:, :, :3].astype(int); bg = np.median(np.concatenate([g[:6].reshape(-1, 3), g[-6:].reshape(-1, 3)]), 0)
    near = (np.abs(g - bg).max(2) < 26) & (g.max(2) - g.min(2) < 22)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near.astype(np.uint8), connectivity=4)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    out = np.isin(lab, [i for i in range(1, n) if i in edge or st[i, 4] > 60])
    a = (~out).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8); a = (lab == 1 + st[1:, 4].argmax()); a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 2.2) > 0.5        # (its edge smoothed: it was cut from a noisy grey)
    return np.dstack([f[:, :, :3], (cv2.GaussianBlur(a.astype(np.float32), (0, 0), 0.8) * 255).astype(np.uint8)])
ART = 'C:/kaitlyns-garden-song-art/'
def inked(q, dark=INK, keep=KEEP, light=(150., 214., 255.)):
    """a picture (BGRA, 0-255) as she is drawn: all but black, some of its own colour left, and the low sun on its upper right edges"""
    a = q[:, :, 3].astype(np.float32) / 255; col = np.clip(dark + (q[:, :, :3].astype(float) - 60) * keep * np.array([0.8, 0.9, 1.0]), 0, 255)
    sh = lambda dx, dy: cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0])); rim = np.clip(a - np.maximum(sh(-2.6, 2.0), sh(-1.0, 2.4) * 0.9), 0, 1) * a
    return np.dstack([col, a * 255]), np.dstack([np.full(a.shape, v) for v in light] + [cv2.GaussianBlur(rim, (0, 0), 0.6) * 255])
def shrunk(f, s):
    q = f.astype(np.float32); a = q[:, :, 3:] / 255; q = cv2.resize(np.dstack([q[:, :, :3] * a, a]), None, fx=s, fy=s, interpolation=cv2.INTER_AREA); a = q[:, :, 3:]; return np.dstack([q[:, :, :3] / np.maximum(a, 1e-3), a * 255])
def garden():
    """the rest of his memory (the user, Dec 24: real pictures, not shapes drawn in code): the snake (Ivy's own frames, rearing up and coiled), the beets and the wall (the low
    wall in front of the church square, straightened): snake, beet, wall (two: by the low sun, and in the dark by torchlight)"""
    rows = []; c = cells(cv2.imread(ART + 'party/Ivy/Ivy - spell-spritesheet.png', -1), 16, 5); L = []; mid = None
    for i in (0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13):
        f = c[i][:, ::-1]; ys, xs = np.where(f[:, :, 3] > 60); x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5; low = xs[ys > ys.max() - 14]; q = f[max(0, y0):y1, max(0, x0):x1]
        a, r = inked(q, dark=np.array([20, 18, 30], float), keep=0.3); L.append((a, r, int(max(0, x0) - (low.min() + low.max()) / 2), int(max(0, y0) - ys.max())))
    rows.append(('snake', L)); L = []
    for name, top in (('beet', 0.79),):
        im = cv2.imread(ART + 'crops/mature %s.jpeg' % name); sat = im.max(2).astype(int) - im.min(2); m = ((im.min(2) < 225) | (sat > 34)).astype(np.uint8); m[int(im.shape[0] * 0.66):] = 0          # (its leaves and the top of the beet: the rest is in the ground)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8); out = np.where(m == 0, 1, 0).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(out); m[np.isin(lab, [i for i in range(1, n) if st[i, 4] < 60])] = 1
        a = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0) * 255
        for flip in (0, 1):
            q = shrunk(np.dstack([im, a]), 0.3); q = q[:, ::-1] if flip else q; ys, xs = np.where(q[:, :, 3] > 60); y1 = ys.max(); foot = xs[ys > y1 - 5]; q = q[:y1 + 1]; p, r = inked(q, dark=np.array([20, 17, 34], float), keep=0.3); L.append((p, r, int(-(foot.min() + foot.max()) / 2), -y1))
    rows.append(('beet', L)); rows.append(('wall', wall())); return rows
def pitchfork():
    """a hay fork, all in shadow (the user, Dec 25): three long tines bowed out of an iron shoulder, on a shaft a hand has whittled. Its middle across, its top down"""
    Z = 4; W, H = 74, 330; a = np.zeros((H * Z, W * Z), np.uint8)
    def line(P, w0, w1):                                                    # (a smooth stroke through P, w0 to w1 thick)
        P = np.float32(P); t = np.linspace(0, len(P) - 1, 400); k = np.arange(len(P)); C = np.polynomial.polynomial.polyfit(k, P, min(3, len(P) - 1)); Q = np.polynomial.polynomial.polyval(t, C).T
        for (x, y), w in zip(Q, np.linspace(w0, w1, 400)): cv2.circle(a, (int(x * Z), int(y * Z)), max(1, int(w * Z / 2)), 255, -1, cv2.LINE_AA)
    line([(37, 96), (36, 170), (38.5, 250), (37, 328)], 6.6, 8.2)            # the shaft
    line([(37, 84), (37, 108)], 7.6, 10.4)                                  # the socket it sits in
    line([(37, 92), (37, 62), (36.6, 34), (37.4, 5)], 5.4, 2.2)              # the middle tine
    for s in (-1, 1): line([(37, 88), (37 + s * 15, 79), (37 + s * 25, 62), (37 + s * 27, 46)], 6.2, 5); line([(37 + s * 27, 48), (37 + s * 27.4, 32), (37 + s * 26, 18), (37 + s * 24, 7)], 5, 2.2)
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32); return (np.dstack([np.full(a.shape, v) for v in (16., 8., 28.)] + [a]), np.dstack([a * 0] * 4), -37, 0)
def wall():
    im = cv2.imread(ART + 'maps/church square/square_fall.png'); H, B = 160, 56
    S = cv2.warpAffine(im, np.float32([[1, 0, 0], [-0.378, 1, 2320]]), (735, 236), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP)
    # (its top: the dark line along the coping, the darkest way across that hardly climbs)
    g = cv2.GaussianBlur(cv2.cvtColor(S, cv2.COLOR_BGR2GRAY), (0, 0), 1.0).astype(np.float32)[:100]; g[:52] += 200; C = g.copy(); back = np.zeros(g.shape, int)
    for x in range(1, g.shape[1]):
        for y in range(g.shape[0]):
            a, b = max(0, y - 1), min(g.shape[0], y + 2); j = a + int(np.argmin(C[a:b, x - 1])); C[y, x] = g[y, x] + C[j, x - 1] + abs(j - y) * 6; back[y, x] = j
    y = int(np.argmin(C[:, -1])); top = np.zeros(g.shape[1], int)
    for x in range(g.shape[1] - 1, -1, -1): top[x] = y; y = back[y, x]
    Y = np.arange(S.shape[0])[:, None]; a = np.clip(Y - top[None] + 1.5, 0, 1).astype(np.float32); q = np.dstack([S.astype(np.float32) * a[..., None], a * 255])
    # where its two ends can be joined: the length, and the crooked way down the overlap (mostly along the mortar), that show least
    G = cv2.GaussianBlur(q[:, :, :3].mean(2), (0, 0), 1.2)[50:176]; best = None
    for x0 in range(4, 260, 2):
        for w in range(330, 735 - B - x0, 2):
            e = (G[:, x0:x0 + B] - G[:, x0 + w:x0 + w + B]) ** 2; c = e.copy()
            for r in range(1, len(e)): m = np.pad(c[r - 1], 1, constant_values=1e12); c[r] += np.minimum(np.minimum(m[:-2], m[1:-1]), m[2:])
            v = c[-1].min() * (1 - w / 3000)
            if best is None or v < best[0]: best = (v, x0, w, c)
    v, x0, w, c = best; cut = np.zeros(len(c), int); cut[-1] = int(c[-1].argmin())
    for r in range(len(c) - 2, -1, -1): a0 = max(0, cut[r + 1] - 1); cut[r] = a0 + int(c[r, a0:cut[r + 1] + 2].argmin())
    cut = np.concatenate([np.full(50, cut[0]), cut, np.full(q.shape[0] - 176, cut[-1])]); print('wall', x0, w, round(float(v)), cut[::20])
    k = np.clip((np.arange(B)[None] - cut[:, None]) / 3 + 0.5, 0, 1)[..., None]; top = top[x0:x0 + w]; e = q[:, x0 + w:x0 + w + B]; q = q[:, x0:x0 + w].copy(); q[:, :B] = q[:, :B] * k + e * (1 - k)
    t0 = top.min() - 2; q = q[t0:t0 + H]; g = q[:, :, :3] @ np.array([0.14, 0.52, 0.34]); g = g / 190.; low = np.linspace(0, 1, H)[:, None]; L = []
    for hi, lo in (((92., 128., 196.), (30., 40., 74.)), ((44., 38., 104.), (12., 7., 24.))):
        shade = np.clip(g, 0, 1.25) ** 1.35 * (1 - 0.42 * low); L.append((np.dstack([np.clip(l + (h - l) * shade, 0, 255) for h, l in zip(hi, lo)] + [q[:, :, 3]]), np.zeros(q.shape), 0, int(top.min() - t0)))
    return L
def main():
    w = cv2.imread(D + 'full size/walk_right.png', -1); W = [off_grey(f) for f in cells(w, 30, 6, 5) if np.ptp(f[:, :, :3].max(2).astype(int)) > 120]
    k = cv2.imread(D + 'kneel right (autosprite cut).png', -1); K = cells(k, 56, 8)[4::2]
    tall = lambda f: np.ptp(np.where((f[:, :, 3] > 128).any(1))[0]) + 1
    sw, sk = TALL / np.median([tall(f) for f in W]) * 1.0, TALL / tall(cells(k, 1, 8)[0])
    def feet(f, s):
        ys, xs = np.where(f[:, :, 3] > 128); return ys.max()
    def body(f):                                                  # the middle of her, by her hips: what a walk turns about
        ys, xs = np.where(f[:, :, 3] > 128); t, b = ys.min(), ys.max(); m = (ys > t + (b - t) * 0.42) & (ys < t + (b - t) * 0.6); return xs[m].mean()
    gW = np.median([feet(f, sw) for f in W]); gK = feet(K[0], sk); cW = np.median([body(f) for f in W]); cK = body(K[0])
    rows, data = [], {'h': TALL}
    for name, F, s, g, c in (('walk', W, sw, gW, cW), ('kneel', K, sk, gK, cK)):
        L = []
        for f in F:
            q = f.astype(np.float32); a = q[:, :, 3:] / 255; q = np.dstack([q[:, :, :3] * a, a]); q = cv2.resize(q, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
            ys, xs = np.where(q[:, :, 3] > 0.02); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4
            q = cv2.copyMakeBorder(q, 8, 8, 8, 8, cv2.BORDER_CONSTANT)[y0 + 8:y1 + 8, x0 + 8:x1 + 8]; a = q[:, :, 3]
            col = q[:, :, :3] / np.maximum(a, 1e-3)[..., None]; col = INK + (col - 60) * KEEP * np.array([0.7, 0.8, 1.0]); col = np.clip(col, 0, 255)
            # the sun, low and in front of her: the edge that faces up and to the right
            sh = lambda dx, dy: cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0]))
            rim = np.clip(a - np.maximum(sh(-3.2, 2.4), sh(-1.2, 3.0) * 0.9), 0, 1) * a; rim = cv2.GaussianBlur(rim, (0, 0), 0.7)
            L.append((np.dstack([col, a * 255]), np.dstack([np.full(a.shape, 150.), np.full(a.shape, 214.), np.full(a.shape, 255.), rim * 255]), int(round(x0 - c * s)), int(round(y0 - g * s))))
        rows.append((name, L))
    # who looks over the wall: the villagers' own heads and shoulders, all in shadow (the user, Dec 24)
    L = []
    for n in ('gerald', 'lil', 'capn', 'phil', 'scooter', 'doc'):
        a = cv2.imread('assets/sprites/portrait_%s-standing.png' % n if n != 'phil' else 'assets/sprites/portrait_phil-no-drink.png', -1)[:, :, 3].astype(np.float32) / 255; ys, xs = np.where(a > .5); a = a[ys.min():, xs.min():xs.max() + 1]; z = 190 / a.shape[0]; a = cv2.resize(a, None, fx=z, fy=z, interpolation=cv2.INTER_AREA); a = cv2.copyMakeBorder(a, 3, 0, 3, 3, cv2.BORDER_CONSTANT)
        q = (a[:128] > .3).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(q, connectivity=8); a[:128][(lab != 1 + st[1:, 4].argmax()) & (lab > 0)] = 0      # (nothing held up apart from them: Phil's glass)
        top = a[:90]; hx = np.where(top > .5)[1].mean(); L.append((np.dstack([np.full(a.shape, v) for v in (16., 8., 28.)] + [a * 255]), np.dstack([a * 0] * 4), int(-hx), 0))
    rows.append(('folk', L)); rows.append(('fork', [pitchfork()]))
    rows += garden()
    X = 2048; at = {}; x = y = h = 0
    for name, L in rows:
        at[name] = []
        for q in L:
            hh, ww = q[0].shape[:2]
            if x + ww > X: x, y, h = 0, y + h + 2, 0
            at[name].append([x, y, ww, hh, q[2], q[3]]); x += ww + 2; h = max(h, hh)
    H = y + h + 2; im = np.zeros((H * 2, X, 4), np.uint8)
    for name, L in rows:
        for (x, y, ww, hh, *_), q in zip(at[name], L):
            im[y:y + hh, x:x + ww] = q[0]; im[H + y:H + y + hh, x:x + ww] = q[1]
    data.update(at); data['rim'] = H
    cv2.imwrite('assets/sprites/lisa.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88])
    open('js/data/lisa.js', 'w', encoding='utf8', newline='\n').write('/* made by tools/build_lisa.py: Lisa in Dracula\'s memory */\nconst LISA_ART=' + json.dumps(data, separators=(',', ':'), default=int) + ';\n')
    print(im.shape, {k: len(v) for k, v in at.items()})
    if '--check' in sys.argv:
        f = im.astype(float); a = f[:, :, 3:] / 255; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], cv2.resize((f[:, :, :3] * a + np.array([90, 140, 200]) * (1 - a)).astype(np.uint8), None, fx=0.7, fy=0.7, interpolation=cv2.INTER_AREA))
main()
