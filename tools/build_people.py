#!/usr/bin/env python3
"""Townsfolk walking about town: python tools/build_people.py

From the art folder's people/<Folder>/ (FOLK below), each person's AutoSprite sheets (256 px
cells, 25 frames): <...>iso_idle_<dir>.png and <...>iso_walk_<dir>.png for all eight
directions (down, up, left, right, northeast, northwest, southeast, southwest; none mirrored),
into
  assets/sprites/folk_<id>.webp   every other frame of each, packed trimmed (a walk cut to one stride, about 12 frames: one_stride)
  assets/sprites/portrait_<id>.png             their portrait (people/<Folder>/<x> portrait.png)
  assets/sprites/portrait_<id>-standing.png    head and shoulders from their standing picture
  assets/sprites/portrait_<id>-<expression>.png    their other faces (expressions: "portrait sad.png" beside it)
  js/data/folk.js                 FOLK_ART and FOLK_FACES
They're drawn like Kaitlyn (sheet px are device px): each one's standing figure (idle facing
down, first frame) is FIG_H x their height against hers (TALL) px tall. Each frame keeps its
place against the others, around the middle of the direction's frames (the median of their
centroids) and the ground, found like build_kaitlyn.py's: standing, under the feet; walking,
from how tall they stand walking against standing in the side views, so they don't hop when
they start or stop. A frame is [x,y,w,h,ox,oy]: its place in the sheet, and its top left from
the point on the ground under the middle of them."""
import os, re, glob, json
import sys
import cv2, numpy as np
import outline
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ARGV, sys.argv = sys.argv, sys.argv[:1]
import build_art as B

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = r'C:\kaitlyns-garden-song-art\people'
OUT_SPR = os.path.join(ROOT, 'assets', 'sprites')
OUT_JS = os.path.join(ROOT, 'js', 'data', 'folk.js')

# id: (folder, height against Kaitlyn's)
FOLK = {
    'lil': ('Lil Raisin', 0.98),
    'chason': ('Chason Huge', 1.08),
    "cap'n": ("Cap'n Dolph", 1.06),
    'doc': ('Doc McSleepy', 1.12),             # (Doctor Mick Sleepy; his folder keeps its old name; redrawn Dec 12)
    'phil': ('Phillip Stein', 1.10),           # (the bartender, after Gus)
    'scooter': ('Scooter Pluckett', 1.08),     # (Scooter Jangles Pluckett, the busker, after Milo)
    'colette': ('Sister Colette', 1.00),       # (the nun; crafting moved to her from Lil's)
    'ginger': ('Ginger Vedder', 0.99),         # (the music shop, after Rosa; Dec 18)
    'gerald': ('Gerald Baker', 1.09),          # (Old Pete's new look; Dec 18)
    'ruby': ('Ruby Sephora', 1.02),            # (the beach boutique; Dec 18)
    'panama': ('Panama', 1.06),                # (the drifter; Dec 21, a first try in AutoSprite; not placed in the game yet)
    'dracula': ('Dracula', 1.14),              # (about town, once he's staying; Dec 21; in a fight: build_specials.py)
}
# moves some have besides idle and walk: id: {kind in the game: the AutoSprite move's name}
# (Chason's high-stepping run, for his morning run: iso_custom_high_steps_<dir>)
EXTRA = {'chason': {'run': 'high_steps'}}
# their winter clothes (Dec 29, the user's yes to each design): standing and walking, all eight ways, from their folder's winter/ (idle_<dir>.png, walk_<dir>.png:
# AutoSprite's packs, every frame, eight across); in the game a person of their own, '<id>w' (js/130-winter-clothes.js swaps them in out of doors). TALLER: how much
# a winter hat adds to them, so that they themselves are as tall as ever.
WINTER = ['doc', 'chason', "cap'n", 'phil', 'lil', 'scooter', 'colette', 'ginger', 'gerald', 'ruby', 'panama']
TALLER = {}
FOLK.update({p + 'w': (FOLK[p][0] + '/winter', FOLK[p][1]) for p in WINTER})
# the funeral's (the opening): each holding a black umbrella, standing and walking, in their darker clothes, from sheets named
# iso_custom_umbrella_idle_<dir> and iso_custom_umbrella_walk_<dir>: only the few directions the scene needs (tools/perchance-prompts.md);
# the game turns to the nearest one there is (folkFrame: 33-folk.js). UMB_SCALE: a person drawn smaller in those sheets (1: the same)
UMB_TOP = 0.86                # how much of an umbrella picture's height is the person
UMBRELLA, UMB_SCALE = {'umbidle': 'umbrella_idle', 'umbwalk': 'umbrella_walk'}, {}
UMB_ALL = {'colette'}         # whose are built all eight ways, from their folder's 'umbrella (all directions)': Sister Colette carries hers about every day (Dec 24)
FIG_H = 165                  # Kaitlyn's standing figure in her sheet (build_kaitlyn.py)
PORTRAIT_H = 468             # half as tall again as Kaitlyn's portrait (312 until Dec 22: a TV stretched them)
CELL, ALPHA, PAD, STEP = 256, 20, 2, 2
DIRS = ['up', 'northeast', 'east', 'southeast', 'down', 'southwest', 'west', 'northwest']   # G.player.dir 0-7
FILE_DIR = ['up', 'northeast', 'right', 'southeast', 'down', 'southwest', 'left', 'northwest']
SHEET_W = 1024
WEBP_Q = 80


