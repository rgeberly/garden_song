"""Panama's boat, and him poling it (Dec 25, 2026; the user: "I think Panama needs an asset for his boat too. His pole also doesn't seem right"):
    python tools/build_boat.py [--check FILE]
reads the art folder's maps/ship/extras/panamas boat.png (AutoSprite, on white) and people/Panama/acts/pole_left.png (56 frames of 512 px, facing left) with
"pole pose.png" (its first frame, 1024 px, on grey: the pole's wood), and writes assets/sprites/panboat.webp and js/data/panboat.js, PANBOAT:
  back, front: the boat whole, and what of it is nearer than anyone in it (from the near rail down), [x,y,w,h]; k: units a sheet px; mid, water: the middle of it and
    its waterline, px from a part's corner; lamp: its flame, the same
  f: his frames [x,y,w,h, its top left from his feet's middle], pk units a px; line: his pole in each, [x where his lower hand holds it, y, its lean (px across a px down)]
  pole: a length of it, hung straight down, stretched by the game from his hand to the water (js/92-fermata.js). It's taken out of his frames below that hand, since it
  goes over the side of the boat, not through its floor."""
import json, os, sys
import cv2, numpy as np
ART = 'C:/kaitlyns-garden-song-art/'; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECK = os.path.abspath(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None
Z = 0.55                    # the boat's sheet px a px of its picture
UNIT = 0.148                # units (world px where she's full size) a px of its picture
WATER, MID = 690, 512
# the near rail's upper edge, bow to stern (its picture's px), and the coil of rope hung over it
RAIL = [(20, 396), (44, 412), (60, 424), (105, 453), (183, 485), (250, 507), (339, 526), (412, 535), (414, 525), (458, 527), (462, 541), (544, 543), (667, 540), (750, 533), (833, 522), (917, 507), (942, 501), (942, 392), (1012, 392), (1012, 800), (20, 800)]
ROPE = [(98, 440), (106, 412), (140, 404), (185, 425), (190, 500), (180, 600), (110, 600)]
FEET = 495; P = 0.5; PU = 58.3 / 461     # his feet's line in a cell, the sheet's scale, units a cell px (as tall as he is on the map)


def off_white(im):
    d = 255 - im.min(2).astype(int); bg = (d < 14).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(bg, connectivity=4)
    edge = set(np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]]))); out = np.isin(l, [i for i in range(1, n) if i in edge or (st[i, 4] > 60 and im[l == i].mean() > 250)])
    a = np.where(out, 0, 1.); near = cv2.dilate(out.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~out; a[near] = np.clip(d[near] / 150, 0, 1)
    c = im.astype(np.float32); c[near] = np.clip((c[near] - 255 * (1 - a[near][:, None])) / np.maximum(a[near][:, None], .05), 0, 255); return np.dstack([c, a * 255]).astype(np.uint8)


def small(im, z): p = im.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, None, fx=z, fy=z, interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:], 1) / 255; return np.clip(p, 0, 255).astype(np.uint8)


def pole_line(f):
    """where the pole runs in a frame, by its brown run of a few px, furthest left in each row from his lower hand down"""
    A = f[..., 3] > 120; pts = []
    for y in range(235, 488):
        xs = np.where(A[y])[0]
        if not len(xs): continue
        x0 = xs[0]; run = 1
        while x0 + run < 512 and A[y, x0 + run]: run += 1
        if 7 <= run <= 17 and x0 > 1: pts.append((x0 + (run - 1) / 2, y))
    p = np.array(pts); best = None; r = np.random.RandomState(3)
    for _ in range(300):
        i, j = r.choice(len(p), 2, replace=False)
        if abs(p[i, 1] - p[j, 1]) < 40: continue
        m = (p[i, 0] - p[j, 0]) / (p[i, 1] - p[j, 1]); ok = np.abs(p[:, 0] - (p[i, 0] + m * (p[:, 1] - p[i, 1]))) < 1.4
        if best is None or ok.sum() > best.sum(): best = ok
    q = p[best]; m, b = np.polyfit(q[:, 1], q[:, 0], 1); return m, b, len(q)


