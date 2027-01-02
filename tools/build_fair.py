"""The festivals' grounds and tables (Jan 1, 2027; the user: everyone should stand on the grass, sand or planks).

  python tools/build_fair.py [grounds] [field] [tables] [--check DIR]

grounds  the art folder's festivals/grounds/*.png (Gemini, enlarged) -> assets/scenes/fair_<name>.jpg. Where each one's ground
         begins is FAIR_F in js/97-festivals.js.
field    the Pumpkin Punt's long field, from `green fall`: fair_far_fall.jpg (the cottages and sky) and fair_field_fall.webp (the
         fence and the grass, its two ends joined, so it goes on for ever).
tables   festivals/long table.png (dyed for each season), round table, score paddle and crab burner -> assets/sprites/fair_things.webp
         and js/data/fairart.js (FAIR_ART: [x, y, w, h] in it)."""
import json, os, sys
import cv2
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = ROOT + '-art/festivals/'
args = sys.argv[1:]; CHECK = args[args.index('--check') + 1] if '--check' in args else None
want = [a for a in args if a in ('grounds', 'field', 'tables')] or ['grounds', 'field', 'tables']
SC = os.path.join(CHECK or ROOT + '/assets/scenes', ''); SP = os.path.join(CHECK or ROOT + '/assets/sprites', '')


def grounds():
    for n in ('green spring', 'green fall', 'beach', 'dock'):
        a = cv2.imread(ART + 'grounds/' + n + '.png'); cv2.imwrite(SC + 'fair_' + n.replace(' ', '_') + '.jpg', cv2.resize(a, (1920, 1080), interpolation=cv2.INTER_AREA), [1, 88])


def join(a, ov):
    """a's right end laid over its left, along the path where the two differ least; the slow differences in tone evened out first."""
    h, w = a.shape[:2]; f = a.astype(np.float32); low = cv2.GaussianBlur(f, (0, 0), 90)
    d = (low[:, ov:ov + 1] - low[:, w - ov:w - ov + 1]) / 2; t = np.linspace(-1, 1, w)[None, :, None]; s = np.sign(t) * np.abs(t) ** 3
    f = f + d * s; L = f[:, :ov]; R = f[:, w - ov:]; e = ((L - R) ** 2).sum(2); e = cv2.GaussianBlur(e, (0, 0), 2)
    C = e.copy()
    for y in range(1, h): p = C[y - 1]; C[y] += np.minimum(p, np.minimum(np.r_[1e18, p[:-1]], np.r_[p[1:], 1e18]))
    x = int(C[-1].argmin()); m = np.zeros((h, ov), np.float32)
    for y in range(h - 1, -1, -1):
        m[y, x:] = 1                                      # (from here on it's the left end's)
        if y: q = C[y - 1, max(0, x - 1):x + 2]; x = max(0, x - 1) + int(q.argmin())
    m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]
    return np.clip(np.hstack([R * (1 - m) + L * m, f[:, ov:w - ov]]), 0, 255).astype(np.uint8)


FENCE = (1552, 2497, 690, 955)      # (a clean run of it: from one gap's middle to another's, its top and its foot)