def sheet_of(folder, kind, d):
    # (AutoSprite's names: iso_walk_down.png, iso_walk_down-v1.png, or a custom move such as
    # iso_custom_walk1_down-trimmed.png; a browser's copy, "... (1).png", only if it's all there is)
    pat = re.compile(r'.*iso_(custom_)?%s\d*_%s(-v\d+)?(-trimmed)?( \(\d+\))?\.png$' % (kind, d), re.I)
    winter = folder.replace('\\', '/').endswith('/winter')
    if winter: pat = re.compile(r'%s_%s\.png$' % (kind, d))
    # (the newest, when an older version sits beside it: Chason's sheets next to Jason's)
    L = sorted((f for f in os.listdir(folder) if pat.match(f)), key=lambda f: (' (' in f, -os.path.getmtime(os.path.join(folder, f))))
    if not L:
        raise SystemExit('missing %s %s in %s' % (kind, d, folder))
    im = cv2.imread(os.path.join(folder, L[0]), cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
    # five frames across: 256 px cells, or bigger ones (Chason's idle facing down: 512) made 256
    cell = 256 if winter else im.shape[1] // 5              # (AutoSprite's packs: 256 px cells, six to eight across)
    out = []
    for r in range(im.shape[0] // cell):
        for k in range(im.shape[1] // cell):
            c = im[r * cell:(r + 1) * cell, k * cell:(k + 1) * cell]
            if cell != CELL: c = cv2.resize(c, (CELL, CELL), interpolation=cv2.INTER_AREA)
            c = grey_cut(unframed(c))
            if kind == 'umbrella_idle' and d == 'up' and 'Colette' in folder: c = gaps_shut_in(c)
            if 'umbrella (all' in folder: c = just_them(c)
            if (c[:, :, 3] > ALPHA).sum() > 200:
                out.append(c)
    return out


def just_them(c):
    """the person and the umbrella only: AutoSprite left a black shape floating beside Sister Colette as she walks left and right"""
    a = (c[:, :, 3] > ALPHA).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(a, np.ones((3, 3), np.uint8)))
    if n > 2: c = c.copy(); c[lab != 1 + int(st[1:, 4].argmax())] = 0
    return c


def gaps_shut_in(c):
    """Sister Colette from behind under her umbrella: the grey AutoSprite left between her sleeves and her dress as they blow (her hem's silver trim, in the middle, stays)"""
    p = c[..., :3].astype(int); v = p.mean(2); n, lab, st, mid = cv2.connectedComponentsWithStats(((np.ptp(p, axis=2) < 14) & (v > 108) & (v < 200) & (c[..., 3] > 200)).astype(np.uint8), connectivity=4)
    gone = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 10 and not 110 < mid[i][0] < 150 and mid[i][1] > 110]); ring = (cv2.dilate(gone.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (v > 60)
    c = c.copy(); c[gone | ring, 3] = 0; return c


def unframed(c, most=12):
    """a cell left with a black frame round its grey (Ginger's, Gerald's and Ruby's: AutoSprite's video edges): the frame made grey"""
    if (c[..., 3] > 200).mean() < 0.95: return c
    g = c[..., :3].max(axis=2); bg = np.median(c[14:30, 14:-14, :3].reshape(-1, 3), axis=0)
    if bg.min() < 90: return c
    c = c.copy(); lines = [lambda i: (slice(i, i + 1), slice(None)), lambda i: (slice(-i - 1, None if i == 0 else -i), slice(None)), lambda i: (slice(None), slice(i, i + 1)), lambda i: (slice(None), slice(-i - 1, None if i == 0 else -i))]
    for at in lines:
        last = max([i for i in range(most) if (g[at(i)] < bg.min() - 25).mean() > 0.5], default=-1)
        for i in range(last + 3 if last >= 0 else 0): c[at(i)][..., :3] = bg          # (and two more: its soft edge)
    return c


def grey_cut(c, least=150):
    """a frame left on AutoSprite's plain grey (when its background removal didn't take: Chason
    walking down) cut out: the grey from the edge in, grey caught between legs and arms, and a
    fringe of it (patches of at least `least` px); a frame that's already see-through round its edge is left as it is"""
    e = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    if (e[:, 3] > 200).mean() < 0.9: return c
    col = e[:, :3].astype(np.float32); bgc = np.median(col, axis=0)
    if np.abs(col - bgc).max(axis=1).mean() > 12 or bgc.min() < 90: return c       # (not a plain background)
    out = B.remove_edge_colour(c.copy(), tol=18, flat=True)
    px = c[..., :3].astype(np.float32)
    near = ((np.abs(px - bgc).max(axis=2) < 12) & (out[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    for i in range(1, n):
        if st[i, 4] >= least: out[lab == i, 3] = 0           # (big: grey lettering on an apron stays)
    # (and small gaps of exactly that grey, between an arm and the body)
    same = ((np.abs(px - bgc).max(axis=2) < 8) & (out[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(same, connectivity=4)
    for i in range(1, n):
        if st[i, 4] >= 10 and st[i, 1] > 60: out[lab == i, 3] = 0            # (below the head: grey hair stays)
    # (Dec 23: the shaded half of Ginger's green shirt is as light as the grey and was eaten into holes: green cloth is never the background's.
    # And grey a little lighter or darker in a gap, by a sleeve or between two legs, goes too; not on Chason's paler grey, his apron's lettering)
    if bgc.max() < 145:
        v = px.mean(2); plain = ((np.ptp(px, axis=2) < 15) & (np.abs(v - bgc.mean()) < 24) & (out[..., 3] > 0)).astype(np.uint8); plain[:62] = 0
        n, lab, st, _ = cv2.connectedComponentsWithStats(plain, connectivity=4)
        for i in range(1, n):
            if st[i, 4] >= 7 and np.abs(v[lab == i] - bgc.mean()).mean() < 15: out[lab == i, 3] = 0
    clear = (out[..., 3] == 0).astype(np.uint8)
    ring = cv2.dilate(clear, np.ones((3, 3), np.uint8)).astype(bool) & (out[..., 3] > 0)
    out[ring & (np.abs(px - bgc).max(axis=2) < 26), 3] = 0
    cloth = cv2.morphologyEx(((px[..., 1] - np.maximum(px[..., 0], px[..., 2]) > 5) & (px[..., 1] > 70)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(cloth, connectivity=4); back = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 30]) & (c[..., 3] > 200) & (out[..., 3] < 255)
    out[cv2.morphologyEx(back.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0, 3] = 255
    return out


def rows_of(f):
    return np.where((f[:, :, 3] > ALPHA).any(1))[0]


def measure(fr):
    tops = [rows_of(f)[0] for f in fr]
    bots = [rows_of(f)[-1] for f in fr]
    cs = [np.nonzero(f[:, :, 3] > ALPHA)[1].mean() for f in fr]
    return dict(top=float(np.median(tops)), bot=float(np.median(bots)), botmax=float(max(bots)), mid=float(np.median(cs)))


# a walk whose strides one_stride can't count by itself: {(id, AutoSprite's direction): (first frame, frames)}
STRIDE_AT = {('duffel', 'southwest'): (1, 12), ('colettew', 'up'): (0, 42), ('colettew', 'northeast'): (0, 42), ('colettew', 'northwest'): (0, 42)}


def steps_in(fr):
    """how many steps a side-on walk takes: the times its feet are far apart, going round"""
    s = []
    for f in fr:
        ys, xs = np.where(f[..., 3] > ALPHA); z = xs[ys > ys.min() + (ys.max() - ys.min()) * 0.8]; s.append(float(z.max() - z.min()) if len(z) else 0.)
    s = np.array(s); u = s > (np.percentile(s, 10) + np.percentile(s, 90)) / 2; return sum(1 for i in range(len(u)) if u[i] and not u[i - 1])


def one_stride(fr, at=None, side=False):
    """a walk sheet cut to one whole stride (two steps). AutoSprite's sheets hold one stride in some directions and two in
    others, and the game plays a row as one stride, so those with two had their feet going twice as fast (the user, Dec 19).
    Two strides show as the pose coming back about halfway through; of the places to cut, the one where the end runs most
    smoothly into the start. A row of one stride only loses a last frame that repeats its first."""
    if at: return fr[at[0]:at[0] + at[1]]
    L = []
    for f in fr:
        a = f[..., 3] > ALPHA; ys = np.where(a.any(1))[0]; y = int(ys[0] + (ys[-1] - ys[0]) * 0.62)
        g = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; g[~a] = 0.5
        L.append(cv2.resize(np.dstack([g, a.astype(np.float32)])[y:ys[-1] + 6], (48, 24), interpolation=cv2.INTER_AREA).ravel())
    n = len(L); apart = lambda i, j: float(np.sqrt(((L[i] - L[j]) ** 2).mean()))
    d = [np.mean([apart(i, i + k) for i in range(n - k)]) for k in range(n)]; usual = np.median(d[2:]); step = d[1]
    two = [k for k in range(int(n * 0.36), int(n * 0.6)) if n >= 18 and d[k] < d[k - 1] and d[k] <= d[k + 1] and d[k] < 0.52 * usual]
    if two:
        p = min(two, key=lambda k: d[k]); a, q = min(((i, p + e) for e in (0, 1) for i in range(n - p - e)), key=lambda o: apart(o[0], o[0] + o[1]))
        if not side or steps_in(fr[a:a + q]) != 1: return fr[a:a + q]          # (side on, one step is no stride: two alike steps had been cut to one, feet going twice as fast and changing legs with a jump. Dec 30)
    return fr[:-1] if apart(0, n - 1) < 0.6 * step else fr


def white_cut(a, cut_low=True):
    """a picture on white, cut out: GrabCut, started from the white flood's guess (white that
    reaches the edge is probably background, the rest probably the picture; the very edge
    is background), so soft white clothes against the white aren't flooded away. cut_low
    False: a portrait cut off at the bottom, whose clothes run into the bottom edge (and the
    sides low down) - there the edge is the picture's"""
    if a.shape[2] == 4:
        al = a[..., 3:4] / 255.
        a = (a[..., :3] * al + 255 * (1 - al)).astype(np.uint8)
    h, w = a.shape[:2]
    flood = B.remove_white(cv2.cvtColor(a, cv2.COLOR_BGR2BGRA), 0, pixel=True)[..., 3] < 128
    mask = np.where(flood, cv2.GC_PR_BGD, cv2.GC_PR_FGD).astype(np.uint8)
    c = a.astype(np.int16); white = (c.min(2) > 240) & (c.max(2) - c.min(2) < 12)
    edge = np.zeros((h, w), bool); edge[:3] = True; edge[:, :3] = True; edge[:, -3:] = True; edge[-3:] = True
    if not cut_low:
        edge[int(h * 0.55):] = False; edge[:3] = True; edge[:int(h * 0.55), :3] = True; edge[:int(h * 0.55), -3:] = True
    mask[edge & white] = cv2.GC_BGD
    bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
    cv2.grabCut(a, mask, None, bgd, fgd, 5, cv2.GC_INIT_WITH_MASK)
    fg = np.isin(mask, [1, 3]).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1: fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    al = cv2.GaussianBlur(fg * 255, (3, 3), 0)
    return np.dstack([a, al]).astype(np.uint8)


# a standing picture whose own pale parts are near its grey background (Dracula's skin and cravat, Sister Colette's collar, Ginger's
# shirt, Panama's teeth), which the cut-out ate holes into: there only patches as flat as the background itself are cleared (how far
# from it their middle pixel may be; the real gaps measure 2 to 5, skin and cloth 7 and up) (Dec 21)
STAND_FLAT = {'dracula': 5.5, 'panama': 5.5, 'colette': 5.5, 'ginger': 6, 'doc': 5.5}      # (Doc's coat pocket)
# ...and background left showing between locks of hair, darker than the rule looks for (in the hair's shade), cleared from points: shares of the picture
STAND_GAPS = {'lil': [(0.6133, 0.1455), (0.6211, 0.1748), (0.6230, 0.1797), (0.4648, 0.2041), (0.4375, 0.2070), (0.5400, 0.2227), (0.5332, 0.2246), (0.6035, 0.2539)],
    'ginger': [(0.4482, 0.0615), (0.5752, 0.0967), (0.5879, 0.1289), (0.4121, 0.1367), (0.4082, 0.1533), (0.5986, 0.1572), (0.4092, 0.1699), (0.5957, 0.1689), (0.6006, 0.1924), (0.5947, 0.2021)],
    'scooter': [(0.5449, 0.0693), (0.5537, 0.1221), (0.4258, 0.1572), (0.5508, 0.1582), (0.4297, 0.1719), (0.5469, 0.1670)],
    'doc': [(0.4229, 0.1289), (0.4238, 0.1543), (0.4297, 0.1719), (0.5703, 0.1709), (0.4268, 0.1826)],
    'ruby': [(0.5615, 0.0840), (0.4346, 0.1309), (0.5850, 0.1641), (0.4316, 0.1836), (0.5967, 0.2207), (0.6162, 0.3105)],
    'dracula': [(0.5869, 0.1191), (0.3555, 0.2354), (0.4443, 0.0537)]}       # (look B's standing picture, Dec 22)


def plain_cut(a, flat=None, gaps=(), tol=34):
    """a standing picture cut out: on white, white_cut; on a plain colour (grey, as Kaitlyn's
    was made), that colour from the edge in (build_art's remove_edge_colour), and patches of
    it caught between an arm and the body (flat, gaps: STAND_FLAT, STAND_GAPS)"""
    if a.shape[2] == 3: a = cv2.cvtColor(a, cv2.COLOR_BGR2BGRA)
    c = a[..., :3].astype(np.float32)
    bgc = np.median(np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]), axis=0)
    if bgc.min() > 225: return white_cut(a)
    out = B.remove_edge_colour(a, tol=16)
    # patches of it caught inside (between curls of hair: small ones too), then a fringe of it
    # left against what's been cleared; tight enough to keep a grey camo cap whole
    near = ((np.abs(c - bgc).max(axis=2) < 14) & (out[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    for i in range(1, n):
        if st[i, 4] >= 12 and (flat is None or np.median(np.abs(c - bgc).max(axis=2)[lab == i]) <= flat): out[lab == i, 3] = 0
    if gaps:
        grey = ((np.abs(c - bgc).max(axis=2) < tol) & (c.max(axis=2) - c.min(axis=2) < 26) & (out[..., 3] > 0)).astype(np.uint8)
        n, lab = cv2.connectedComponents(grey, connectivity=4); h, w = grey.shape
        for u, v in gaps:
            i = lab[int(v * h), int(u * w)]
            if i and (lab == i).sum() < 0.004 * h * w: out[lab == i, 3] = 0
    clear = (out[..., 3] == 0).astype(np.uint8)
    ring = cv2.dilate(clear, np.ones((3, 3), np.uint8)).astype(bool) & (out[..., 3] > 0)
    out[ring & (np.abs(c - bgc).max(axis=2) < 24), 3] = 0
    return out


def portrait_cut(a):
    """a portrait cut off at the bottom: GrabCut in a box round the whole picture, padded
    with white at the top and sides and with its bottom rows run on below it, so the clothes
    running into the bottom edge stay"""
    if a.shape[2] == 4:
        al = a[..., 3:4] / 255.
        a = (a[..., :3] * al + 255 * (1 - al)).astype(np.uint8)
    h, w = a.shape[:2]; p = int(max(h, w) * 0.06)
    big = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_CONSTANT, value=(255, 255, 255))
    big[p + h:, p:p + w] = a[-1:]
    mask = np.zeros(big.shape[:2], np.uint8); bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
    cv2.grabCut(big, mask, (p // 2, p // 2, w + p, h + p + p // 2), bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
    fg = np.isin(mask, [1, 3]).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1: fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    al = cv2.GaussianBlur(fg[p:p + h, p:p + w] * 255, (3, 3), 0)
    return np.dstack([a, al]).astype(np.uint8)


# white showing through a gap in someone's other faces (by an arm, her neck, between locks of hair), as points: shares of the picture
MOOD_GAPS = {'dracula-eureka': [(0.3004, 0.1266), (0.7056, 0.1728), (0.7459, 0.2759), (0.2079, 0.2931), (0.7571, 0.3255), (0.1629, 0.3863), (0.7512, 0.4247), (0.7631, 0.4577), (0.1167, 0.4934), (0.0592, 0.5059), (0.7816, 0.5238), (0.8331, 0.5304), (0.9019, 0.613), (0.884, 0.6481), (0.9151, 0.7201)], 'lil-eureka': [(0.6977, 0.1476), (0.7687, 0.2133), (0.7787, 0.2545), (0.8179, 0.3089), (0.855, 0.3719), (0.2439, 0.3752), (0.8318, 0.3726), (0.8417, 0.4131), (0.2386, 0.4356), (0.849, 0.4257), (0.8835, 0.4482), (0.2425, 0.4735), (0.8616, 0.4874), (0.8723, 0.496), (0.2551, 0.4954), (0.9035, 0.5133), (0.2498, 0.5226), (0.3328, 0.5246), (0.36, 0.5843), (0.3368, 0.5703), (0.2565, 0.6679), (0.9061, 0.6095), (0.3859, 0.6228), (0.8915, 0.6287), (0.3354, 0.638), (0.3918, 0.6646), (0.2744, 0.6566), (0.8683, 0.6692), (0.2837, 0.6752), (0.3235, 0.6798), (0.8889, 0.6845), (0.9041, 0.7024), (0.8796, 0.79)], 'bella-eureka': [(0.2396, 0.6522)],      # (the eureka faces, Dec 25)
    'chason-talking': [(.2, .985), (.79, .985), (.17, .99)], 'lil-flustered': [(.357, .633), (.916, .542), (.911, .6), (.892, .741), (.892, .446), (.245, .505), (.242, .422), (.816, .281), (.847, .345)],
    'lil-friendly': [(.356, .617), (.866, .345), (.93, .561), (.333, .67), (.394, .636)],
    'lil-furious': [(.338, .688), (.231, .437), (.385, .674), (.295, .636)], 'lil-sad': [(.29, .692), (.33, .612)],
    'chason-pumped': [(0, .999), (.824, .999)], 'phil-shaking-drink': [(.44, .486), (.244, .585), (.228, .999)],
    'doc-anxious': [(.243, .536)], 'doc-grin': [(.276, .268), (.758, .271)], 'doc-contemplating': [(.229, .254), (.738, .346)], 'doc-sad': [(.228, .273)],
    'ruby-happy': [(.769, .387), (.802, .486), (.286, .418), (.268, .564), (.81, .568)], 'ruby-sad': [(.762, .408), (.287, .361)],
    'scooter-singing': [(.937, .52), (.527, .08), (.188, .205)], 'scooter-sad': [(.736, .221), (.255, .241), (.761, .571)], 'ginger-sad': [(.79, .419)], 'ginger-surprised': [(.804, .4), (.218, .429)],
    'ginger-blush': [(.812, .621), (.794, .488), (.768, .394), (.215, .566), (.733, .28), (.192, .54), (.2134, .4517), (.2417, .3273), (.2759, .2192)],
    # (Dec 21)
    'lil-batting-eyelashes': [(0.3530, 0.6382), (0.2026, 0.4741), (0.2192, 0.5571), (0.1929, 0.5396), (0.2368, 0.5581), (0.2085, 0.3989), (0.3062, 0.6313), (0.3032, 0.5679), (0.2485, 0.5972), (0.8521, 0.3091), (0.7886, 0.2144), (0.8794, 0.3853), (0.9126, 0.4028), (0.9185, 0.4653), (0.9058, 0.5151), (0.9272, 0.5356), (0.9126, 0.5894), (0.8843, 0.6294), (0.9048, 0.6880), (0.9194, 0.7231)],
    'doc-bashful': [(0.2563, 0.2817), (0.7544, 0.3003), (0.2280, 0.4136), (0.7778, 0.4146)], 'chason-just-do-it': [(0.7271, 0.8423), (0.2397, 0.8442)],
    'ruby-blush': [(0.2456, 0.3247), (0.2388, 0.3804), (0.7837, 0.4409), (0.2349, 0.4917), (0.8198, 0.5435), (0.2300, 0.5503), (0.8218, 0.6157), (0.2241, 0.5962), (0.1987, 0.6392), (0.8921, 0.7720)],
    # (Dracula's look B, Dec 22: white caught between his black curls, which the hair rule doesn't see as hair; found by its ring being nearly all black)
    'dracula': [(0.6855, 0.2197), (0.6719, 0.2100), (0.2627, 0.2314), (0.2383, 0.3203), (0.6533, 0.3555), (0.1768, 0.3652), (0.6924, 0.4092), (0.1055, 0.4492), (0.0996, 0.4170), (0.6836, 0.4346), (0.7666, 0.5410), (0.7939, 0.5234), (0.0479, 0.5869), (0.8545, 0.5967), (0.8809, 0.6318), (0.0322, 0.6631), (0.8760, 0.6719), (0.0000, 0.7949), (0.9482, 0.8252), (0.0166, 0.8506), (0.0459, 0.8682), (0.0000, 0.9834)],
    'dracula-grin': [(0.6826, 0.0674), (0.2998, 0.1143), (0.2373, 0.1787), (0.2520, 0.1943), (0.7432, 0.2529), (0.1836, 0.2773), (0.7275, 0.2871), (0.2012, 0.3018), (0.7227, 0.3018), (0.7354, 0.3926), (0.7070, 0.3662), (0.0986, 0.3867), (0.6982, 0.3984), (0.7109, 0.4180), (0.0381, 0.4609), (0.1084, 0.4688), (0.7949, 0.4834), (0.7422, 0.4941), (0.0557, 0.5361), (0.8418, 0.6143), (0.8838, 0.5977), (0.8535, 0.6436), (0.8994, 0.6787), (0.8691, 0.6875), (0.9990, 0.8848)],
    'dracula-offended': [(0.3232, 0.1289), (0.7314, 0.2246), (0.2441, 0.2471), (0.2861, 0.2148), (0.7129, 0.3154), (0.1641, 0.3223), (0.1338, 0.3574), (0.7881, 0.3965), (0.7334, 0.3936), (0.0908, 0.4248), (0.8135, 0.4238), (0.8496, 0.4580), (0.0566, 0.5146), (0.1025, 0.5146), (0.8730, 0.5449), (0.9092, 0.5586)],
    'dracula-sad': [(0.4102, 0.0537), (0.7393, 0.1348), (0.2793, 0.1992), (0.7510, 0.2285), (0.2598, 0.2305), (0.7646, 0.2520), (0.2168, 0.3027), (0.2500, 0.2910), (0.7471, 0.3545), (0.7773, 0.3184), (0.2002, 0.3320), (0.7363, 0.3359), (0.7168, 0.3711), (0.1680, 0.3633), (0.1387, 0.3926), (0.1113, 0.4033), (0.1875, 0.4062), (0.1748, 0.4326), (0.7891, 0.4648), (0.0557, 0.5068), (0.0859, 0.4912), (0.8350, 0.5566), (0.0469, 0.5635), (0.0000, 0.5762), (0.8867, 0.6104), (0.9082, 0.6074)],
    'dracula-amazed': [(0.3086, 0.0986), (0.6797, 0.1338), (0.7197, 0.2236), (0.7314, 0.2686), (0.2402, 0.2549), (0.7021, 0.3213), (0.7256, 0.3525), (0.2031, 0.3477), (0.7314, 0.3828), (0.2188, 0.3779), (0.1924, 0.3975), (0.1133, 0.4434), (0.1582, 0.4551), (0.7559, 0.4502), (0.8066, 0.4521), (0.8633, 0.5166), (0.0586, 0.5391), (0.0967, 0.5498), (0.8613, 0.5586), (0.9326, 0.6348), (0.8799, 0.6250), (0.0303, 0.6436), (0.9365, 0.6826), (0.9990, 0.7471), (0.9990, 0.8145), (0.7695, 0.9062)]}


def bust_cut(a, tol=14, gaps=(), who=None):
    """a head and shoulders on near-white, cut along its dark outline: the white from the top and down each side to where the figure meets
    the edge, not leaking through a hairline gap in the outline (its white coat stays); then the white caught in locks of hair,
    and in gaps (points in the picture, as shares of it: MOOD_GAPS)"""
    a = a[..., :3]; near = ((255 - a.min(2)) <= tol).astype(np.uint8); h, w = near.shape
    tight = cv2.erode(near, np.ones((3, 3), np.uint8), borderValue=1); seed = np.zeros((h, w), bool); seed[0] = True
    for x in (0, w - 1):
        gone = np.nonzero(near[:, x] == 0)[0]; seed[:gone[0] if len(gone) else h, x] = True
    n, lab = cv2.connectedComponents(tight, connectivity=4); bg = np.isin(lab, np.unique(lab[seed & (tight > 0)])) & (tight > 0)
    for _ in range(3): bg |= (cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (near > 0)
    L = cv2.cvtColor(a, cv2.COLOR_BGR2LAB)[..., 0].astype(int); n, lab, st, _ = cv2.connectedComponentsWithStats((near & ~bg).astype(np.uint8), connectivity=4)
    for i in range(1, n):
        x, y, ww, hh, m = st[i]
        if m < 40: continue
        if any(lab[int(v * h), int(u * w)] == i for u, v in gaps): bg |= lab == i; continue
        if m > h * w * 0.01: continue
        s = (slice(max(0, y - 5), y + hh + 5), slice(max(0, x - 5), x + ww + 5)); q = lab[s] == i; ring = (cv2.dilate(q.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0) & ~q; c = a[s][ring].astype(int)
        hair = (c.max(1) - c.min(1) > 28) & (L[s][ring] < 175)               # (ringed by hair's colour, not an eye's lashes, teeth or a white collar)
        if hair.mean() > 0.72 and (np.abs(x + ww / 2 - w / 2) > w * 0.2): bg[s] |= q
    bg |= hair_gaps(a, bg, who); return defringe(a, bg)


# whose hair is looked through for the white caught in it, and what colour it is (Lab: hue from, to, least and most chroma, most light)
HAIR_OF = {'lil': (30, 75, 26, 99, 72), 'doc': (30, 85, 6, 48, 60), 'scooter': (30, 85, 8, 52, 62), 'ginger': (20, 85, 4, 40, 48), 'ruby': (30, 88, 8, 50, 66),
           'panama': (-180, 180, 0, 11, 60), 'gerald': (-180, 180, 0, 9, 80), 'phil': (20, 90, 5, 40, 45)}


def hair_gaps(a, bg, who, tone=None, top=None):
    """the white seen through someone's hair (Dec 22, the user's: bits of it in their curls): a patch of it with hair's colour or the
    background nearly all round, away from the middle of their face (teeth in a beard, the whites of their eyes)"""
    out = np.zeros_like(bg); q = HAIR_OF.get(who)
    if not q: return out
    h, w = bg.shape; k = (top or h) / 1024.; lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] / 2.55; A, B_ = lab[..., 1] - 128, lab[..., 2] - 128; C = np.hypot(A, B_); hu = np.degrees(np.arctan2(B_, A))
    hair = (hu >= q[0]) & (hu <= q[1]) & (C >= q[2]) & (C <= q[3]) & (L <= q[4]) & (L > 9); dark = L < 30
    skin = (hu > 30) & (hu < 85) & (C > 9) & (C < 48) & (L > 62); ys, xs = np.nonzero(skin[:int((top or h) * .55)]); fx = np.median(xs) if len(xs) else w / 2
    pale = ((L > 84) & (C < 9) if tone is None else np.abs(a[..., :3].astype(int) - tone).max(2) < 24) & ~bg; fw = (top or w); n, lb, st, cen = cv2.connectedComponentsWithStats(pale.astype(np.uint8), connectivity=4)
    e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); r1, r2 = max(3, round(5 * k)), round(17 * k)
    for i in range(1, n):
        x, y, ww, hh, m = st[i]
        if m < 7 or m > h * w * .008 or abs(cen[i][0] - fx) < fw * .115 or y > (top or h) * .86: continue
        s = np.s_[max(0, y - r2 - 1):y + hh + r2 + 1, max(0, x - r2 - 1):x + ww + r2 + 1]; me = (lb[s] == i).astype(np.uint8)
        near = (cv2.dilate(me, e(r1)) > 0) & (me == 0); far = (cv2.dilate(me, e(r2)) > 0) & ~(cv2.dilate(me, e(r1)) > 0)
        ok = hair[s] | dark[s] | bg[s]; edge = (cv2.dilate(me, e(1)) > 0) & (me == 0)
        if ok[near & ~edge].mean() > .7 and ok[far].mean() > .6 and hair[s][far].mean() > .16: out |= lb == i
    return out


def defringe(a, bg):
    """the picture with bg see-through and its edge unmixed: a pale pixel between the white and a dark line or lock is that much of the dark"""
    g = a.astype(np.float32).mean(2); e = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)); rim = (cv2.dilate(bg.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0) & ~bg
    big = np.where(bg, 999, g).astype(np.float32); low = cv2.erode(big, np.ones((5, 5), np.uint8)); al = np.where(bg, 0., 1.)
    mix = rim & (low < 150) & (g > low + 14); al[mix] = np.clip((250 - g[mix]) / np.maximum(250 - low[mix], 1), 0, 1)
    col = a.astype(np.float32); q = np.maximum(al, .12)[..., None]; un = (col - 252 * (1 - q)) / q; col[mix] = np.clip(un, 0, 255)[mix]
    plain = rim & ~mix; al[plain] = np.minimum(al, cv2.GaussianBlur(al.astype(np.float32), (3, 3), 0))[plain]
    return np.dstack([np.clip(col, 0, 255), al * 255]).round().astype(np.uint8)


# scraps of the white background still left in a finished face (Dec 23, the user's: under Scooter's and Doc's raised arms, round Panama's fingers),
# as points in the built picture (PORTRAIT_H tall), each with the pale patch it's in taken away (a third number: the patch of the point's own colour, that close): found on bright pink, every face looked over
LEFT = {'scooter-sheepish': [(30, 452)], 'doc-anxious': [(25, 430)],
    'panama-warning': [(135, 205), (129, 215), (159, 234), (162, 244), (128, 183)], 'panama-cigar': [(367, 183), (136, 219), (188, 276)], 'panama-laughing': [(137, 184), (173, 246)], 'panama-standing': [(332, 141), (323, 147, 26), (152, 168, 40)], 'lil-standing': [(410, 156, 34), (416, 161, 34), (424, 271, 34), (415, 290, 40), (153, 212, 34), (222, 271, 30)], 'panama': [(185, 227)],
    'ginger-sad': [(59, 288)], 'lil-flustered': [(134, 270), (135, 290), (362, 303)], 'lil-friendly': [(145, 312)], 'lil-furious': [(303, 85)], 'lil-sad': [(134, 277), (138, 301), (153, 315), (140, 323)],
    'phil-thinking-of-lil': [(321, 466)], 'ruby-blush': [(411, 420)], 'scooter-laughing': [(185, 10), (171, 12)], 'scooter-sad': [(243, 6)], 'scooter-singing': [(50, 465)],
    'dracula-grin': [(252, 5), (313, 74), (317, 228)], 'dracula-offended': [(83, 115)], 'dracula-sad': [(103, 69), (326, 277), (343, 278), (370, 286), (333, 286)], 'dracula-standing': [(414, 280)], 'dracula': [(288, 133), (281, 162), (318, 228)]}


# something painted that shouldn't be there, as outlines in the built picture (PORTRAIT_H tall): the flesh-coloured triangle on Panama's index finger (the user, Dec 24)
ERASE = {'panama-warning': [[(87, 194), (96, 194), (104, 199.6), (102, 201), (97, 206), (91, 210), (87, 211)]]}


def erase(a, fn):
    k, m = a.shape[0] / PORTRAIT_H, np.zeros(a.shape[:2], np.uint8)
    for P in ERASE.get(fn[9:-4], ()): cv2.fillPoly(m, [np.int32(np.array(P) * k * 16)], 255, cv2.LINE_AA, 4)
    if m.any(): a = a.copy(); a[..., 3] = np.minimum(a[..., 3], 255 - m)
    return a


def clear_left(a, fn):
    """the scraps in LEFT taken out of a cut face (before it's made PORTRAIT_H tall), and the pale rim they leave unmixed from the dark line beside it"""
    pts = LEFT.get(fn[9:-4]); k = a.shape[0] / PORTRAIT_H
    if not pts: return a
    a = a.copy(); c = a[..., :3].astype(int); pale = (c.min(2) > 205) & (c.max(2) - c.min(2) < 20) & (a[..., 3] > 40); n, lab = cv2.connectedComponents(pale.astype(np.uint8), connectivity=4); gone = np.zeros(pale.shape, bool)
    for x, y, *own in pts:
        if own:
            X, Y = int(x * k), int(y * k); y0, x0 = max(0, Y - int(16 * k)), max(0, X - int(16 * k)); w = c[y0:Y + int(16 * k), x0:X + int(16 * k)]; near = (np.abs(w - c[Y, X]).max(2) < own[0]) & (np.abs((w[..., 2] - w[..., 0]) - (c[Y, X, 2] - c[Y, X, 0])) < 22)
            q = cv2.connectedComponents(near.astype(np.uint8), connectivity=4)[1]; gone[y0:Y + int(16 * k), x0:X + int(16 * k)] |= q == q[Y - y0, X - x0]; continue
        r = int(5 * k) + 1; x, y = int(x * k), int(y * k); y0, x0 = max(0, y - r), max(0, x - r); q = lab[y0:y + r + 1, x0:x + r + 1]; ys, xs = np.nonzero(q)
        if not len(ys): print('       nothing pale at', fn, x, y); continue
        j = np.argmin(np.hypot(ys + y0 - y, xs + x0 - x)); gone |= lab == q[ys[j], xs[j]]
    a[gone, 3] = 0; e = np.ones((3, 3), np.uint8); g = c.mean(2).astype(np.float32)
    for _ in range(max(1, round(1.5 * k))):                       # (its soft edge: as much of it as is white is taken away)
        rim = (cv2.dilate(gone.astype(np.uint8), e) > 0) & ~gone & (c.max(2) - c.min(2) < 60); low = cv2.erode(np.where(gone, 999, g).astype(np.float32), np.ones((5, 5), np.uint8)); m = rim & (low < 150) & (g > low + 12)
        if not m.any(): break
        al = np.clip((250 - g) / np.maximum(250 - low, 1), 0, 1); a[m, 3] = np.minimum(a[m, 3], (al[m] * 255)).astype(np.uint8)
        q = np.maximum(al, .12)[..., None]; un = np.clip((c - 252 * (1 - q)) / q, 0, 255); a[m, :3] = un[m]; gone |= m
    return a


# Panama's gold tooth (the user, Dec 23): his left upper lateral incisor, the second tooth from the middle on the picture's right. His grinning
# portrait was painted with it; the build puts that same tooth in his other faces where that one shows: its corners in each picture's own px
# (top left, top right, bottom right, bottom left), then the tooth's outline. His mouth is shut in the usual one and the warning one.
GOLD_FROM = ('portrait grin.png', [(541.5, 509), (558, 509), (554.5, 533.5), (540, 533.5)])
GOLD = {'panama-cigar': ([(545, 489.5), (559, 490.5), (558.5, 504), (545.5, 505)], [(546, 491.5), (550, 489), (557, 490), (559, 494), (559, 502.5), (556, 505), (546.5, 505), (545, 498)]),
        'panama-laughing': ([(498, 364), (510, 368.5), (510, 384.5), (494.5, 380)], [(500.5, 363.5), (504, 364.5), (511.5, 370.5), (511, 377), (509.5, 384.8), (502.5, 384.8), (494.5, 380.3), (494.6, 372), (496.5, 368)]),
        'panama-standing': ([(505, 141), (508.8, 141), (508.7, 146), (505, 146.2)], [(505, 141), (508.8, 141), (508.7, 146), (505, 146.2)])}


def gold_tooth(a, name, folder):
    if name not in GOLD: return a
    f, src = GOLD_FROM; to, line = GOLD[name]; g = cv2.imread(os.path.join(folder, f))[..., :3]; h, w = a.shape[:2]; k = 8; x0, y0 = int(min(p[0] for p in line)) - 3, int(min(p[1] for p in line)) - 3; n = 30
    M = cv2.getPerspectiveTransform(np.float32(src), np.float32([((x - x0) * k, (y - y0) * k) for x, y in to])); big = cv2.warpPerspective(g, M, (n * k, n * k), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    m = np.zeros((n * k, n * k), np.uint8); cv2.fillPoly(m, [np.int32([((x - x0) * k, (y - y0) * k) for x, y in line])], 255)
    tooth = cv2.resize(big, (n, n), interpolation=cv2.INTER_AREA).astype(np.float32); al = cv2.resize(m, (n, n), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    a = a.copy(); q = a[y0:y0 + n, x0:x0 + n, :3].astype(np.float32); al = al * np.clip((q.min(2, keepdims=True) - 55) / 60, 0, 1)          # (the dark line round it stays)
    a[y0:y0 + n, x0:x0 + n, :3] = (q * (1 - al) + tooth * al).round().astype(np.uint8); return a


# Chason's silver hoop, in his right ear (the left as one looks at him), as his standing picture has it: in these it was left out (the user, Dec 27).
# px of the finished portrait: the middle of his ear lobe's edge, and how big his ear is against his usual one's
HOOP = {'chason-grin': (147.5, 183.4, 1.2), 'chason-just-do-it': (175, 133.6, 0.85), 'chason-pumped': (223, 146.1, 1), 'chason-sad': (138.5, 215.2, 1.25), 'chason-talking': (187, 126.3, 0.92)}        # (through the little mark in his lobe, hanging just past its foot)


def hoops(out):
    for name, (x, y, z) in HOOP.items():
        f = os.path.join(out, 'portrait_%s.png' % name); a = cv2.imread(f, cv2.IMREAD_UNCHANGED); k, n = 16, 24; x0, y0 = int(x) - n // 2, int(y) - n // 2
        c = (int((x - x0) * k), int((y - y0 + 2.2 * z) * k)); ax = (int(2.7 * z * k), int(4.3 * z * k)); L = []
        for col, w, da in (((38, 26, 24), 3.4, 0), ((196, 190, 184), 1.9, 0), ((255, 252, 248), 0.9, 1)):          # its dark line, the silver, the light on it (blue, green, red)
            m = np.zeros((n * k, n * k), np.uint8); cv2.ellipse(m, c, ax, 6, *((150, 235) if da else (62, 330)), 255, int(w * z * k), cv2.LINE_AA); L.append((col, cv2.resize(m, (n, n), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255))
        q = a[y0:y0 + n, x0:x0 + n].astype(np.float32)
        for col, m in L: q[..., :3] = q[..., :3] * (1 - m) + np.float32(col) * m; q[..., 3:] = np.maximum(q[..., 3:], m * 255)
        a[y0:y0 + n, x0:x0 + n] = q.round().astype(np.uint8); cv2.imwrite(f, a, [cv2.IMWRITE_PNG_COMPRESSION, 9])


def trim(a):
    ys, xs = np.where(a[..., 3] > ALPHA)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


# framed as Kaitlyn's portrait is (the user, Dec 22: Dracula's chest filled his): his head, hair top to chin, the top HER_HEAD of the picture,
# centred on his face, the picture HER_W as wide as tall
FRAME_AS_HERS = ('dracula',); HER_HEAD, HER_W = 0.5, 0.9


def as_hers(a):
    h, w = a.shape[:2]; top = a[:int(h * 0.45)]; c = top[..., :3].astype(int)
    skin = (top[..., 3] > 200) & (c.min(2) > 175) & (c.max(2) - c.min(2) < 60)        # (his pale face, above his cravat)
    ys, xs = np.nonzero(skin)
    if len(xs) < 200: return a
    y0 = int(np.nonzero(a[..., 3] > ALPHA)[0].min()); chin = int(np.percentile(ys, 99)); cx = int(np.median(xs))
    H = int((chin - y0) / HER_HEAD); W = int(H * HER_W); x0 = cx - W // 2
    out = np.zeros((H, W, 4), np.uint8); sx0, sx1 = max(0, x0), min(w, x0 + W); sy1 = min(h, y0 + H)
    out[:sy1 - y0, sx0 - x0:sx1 - x0] = a[y0:sy1, sx0:sx1]; return out


def portrait(path, fn):
    a = gold_tooth(cv2.imread(path, cv2.IMREAD_UNCHANGED), fn[9:-4], os.path.dirname(path))
    # (on near-white, cut along its outline as their other faces are: GrabCut kept Dracula's and Panama's background and took their shirts, Dec 21)
    a = bust_cut(a, gaps=MOOD_GAPS.get(fn[9:-4], ()), who=fn[9:-4].split('-')[0]) if min(a[0, 0, :3].min(), a[0, -1, :3].min()) > 225 else portrait_cut(a)
    a = as_hers(a) if fn[9:-4].split('-')[0] in FRAME_AS_HERS and not fn.endswith('-standing.png') else trim(a)
    a = clear_left(a, fn)
    a = cv2.resize(a, None, fx=PORTRAIT_H / a.shape[0], fy=PORTRAIT_H / a.shape[0], interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT_SPR, fn), a, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return 'assets/sprites/' + fn


def unrimmed(a, tone):
    """a cut-out's thin rim of its old background (tone) unmixed from the dark line inside it (Dec 23: it showed pale round them all on the dark
    talk box): from the edge in, each pixel lighter than the line beside it is as much background as it is lighter, stopping at the line"""
    a = a.copy(); k = np.ones((3, 3), np.uint8); t = float(np.mean(tone)); out = a[..., 3] < 30; a[out, 3] = 0
    for _ in range(2):
        g = a[..., :3].astype(np.float32).mean(2); low = cv2.erode(np.where(out, 999, g).astype(np.float32), np.ones((5, 5), np.uint8)); rim = (cv2.dilate(out.astype(np.uint8), k) > 0) & ~out
        c = a[..., :3].astype(np.float32); m = rim & (low < 85) & (g > low + 16) & (g < t + 14) & (np.ptp(c, axis=2) < 46)
        if not m.any(): break
        al = np.clip((t - g[m]) / (t - low[m]), 0, 1); a[m, 3] = np.minimum(a[m, 3], al * 255).astype(np.uint8); a[m, :3] = np.clip((c[m] - np.asarray(tone) * (1 - al[:, None])) / np.maximum(al[:, None], .15), 0, 255); m[m] = al < .55; out |= m
    return a


def standing_face(path, fn, pid=None):
    """head and shoulders from a full standing picture: a square from the top of the head down,
    centred on the head"""
    raw = gold_tooth(cv2.imread(path, cv2.IMREAD_UNCHANGED), fn[9:-4], os.path.dirname(path)); a = plain_cut(raw, STAND_FLAT.get(pid), STAND_GAPS.get(pid, ()))
    if raw.shape[2] == 3 or raw[..., 3].min() > 250:          # (the background seen through their hair, and its rim, as in their other faces)
        tone = np.median(np.concatenate([raw[:6, :, :3].reshape(-1, 3), raw[:, :4, :3].reshape(-1, 3)]), axis=0); bg = a[..., 3] < 30; ys = np.nonzero(~bg.all(1))[0]; y0, tall = ys[0], int((ys[-1] - ys[0]) * .34)
        g = np.zeros_like(bg); g[y0:y0 + tall] = hair_gaps(np.ascontiguousarray(raw[y0:y0 + tall, :, :3]), bg[y0:y0 + tall], pid, tone, tall); a[g] = 0
    if a[..., 3].min() == 0 and raw[..., :3][:6].min() > 90: a = unrimmed(a, np.median(raw[:6, :, :3].reshape(-1, 3), axis=0))
    a = trim(a)
    H = a.shape[0]; side = int(H * 0.34)
    head = a[:int(H * 0.12)]
    cx = int(np.nonzero(head[..., 3] > ALPHA)[1].mean())
    x0 = max(0, min(a.shape[1] - side, cx - side // 2)) if a.shape[1] >= side else 0
    sq = np.zeros((side, side, 4), np.uint8)
    part = a[:side, x0:x0 + side]
    ox = (side - part.shape[1]) // 2
    sq[:part.shape[0], ox:ox + part.shape[1]] = part
    sq = clear_left(sq, fn)
    sq = cv2.resize(sq, (PORTRAIT_H, PORTRAIT_H), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT_SPR, fn), sq, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return 'assets/sprites/' + fn


def expressions(pics, names):
    """a person's other faces, head and shoulders: 'portrait sad.png', 'lil portrait sad.jpg', 'lil - sad.png': the words past
    their name and 'portrait' are the expression (a talk line asks for it as face:'<id>-sad', spaces as dashes)"""
    out = {}
    for f in pics:
        w = os.path.splitext(f)[0].lower()
        for n in sorted(names, key=len, reverse=True):
            if w.startswith(n): w = w[len(n):]; break
        else:
            if 'portrait' not in w: continue
        w = re.sub(r'[^a-z0-9]+', '-', w.replace('portrait', ' ')).strip('-')
        if w and w != 'jr': out[w] = f                          # ('panama jr.png' is somebody else)
    return out


def mood_face(path, fn):
    a = gold_tooth(cv2.imread(path, cv2.IMREAD_UNCHANGED), fn[9:-4], os.path.dirname(path))
    if a.shape[2] == 4 and (a[..., 3] < 30).mean() > 0.1: c = trim(a)
    elif min(a[0, 0, :3].min(), a[0, -1, :3].min()) > 225: c = bust_cut(a, gaps=MOOD_GAPS.get(fn[9:-4], ()), who=fn[9:-4].split('-')[0]); c = as_hers(c) if fn[9:-4].split('-')[0] in FRAME_AS_HERS else trim(c)
    else: c = trim(plain_cut(a))
    c = erase(clear_left(c, fn), fn)
    c = cv2.resize(c, None, fx=PORTRAIT_H / c.shape[0], fy=PORTRAIT_H / c.shape[0], interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT_SPR, fn), c, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return 'assets/sprites/' + fn


def faces_of(pid, folder, D):
    """a person's faces for the talk box, from their folder D: (FOLK_FACES' entry, their portrait's file, their standing picture's)"""
    pics = [f for f in os.listdir(D) if f.lower().endswith(('.png', '.jpg', '.jpeg')) and 'iso_' not in f.lower() and os.path.isfile(os.path.join(D, f))]
    names = {folder.lower(), pid, folder.split()[0].lower()}
    por = next((f for f in pics if 'portrait' in f.lower() and os.path.splitext(f)[0].lower().replace('portrait', '').strip(' -') in names | {''}), None)
    stand = next((f for f in pics if os.path.splitext(f)[0].lower() in (folder.lower(), folder.split()[0].lower(), pid)), None) \
        or next((f for f in pics if 'portrait' not in f.lower() and os.path.splitext(f)[0].lower().split()[0] == folder.lower().split()[0]), None)
    moods = expressions(pics, names)
    rest = [f for f in pics if 'portrait' not in f.lower() and f.lower() != 'proxy.png' and f not in moods.values()]
    if not stand and len(rest) == 1: stand = rest[0]          # (Chason's is still jason.png)
    tag = re.sub(r'[^a-z]', '', pid)
    face = {}
    if por: face['portrait'] = portrait(os.path.join(D, por), 'portrait_%s.png' % tag)
    if stand: face['standing'] = standing_face(os.path.join(D, stand), 'portrait_%s-standing.png' % tag, pid)
    for mood, f in moods.items(): face[tag + '-' + mood] = mood_face(os.path.join(D, f), 'portrait_%s-%s.png' % (tag, mood))
    if moods: print('       expressions: ' + ', '.join(moods))
    return face, por, stand


def ruff_mended(fr, good_k=0.955, y0=26, y1=62):
    """Dracula seen from the side (the user, Dec 30: a flickery spot in his jabot that turned black): the cut took bites out of its white in
    some frames, and his outline was then drawn round inside them. Each such frame is given the jabot of the nearest whole one, laid where
    his collar and coat match. (y0, y1: where the jabot is, px below the top of his head)"""
    def white(f):
        h = cv2.cvtColor(f[:, :, :3], cv2.COLOR_BGR2HSV); m = ((f[:, :, 3] > 128) & (h[:, :, 1] < 60) & (h[:, :, 2] > 95)).astype(np.uint8)
        t = np.where(f[:, :, 3].max(1) > 128)[0][0]; m[:t + y0] = 0; m[t + y1:] = 0
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
        return (lab == 1 + st[1:, 4].argmax()) if n > 1 else m > 0
    W = [white(f) for f in fr]; A = np.array([w.sum() for w in W]); whole = np.percentile(A, 75); out, done = list(fr), []
    good = list(good_k) if isinstance(good_k, tuple) else [i for i in range(len(fr)) if A[i] >= whole * good_k]      # (or the whole ones by number)
    for i in range(len(fr)):
        if i in good: continue
        j = min(good, key=lambda g: min(abs(g - i), len(fr) - abs(g - i))); w = W[j]; ys, xs = np.where(w)
        box = np.s_[ys.min() - 14:ys.max() + 8, xs.min() - 14:xs.max() + 14]; best = None
        a = fr[j][box].astype(np.int32); ok = (a[:, :, 3] > 200) & ~cv2.dilate(w[box].astype(np.uint8), np.ones((3, 3))).astype(bool)
        for dy in range(-5, 6):
            for dx in range(-5, 6):
                b = np.roll(fr[i], (-dy, -dx), (0, 1))[box].astype(np.int32); e = np.minimum(np.abs(a - b).sum(2)[ok], 160).mean()
                if best is None or e < best[0]: best = (e, dy, dx)
        k = cv2.morphologyEx(w.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5))); k = cv2.dilate(k, np.ones((3, 3))) > 0
        k &= fr[j][:, :, 3] > 0; f = fr[i].copy(); src = np.roll(fr[j], best[1:], (0, 1)); kk = np.roll(k, best[1:], (0, 1)); f[kk] = src[kk]
        out[i] = f; done.append((i, j, best))
    return out, done


RUFF = {'dracula': [('walk', 2, 0.955), ('walk', 6, 0.955), ('idle', 2, (0, 16)), ('idle', 6, 0.955)]}


def build(pid, folder, tall_k):
    D = os.path.join(SRC, folder)
    extra = dict(EXTRA.get(pid, {}))
    kinds = ('idle', 'walk') + tuple(extra)
    S = {(k, i): sheet_of(D, extra.get(k, k), FILE_DIR[i]) for k in kinds for i in range(8)}
    for k in UMBRELLA:                                       # (whichever there are)
        for i in range(8):
            for U in (D,) + ((os.path.join(D, 'umbrella (all directions)'),) if pid in UMB_ALL else ()):
                if (k, i) not in S and any(re.match(r'.*iso_(custom_)?%s\d*_%s(-v\d+)?(-trimmed)?( \(\d+\))?\.png$' % (UMBRELLA[k], FILE_DIR[i]), f, re.I) for f in os.listdir(U)): S[(k, i)] = sheet_of(U, UMBRELLA[k], FILE_DIR[i])
    kinds += tuple(k for k in UMBRELLA if any(q[0] == k for q in S))
    for k in [k for k in kinds if k.endswith('walk')]:
        for i in [i for i in range(8) if (k, i) in S]: S[(k, i)] = one_stride(S[(k, i)], STRIDE_AT.get((pid, FILE_DIR[i])), FILE_DIR[i] in ('left', 'right'))
    for *q, gk in RUFF.get(pid, ()): q = tuple(q); S[q], did = ruff_mended(S[q], gk); print('  jabot mended', *q, [d[0] for d in did])
    if pid == 'dracula': import drac_sword; drac_sword.one_sword(S)      # (AutoSprite drew him two swords from the side)
    M = {key: measure(fr) for key, fr in S.items()}
    ys = rows_of(S[('idle', 4)][0])
    scale = FIG_H * tall_k * TALLER.get(pid, 1) / (ys[-1] - ys[0] + 1)
    winter = pid[:-1] in WINTER and pid.endswith('w'); every = 4 if winter else STEP
    ground = {('idle', i): M[('idle', i)]['bot'] for i in range(8)}
    tall = np.mean([(M[('walk', i)]['botmax'] - M[('walk', i)]['top']) / (M[('idle', i)]['bot'] - M[('idle', i)]['top']) for i in (2, 6)])
    for k in [k for k in UMBRELLA if k in kinds]:              # (an umbrella over their head: from their feet)
        for i in [i for i in range(8) if (k, i) in S]: ground[(k, i)] = M[(k, i)]['bot' if k == 'umbidle' else 'botmax']
    for k in [k for k in kinds[1:] if k not in UMBRELLA]:              # (walking or running: from how tall they stand doing it, side on)
        tk = tall if k == 'walk' else np.mean([(M[(k, i)]['botmax'] - M[(k, i)]['top']) / (M[('idle', i)]['bot'] - M[('idle', i)]['top']) for i in (2, 6)])
        for i in range(8):
            I = M[('idle', i)]
            ground[(k, i)] = M[(k, i)]['top'] + (I['bot'] - I['top']) * tk
    frames, rows = [], {}
    u = M.get(('umbidle', 4))      # (under the umbrella they stand as tall as ever: the top of its spike to their feet is UMB_TOP of that more)
    umb = (u['bot'] - u['top']) * UMB_TOP / (M[('idle', 4)]['bot'] - M[('idle', 4)]['top']) if u else 1
    for k in kinds:
        sc = scale / UMB_SCALE.get(pid, umb) if k in UMBRELLA else scale
        for i in [i for i in range(8) if (k, i) in S]:
            key = k + '_' + DIRS[i]; rows[key] = []
            mid, g = M[(k, i)]['mid'], ground[(k, i)]
            for f in S[(k, i)][:1] if k == 'umbidle' else S[(k, i)][::every if k == 'idle' else 3 if k == 'walk' and len(S[(k, i)]) >= 40 else STEP if not k.endswith('walk') or len(S[(k, i)]) >= 20 else 1]:       # (about 12 frames a stride; standing under an umbrella, one: the game holds it still)
                ys_, xs_ = np.where(f[:, :, 3] > ALPHA)
                y0, y1, x0, x1 = ys_.min(), ys_.max() + 1, xs_.min(), xs_.max() + 1
                s = cv2.resize(f[y0:y1, x0:x1], None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
                ox = int(round((x0 - mid) * sc)); oy = int(round((y0 - g) * sc))
                s = outline.even_line(cv2.copyMakeBorder(s, 2, 2, 2, 2, cv2.BORDER_CONSTANT), outline.MAP_T, own_dark=True)     # (their thin black line, as Kaitlyn's)
                rows[key].append(len(frames)); frames.append((s, ox - 2, oy - 2))
    # shelf packing, tallest first
    order = sorted(range(len(frames)), key=lambda j: -frames[j][0].shape[0])
    place, x, y, shelf = {}, 0, 0, 0
    for j in order:
        h, w = frames[j][0].shape[:2]
        if x + w + PAD > SHEET_W:
            x, y, shelf = 0, y + shelf + PAD, 0
        place[j] = (x, y); x += w + PAD; shelf = max(shelf, h)
    H = y + shelf
    sheet = np.zeros((H, SHEET_W, 4), np.uint8)
    for j, (s, ox, oy) in enumerate(frames):
        px, py = place[j]; sheet[py:py + s.shape[0], px:px + s.shape[1]] = s
    name = 'folk_' + re.sub(r'[^a-z]', '', pid) + '.webp'
    cv2.imwrite(os.path.join(OUT_SPR, name), sheet, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    meta = {'img': 'assets/sprites/' + name, 'h': round(FIG_H * tall_k),
            'rows': {k: [[*place[j], frames[j][0].shape[1], frames[j][0].shape[0], frames[j][1], frames[j][2]] for j in v] for k, v in rows.items()}}
    if winter:
        print('%-9s %d frames, sheet %dx%d (%d KB), scale %.3f, walk/stand %.3f' % (pid, len(frames), SHEET_W, H, os.path.getsize(os.path.join(OUT_SPR, name)) // 1024, scale, tall)); return meta, None
    face, por, stand = faces_of(pid, folder, D)
    print('%-6s %d frames, sheet %dx%d (%d KB), scale %.3f, walk/stand %.3f, portrait %s, standing %s' % (
        pid, len(frames), SHEET_W, H, os.path.getsize(os.path.join(OUT_SPR, name)) // 1024, scale, tall, por, stand))
    return meta, face


# Pets' faces, from a picture elsewhere in the art folder: id: (picture, the square to crop as
# shares of it: x, y, side). Bella, Lil's dog, is a small Tricky Woo (the pest's own art).
PET_FACES = {'bella': (os.path.join(SRC, 'Bella', 'bella portrait.png'), 0, 0, 1),        # (Dec 22: Tricky Woo's own picture redrawn finer, the same look and pose)
             'florida man': (os.path.join(os.path.dirname(SRC), 'enemies', 'florida man.png'), 0.325, 0.012, 0.29),
             'hoa president': (os.path.join(os.path.dirname(SRC), 'enemies', 'hoa president.png'), 0.35, 0.125, 0.265)}


def pet_face(pid, path, fx, fy, side):
    a = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if a.shape[2] == 3: a = cv2.cvtColor(a, cv2.COLOR_BGR2BGRA)
    a = bust_cut(a, gaps=MOOD_GAPS.get(pid, ())) if side == 1 else B.remove_white(a, 0, pixel=True)
    if side == 1: a = trim(a); a = cv2.copyMakeBorder(a, max(0, a.shape[1] - a.shape[0]), 0, 0, 0, cv2.BORDER_CONSTANT)      # (a picture all her own: its body runs off the right and the foot)
    H, W = a.shape[:2]; x0, y0, n = int(fx * W), int(fy * H), int(side * min(W, H))
    sq = cv2.resize(a[y0:y0 + n, x0:x0 + n], (PORTRAIT_H, PORTRAIT_H), interpolation=cv2.INTER_AREA)
    fn = 'portrait_%s.png' % pid
    cv2.imwrite(os.path.join(OUT_SPR, fn), sq, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print('%-6s face from %s' % (pid, os.path.basename(path)))
    return {'portrait': 'assets/sprites/' + fn}


def main():
    art, faces = {}, {}
    only = [a for a in ARGV[1:] if a in FOLK]                  # (python tools/build_people.py ginger ruby: just those; the rest stay as they are)
    if only or '--faces' in ARGV:
        t = open(OUT_JS, encoding='utf-8').read(); art, faces = (json.loads(re.search(r'const %s=(.*);' % k, t).group(1)) for k in ('FOLK_ART', 'FOLK_FACES'))
    for pid, (folder, k) in FOLK.items():
        if only and pid not in only: continue
        if '--faces' in ARGV and pid[:-1] in WINTER and pid.endswith('w'): continue
        if '--faces' in ARGV: faces[pid] = faces_of(pid, folder, os.path.join(SRC, folder))[0]; continue          # (just their faces: seconds)
        art[pid], fc = build(pid, folder, k)
        if fc: faces[pid] = fc
    if not only or 'chason' in only: hoops(OUT_SPR)
    for pid, (path, fx, fy, side) in PET_FACES.items():
        if only and pid not in only: continue
        faces[pid] = pet_face(pid, path, fx, fy, side)
        if side == 1:          # (a pet with a folder of their own has other faces too: people/Bella/portrait proud.png)
            D = os.path.dirname(path); pics = [f for f in os.listdir(D) if f.lower().endswith(('.png', '.jpg')) and f != os.path.basename(path)]
            for mood, f in expressions(pics, {pid}).items(): faces[pid][pid + '-' + mood] = pet_face(pid + '-' + mood, os.path.join(D, f), 0, 0, 1)['portrait']
    for pid in list(faces):                                     # (each expression a face of its own: 'phil-thinking-of-lil')
        for k in [k for k in faces[pid] if '-' in k]: faces[k] = {'standing': faces[pid].pop(k)}
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_people.py: townsfolk standing and walking, all eight directions, and their faces */\n')
        fh.write('const FOLK_ART=%s;\n' % json.dumps(art, separators=(',', ':')))
        fh.write('const FOLK_FACES=%s;\n' % json.dumps(faces, separators=(',', ':')))


if __name__ == '__main__':
    main()
    if '--faces' not in sys.argv: import build_feet; build_feet.build()          # (where their feet are: their shadows)