def main():
    boat = off_white(cv2.imread(ART + 'maps/ship/extras/panamas boat.png')); ys, xs = np.where(boat[..., 3] > 8); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    # (it sits in the water: a little of its bottom under, fading)
    Y = np.arange(1024)[:, None].astype(np.float32); boat[..., 3] = (boat[..., 3] * np.clip(1 - (Y - WATER) / 26, 0, 1)).astype(np.uint8)
    m = np.zeros((1024 * 4, 1024 * 4), np.uint8)
    for L in (RAIL, ROPE): cv2.fillPoly(m, [np.array(L) * 4], 255)
    front = boat.copy(); front[..., 3] = (front[..., 3] * (cv2.resize(m, (1024, 1024), interpolation=cv2.INTER_AREA) / 255.)).astype(np.uint8)
    parts = [small(q[y0:y1, x0:x1], Z) for q in (boat, front)]
    # him
    S = cv2.imread(ART + 'people/Panama/acts/pole_left.png', -1); F = [S[i // 8 * 512:i // 8 * 512 + 512, i % 8 * 512:i % 8 * 512 + 512].copy() for i in range(56)]; lines, fr = [], []
    L = [pole_line(f) for f in F]; M = np.array([l[:2] for l in L]); M = np.array([np.mean([M[(i + d) % 56] for d in (-1, 0, 1)], 0) for i in range(56)])          # (steadied over the frames beside it)
    X, Yc = np.meshgrid(np.arange(512), np.arange(512))
    hands = []
    for f, (s, b) in zip(F, M):
        on = np.abs(X - (s * Yc + b)) * (1 / np.sqrt(1 + s * s)) < 6; c = cv2.GaussianBlur(f[..., :3], (0, 0), 1.2).astype(int); skin = (c[..., 2] > 178) & (c[..., 2] - c[..., 0] > 60) & (c[..., 1] > 105) & (f[..., 3] > 120)
        row = [y for y in range(165, 262) if (skin & on)[y].sum() >= 4]; hands.append(max(row) if row else np.nan)
    print('hands found', hands[::4]); h = np.array(hands, float); h = np.where(np.isnan(h), np.nanmedian(h), h); h = np.array([np.median([h[(i + d) % 56] for d in range(-3, 4)]) for i in range(56)]); h = np.array([np.mean([h[(i + d) % 56] for d in range(-2, 3)]) for i in range(56)])
    for f, (s, b), hand in zip(F, M, h):
        off = (X - (s * Yc + b)) / np.sqrt(1 + s * s); on = (off < 8.5 + np.clip(Yc - 260, 0, 240) * 0.02) & (off > -16)
        lines.append([float(s * hand + b), float(hand), float(s)])
        gone = on & (Yc > hand + 1); f[gone, 3] = 0
        for y in range(int(hand) + 4, 470):          # (a thin line of its edge left)
            q = np.where(f[y, :, 3] > 8)[0]
            if len(q): e = q[0]; e2 = next((j for j in range(e, 512) if f[y, j, 3] <= 8), 512); f[y, e:e2, 3] *= 0 if e2 - e < 8 else 1
        n, l, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 40).astype(np.uint8), connectivity=8)
        for i in range(1, n):
            if st[i, 4] < 700: f[l == i] = 0
    mids = [np.where(f[470:496, :, 3].max(0) > 120)[0] for f in F]; cx = float(np.median([(q.min() + q.max()) / 2 for q in mids if len(q)]))
    # the pole's wood, from the big pose, turned upright
    big = cv2.imread(ART + 'people/Panama/acts/pole pose.png').astype(np.float32); s, b = M[0]; w, h = 26, 540; top = 445
    xx, yy = np.meshgrid(np.arange(w) - w / 2 + .5, np.arange(h).astype(np.float32)); u = big[top:top + h]; bg = np.median(big[:20].reshape(-1, 3), 0)
    e = [np.where(np.abs(big[y, 330:460] - bg).max(1) > 40)[0] for y in range(top, top + h)]; c = np.array([330 + (q[0] + min(q[0] + 24, 129)) / 2 if len(q) else np.nan for q in e])
    good = [(y, 330 + (q[0] + [j for j in range(q[0], 130) if j not in set(q)][0] - 1) / 2) for y, q in zip(range(top, top + h), e) if len(q) and q[0] > 0]; g = np.array([a for a in good if a[1] < 420]); k = np.polyfit(g[:, 0], g[:, 1], 1); g = g[np.abs(g[:, 1] - np.polyval(k, g[:, 0])) < 3]; k = np.polyfit(g[:, 0], g[:, 1], 1)
    st = cv2.remap(big, (np.polyval(k, yy + top) + xx).astype(np.float32), (yy + top).astype(np.float32), cv2.INTER_LINEAR); a = np.clip(np.abs(st - bg).max(2) / 60, 0, 1); mid = np.median(a, 0) > .5; q = np.where(mid)[0]; al = np.zeros((h, w)); al[:, q[0]:q[-1] + 1] = 1; pole = small(np.dstack([st, al * 255]).astype(np.uint8), P)
    P_ = parts + [pole]; out = []
    for f in F:
        ys, xs = np.where(f[..., 3] > 8); a0, b0, a1, b1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; a0 -= a0 % 2; b0 -= b0 % 2; P_.append(small(f[b0:b1 + (b1 - b0) % 2, a0:a1 + (a1 - a0) % 2], P)); out.append((a0, b0))
    W, x, y, shelf, at = 1600, 0, 0, 0, []
    for p in P_:
        h, w = p.shape[:2]
        if x + w + 2 > W: x, y, shelf = 0, y + shelf + 2, 0
        at.append((x, y)); x += w + 2; shelf = max(shelf, h)
    sheet = np.zeros((y + shelf, W, 4), np.uint8)
    for p, (x, y) in zip(P_, at): sheet[y:y + p.shape[0], x:x + p.shape[1]] = p
    cv2.imwrite(os.path.join(HERE, 'assets/sprites/panboat.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 90]); box = lambda i: [*at[i], P_[i].shape[1], P_[i].shape[0]]; r = lambda v: round(float(v), 3)
    D = {'back': box(0), 'front': box(1), 'pole': box(2), 'k': r(UNIT / Z), 'mid': r((MID - x0) * Z), 'water': r((WATER - y0) * Z), 'lamp': [r((68 - x0) * Z), r((340 - y0) * Z)], 'pk': r(PU / P),
         'f': [[*box(i + 3), r((o[0] - cx) * P), r((o[1] - FEET) * P)] for i, o in enumerate(out)], 'line': [[r((q[0] - cx) * P), r((q[1] - FEET) * P), r(q[2])] for q in lines]}
    open(os.path.join(HERE, 'js/data/panboat.js'), 'w', encoding='utf8', newline='\n').write("/* made by tools/build_boat.py: Panama's boat, and him poling it */\nconst PANBOAT=" + json.dumps(D, separators=(',', ':')) + ';\n')
    print(sheet.shape, 'fits', min(l[2] for l in L), 'hands', [round(l[1]) for l in lines], 'lean', [round(l[2], 2) for l in lines[::7]], 'pole', pole.shape)
    if CHECK: a = sheet[..., 3:] / 255.; cv2.imwrite(CHECK, (sheet[..., :3] * a + (1 - a) * (120, 160, 110)).astype(np.uint8))


if __name__ == '__main__': main()