def field():
    a = cv2.imread(ART + 'grounds/green fall.png'); h, w = a.shape[:2]; x0, x1, y0, y1 = FENCE
    F = a[y0 - 10:y1 + 22, x0:x1].copy();
    red = cv2.bilateralFilter(F, 7, 40, 5)[..., 2]; m = (red < 201).astype(np.uint8)      # (brown and its ink; what's behind is a pale gold)
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(lab, [i for i in range(1, k) if st[i, 4] > 900]).astype(np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats(1 - m, connectivity=4); m[np.isin(lab, [i for i in range(1, k) if st[i, 4] < 620 and st[i, 1] > 0])] = 1
    post = m[60:200].mean(0) > .8; c = cv2.morphologyEx(cv2.copyMakeBorder(m, 60, 60, 0, 0, cv2.BORDER_CONSTANT, value=0), cv2.MORPH_CLOSE, np.ones((91, 1), np.uint8))[60:-60]; m[:, post] = c[:, post]      # (a sunlit picket's top, filled in under its ink)
    lawn = join(a[y1 - 4:], 700); lw = lawn.shape[1]; fw = x1 - x0; N = round(lw / fw); W = N * fw
    lawn = cv2.resize(lawn, (W, lawn.shape[0]), interpolation=cv2.INTER_CUBIC)
    top = y1 - 4 - (y0 - 10); H = top + lawn.shape[0]; out = np.zeros((H, W, 4), np.uint8); out[top:, :, :3] = lawn; out[top:, :, 3] = 255
    fa = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7)
    for i in range(N):
        r = out[:F.shape[0], i * fw:(i + 1) * fw]; b0 = r[..., 3:] / 255.; al = fa[..., None].copy(); al[top + 6:] *= np.linspace(1, 0, F.shape[0] - top - 6)[:, None, None]
        r[..., :3] = np.where(b0 > 0, r[..., :3] * (1 - al) + F * al, F); r[..., 3] = (np.maximum(b0, al)[..., 0] * 255).astype(np.uint8)
    far = a[:y1 + 30].copy(); s = far[y0 - 34:y0 - 12].mean(0, keepdims=True); s = cv2.GaussianBlur(s.astype(np.float32), (41, 1), 9); far[y0 - 12:] = s
    far = np.hstack([join(far, 420)]); k = .5
    cv2.imwrite(SC + 'fair_far_fall.jpg', cv2.resize(far, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), [1, 88])
    p = out.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3)
    cv2.imwrite(SC + 'fair_field_fall.webp', np.clip(p, 0, 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print('far', far.shape, 'its ground at', round((y1 - 4) / far.shape[0], 4), 'field', p.shape, 'grass from', round(top / H, 4), 'scale', k)


def cut(im, thr=10, gaps=0):
    """off its plain white: what's reached from the edges, as far as the ink line"""
    bg = np.median(im[:6].reshape(-1, 3), 0); d = np.abs(im.astype(int) - bg).max(2); f = (d <= thr).astype(np.uint8)
    f = cv2.copyMakeBorder(f, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); n, lab = cv2.connectedComponents(f, connectivity=4); keep = (lab != lab[0, 0])[1:-1, 1:-1].astype(np.uint8)
    if gaps:                                              # (the same plain white ringed by it: a handle's, between the legs)
        n, lb, st, _ = cv2.connectedComponentsWithStats(((d <= thr) & (keep > 0)).astype(np.uint8), connectivity=4); keep[np.isin(lb, [i for i in range(1, n) if st[i, 4] >= (gaps if st[i, 1] < .6 * len(im) else 60)])] = 0
    for _ in range(3): keep[(cv2.erode(keep, np.ones((3, 3), np.uint8)) == 0) & (im.min(2) > 120)] = 0      # (its pale soft rim, in to the ink)
    k, lb, st, _ = cv2.connectedComponentsWithStats(keep); keep = lb == 1 + int(np.argmax(st[1:, 4]))
    return np.dstack([im, keep.astype(np.uint8) * 255])


def box(c): ys, xs = np.where(c[..., 3] > 0); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def small(c, w, h):
    a = c[..., 3:].astype(np.float32) / 255; p = cv2.resize(c[..., :3] * a, (w, h), interpolation=cv2.INTER_AREA); q = cv2.resize(a[..., 0], (w, h), interpolation=cv2.INTER_AREA)
    return np.dstack([np.clip(p / np.maximum(q, 1e-3)[..., None], 0, 255), q * 255]).round().astype(np.uint8)


DYE = {'spring': None, 'fall': (5, 1.75, .84), 'summer': (102, .95, 1.0)}      # (hue, how strong, how light)


def dye(c, d):
    if not d: return c
    h = cv2.cvtColor(c[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); k = np.clip((h[..., 1] - 28) / 50, 0, 1); h[..., 0] = d[0]      # (the white lace stays white)
    h[..., 1] = np.clip(h[..., 1] * (1 + (d[1] - 1) * k), 0, 255); h[..., 2] = np.clip(h[..., 2] * (1 + (d[2] - 1) * k), 0, 255)
    return np.dstack([cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2BGR), c[..., 3]])


def no_hose(c):
    """the burner's gas hose, which was cut off in the picture and led nowhere (the user, Jan 1): what's right of the frame's right leg, under the pot's handle"""
    h, w = c.shape[:2]; c = c.copy(); x = round(w * .808); y0, y1 = round(h * .735), round(h * .88); c[y0:y1, x:] = 0
    c[y0:y1, x - max(2, w // 130):x][c[y0:y1, x - max(2, w // 130):x, 3] > 0] = (26, 18, 20, 255); return box(c)


def tables():
    S = {}; t = box(cut(cv2.imread(ART + 'long table.png'))); h, w = t.shape[:2]; lace = int(h * .41); top = int(h * .068)
    # (the picture's cloth hangs too low for a judge's waist: its folds are upright, so they're shortened, and its top made deeper, for things to stand on)
    for s, d in DYE.items(): q = dye(t, d); S['table ' + s] = np.vstack([small(q[:top], 1290, 78), small(q[top:lace], 1290, 122), small(q[lace:], 1290, 104)])
    r = box(cut(cv2.imread(ART + 'round table.png'), 5)); S['round table'] = small(r, 330, round(330 * r.shape[0] / r.shape[1]))
    p = box(cut(cv2.imread(ART + 'score paddle.png'))); S['paddle'] = small(p, round(260 * p.shape[1] / p.shape[0]), 260)
    c = box(cut(cv2.imread(ART + 'crab burner.png'), 14, 1500)); c = no_hose(c); S['crab burner'] = small(c, round(330 * c.shape[1] / c.shape[0]), 330)
    W = 1400; x = y = row = 0; P = []; out = {}
    for n, s in sorted(S.items(), key=lambda q: (-q[1].shape[1] // 1000, -q[1].shape[0])):
        h, w = s.shape[:2]
        if x + w + 2 > W: x, y, row = 0, y + row, 0
        P.append((s, x + 1, y + 1)); out[n] = [x + 1, y + 1, w, h]; x += w + 2; row = max(row, h + 2)
    A = np.zeros((y + row, W, 4), np.uint8)
    for s, x, y in P: A[y:y + s.shape[0], x:x + s.shape[1]] = s
    cv2.imwrite(SP + 'fair_things.webp', A, [cv2.IMWRITE_WEBP_QUALITY, 92])
    open(os.path.join(CHECK or ROOT + '/js/data', 'fairart.js'), 'w', encoding='utf8', newline='\n').write('/* made by tools/build_fair.py */\nconst FAIR_ART=' + json.dumps(out) + ';\n')
    print(A.shape, out)


for a in want: globals()[a]()
