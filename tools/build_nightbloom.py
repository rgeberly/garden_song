#!/usr/bin/env python3
"""Kaitlyn's Nightbloom outfit (Dec 22, 2026): python tools/build_nightbloom.py [map] [battle] [ko] [faces] [doll] [--check DIR]

The black cheongsam Sister Colette gives her (EQUIP.nightbloom), as a Wardrobe outfit (js/73-nightbloom.js). Its art, in the art
folder's party/Kaitlyn/outfits/nightbloom/, was made in AutoSprite from the user's own picture of it (Dec 22: AutoSprite's
"Kaitlyn (Nightbloom, key colours)" and, for her fights, "Kaitlyn (Nightbloom yellow, battle)") with five of its parts in flat key
colours, as her bikini is in lime, so each is found exactly by its hue and painted by the game:
    dress                        yellow      gloves     hot pink
    sash, trim and knot buttons  cyan        boots      royal blue
    stockings                    lime
Its embroidered flowers (and her hair clip's) are purple, as drawn, their berries black and their leaves green. None of the key
colours is ever shown: the game paints them black, purple... or whatever she wears (NB_ROWS there). (The dress was drawn black
at first: black cloth is found by the same test as her line, so pale dyes left black in it. That art is in the art folder's
backup/Nightbloom black dress (before Dec 22 redo)/.)
  Kaitlyn-iso_idle|walk|run_<dir>.png   256 px cells (AutoSprite isometric packs, every frame; <dir> up, down, left, right, northeast...)
      -> assets/sprites/kaitlyn_nb.webp (idle and walk, a row each per direction: NB_META, laid out as BIKINI_META) and
         kaitlyn_nb_run.webp (NB_RUN_META)
  Kaitlyn-Ready battle stance|Play flute|Victory|Kick|Karate Kick|Harvest Moon|Low Kick|Hurricane Kick.png  512 px cells, a 2 s clip's
      56 frames 8 across (BATTLE: which are kept), each starting in the same stance (battle stance (small, for animating).png) -> assets/sprites/battle_nb.png, NB_BATL_META (as BATL_BIKINI_META)
  kaitlyn - knocked out.png -> ko_kaitlyn_nb.png (NB_KO, as KO_ART's)
  kaitlyn - nightbloom - portrait.png (and '... - battle.png' when there is one) -> portrait_nb.png, portrait_nb_battle.png
  reference south.png -> doll_nb.png (the Wardrobe screen's figure)
and beside each its parts map, <name>_parts.png (red: the part's number in STYLE_PARTS, which js/data/nightbloom.js adds NB_PARTS
to; blue: under a freckle, the skin's lightness), found here by colour (find), not by build_style.py, which doesn't know these sets.
The parts are found on each sheet before it's written, and the sheet is then made ready for the game's dyes (finish): the five key
colours are stored as greys (their light and shade) and her line has no colour in it.
Everything's written to js/data/nightbloom.js. Sized so her body is as big as in her everyday sheets: her bun adds to her height.
--check DIR writes pictures to look at: each sheet's parts in colour, and painted as the game would."""
import json, os, sys
import cv2, numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outline
import build_outfits as BO
import build_battle as BB

ROOT = BB.ROOT
ART = os.path.join(BB.ART, 'outfits', 'nightbloom')
SPR = os.environ.get('NB_OUT') or os.path.join(ROOT, 'assets', 'sprites')          # (NB_OUT=<folder>: a trial build written there, the game's files left alone)
OUT_JS = os.path.join(os.environ['NB_OUT'], 'nightbloom.js') if os.environ.get('NB_OUT') else os.path.join(ROOT, 'js', 'data', 'nightbloom.js')
BASE = ['skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'eyes', 'boots', 'freckles', 'bikini', 'lips', 'glasses', 'blush', 'legs']   # (build_style.py's STYLE_PARTS)
NB_PARTS = ['dress', 'sash', 'flower', 'gloves', 'stockings', 'nbboots']
PARTS = BASE + NB_PARTS
N = {k: i + 1 for i, k in enumerate(PARTS)}
DIRS = BO.DIRS
FILE_DIR = {'up': 'up', 'northeast': 'northeast', 'east': 'right', 'southeast': 'southeast', 'down': 'down', 'southwest': 'southwest', 'west': 'left', 'northwest': 'northwest'}
FIG_H = 169                    # her figure, bun to boots (her everyday one is 165 to the top of her head: eyes to feet the same)
CH, FOOT = 204, 185            # a cell's height, and where her feet stand in it
MAX_W = 4096
IDLE_N, WALK_N, RUN_N = 28, 0, 0     # frames kept of each row (0: all of them)
E2 = lambda a, b: list(range(a, b + 1, 2))
# (name, sheet, the frames kept of its 56, none: all). Her ready loop keeps them all, one slow breath; the kicks every frame of
# their wind-up and every other after, so each lands on the frame Big Bro's Backyard shows for it (YARD_KICK's hit: kick 9, karate 11,
# low 8, moon 9, hurricane 5). Karate Kick: the spin (8-18), the kick (20-35), her knee bent and her foot straight down (36-44)
BATTLE = [('stance', 'Kaitlyn-Ready battle stance.png'), ('flute', 'Kaitlyn-Play flute.png', E2(0, 50)), ('victory', 'Kaitlyn-Victory.png', E2(0, 28)),
          ('kick', 'Kaitlyn-Kick.png', list(range(7, 17)) + E2(18, 36)),
          ('karate', 'Kaitlyn-Karate Kick.png', [6, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 24, 28, 32, 35, 36, 38, 40, 42, 44]),
          ('moon', 'Kaitlyn-Harvest Moon.png', E2(4, 40)), ('low', 'Kaitlyn-Low Kick.png', [6, 8, 9, 10, 11, 12, 13, 14, 15] + E2(16, 32)),
          ('hurricane', 'Kaitlyn-Hurricane Kick.png', E2(6, 44)),
          ('kick2', 'Kaitlyn-Kick 2.png', [0, 6, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 22, 26, 28, 29, 30, 31, 33, 35, 39, 44, 55]),
          ('focus', 'Kaitlyn-Focus.png', list(range(15))), ('item', 'Kaitlyn-Item.png', list(range(18))),
          ('nod', 'Kaitlyn-Nods off.png', [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16] + list(range(24, 51, 3)))]       # (her second plain attack, a turning back kick: her leg out on its frame 10)

# ---- finding her parts ----
KEYS = {'dress': (19, 33), 'stockings': (34, 50), 'sash': (80, 101), 'nbboots': (103, 122), 'flower': (123, 146), 'gloves': (147, 172)}     # (OpenCV hue)


def hsv_of(f): return [c.astype(np.int32) for c in cv2.split(cv2.cvtColor(np.ascontiguousarray(f[..., :3]), cv2.COLOR_BGR2HSV))]


