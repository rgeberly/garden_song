"""Does a map's walls and props work together? Run by scene_maps.py's `wired` on every --check and --write; a place with
anything flagged isn't written (the user, Dec 18: a flag is fixed, never passed over).

  on a thing      a spot she can walk to that's on something painted (a roof, a wall, a canopy, water) with no prop there
                  standing in front of her to hide her
  over a thing    a spot where her body would be drawn over something that's nearer than she is and isn't a prop
  wrong side      a spot behind a thing's footprint where she'd be drawn in front of it, or the other way about
All in the painting's px. She's sorted, and stopped by walls, by the same point; her feet are drawn 3 world px lower."""
import cv2
import numpy as np
from livewire import Cut

# how tall she is there (px) by how far down the painting, as the game's PLACE_DEPTH has it, and where her feet are drawn
SIZE = {'town': lambda y: 294 * (0.63 + 0.34 * y / 3072),
        'square': lambda y: 294 * (0.63 + 0.34 * y / 3072),
        'mountain': lambda y: 220 * (0.38 + 0.62 * min(1, max(0, (y / 3.187 - 240) / 1206))),
        'backlane': lambda y: 224 * (0.9 + 0.4 * y / 2268),
        'swamp': lambda y: 224 * (0.8 + 0.3 * y / 2268),
        'cove': lambda y: 224 * (0.8 + 0.3 * y / 2268), 'bayside': lambda y: 224 * (0.96 + 0.29 * y / 2268),
        'den': lambda y: 331 * (0.85 + 0.35 * y / 4608)}
SIZE['orchard'] = lambda y: 69 * 3072 / 864 * (0.92 + 0.08 * y / 3072)
FEET = {'orchard': 11, 'town': 13, 'square': 13, 'mountain': 10, 'backlane': 10, 'swamp': 10, 'den': 14, 'cove': 10, 'bayside': 10}
# (the dungeons': their paintings are 4032, 3072 or 2592 px wide)
import dungeon_places as DP
for _k, (_n, _f, _p, (_w, _h), (_a, _b), _c) in DP.PLACES.items():
    _pw = 4032 if _w > _h else 3072 if _w == _h else 2592; _ph = _pw * _h / _w
    SIZE[_k] = (lambda s, a, b, H: lambda y: s * (a + (b - a) * min(1, max(0, y / H))))(69 * _pw / _w, _a, _b, _ph); FEET[_k] = round(3 * _pw / _w)
SIZE['cabin'] = lambda y: 69 * 5.12 * (1.01 + 0.77 * min(1, max(0, y / 3072))); FEET['cabin'] = 15      # (Gerald's house: PLACE_DEPTH.cabin)
for _k, _z in dict(gingerhome=1.2, dochome=1.16, kenhome=1.15, kenup=1.1, lilhome=1.1, philhome=1.2, oldpaper=1.16, rubyroom=1, chasonup=1.1, capnup=1.1, philup=1.1, shack=1.1).items(): SIZE[_k] = (lambda q: lambda y: 69 * 5.12 * (0.88 + 0.67 * min(1, max(0, y / 3072))) * q)(_z); FEET[_k] = 15      # (the homes: Gerald's floor; the same shares of his size in js/146-homes.js's HOMES, size)
STEP = 4        # (spots this far apart are tried)
FOLK = 1.12     # (the tallest of the townsfolk against her)