def lch(f):
    lab = cv2.cvtColor(np.ascontiguousarray(f[..., :3]), cv2.COLOR_BGR2LAB).astype(np.float32)
    A, B = lab[..., 1] - 128, lab[..., 2] - 128
    return lab[..., 0] * 100 / 255, np.hypot(A, B), np.degrees(np.arctan2(B, A))


def near(m, r=1): return cv2.dilate(m.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)) > 0


def comps(m, conn=8):
    n, lab, st, cen = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=conn)
    return n, lab, st, cen


def find(f, portrait=False):
    """a frame's parts: (p: each pixel's part number, bl: under a freckle the skin's lightness)"""
    a = f[..., 3] > 40; p = np.zeros(f.shape[:2], np.uint8); bl = np.zeros_like(p)
    if not a.any(): return p, bl
    H, S, V = hsv_of(f); L, C, h = lch(f)
    area = int(a.sum()); small = max(2, area // 4000)
    # the key colours (and the flowers' purple): strong and bright, each patch judged whole
    key = {}
    for k, (h0, h1) in KEYS.items():
        m = a & (H >= h0) & (H <= h1) & (S >= (70 if k == 'flower' else 60)) & (V >= (55 if k == 'flower' else 45))
        n, lab, st, _ = comps(m)
        key[k] = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= small])
    # (purple that's only the soft edge where the sash or a boot meets a glove isn't a flower: flowers are on the dress or in her hair)
    # (in a portrait her skin in shadow, under her chin, is as red as her hair but lighter and softer: it was dyed with it. Not on
    # the sprites, where her hair's own highlights are as soft)
    shade = (L >= 58) & (C < 50) if portrait else np.zeros_like(a)
    hair0 = a & (C >= 40) & (h >= 30) & (h <= 64) & ~shade
    dark = a & (L < 30) & (C < 20)
    skinish = a & (h > 12) & (h < 82) & (C >= 8) & (C < 46) & (L >= 52)
    ring = lambda i: near(lab == i, 2) & (lab != i)
    # (the dress's yellow: not a flower's yellow middle, nor, in a portrait, her gold earrings, a small patch with skin and hair round it)
    n, lab, st, _ = comps(key['dress']); fl0 = key['flower']
    drop = [i for i in range(1, n) if (ring(i) & fl0).sum() >= 0.4 * max(1, (ring(i) & a).sum())
            or st[i, 4] < area * 0.004 and (ring(i) & (skinish | hair0)).sum() >= 0.6 * max(1, (ring(i) & a).sum()) and not (near(lab == i, 3) & key['sash']).any()]
    key['dress'] &= ~np.isin(lab, drop)
    n, lab, st, _ = comps(key['flower'])
    key['flower'] = np.isin(lab, [i for i in range(1, n) if (ring(i) & (dark | hair0 | key['dress'])).sum() >= 0.25 * max(1, (ring(i) & a).sum()) and not (ring(i) & key['gloves']).sum() > 0.3 * (ring(i) & a).sum()])
    n, lab, st, _ = comps(key['flower'])                 # (and a long thin line of it is the trim, its cyan gone purplish where it's thin and dark)
    thin_ = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 5 and max(st[i, 2], st[i, 3]) > 3.2 * st[i, 4] ** 0.5])
    key['flower'] &= ~thin_; key['sash'] |= thin_
    n, lab, st, _ = comps(key['stockings'])              # (nor are the little leaves by a flower her stockings)
    # (her stockings are the key's own strong bright lime, each patch's middle S 180+ and V 180+; an embroidered leaf is a dull dark
    # green, 60-140 and 50-110. Told apart by that, wherever the leaf is: by where it was (small, with a flower beside it), the
    # doll's bigger leaves and any a little way from a flower were dyed with her stockings. A portrait has no stockings at all)
    if portrait: leaf = [i for i in range(1, n) if st[i, 4] < area * 0.03 and (ring(i) & (key['flower'] | hair0)).sum() >= 0.2 * max(1, (ring(i) & a).sum())]
    else:
        leaf = [i for i in range(1, n) if np.median(S[lab == i]) < LEAF_S or np.median(V[lab == i]) < LEAF_V]
        if leaf:                # (but not a stocking's own shaded edge, a dull patch cut off from it by a drawn line: it stayed green on her leg)
            bright = near(np.isin(lab, [i for i in range(1, n) if i not in leaf]), 2); leaf = [i for i in leaf if not (bright & (lab == i)).any()]
    leaves = np.isin(lab, leaf); key['stockings'] &= ~leaves
    if portrait: key['stockings'][:] = False
    else: leaves |= a & (H >= 28) & (H <= 62) & (S >= 45) & (V >= 30) & (S < LEAF_S) & near(leaves, 2) & ~key['stockings']      # (and their soft edges)
    # (the trim's cyan drifts to the boots' blue where it's thin and dark, and a boot's blue to cyan at its edge: a small patch of
    # one that touches the other and is nowhere near the rest of its own is the other's)
    for x, y in (('nbboots', 'sash'), ('sash', 'nbboots')):
        n, lab, st, _ = comps(key[x])
        if n < 3: continue
        big = st[1:, 4].max(); main = near(np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 0.2 * big]), 4)
        swap = np.isin(lab, [i for i in range(1, n) if st[i, 4] < 0.2 * big and not (main & (lab == i)).any() and (near(lab == i, 1) & key[y]).any()])
        key[x] &= ~swap; key[y] |= swap
    # (and a speck of the sash's cyan with her skin all round it is an eye)
    # (and a patch of the gloves' pink in the dress, no skin by it, is a flower drawn pinker than the rest)
    n, lab, st, _ = comps(key['gloves'])
    fl = np.isin(lab, [i for i in range(1, n) if (ring(i) & (dark | key['dress'])).sum() >= 0.5 * max(1, (ring(i) & a).sum()) and (ring(i) & skinish).sum() <= 0.05 * max(1, (ring(i) & a).sum())])
    key['gloves'] &= ~fl; key['flower'] |= fl
    # (nor is her tongue, when she laughs: a small duller pink with her skin round it)
    big = max([st[i, 4] for i in range(1, n)] or [0])
    key['gloves'] &= ~np.isin(lab, [i for i in range(1, n) if st[i, 4] < 0.3 * big and np.median(S[lab == i]) < 175 and (ring(i) & skinish).sum() >= 0.5 * max(1, (ring(i) & a).sum())])
    n, lab, st, _ = comps(key['sash'])
    key['sash'] &= ~np.isin(lab, [i for i in range(1, n) if st[i, 4] <= area * 0.004 and (ring(i) & skinish).sum() >= 0.5 * max(1, (ring(i) & a).sum())])
    anykey = leaves.copy()
    for k in key: anykey |= key[k]
    # her hair: strong warm red; her skin: warm, lighter and softer
    hair = hair0 & ~anykey
    n, lab, st, _ = comps(hair); soft = a & (h > 12) & (h < 82) & (C >= 8) & (C < 46) & (L >= 52); tot = max(1, int(hair.sum()))
    def lone(i):              # (a little warm patch with her skin all round it is her mouth, not a lock of hair)
        r = near(lab == i, 3) & (lab != i) & a; return st[i, 4] < tot * 0.02 and (r & soft).sum() >= 0.7 * max(1, r.sum())
    hair = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= small * 3 and not lone(i)])
    for _ in range(3): hair |= a & ~anykey & (C >= 34) & (h >= 28) & (h <= 66) & (L < 78) & ~shade & near(hair)
    skin = a & ~hair & ~anykey & (h > 12) & (h < 82) & (C >= 8) & ((C < 46) | shade) & (L >= 52)
    n, lab, st, _ = comps(skin); skin = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= small * 2])
    # her eyes: small green patches with her skin round them (not her hair clip's leaves)
    eyes = a & (H >= 40) & (H <= 100) & (S >= (40 if portrait else 30)) & (V >= (45 if portrait else 60)) & ~anykey & ~hair
    n, lab, st, _ = comps(eyes); keep = []
    for i in range(1, n):
        r = near(lab == i, 14 if portrait else 2) & (lab != i) & a
        if portrait:
            if st[i, 4] <= area * 0.02 and (r & skin).sum() > (r & (hair | key['flower'])).sum() and (r & skin).sum() >= 0.2 * r.sum(): keep.append(i)
        # (on a sprite an eye is two or three dull green pixels under her fringe, more hair round it than skin: any skin by it will
        # do, and none of the dress or a flower, whose leaves are the same green)
        elif st[i, 4] <= max(6, area * 0.004) and (r & skin).sum() >= 2 and not (r & (key['flower'] | key['dress'] | key['sash'] | key['stockings'])).any(): keep.append(i)
    eyes = np.isin(lab, keep)
    for k, m in (('skin', skin), ('hair', hair), ('eyes', eyes)): p[m] = N[k]
    for k in KEYS: p[key[k]] = N[k]
    p[leaves & (p != N['flower'])] = LEAF           # (no part: they stay green whatever she wears; to_edge keeps the parts beside them off)
    if portrait:
        import recolor_preview as R, build_doll
        fr = R.freckles(f, skin, True, eyes) & skin
        lp, blu = build_doll.face_parts(f, eyes, hair)
        p[lp & (p == N['skin'])] = N['lips']; p[blu & (p == N['skin']) & ~fr] = N['blush']
        if fr.any():
            nof = R.freckle(f, {'freckles': fr}, 0.0); p[fr] = N['freckles']
            bl[fr] = cv2.cvtColor(np.ascontiguousarray(nof[..., :3]), cv2.COLOR_BGR2LAB)[..., 0][fr]
    return p, bl


LEAF, LEAF_S, LEAF_V = 255, 125, 120          # (a leaf's mark in find's parts, taken out by to_edge; under these it's a leaf, not a stocking)
RELAX = {'dress': (18, 33), 'stockings': (34, 54), 'sash': (76, 103), 'nbboots': (102, 123), 'gloves': (146, 175)}
def to_edge(p, f, portrait=False):
    """each part out to the line beside it: the soft pixels between a part and a drawn line join it, when they're its colour"""
    a = f[..., 3] > 40; line = outline.on_line(f) if not portrait else np.zeros_like(a)
    H, S, V = hsv_of(f); L, C, h = lch(f)
    like = {k: (H >= h0) & (H <= h1) & (S >= 45) & (V >= 35) for k, (h0, h1) in RELAX.items()}
    like['flower'] = (H >= 120) & (H <= 150) & (S >= 40) & (V >= 40)
    warm = (C >= 12) & (h >= 15) & (h <= 72)
    like['hair'] = (C >= 22) & (h >= 24) & (h <= 70)
    like['skin'] = (h > 8) & (h < 86) & (C >= 6) & (C < 50) & (L >= 38)
    for _ in range(3 if not portrait else 5):
        free = a & (p == 0) & ~line & (f[..., :3].max(2) > 26)
        if not free.any(): break
        grown = False
        for k in ('stockings', 'dress', 'sash', 'nbboots', 'gloves', 'flower', 'hair', 'skin'):
            m = free & like[k] & near(p == N[k])
            if m.any(): p[m] = N[k]; free &= ~m; grown = True
        if not grown: break
    for k, (h0, h1) in KEYS.items():        # (and no speck of a key colour is left as it is)
        if k == 'dress': p[a & (p == 0) & ~line & (H >= h0) & (H <= h1) & (S >= 60) & (V >= 40) & near(p == N[k], 4)] = N[k]
        elif k != 'flower': p[a & (p == 0) & ~line & (H >= h0 - (3 if k != 'stockings' else 0)) & (H <= h1 + 2) & (S >= 40) & (V >= 24) & near(p == N[k], 4)] = N[k]
    # (the trim where it's drawn dark and greenish, a thin line along the dress: the idle pack's)
    p[a & (p == 0) & ~line & (H >= 56) & (H <= 104) & (S >= 35) & (V >= 20) & near(p == N['dress'], 2) & ~near(p == N['skin'], 1)] = N['sash']
    keyp = np.isin(p, [N[k] for k in RELAX])
    if not portrait:
        # (her hair's dark shade and the soft pixels at its edge, left as no part or taken by the dress: dyed blonde, they stayed red)
        for _ in range(2):
            m = a & ~line & (p == 0) & warm & (L < 52) & (C >= 20) & near(p == N['hair'])           # (her lashes and brows are duller)
            if not m.any(): break
            p[m] = N['hair']
        # (and the soft pixels where two key colours meet, a hue of neither, teal between a stocking and a boot: the nearest's)
        m = a & (p == 0) & ~line & (S >= 50) & (V >= 30) & (~warm | ((H >= 16) & (H <= 54) & (S >= 110))) & ~((H >= 112) & (H <= 152)) & near(keyp, 1)
        if m.any():
            _, idx = cv2.distanceTransformWithLabels((~keyp).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
            ys, xs = np.nonzero(keyp); src = np.zeros(idx.max() + 1, np.uint8); src[idx[ys, xs]] = p[ys, xs]; p[m] = src[idx][m]
            keyp = np.isin(p, [N[k] for k in RELAX])
    # (and the trim's dark cyan by her arm, which the rule above leaves for fear of a line drawn on her skin)
    p[a & (p == 0) & ~line & (H >= 76) & (H <= 104) & (S >= 60) & (V >= 40) & (near(p == N['sash'], 3) | near(p == N['dress'], 2))] = N['sash']
    keyp = np.isin(p, [N[k] for k in RELAX])
    # what finish() takes the colour out of: her line, and the dark soft pixels beside a key colour or her hair that are no part
    leaf = p == LEAF; p[line | leaf] = 0
    grey = a & (p == 0) & ~leaf & (f[..., :3].max(2) <= 80) & (line | near(keyp, 1) | (near(p == N['hair'], 1) if not portrait else False))
    return p, grey


FLOWER_L, FLOWER_UP, FLOWER_C, FLOWER_UNDER = 38, 2.4, 1.5, 400       # on a sprite under this tall a frame's flowers are lifted to this lightness (Lab) on average: at most this many times lighter, and stronger
def finish(f, p, grey):
    """a frame made ready for the game's dyes, its parts known: the five key colours made grey, their light and shade kept (the
    game paints them from the parts map and never shows them, and as colours a lossy sheet bled them into her line: a blue rim
    round her boots, teal flecks); and no colour left in her line"""
    g = np.isin(p, [N[k] for k in RELAX]) | grey
    ys = np.nonzero((f[..., 3] > 40).any(1))[0]; fl = (p == N['flower']) if len(ys) and ys[-1] - ys[0] < FLOWER_UNDER else np.zeros_like(g)
    if g.any() or fl.any():
        lab = cv2.cvtColor(np.ascontiguousarray(f[..., :3]), cv2.COLOR_BGR2LAB).astype(np.float32); lab[..., 1][g] = 128; lab[..., 2][g] = 128
        # (the embroidery, shrunk to a sprite, came out a dim grey-purple: on a pale dress it read as black blots)
        if fl.any():
            k = float(np.clip(FLOWER_L * 2.55 / max(1.0, lab[..., 0][fl].mean()), 1, FLOWER_UP)); kc = min(k, FLOWER_C)
            lab[..., 0][fl] *= k; lab[..., 1][fl] = 128 + (lab[..., 1][fl] - 128) * kc; lab[..., 2][fl] = 128 + (lab[..., 2][fl] - 128) * kc
        f[g | fl, :3] = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)[g | fl]
    return f