def bodies(c, key, shape, half=0.2, tall=FOLK):
    """how much of a Cut a body standing at each spot would overlap: a grid of spots STEP apart"""
    H, W = shape; hm, wm = c.m.shape; I = cv2.integral(c.m.astype(np.uint8)); out = np.zeros(((H + STEP - 1) // STEP, (W + STEP - 1) // STEP), np.int32); xs = np.arange(0, W, STEP)
    for i in range(max(0, (c.y - FEET[key]) // STEP), len(out)):
        y = i * STEP; h = SIZE[key](y) * tall; w = int(h * half)
        if y - h > c.y + hm: break
        a, b = np.clip(xs - w - c.x, 0, wm), np.clip(xs + w - c.x, 0, wm); u, v = int(np.clip(y - h - c.y, 0, hm)), int(np.clip(y + FEET[key] - c.y, 0, hm))
        out[i] = I[v, b] - I[u, b] - I[v, a] + I[u, a]
    return out


def needed(L, walk, key):
    """the props she could ever be behind, by more than a few px (the user, Dec 18: no effort on what she can't reach)"""
    w = walk[::STEP, ::STEP]; Y = np.arange(0, walk.shape[0], STEP)[:, None]
    return [i for i, (n, f, m) in enumerate(L) if m.m.any() and (w & (Y < f) & (bodies(m, key, walk.shape, 0.17) > 60)).any()]


def spots(hit, what, n):
    """a few of the spots that are wrong, gathered into patches"""
    k, lab, st, c = cv2.connectedComponentsWithStats(hit.astype(np.uint8), connectivity=8)
    return ['%s: %s, round (%d, %d), %d spots' % (what, n, c[i][0] * STEP, c[i][1] * STEP, st[i, 4]) for i in range(1, k) if st[i, 4] > 1][:4]


def check(L, keep, walk, base, back, key):
    H, W = walk.shape; w = walk[::STEP, ::STEP]; ys, xs = np.arange(0, H, STEP), np.arange(0, W, STEP); Y = ys[:, None] + np.zeros((1, len(xs)), int); bad = []
    props = [L[i] for i in keep]; front = np.zeros((H, W), np.float32)                  # (the nearest prop's foot at each px)
    for n, f, m in props: v = front[m.box]; v[m.m] = np.maximum(v[m.m], f)
    B = []
    for n, (f, pg) in back.items(): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pg, np.int32)], 1); B.append((n, f, Cut(m)))
    # on a thing: at her feet, and where she's sorted
    for n, f, m in L + B:
        full = m.full((H, W))
        for dy in (0, FEET[key]):
            at = np.clip(ys + dy, 0, H - 1); on = full[at][:, ::STEP] & w & (front[at][:, ::STEP] <= Y)
            if n in base and on.any(): on &= ~below(base[n], xs, Y, H, W)                 # (in front of its footprint: the thing leans or hangs over her: fine)
            bad += spots(on, 'on it', n)
    # over a thing: one that isn't a prop, whose foot's lower than hers
    for n, f, m in [p for i, p in enumerate(L) if i not in keep] + [p for p in B if p[1] > 0]:       # (a foot of 0: flat, water: never in her way, only not to be stood on)
        b = base.get(n) or dict(back).get(n, (0, None))[1]; o = w & (bodies(Cut(m.m & (front[m.box] <= f), m.x, m.y), key, (H, W), 0.16, 1) > 25)
        if b is not None: o &= ~below(b, xs, Y, H, W)
        bad += spots(o, 'over it', n)
    # the wrong side of it (a slanted thing in pieces: she's wider than a piece, so a little off at their ends is unavoidable)
    for n, f, m in props:
        b = base.get(n.rsplit('.', 1)[0] if n.rsplit('.', 1)[-1].isdigit() else n)
        if b is None: continue
        r = raster(b, H, W); c0, c1 = m.x, m.x + m.m.shape[1] - 1; bx = np.nonzero(r.any(0))[0]; lo, hi = max(bx.min(), min(c0, bx.max())), min(bx.max(), max(c1, bx.min()))
        lo, hi = (lo + min(5, (hi - lo) // 2), hi - min(5, (hi - lo) // 2)) if hi > lo else (lo, lo); cx = np.clip(xs, lo, hi); slack = 16 if n.rsplit('.', 1)[-1].isdigit() else 5; top = r.argmax(0)[cx]; bot = r.shape[0] - 1 - r[::-1].argmax(0)[cx]; o = w & (bodies(m, key, (H, W), 0.16, 1) > 25)
        bad += spots(o & (Y < top) & (Y >= f + slack), 'behind it but drawn in front', n) + spots(o & (Y > bot) & (Y < f - slack), 'in front of it but drawn behind', n)
    return bad


def raster(b, H, W):
    m = np.zeros((H + 400, W), np.uint8)            # (a footprint can run on below the painting)
    if isinstance(b, dict): x, y, rx, ry = b['e']; cv2.ellipse(m, (int(x), int(y)), (int(rx), int(ry)), 0, 0, 360, 1, -1)
    else: cv2.fillPoly(m, [np.round(np.array(b)).astype(np.int32)], 1)
    return m > 0


def below(b, xs, Y, H, W):
    r = raster(b, H, W); bx = np.nonzero(r.any(0))[0]; cx = np.clip(xs, bx.min(), bx.max()); bot = r.shape[0] - 1 - r[::-1].argmax(0)[cx]; return Y > bot[None]