def parts_sheet(sheet, rects, portrait=False):
    """the parts map of a whole sheet (BGR: blue the freckles' skin, green nothing, red the part), found before the sheet's
    written, and the sheet itself made ready for the game (finish)"""
    P = np.zeros(sheet.shape[:2] + (3,), np.uint8)
    for x, y, w, h in rects:
        f = np.ascontiguousarray(sheet[y:y + h, x:x + w])
        if f[..., 3].max() == 0: continue
        p, bl = find(f, portrait); p, grey = to_edge(p, f, portrait)
        P[y:y + h, x:x + w, 2] = p; P[y:y + h, x:x + w, 0] = bl; sheet[y:y + h, x:x + w] = finish(f, p, grey)
    return P


# ---- painting, as the game does (for --check) ----
LOOKS = {'own': {'dress': (26, 24, 30), 'sash': (86, 52, 140), 'flower': None, 'gloves': (36, 34, 40), 'stockings': (36, 34, 40), 'nbboots': (40, 38, 44)},
         'red': {'dress': (232, 226, 210), 'sash': (214, 170, 56), 'flower': None, 'gloves': (238, 236, 230), 'stockings': (238, 236, 230), 'nbboots': (120, 30, 36), 'hair': (226, 196, 120), 'eyes': (70, 110, 220)}}       # (a pale look: what shows a part found wrong)


def paint(sheet, P, look):
    out = sheet.copy(); lab = cv2.cvtColor(np.ascontiguousarray(sheet[..., :3]), cv2.COLOR_BGR2LAB).astype(np.float32); p = P[..., 2]
    for k, rgb in look.items():
        m = (p == N[k]) & (sheet[..., 3] > 0)
        if rgb is None or not m.any(): continue
        t = cv2.cvtColor(np.uint8([[rgb[::-1]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32); mean = lab[m].mean(0)
        con = {'flower': 1.0, 'hair': 1.1, 'eyes': 1.0}.get(k, 0.45 + 0.5 * (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255)       # (nbContrast, 73-nightbloom.js)
        w = np.clip((lab[m][:, 0] * 100 / 255 - 6) / 10, 0, 1)[:, None]
        new = np.stack([t[0] + (lab[m][:, 0] - mean[0]) * con, t[1] + (lab[m][:, 1] - mean[1]) * 0.15, t[2] + (lab[m][:, 2] - mean[2]) * 0.15], 1)
        lab[m] = new * w + lab[m] * (1 - w)
    out[..., :3] = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    return out


COLS = {'skin': (150, 190, 255), 'hair': (0, 100, 255), 'eyes': (0, 255, 0), 'freckles': (0, 0, 120), 'lips': (120, 120, 255), 'blush': (200, 160, 255), 'dress': (0, 210, 255),
        'sash': (255, 255, 0), 'flower': (255, 0, 160), 'gloves': (200, 0, 255), 'stockings': (0, 255, 160), 'nbboots': (255, 60, 0)}       # (BGR)
def check(name, sheet, P, d, crop=None, zoom=1):
    """parts in colour | her painted in her own look | in another, over pink"""
    if not d: return
    x0, y0, x1, y1 = crop or (0, 0, sheet.shape[1], sheet.shape[0]); s = sheet[y0:y1, x0:x1]; q = P[y0:y1, x0:x1]
    def on(im, bg=(200, 80, 255)):
        al = im[..., 3:] / 255.; return (im[..., :3] * al + np.array(bg) * (1 - al)).astype(np.uint8)
    pc = np.zeros(s.shape[:2] + (3,), np.uint8); pc[s[..., 3] > 0] = (255, 255, 255)
    for k, c in COLS.items(): pc[q[..., 2] == N[k]] = c
    pc[s[..., 3] == 0] = (200, 80, 255)
    row = np.hstack([on(s), pc, on(paint(s, q, LOOKS['own'])), on(paint(s, q, LOOKS['red']))])
    if zoom != 1: row = cv2.resize(row, None, fx=zoom, fy=zoom, interpolation=cv2.INTER_NEAREST if zoom > 1 else cv2.INTER_AREA)
    os.makedirs(d, exist_ok=True); cv2.imwrite(os.path.join(d, name + '.png'), row)


# ---- the sheets ----
def frames_of(kind, d):
    im = cv2.imread(os.path.join(ART, 'Kaitlyn-iso_%s_%s.png' % (kind, FILE_DIR[d])), cv2.IMREAD_UNCHANGED)
    if im is None: raise SystemExit('missing %s %s' % (kind, d))
    fr = BO.cells(im, 0, 256); n = {'idle': IDLE_N, 'walk': WALK_N, 'run': RUN_N}[kind]
    if kind == 'walk': fr = fr[:period(fr)]
    if kind == 'run' and len(fr) > 40: fr = fr[:period(fr, 27, 37)]       # (all 56 frames of the clip are three strides and a bit: two of them, as RUN_CYCLE plays a row)
    if n and n < len(fr): fr = thin(fr, n)
    return [clean(f) for f in fr]


def thin(fr, n): return [fr[int(i * len(fr) / n)] for i in range(n)] if n < len(fr) else fr


STEP = 12.8                    # frames to a step in AutoSprite's walk
def period(fr, lo=18, hi=46):
    """how many frames of a walk make a loop: the first frame that's most like the first again (the packs' walks aren't cut to one:
    facing right it comes round after two steps, facing left after three)"""
    g = [cv2.resize(f, (64, 64), interpolation=cv2.INTER_AREA).astype(np.float32) for f in fr]
    D = [np.abs(g[0] - g[i]).mean() for i in range(len(g))]; hi = min(len(fr), hi)
    best = min(D[lo:hi]); return next(i for i in range(lo, hi) if D[i] <= best + 0.5)


def clean(f):
    """a frame with the loose specks AutoSprite's cut-out leaves round her gone"""
    n, lab, st, _ = comps(f[..., 3] > BO.ALPHA)
    if n > 2:
        big = st[1:, 4].max(); f = f.copy(); f[np.isin(lab, [i for i in range(1, n) if st[i, 4] < big * 0.02])] = 0
    return f


def warm_hair(f):
    """her bun where AutoSprite's video let it fade to grey (her victory, once she stands up): the grey joined to her hair above
    her face given her hair's colour again, its light and shade kept"""
    a = f[..., 3] > 40
    if not a.any(): return f
    lab = cv2.cvtColor(np.ascontiguousarray(f[..., :3]), cv2.COLOR_BGR2LAB).astype(np.float32); L, C, h = lch(f)
    hair = a & (C >= 40) & (h >= 30) & (h <= 64)
    if hair.sum() < 50: return f
    ys, xs = np.nonzero(hair); top = np.nonzero(a.any(1))[0][0]; x0, x1 = xs.min() - 4, xs.max() + 4
    zone = np.zeros_like(a); zone[top:ys.max() + 2, max(0, x0):x1] = True
    grey = a & zone & (C < 34) & (L > 22) & (L < 82) & ~((h > 250) | (h < -60))
    H, S, V = hsv_of(f); grey &= ~((H >= 120) & (H <= 150) & (S >= 60))                 # (not her clip's flower)
    grey &= ~((H >= 35) & (H <= 105) & (S >= 22))            # (nor her eyes, a dull green at this size: they were given her hair's colour, and no contacts reached them)
    n, lb, st, _ = comps(grey | hair)
    keep = np.isin(lb, [i for i in range(1, n) if (hair & (lb == i)).sum() >= 30]) & grey
    if keep.sum() < 12: return f
    m = hair & (L > 40); a0, b0, L0 = np.median(lab[..., 1][m]), np.median(lab[..., 2][m]), np.median(lab[..., 0][m])
    k = np.clip(lab[..., 0][keep] / L0, 0.35, 1.15)
    lab[..., 1][keep] = 128 + (a0 - 128) * k; lab[..., 2][keep] = 128 + (b0 - 128) * k
    lab[..., 0][keep] = np.clip(lab[..., 0][keep] * 0.92, 0, 255)
    out = f.copy(); out[..., :3] = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    return out


def even_sheet(sheet, rects, t, apart=outline.APART):
    for x, y, w, h in rects: sheet[y:y + h, x:x + w] = outline.even_line(sheet[y:y + h, x:x + w].copy(), t, False, apart)
    return sheet


def rows_sheet(rows, scale, cw, file, per=None):
    strips = [BO.pack(fr, scale, BO.ground(fr), cw) for fr in rows]
    sheet = np.zeros((BO.CH * len(strips), max(s.shape[1] for s in strips), 4), np.uint8)
    for i, s in enumerate(strips): sheet[i * BO.CH:(i + 1) * BO.CH, :s.shape[1]] = s
    rects = [(k * cw, i * BO.CH, cw, BO.CH) for i, fr in enumerate(rows) for k in range(len(fr))]
    even_sheet(sheet, rects, outline.MAP_T); P = parts_sheet(sheet, rects)
    cv2.imwrite(os.path.join(SPR, file), sheet, [cv2.IMWRITE_WEBP_QUALITY, int(os.environ.get('NB_Q') or 101)])   # lossless (the user, Dec 22: worth it for her best outfit)
    cv2.imwrite(os.path.join(SPR, file[:-5] + '_parts.png'), P, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return cv2.imread(os.path.join(SPR, file), cv2.IMREAD_UNCHANGED), rects, P       # (as the game will have it)


def build_map(chk):
    """the map's sheets, from the full-size frames (nb_hires.py). Beside each: its parts map (red: the part most of a pixel is; green: the
    other part in it, 0 her outline or a leaf; blue: how much is the first, 255 all of it), and <name>_mix.png, those mixed pixels'
    second colours, one after another in the sheet's order (the game mixes them back once both are painted: styleBuild)"""
    import nb_hires as X
    src = lambda k, d: os.path.join(ART, 'full size', '%s_%s.png' % (k, FILE_DIR[d]))
    from concurrent.futures import ProcessPoolExecutor
    pool = ProcessPoolExecutor(max(1, min(int(os.environ.get('NB_WORKERS', 6)), (os.cpu_count() or 4) - 2)))        # (a row to a worker, each reading its own sheet: all of them at once is too much for the machine's memory)
    todo = {(d, k): pool.submit(X.measure, src(k, d), {'walk': (18, 46), 'run': (27, 37)}.get(k), period) for d in DIRS for k in ('idle', 'walk', 'run')}
    M = {o: r.result() for o, r in todo.items()}; f0 = M[('down', 'idle')]; scale = (FIG_H - 2 * outline.MAP_T) / (f0[4] - f0[3] + 1); mid = X.CELL / 2
    room = lambda ks: int(np.ceil((max(M[o][2] for o in M if o[1] in ks) + 1 + outline.MAP_T / scale) * scale * 2)) + 2
    cw, rw = room(('idle', 'walk')), room(('run',)); cw += cw % 2; rw += rw % 2; steps = {d: max(2, round(M[(d, 'walk')][0] / STEP)) for d in DIRS}
    def sheet(order, w, file):
        pick = [thin(list(range(1 if o[1] == 'idle' else 0, M[o][0])), min(IDLE_N if o[1] == 'idle' else 999, MAX_W // w)) for o in order]; W = w * max(map(len, pick)); im = np.zeros((CH * len(order), W, 4), np.uint8); P = np.zeros(im.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros(im.shape[:2] + (3,), np.uint8)
        job = [pool.submit(X.row, src(o[1], o[0]), pk, M[o][0], o[1] == 'idle', scale, mid, M[o][1] + 1 + outline.MAP_T / scale, w, CH, FOOT + 1, outline.MAP_T, N) for o, pk in zip(order, pick)]
        for i, r in enumerate(job):
            for j, (out, pa, bcol, pb, m) in enumerate(r.result()):
                s = np.s_[i * CH:(i + 1) * CH, j * w:(j + 1) * w]; im[s] = out; P[s] = np.dstack([m, pb, pa]); B[s] = bcol
        q = B[P[..., 0] < 255]; h = -(-len(q) // MAX_W); X2 = np.zeros((h * MAX_W, 3), np.uint8); X2[:len(q)] = q
        cv2.imwrite(os.path.join(SPR, file), im, [cv2.IMWRITE_WEBP_QUALITY, 101]); n_ = file[:-5]
        cv2.imwrite(os.path.join(SPR, n_ + '_parts.png'), P, [cv2.IMWRITE_PNG_COMPRESSION, 9]); cv2.imwrite(os.path.join(SPR, n_ + '_mix.png'), X2.reshape(h, MAX_W, 3), [cv2.IMWRITE_PNG_COMPRESSION, 9])
        print(file, W, 'x', im.shape[0], 'cells', w, '| mixed pixels', len(q)); return [len(r) for r in pick]
    order = [(d, k) for d in DIRS for k in ('idle', 'walk')]
    n1 = sheet(order, cw, 'kaitlyn_nb.webp'); n2 = sheet([(d, 'run') for d in DIRS], rw, 'kaitlyn_nb_run.webp'); pool.shutdown()
    return {'NB_META': {'img': 'assets/sprites/kaitlyn_nb.webp', 'cw': cw, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': [dict({'dir': d, 'anim': k, 'n': n1[i]}, **({'steps': steps[d]} if k == 'walk' else {})) for i, (d, k) in enumerate(order)]},
            'NB_RUN_META': {'img': 'assets/sprites/kaitlyn_nb_run.webp', 'cw': rw, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': [{'dir': d, 'n': n2[i]} for i, d in enumerate(DIRS)]}}


POSE_KEEP = 42                  # the pose's frames kept (it's still after that)
def build_pose(chk):
    """her fit check in it (Dec 30: js/129-fit-check.js): a little hop into a pose, hand on her hip. The art folder's 'Kaitlyn-Fit check.png', at the video's
    own size on AutoSprite's grey, her bun put back where her hop took it off the top of the picture (mend_top)"""
    import nb_hires as X
    f = os.path.join(ART, 'full size', 'fit check.png'); al0 = X.frames(os.path.join(ART, 'full size', 'idle_down.png'))[0]; fr = X.frames(f)[:POSE_KEEP]
    span = lambda g: np.nonzero((X.cut(g)[..., 3] > 0).any(1))[0][[0, -1]]
    a, b = span(al0); scale = (FIG_H - 2 * outline.MAP_T) / (b - a + 1); a2, b2 = span(fr[0]); scale *= (b - a) / (b2 - a2)
    fr = X.mend_top(fr, PAD := 40); xs = [np.nonzero((X.cut(g)[..., 3] > 0).any(0))[0][[0, -1]] for g in fr]; mid = X.CELL / 2
    cw = int(np.ceil((max(np.abs(x - mid).max() for x in xs) + 2 + outline.MAP_T / scale) * scale * 2)) + 2; cw += cw % 2; gy = b2 + PAD + 1 + outline.MAP_T / scale; ch, foot = CH + 14, FOOT + 14
    lb = [X.label(g, N) for g in fr]; st = X.settled(fr, lb, N, False); per = MAX_W // cw; rows = -(-len(fr) // per); im = np.zeros((ch * rows, cw * min(per, len(fr)), 4), np.uint8)
    P = np.zeros(im.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros(im.shape[:2] + (3,), np.uint8)
    for i, (c, body, p) in enumerate(st):
        out, pa, bcol, pb, m = X.shrink(c, scale, mid, gy, cw, ch, foot + 1, outline.MAP_T, N, known=(body, p), gaps=True); s = np.s_[i // per * ch:(i // per + 1) * ch, i % per * cw:(i % per + 1) * cw]; im[s] = out; P[s] = np.dstack([m, pb, pa]); B[s] = bcol
    q = B[P[..., 0] < 255]; w = im.shape[1]; h = -(-len(q) // w); X2 = np.zeros((h * w, 3), np.uint8); X2[:len(q)] = q
    cv2.imwrite(os.path.join(SPR, 'kaitlyn_nb_pose.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 101]); cv2.imwrite(os.path.join(SPR, 'kaitlyn_nb_pose_parts.png'), P, [cv2.IMWRITE_PNG_COMPRESSION, 9]); cv2.imwrite(os.path.join(SPR, 'kaitlyn_nb_pose_mix.png'), X2.reshape(h, w, 3), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    check('pose', im, P, chk); print('kaitlyn_nb_pose.webp', im.shape[1], 'x', im.shape[0], 'cells', cw, 'x', ch, len(fr), 'frames')
    return {'NB_POSE': {'img': 'assets/sprites/kaitlyn_nb_pose.webp', 'cw': cw, 'ch': ch, 'foot': foot, 'n': len(fr), 'per': per}}


def build_map_small(chk):
    """(the first way, from the 256 px sheets: kept to compare; nothing calls it)"""
    BO.CH, BO.FOOT = CH, FOOT
    sets = {(d, k): frames_of(k, d) for k in ('idle', 'walk', 'run') for d in DIRS}
    f0 = sets[('down', 'idle')][0]; ys = np.where((f0[..., 3] > BO.ALPHA).any(1))[0]; scale = FIG_H / (ys[-1] - ys[0] + 1)
    cw = max(BO.width_needed(fr, scale) for (d, k), fr in sets.items() if k != 'run'); rw = max(BO.width_needed(sets[(d, 'run')], scale) for d in DIRS)
    steps = {d: max(2, round(len(sets[(d, 'walk')]) / STEP)) for d in DIRS}
    for (d, k), fr in sets.items(): sets[(d, k)] = thin(fr, MAX_W // (rw if k == 'run' else cw))      # (no sheet wider than a phone can draw)
    order = [(d, k) for d in DIRS for k in ('idle', 'walk')]
    sh, rects, P = rows_sheet([sets[o] for o in order], scale, cw, 'kaitlyn_nb.webp')
    rs, rr, RP = rows_sheet([sets[(d, 'run')] for d in DIRS], scale, rw, 'kaitlyn_nb_run.webp')
    for i, (d, k) in enumerate(order): check('map_%s_%s' % (k, d), sh, P, chk, (0, i * CH, min(sh.shape[1], cw * 12), (i + 1) * CH), 2)
    for i, d in enumerate(DIRS): check('map_run_%s' % d, rs, RP, chk, (0, i * CH, rw * 10, (i + 1) * CH), 2)
    print('map: kaitlyn_nb.webp', sh.shape[1], 'x', sh.shape[0], 'cells', cw, 'x', CH, '| run', rs.shape[1], 'x', rs.shape[0], 'cells', rw, '| scale', round(scale, 3))
    return {'NB_META': {'img': 'assets/sprites/kaitlyn_nb.webp', 'cw': cw, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': [dict({'dir': d, 'anim': k, 'n': len(sets[(d, k)])}, **({'steps': steps[d]} if k == 'walk' else {})) for d, k in order]},
            'NB_RUN_META': {'img': 'assets/sprites/kaitlyn_nb_run.webp', 'cw': rw, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': [{'dir': d, 'n': len(sets[(d, 'run')])} for d in DIRS]}}


HD = 1.3        # (her fights' sheet has this many px for each of her everyday one's: drawn at 2 screen px each she looked coarse beside the pests, whose px are about 1.4: Dec 22, the user's; NB_BATL_META.hd)
def build_battle(chk):
    """her fights' sheet, its parts found at full size like the map's (Dec 22, night: found at the game's size, her edges were jagged and the
    embroidery had specks of skin in it); beside it battle_nb_parts.png and battle_nb_mix.png, as build_map's"""
    import nb_hires as X
    from concurrent.futures import ProcessPoolExecutor
    pm = json.loads(BB.re.search(r'const POSE_META=(\{.*?\});', open(os.path.join(ROOT, 'js', 'assets.js'), encoding='utf-8').read()).group(1))
    pose = cv2.imread(os.path.join(ROOT, 'assets', 'sprites', 'pose.png'), cv2.IMREAD_UNCHANGED)[:pm['ch'], :pm['cw']]
    px0, py0, px1, py1 = BB.stance_box(pose); CW, CHh = BB.CW, BB.CH
    feet_y = (CHh + (py1 - pm['ch'])) * HD; mid_x = (CW / 2 + ((px0 + px1) / 2 - pm['cw'] / 2)) * HD; CW, CHh = round(CW * HD / 2) * 2, round(CHh * HD)
    # (her stance there is to the top of her head; here to the top of her bun: her eyes as far from her feet in both)
    k = None
    rows = []
    for name, file, *keep in BATTLE:
        im = cv2.imread(os.path.join(ART, file), cv2.IMREAD_UNCHANGED)
        if im is None: print('(no', file + ')'); continue
        nx = im.shape[1] // 512         # (AutoSprite lays 25 frames five across, all 56 of a clip eight across)
        cells = [clean(np.ascontiguousarray(im[(i // nx) * 512:(i // nx + 1) * 512, (i % nx) * 512:(i % nx + 1) * 512])) for i in range((im.shape[0] // 512) * nx)]
        cells = [c for c in cells if (c[..., 3] > 40).any()]
        fx0, fy0, fx1, fy1 = BB.bbox(cells[0])
        if k is None: k = (py1 - py0) * (FIG_H / 165.0) / (fy1 - fy0) * HD
        ox0, oy0 = round(mid_x - (fx0 + fx1) / 2 * k), round(feet_y - fy1 * k)
        if keep: cells = [cells[i] for i in keep[0]]
        if not rows: z = 485.0 / (fy1 - fy0); pool = ProcessPoolExecutor(max(1, min(int(os.environ.get('NB_WORKERS', 5)), (os.cpu_count() or 4) - 2)))          # (485: how tall she is in the map's full-size frames, which the finders' sizes are for)
        pad, w, h, sc = 182, CW + 364, CHh + 364, k / z          # (a canvas with room for a kick past her cell)
        how = dict(scale=sc, cx=(w / 2 + X.BP * k - ox0 - pad) / sc, gy=(X.BP * k - oy0 - pad) / sc, cw=w, ch=h, foot=0, line=outline.BATTLE_T * HD, N=N, flute=name == 'flute', fight=True)
        rows.append((name, pool.submit(X.battle_row, cells, z, how, name == 'stance'), pad)); del cells, im
    rows = [(name, [(t, P_, B_, x - pad - CW // 2, y - pad - CHh) for t, P_, B_, x, y in job.result()]) for name, job, pad in rows]; pool.shutdown()
    place, x, y, shelf = [], 0, 0, 0
    for name, frames in rows:
        for t, _, _, ox, oy in frames:
            h, w = t.shape[:2]
            if x + w > BB.SHEET_W: x, y, shelf = 0, y + shelf + 1, 0
            place.append((x, y)); x += w + 1; shelf = max(shelf, h)
    sheet = np.zeros((y + shelf, BB.SHEET_W, 4), np.uint8); P = np.zeros(sheet.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros_like(P); meta = {'cw': CW, 'ch': CHh, 'hd': HD, 'rows': []}; j = 0
    for name, frames in rows:
        F = []
        for t, P_, B_, ox, oy in frames:
            qx, qy = place[j]; j += 1; s = np.s_[qy:qy + t.shape[0], qx:qx + t.shape[1]]; sheet[s] = t; P[s] = P_; B[s] = B_; F.append([qx, qy, t.shape[1], t.shape[0], int(ox), int(oy)])
        meta['rows'].append({'name': name, 'n': len(F), 'f': F})
    q = B[P[..., 0] < 255]; h = -(-len(q) // BB.SHEET_W); X2 = np.zeros((h * BB.SHEET_W, 3), np.uint8); X2[:len(q)] = q
    cv2.imwrite(os.path.join(SPR, 'battle_nb_mix.png'), X2.reshape(h, BB.SHEET_W, 3), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    cv2.imwrite(os.path.join(SPR, 'battle_nb.png'), sheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    cv2.imwrite(os.path.join(SPR, 'battle_nb_parts.png'), P, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    if chk:
        for r in meta['rows']:
            y0 = min(f[1] for f in r['f']); y1 = max(f[1] + f[3] for f in r['f'])
            check('battle_' + r['name'], sheet, P, chk, (0, y0, BB.SHEET_W, y1), 1)
    print('battle_nb.png', sheet.shape[1], 'x', sheet.shape[0], '|', ', '.join('%s %d' % (n, len(f)) for n, f in rows), '| scale', round(k, 3))
    return {'NB_BATL_META': meta}


def build_ko(chk):
    import build_ko as K
    f = os.path.join(ART, 'kaitlyn - knocked out.png')
    pose = K.read(os.path.join(ROOT, 'assets', 'sprites', 'pose.png')); st = pose[:, :pose.shape[1] // 2]
    want = (st[..., 3] > 128).sum() * 0.85 * 1.04           # (as her everyday one: AREA; a little more for her dress)
    c = K.cut(K.read(f), ((0, .5), (.8, 1, 0, 190, .7))); ys, xs = np.where(c[..., 3] > 0); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    n, lab, stt, _ = comps(c[..., 3] > 128); have = stt[1:, 4].max()
    s = K.small(c, (want / have) ** 0.5); s = cv2.copyMakeBorder(s, 3, 3, 3, 3, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    s = outline.even_line(s, outline.BATTLE_T)
    h, w = s.shape[:2]; P = parts_sheet(s, [(0, 0, w, h)]); cv2.imwrite(os.path.join(SPR, 'ko_kaitlyn_nb.png'), s); cv2.imwrite(os.path.join(SPR, 'ko_kaitlyn_nb_parts.png'), P)
    check('ko', s, P, chk, None, 3); print('ko_kaitlyn_nb.png', w, 'x', h)
    return {'NB_KO': {'r': [0, 0, w, h, 73], 'ax': w // 2, 'ay': round(h * 0.7)}}


PT_BOX = (54, 14, 915, 1010)      # (what of a 1024 px portrait shows: as her bikini's, build_doll.PT_BOX)
def build_faces(chk):
    import build_doll as D
    out = {}
    for key, src, file in (('ptnb', 'kaitlyn - nightbloom - portrait.png', 'portrait_nb.png'), ('ptnbbattle', 'kaitlyn - nightbloom - portrait - battle.png', 'portrait_nb_battle.png')):
        p = os.path.join(ART, src)
        if not os.path.exists(p): continue
        im = D.white_off(cv2.imread(p, cv2.IMREAD_UNCHANGED)); x, y, w, h = PT_BOX
        wh = (im[..., :3].min(2) > 236) & (im[..., 3] > 0); n, lab, st, cen = comps(wh, 4)      # (the white left between her locks of hair and her neck: not her eyes or teeth)
        for i in range(1, n):
            if st[i, 4] > 30 and (cen[i][1] > 0.68 * im.shape[0] or cen[i][1] > 0.52 * im.shape[0] and abs(cen[i][0] - im.shape[1] / 2) > 0.1 * im.shape[1]):
                g = near(lab == i, 2) & (im[..., :3].min(2) > 150); im[g, 3] = 0
        im = im[y:y + h, x:x + w].astype(np.float32); im[..., :3] *= im[..., 3:] / 255; im = cv2.resize(im, (D.PT_W, D.PT_H), interpolation=cv2.INTER_AREA)
        im[..., :3] /= np.maximum(im[..., 3:], 1) / 255; im = np.clip(im, 0, 255).round().astype(np.uint8)
        P = parts_sheet(im, [(0, 0, D.PT_W, D.PT_H)], True); cv2.imwrite(os.path.join(SPR, file), im); cv2.imwrite(os.path.join(SPR, file[:-4] + '_parts.png'), P)
        check(key, im, P, chk); out[key] = file; print(file, D.PT_W, 'x', D.PT_H)
    return {'NB_FACES': out}


def build_doll(chk):
    import build_people as BP, build_doll as D
    im = D.trim(BP.plain_cut(cv2.imread(os.path.join(ART, 'reference south.png'), cv2.IMREAD_UNCHANGED)))
    h, w = im.shape[:2]; P = np.zeros((h, w, 3), np.uint8)
    p, bl = find(im); p, grey = to_edge(p, im, True); im = finish(im, p, grey)
    hh = int(h * 0.27); ph, pbl = find(np.ascontiguousarray(im[:hh]), True)          # (her face, found as a portrait's: eyes, freckles, lips, blush)
    for k in ('eyes', 'freckles', 'lips', 'blush'):
        m = np.zeros((h, w), bool); m[:hh] = ph == N[k]; p[m & np.isin(p, [0, N['skin'], N['eyes']])] = N[k]
    bl[:hh][ph == N['freckles']] = pbl[ph == N['freckles']]
    P[..., 2] = p; P[..., 0] = bl
    gl = (P[..., 2] == 18).astype(np.uint8); n_, l_, s_, c_ = cv2.connectedComponentsWithStats(gl)          # (a small patch over the dress is a flower of its embroidery, not a glove)
    for q_ in range(1, n_):
        if s_[q_, 4] < 300: P[..., 2][l_ == q_] = 17
    cv2.imwrite(os.path.join(SPR, 'doll_nb.png'), im); cv2.imwrite(os.path.join(SPR, 'doll_nb_parts.png'), P)
    check('doll', im, P, chk); print('doll_nb.png', w, 'x', h)
    return {'NB_DOLL': {'w': w, 'h': h}}


def main():
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    want = [a for a in sys.argv[1:] if not a.startswith('-') and a != chk] or ['map', 'pose', 'battle', 'ko', 'faces', 'doll']
    data = {}
    if os.path.exists(OUT_JS):          # (what was made before, kept for the parts not made now)
        for line in open(OUT_JS, encoding='utf-8'):
            m = BB.re.match(r'const (NB_[A-Z_]+)=(.*);\s*$', line)
            if m and m.group(1) not in ('NB_PARTS', 'NB_SETS', 'NB_MIX'): data[m.group(1)] = json.loads(m.group(2))
    for k, fn in (('map', build_map), ('pose', build_pose), ('battle', build_battle), ('ko', build_ko), ('faces', build_faces), ('doll', build_doll)):
        if k in want: data.update(fn(chk))
    sets = {'nb': 'kaitlyn_nb_parts.png', 'nbpose': 'kaitlyn_nb_pose_parts.png', 'nbrun': 'kaitlyn_nb_run_parts.png', 'batlnb': 'battle_nb_parts.png', 'konb': 'ko_kaitlyn_nb_parts.png'}
    for k, f in data.get('NB_FACES', {}).items(): sets[k] = f[:-4] + '_parts.png'
    real = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sprites')          # (a trial build, NB_OUT, of some of them still lists the rest: once it didn't, and her battle dress lost its dye)
    sets = {k: f for k, f in sets.items() if os.path.exists(os.path.join(SPR, f)) or os.path.exists(os.path.join(real, f))}
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_nightbloom.py: Kaitlyn in her Nightbloom outfit (js/73-nightbloom.js). Its parts are added to STYLE_PARTS (style.js), its sets to STYLE_SETS */\n')
        mixes = {k: f[:-10] + '_mix.png' for k, f in sets.items() if os.path.exists(os.path.join(SPR, f[:-10] + '_mix.png'))}
        fh.write('const NB_MIX=%s;\n' % json.dumps(mixes, separators=(',', ':')))       # (the sets whose pixels are two parts mixed: styleBuild)
        fh.write('const NB_PARTS=%s;\nconst NB_SETS=%s;\n' % (json.dumps(NB_PARTS), json.dumps(sets, separators=(',', ':'))))
        for k, v in data.items(): fh.write('const %s=%s;\n' % (k, json.dumps(v, separators=(',', ':'))))
        fh.write("if(typeof STYLE_PARTS!=='undefined'){ NB_PARTS.forEach(p=>{ if(!STYLE_PARTS.includes(p)) STYLE_PARTS.push(p); }); Object.assign(STYLE_SETS,NB_SETS); }\n")
    print('wrote', OUT_JS)
    if 'battle' in want and not os.environ.get('NB_OUT'):
        import nb_fingers; nb_fingers.main()          # (the orange fringe where a glove lies against the dress)


if __name__ == '__main__':
    main()
