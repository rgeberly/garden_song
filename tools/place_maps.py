#!/usr/bin/env python3
"""Walls and front layers for a place, laid out by hand object by object, the way the user
makes them (used by trace_places.py for the places in SPEC; Dec 13, 2026, second try).

The rules (the user's):
  1. A clean path everywhere she needs to go: long walls straight, corners a gentle curve or a
     single angle, never a notch to get stuck in (every shape is rounded, and the whole is
     smoothed: `finish`).
  2. Anything that would overlap her feet when she's behind it (a fence, a chair, a table, a
     tree, a roof) is either in the front layer or somewhere she can't walk onto. Where its top
     is in the front layer, a band at least her height (hk) below the bottom of what's in front
     is blocked, so she can never stand in front of it close enough for her head to go under it.
  3. Behind something she can walk where no ground is drawn (behind a counter, behind a roof):
     that's in WALK by hand.

A place's SPEC (painting px):
  hk      her height there
  walk_top, walk_left  the outline of the ground she can walk on (generously: grass tufts,
          flowers and the like too), with the shoreline found from the painting
  block   low things she can't walk on (boxes are rounded off, polygons kept as drawn)
  objects things that go in front of her, each {o: outline, split: where the front ends}:
          per column, from the outline's top t to its foot b, the front is [t, s) and [s, s+hk]
          (and on to the foot) is blocked. split None: tall, s = b + margin - hk (her height
          blocked at its foot, all above in front); a number f: s = t + f(b - t) (0.5 for a
          table: its top half in front); 1: all of it in front, her height blocked below it.
          show: the shapes of it that go in front (a rail's beams and posts), where that isn't
          its whole outline; fit: only what isn't the ground's colours (`ground`).
  walk    (after the blocks) where she walks on something raised: a boardwalk, a dock
  block_on  then things standing on those
  open    polygons always open, after everything (doorways)
"""
import cv2, numpy as np


def shape(m, p, v, r=0.38):
    """draw a box with its corners rounded (r of its short side), a polygon as drawn, or a line
    {'line': points, 'w': its width} (a rail's beam)"""
    if isinstance(p, dict):
        cv2.polylines(m, [np.array(p['line'], np.int32)], False, v, p.get('w', 4)); return
    if len(p) == 4 and isinstance(p[0], (int, float)):
        x0, y0, x1, y1 = map(int, p); rr = int(min(x1 - x0, y1 - y0) * r)
        if rr < 1: cv2.rectangle(m, (x0, y0), (x1, y1), v, -1); return
        cv2.rectangle(m, (x0 + rr, y0), (x1 - rr, y1), v, -1); cv2.rectangle(m, (x0, y0 + rr), (x1, y1 - rr), v, -1)
        for cx, cy in ((x0 + rr, y0 + rr), (x1 - rr, y0 + rr), (x0 + rr, y1 - rr), (x1 - rr, y1 - rr)): cv2.circle(m, (cx, cy), rr, v, -1)
    else:
        cv2.fillPoly(m, [np.array(p, np.int32)], v)


def mask(H, W, shapes, r=0.38):
    m = np.zeros((H, W), np.uint8)
    for p in shapes: shape(m, p, 255, r)
    return m > 0


def objects(H, W, objs, hk, ground=None, margin=6, a=None, half=None):
    """the front layer and the blocks under it, column by column for each object. An object's
    show (shapes) is what of it goes in front, where that isn't all of its outline (a rail's
    beams and posts, not the deck seen between them)"""
    front = np.zeros((H, W), bool); block = np.zeros((H, W), bool)
    for ob in objs:
        o = ob['m'].copy() if 'm' in ob else mask(H, W, [ob['o']], 0)
        st = structure(a, ob['struct']) if 'struct' in ob else None
        if st is not None: o |= st                      # (all of it, and its band under its feet)
        sp = ob.get('split'); ys = np.arange(H); ob_block = np.zeros((H, W), bool)
        fr = np.zeros((H, W), bool)
        for x in np.nonzero(o.any(0))[0]:
            col = o[:, x]; t = int(np.argmax(col)); b = H - 1 - int(np.argmax(col[::-1]))
            s = max(t, b + margin - hk) if sp is None else int(round(t + sp * (b + 1 - t)))
            fr[t:s, x] = col[t:s]
            ob_block[s:min(H, max(s + hk, b + margin) + 1), x] = True
        if st is not None: fr &= st
        elif 'show' in ob: fr &= mask(H, W, ob['show'], 0.2)
        elif ob.get('fit') == 'sand' and a is not None:
            # its own pixels: not the sand round it (yellowish, so its white stripes stay), the
            # pieces joined to its middle, holes filled
            hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int)
            sand = (hsv[..., 0] >= 8) & (hsv[..., 0] <= 32) & (hsv[..., 1] >= 22) & (hsv[..., 1] <= 120) & (hsv[..., 2] > 150)
            k = (fr & ~sand).astype(np.uint8)
            n, lab = cv2.connectedComponents(k, connectivity=4)
            core = cv2.erode(o.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
            keep = np.isin(lab, np.unique(lab[core & (lab > 0)])) & (lab > 0)
            ff = keep.astype(np.uint8).copy(); h_, w_ = ff.shape; fl = np.zeros((h_ + 2, w_ + 2), np.uint8)
            cv2.floodFill(ff, fl, (0, 0), 2); fr = trim_halo(keep | (ff == 0), a)
        elif ob.get('fit') == 'outline' and a is not None: fr = trim_halo(fr, a)
        elif ob.get('fit') and ground is not None: fr &= ~ground
        if sp is None:
            # behind a tall thing her feet stay a little inside what's in front (BEHIND px up from
            # its lowest pixel in each column), so they never show below it on what's behind (the
            # user, Dec 13: "her feet pop out" behind the cabana)
            for x in np.nonzero(fr.any(0))[0]:
                fb = H - 1 - int(np.argmax(fr[::-1, x]))
                below = np.nonzero(ob_block[fb:, x])[0]                 # (down to its band)
                ob_block[max(0, fb - BEHIND):fb + (below[0] if len(below) else 1), x] = True
        front |= fr
        # wider by half her body on each side: standing beside the band she'd still be half
        # under the piece (the user's rule: the two maps work together)
        hw = half if half is not None else int(round(hk * 0.17))
        block |= cv2.dilate(ob_block.astype(np.uint8), np.ones((1, 2 * hw + 1), np.uint8)) > 0
    return front, block


def gray(a): return cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(float)


def outline_posts(V, posts, M, dark=85):
    """upright posts (x0, x1, top, foot: guesses) cut to their own dark outline: their sides are
    the first and last dark columns near the guess, their tops rounded. Returns their columns."""
    cols = []
    for x0, x1, t, b in posts:
        ys = np.arange(int(t + 3), int(b) - 1)
        col = lambda x: V[ys, x].mean()
        # each side: the column, near the guess, with the sharpest step from what's outside it to
        # its dark outline (not just any dark column: a shadow or a deck's edge beside it is dark too)
        L = max(range(int(round(x0)) - 2, int(round(x0)) + 3), key=lambda x: (col(x - 1) - col(x)) - (0 if col(x) < dark else 999))
        R = max(range(int(round(x1)) - 2, int(round(x1)) + 3), key=lambda x: (col(x + 1) - col(x)) - (0 if col(x) < dark else 999))
        r = (R - L) / 2; cx = (L + R) / 2
        for x in range(L, R + 1):
            top = t + r - np.sqrt(max(0, r * r - (x - cx) ** 2))       # (the rounded cap)
            M[int(round(top)):int(round(b)) + 1, x] = True
        cols.append((L, R))
    return cols


def outline_board(V, M, xa, ya, xb, slope, th, skip):
    """a straight board from xa to xb, its top edge ya at xa, th tall, cut to its own dark outline:
    each edge moved (up to 2 px) onto the straight line whose pixels are darkest; each span between
    posts (skip: their columns) settling up to 1 px more on its own; each column's edge rows one px
    at most onto the painting's outline. So its outermost pixels are its outline, nothing past it."""
    xs = np.array([x for x in range(int(np.ceil(xa)), int(np.floor(xb)) + 1) if not any(L <= x <= R for L, R in skip)])
    if not len(xs): return
    dark_of = lambda y0, cs: V[np.round(y0 + slope * (cs - xa)).astype(int), cs].mean()
    top = min(np.arange(ya - 2, ya + 2.01, 0.25), key=lambda y: dark_of(y, xs))
    bot = min(np.arange(ya + th - 3, ya + th + 1.01, 0.25), key=lambda y: dark_of(y, xs))
    for cs in np.split(xs, np.nonzero(np.diff(xs) > 1)[0] + 1):
        t = min(np.arange(top - 1, top + 1.01, 0.25), key=lambda y: dark_of(y, cs))
        b = min(np.arange(bot - 1, bot + 1.01, 0.25), key=lambda y: dark_of(y, cs))
        for x in cs:
            ty = int(round(t + slope * (x - xa))); by = int(round(b + slope * (x - xa)))
            ty = min((ty - 1, ty, ty + 1), key=lambda y: V[y, x] + (0 if y == ty else 12))
            by = min((by - 1, by, by + 1), key=lambda y: V[y, x] + (0 if y == by else 12))
            M[ty:by + 1, x] = True


def structure(a, st):
    """a rail or the like seen as what it's built of: upright posts and straight boards
    (st: posts [(x0, x1, top, foot)], boards [(xa, ya, xb, slope)], th: a board's height), each cut
    to its own outline. The user's way of seeing it (Dec 13): not pixel by pixel."""
    V = gray(a); M = np.zeros(V.shape, bool)
    cols = outline_posts(V, st.get('posts', []), M)
    for xa, ya, xb, sl in st.get('boards', []): outline_board(V, M, xa, ya, xb, sl, st['th'], cols)
    return M


def finish(walk, sigma=4, open_px=9):
    """smooth curves, no notches or slivers to catch on"""
    w = cv2.morphologyEx(walk.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (open_px, open_px)))
    w = cv2.morphologyEx(w, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (open_px, open_px)))
    return cv2.GaussianBlur(w.astype(np.float32), (0, 0), sigma) > 0.5


def trim_halo(front, a, passes=2, dark=105, step=40):
    """drop the light fringe a painting leaves outside an object's outline (its outline blended
    into the sand or water): an edge pixel clearly lighter than a dark outline pixel just inside it"""
    V = gray(a); k4 = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8); f = front.copy()
    for _ in range(passes):
        edge = f & ~(cv2.erode(f.astype(np.uint8), k4) > 0)
        darkin = np.zeros_like(f)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            n = np.roll(np.roll(f & (V < dark), dy, 0), dx, 1); nv = np.roll(np.roll(V, dy, 0), dx, 1)
            darkin |= n & (V > nv + step)
        f &= ~(edge & darkin)
    return f


def soft_front(front, a):
    """the painting where it's in front: hard-edged, so its last pixel is the object's outline and
    the next is her (the user's rule: no softened edge showing floor or sand over her)"""
    return np.dstack([a, np.where(front, 255, 0).astype(np.uint8)])


# ---------- the beach (1344 x 756), her height 78 ----------

def beach_ground(a):
    """sand and water: what isn't an object, for fitting the front layer"""
    hsv = cv2.cvtColor(cv2.GaussianBlur(a, (3, 3), 0), cv2.COLOR_BGR2HSV).astype(int)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    sand = (h >= 8) & (h <= 32) & (s < 120) & (v > 165)
    water = (h >= 70) & (h <= 112) & (s > 35)
    return sand | water


def shoreline(a, skip=(780, 1012)):
    """per column, where the wet sand meets the water (her feet can go to it), smoothed: found
    from the bottom up, the first 10 px of sand; by the dock (skip), from the top down, the
    first 10 px of anything else (the water behind the dock, or the dock itself)"""
    hsv = cv2.cvtColor(cv2.GaussianBlur(a, (7, 7), 0), cv2.COLOR_BGR2HSV).astype(int)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    beige = (h >= 8) & (h <= 32) & (s < 150) & (v > 130)
    H, W = beige.shape; ys = np.full(W, H - 1, float)
    for x in range(W):
        col = beige[:, x]; y = H - 1
        while y > 12 and not col[y - 10:y].all(): y -= 1
        ys[x] = y
    for x in range(*skip):
        col = beige[:, x]; y = 280
        while y < H - 10 and col[y:y + 10].any(): y += 1
        ys[x] = y
    k = cv2.getGaussianKernel(81, 20).ravel()
    ys = np.convolve(np.pad(ys, 40, mode='edge'), k, 'valid')
    return [(int(x), int(ys[x]) - 3) for x in range(W - 1, -1, -8)] + [(0, int(ys[0]) - 3)]


FEET = 3          # (her feet are drawn this many painting px below the point the walls test)
BEHIND = 8        # (behind a tall thing, how far above its lowest pixel her feet are kept: 4 px inside it, drawn)

# the boardwalk's near rail, as the user sees it (Dec 13): its boards' top edges are straight lines
# fitted to the user's own cutout of posts 1-4 (to within a pixel); the deck's upper board ends at
# post 5, where both bend down the steps, keeping the same gap (they're fixed to upright posts), so
# the upper one meets post 7 as far below its top as it meets the others (RAIL_DROP)
RAIL_SL, RAIL_B1, RAIL_GAP, RAIL_TH, RAIL_DROP = 0.5468, 185.678, 11.946, 5.304, 4.57
RAIL_POSTS = [(99.6, 105.0, 235, 266), (128.6, 134.8, 253.6, 287), (159.6, 165.0, 269.6, 311), (190.6, 196.0, 286.6, 328),
              (222.6, 228.4, 303.8, 358), (246.2, 251.4, 333, 376.5), (269.8, 275.4, 360.6, 391.7)]
_C5, _C7 = 225.5, 272.6
_Y5 = RAIL_SL * _C5 + RAIL_B1
RAIL_SL2 = (RAIL_POSTS[6][2] + RAIL_DROP - _Y5) / (_C7 - _C5)
RAIL = dict(posts=RAIL_POSTS, th=RAIL_TH,
            boards=[(105.0, RAIL_SL * 105.0 + RAIL_B1 + g, _C5, RAIL_SL) for g in (0, RAIL_GAP)]
                   + [(_C5, _Y5 + g, _C7, RAIL_SL2) for g in (0, RAIL_GAP)])
RAIL_LOW = lambda x: RAIL_SL * x + RAIL_B1 + RAIL_GAP + 1                  # just under the lower board's top, on the deck
STEP_LOW = lambda x: _Y5 + RAIL_SL2 * (x - _C5) + RAIL_GAP + 1             # and on the steps

# the boutique's front wall meets its porch along this line (x 497-603), measured Dec 13
HOUSE_BASE = lambda x: 238.3 + 0.61 * (x - 496.7)
BASE_GAP = 14     # (how far below it her feet are kept on the porch)

SPEC = {}
SPEC['beach'] = dict(
    hk=52,            # (her height on the beach, painting px: 78 until Dec 13, when she was made smaller, 0.7)
    # where she can walk: the user's own guide (maps/beach_walk_guide.png, red; Dec 13: "a general
    # guideline, not pixel by pixel"), smoothed and kept out of the water (`shoreline`): the sand,
    # the paths, a secret path round behind the boutique, the trail north; never the dunes or the
    # sea oats
    guide='beach_walk_guide',
    # (and, added to it: the sand behind the cabana, where the roof covers her feet)
    add=[[(40, 438), (90, 420), (180, 440), (182, 520), (40, 520)],
         # the secret path, close behind the boutique all the way round (the user, Dec 13: "stays a
         # little further south, close to the boutique"), from the north trail to the east path
         [(452, 150), (470, 140), (560, 84), (661, 32), (737, 124), (772, 154), (818, 186), (806, 222), (760, 200),
          (700, 196), (603, 236), (497, 172), (470, 178)]],
    # what goes in front, from the user's own guide (maps/beach_front_guide.png, pink), each cut to
    # its own pixels; see `marked`
    marked=dict(guide='beach_front_guide', items=[
        # the oak behind the house and the tree beside it: their leaves (she walks under them), the
        # oak's trunk blocked with the strip behind it up to its leaves
        dict(box=(470, 0, 640, 90), how='grabcut', kind='canopy', cut=86, trunks=[(558, 66, 584, 104)]),
        dict(box=(640, 0, 702, 60), how='grabcut', kind='canopy'),
        # the pines and palms east of the house: their leaves; their trunks blocked likewise
        # (their leaves only: the path passes under them, close to the house; each trunk's foot and
        # the bit of trunk under the leaves blocked, so she's never drawn over a trunk she's behind)
        dict(box=(690, 0, 832, 172), how='grabcut', kind='canopy', cut=118,
             trunks=[(709, 104, 719, 142), (731, 96, 741, 132), (754, 118, 764, 160), (779, 118, 792, 168)]),
        # sea oats on the dunes east of the house, and by the tide pool
        dict(box=(795, 128, 898, 208), how='sand', grow=4),
        dict(box=(362, 172, 397, 230), how='sand', grow=4),
        dict(poly=[(818, 138), (904, 150), (904, 214), (818, 204)], how='sand', grow=0),
        dict(poly=[(0, 430), (58, 430), (58, 500), (0, 500)], how='sand', grow=0),
        # the end post of the dune fence
        dict(box=(906, 194, 922, 220), how='sand', grow=3),
        # the sea oats and bush beside the cabana
        dict(box=(160, 446, 196, 502), how='sand', grow=4),
        # the porch's left wing (she's behind all of it from the path), the right end of the deck,
        # the steps' right rail and the porch rail beside it
        dict(box=(424, 198, 460, 262), how='whole', grow=3),
        dict(box=(716, 198, 760, 252), how='whole', grow=3),
        dict(box=(496, 284, 572, 354), how='whole', grow=3),
        # the tackle box on the dock
        dict(box=(962, 474, 990, 494), how='whole', grow=3),
        # and everything the user painted over precisely on the revised guide (Dec 13, evening): the
        # boutique's walls and awnings, the porch's front rail, the cabana, the sea oats, the trees;
        # but the boardwalk's rail and the dock's posts keep their own cut (RAIL, the posts)
        dict(box=(0, 0, 1344, 756), how='pink', grow=0, kind='front',
             exclude=[[(92, 226), (150, 226), (290, 300), (292, 402), (240, 402), (92, 280)], [760, 340, 1040, 548]]),
    ]),
    # walkways: only on their planks, kept in from the edges so her feet never hang off. FEET: her
    # feet are drawn 3 px below the point the walls test, so a limit for where they're drawn is
    # moved up that much.
    walk=[# the boardwalk's deck, from behind its far rail's foot to the front edge of its planks
          # (just under the near rail's lower board, so the rail crosses her boots and shins)
          [(98, 232), (145, 243), (225.5, 287.1), (225.5, RAIL_LOW(225.5) - FEET), (145, RAIL_LOW(145) - FEET),
           (100, RAIL_LOW(100) - FEET)],
          [(76, 222), (128, 218), (145, 243), (100, 250), (82, 246)],      # (the path onto its head)
          # its steps, between the far rail's foot and the near rail's lower board, down to the sand
          [(225.5, 287.1), (318, 370), (322, 400), (296, 402), (286, 384), (276, STEP_LOW(276) - FEET), (225.5, STEP_LOW(225.5) - FEET)],
          # the dock's planks, kept 8 px in from its far edge (its posts and rope) and 5 from its near
          [(755, 364), (803, 353), (1022, 485), (996, 503)],
          # the boutique: up its steps, onto the back of its porch (her feet above its front rail's
          # top, so the rail is always below them), to its door (537-555, 205-262)
          [(466, 356), (474, 340), (500, 290), (514, 298), (489, 338), (486, 360)],
          # (her feet BASE_GAP below where its front wall meets the porch, so she's never on the wall
          # or under its awnings, and her head never reaches the house's front piece above)
          [(503, HOUSE_BASE(503) + BASE_GAP), (598, HOUSE_BASE(598) + BASE_GAP), (593, 327), (525, 285), (514, 297), (500, 290)]],
    block=[
        # north of the secret path: the trees (so it stays close to the boutique)
        [(482, 0), (482, 128), (560, 78), (661, 26), (740, 116), (776, 146), (822, 178), (846, 150), (846, 0)],
        # the dunes: never past a line between the two dune fences by the shore (the user's spot 15)
        [(896, 120), (900, 232), (918, 238), (982, 212), (1050, 214), (1100, 204), (1100, 120)],
        # the boutique's deck, under and round the house (the house itself is an object, below)
        [(420, 206), (476, 196), (490, 236), (496.7, 238.3), (603.3, 303.3), (731, 258), (731, 200), (760, 206),
         (760, 272), (596, 378), (556, 378), (508, 344), (452, 318), (420, 290)],
        # the dock: walled along both long sides and its far end, so she gets on and off only at
        # its end on the sand (walk opens its planks)
        [(798, 312), (1050, 461), (1050, 490), (1033, 484), (800, 346)],
        [(770, 380), (1000, 520), (1050, 490), (1050, 560), (990, 560), (760, 412)],
        [328, 108, 420, 154],                 # the tide pool by the path
        [1208, 134, 1344, 206],               # the tide pool on the right
        [1194, 198, 1298, 250],               # the big log
        [824, 192, 920, 256], [978, 136, 1056, 210], [1152, 86, 1248, 142],   # the dune fences (low: blocked whole)
        [286, 254, 362, 304],                 # the short fence by the steps
        [220, 206, 268, 242],                 # the log on the dune
        # the boardwalk, from its far rail's top (so she's never standing on it from the dune
        # behind) and its steps' right rail, to its near rail's foot (walk opens its deck)
        [(96, 226), (145, 205), (272, 275), (322, 328), (328, 370), (276, 398), (247, 380), (225, 354), (193, 334),
         (162, 314), (132, 292), (100, 272)],
    ],
    # on the dock: the tackle box and the rods' rack; on the porch, the two potted plants
    block_on=[[964, 474, 986, 494], [986, 484, 996, 497], [992, 450, 1022, 486], [478, 222, 500, 252], [584, 280, 602, 306]],
    objects=[
        # the boutique: its roof and walls (not its deck), over her on the secret path behind it,
        # its foot where its walls meet the porch (HOUSE_BASE) and the deck to the right; cut to its
        # own outline. Her height blocked up from its foot: the porch's walk starts below that.
        dict(o=[(477, 156), (560, 110), (661.5, 58.5), (729, 155), (731, 162), (731, 260), (603.3, 303.3), (496.7, 238.3),
                (488, 236), (488, 166), (480, 163)], fit='outline'),
        # the cabana: its roof, awning and the bush behind over her when she's behind it, her
        # height blocked at its foot; cut to its own pixels (not the sand round it)
        dict(o=[(43, 480), (86, 437), (122, 457), (142, 452), (162, 457), (175, 478), (172, 502), (158, 507),
                (152, 560), (154, 584), (128, 596), (106, 594), (88, 582), (56, 562), (50, 520)], fit='sand'),
        # the boardwalk's near rail: seven posts and two parallel boards, straight along the deck,
        # bending at post 5 down the steps (RAIL), over her legs on the deck and steps; her height
        # blocked on the sand below its posts' feet
        dict(o=[(97, 231), (132, 249), (162, 265), (193, 282), (225, 299), (249, 329), (277, 356), (277, 393),
                (249, 377), (226, 359), (194, 329), (163, 312), (133, 288), (97, 267)], split=1, struct=RAIL),
        # the dock's near posts and its far end's corner post, over her legs on the dock
        *[dict(o=[x0 - 2, t - 2, x1 + 2, b], split=1, struct=dict(posts=[(x0, x1, t, b)])) for x0, x1, t, b in
          ((768, 776, 353, 392), (814, 822, 383, 427), (859, 867, 415, 457), (902, 910, 442, 485), (943, 951, 468, 513),
           (985, 993, 495, 540), (1025, 1033, 467, 517))],
    ],
    open=[[0, 60, 44, 150]],                  # the way back to the garden
)


def sand_of(a):
    """the beach's sand: yellowish and light (its white things and dark outlines aren't)"""
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int)
    return (hsv[..., 0] >= 8) & (hsv[..., 0] <= 32) & (hsv[..., 1] >= 22) & (hsv[..., 1] <= 120) & (hsv[..., 2] > 150)


def marked(a, D):
    """the things the user marked for the front layer on their guide (maps/<guide>.png, pink over
    the painting, Dec 13), each cut to its own pixels (D['marked']: guide, items). An item: box (the
    part of the pink it is), how: 'sand' (its pixels that aren't sand: sea oats, a post), 'grabcut'
    (foliage against foliage, by colour), 'whole' (all of the mark that isn't sand: a porch's corner
    she's behind all of); kind: 'canopy' (a tree's leaves: in front, nothing blocked but its trunks
    and the strip behind them, `trunks`, so she walks under it) or else a front piece with her height
    blocked below it (split 1); feet: trunks in front with it, (x0, x1, foot), her height blocked
    south of each foot. Returns (objects for `objects`, canopy front, canopy blocks)."""
    import os, trace_places as TP
    M = D['marked']; H, W = a.shape[:2]
    u4 = cv2.imread(TP.find_map(M['guide']), cv2.IMREAD_UNCHANGED)
    u = u4[..., :3].copy()
    if u4.shape[2] == 4: u[u4[..., 3] < 250] = a[u4[..., 3] < 250]     # (rubbed out to see-through: as the painting)
    d = np.abs(u.astype(int) - a.astype(int)).sum(2)
    hsv = cv2.cvtColor(u, cv2.COLOR_BGR2HSV).astype(int)
    pink = (d > 60) & ((hsv[..., 0] > 150) | (hsv[..., 0] < 10)) & (hsv[..., 1] > 40) & (hsv[..., 2] > 170)
    pink = cv2.morphologyEx(pink.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0
    sand = sand_of(a); objs = []; cfront = np.zeros((H, W), bool); cblock = np.zeros((H, W), bool)
    gc = None
    for it in M['items']:
        if 'poly' in it:                                  # (a region of its own, not the pink)
            reg = mask(H, W, [it['poly']], 0); x0, y0, x1, y1 = cv2.boundingRect(np.array(it['poly'], np.int32))
            x1 += x0; y1 += y0
        else:
            x0, y0, x1, y1 = it['box']; reg = np.zeros((H, W), bool); reg[y0:y1, x0:x1] = pink[y0:y1, x0:x1]
        if not reg.any(): continue
        grow = it.get('grow', 5)
        near = cv2.dilate(reg.astype(np.uint8), np.ones((2 * grow + 1, 2 * grow + 1), np.uint8)) > 0
        if it['how'] == 'pink':
            # the user's guide painted over the object itself: every pixel at least a third of the
            # way to its pink (so the brush's soft edge counts too), less what's excluded
            P = np.array([200, 165, 245], float); A = a.astype(float); U = u.astype(float)
            al = ((U - A) * (P - A)).sum(2) / np.maximum(((P - A) ** 2).sum(2), 1)
            erased = (U.max(2) - U.min(2) < 28) & (U.min(2) > 200)        # (spots the user rubbed out: blank, ignored)
            ob = (al > 0.33) & (np.abs(U - A).sum(2) > 24) & ~erased
            ob[:y0, :] = False; ob[y1:, :] = False; ob[:, :x0] = False; ob[:, x1:] = False
            for ex in it.get('exclude', []): ob &= ~mask(H, W, [ex], 0)
            ob = cv2.morphologyEx(ob.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0
        elif it['how'] == 'grabcut':
            if gc is None:                                   # (once, over all the marks)
                gm = np.full((H, W), cv2.GC_BGD, np.uint8)
                gm[cv2.dilate(pink.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_BGD
                gm[pink] = cv2.GC_PR_FGD
                gm[cv2.erode(pink.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0] = cv2.GC_FGD
                cv2.grabCut(a, gm, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
                gc = (gm == cv2.GC_FGD) | (gm == cv2.GC_PR_FGD)
            ob = gc & near
        else:
            ob = near & ~sand
            n, lab = cv2.connectedComponents(ob.astype(np.uint8))
            ob = np.isin(lab, np.unique(lab[reg & (lab > 0)])) & (lab > 0)        # (the pieces it marks)
        if 'cut' in it: ob[it['cut']:, :] = False                 # (a canopy: not the trunk below it)
        ob[:, :max(0, x0 - grow)] = False; ob[:, x1 + grow:] = False
        ob = trim_halo(ob, a)
        if it.get('kind') == 'front':                 # (in front, nothing else: the user's own walls go with it)
            cfront |= ob; continue
        if it.get('kind') == 'canopy':
            cfront |= ob
            for tx0, ty0, tx1, ty1 in it.get('trunks', []):
                cblock[int(ty0):int(ty1), max(0, int(tx0) - HALF):int(tx1) + HALF] = True
            for fx0, fx1, fb in it.get('feet', []):
                cblock[int(fb) - 6:int(fb) + D['hk'] + 1, max(0, int(fx0) - HALF):int(fx1) + HALF] = True
        else:
            objs.append(dict(m=ob, split=1))
    return objs, cfront, cblock


HALF = 13         # (half her body's width, painting px, at her height on the beach)


def build(key, a):
    """(walls: True where she can walk, front: RGBA) for a place in SPEC"""
    D = SPEC[key]; H, W = a.shape[:2]; hk = D['hk']
    gr = beach_ground(a) if key == 'beach' else None
    if 'guide' in D:
        import os, trace_places as TP
        g = cv2.imread(TP.find_map(D['guide']))
        hsv = cv2.cvtColor(g, cv2.COLOR_BGR2HSV).astype(int)
        walk = ((hsv[..., 0] < 8) | (hsv[..., 0] > 172)) & (hsv[..., 1] > 150) & (hsv[..., 2] > 150)     # (its red)
        walk = finish(walk, 4, 11) | mask(H, W, D.get('add', []), 0)
        if key == 'beach':                     # (and out of the water)
            sea = np.zeros((H, W), bool); shore = shoreline(a)
            cv2.fillPoly(sea.view(np.uint8), [np.array(shore + [(0, H), (W, H)], np.int32)], 1)
            walk &= ~sea.astype(bool)
    elif 'walk_top' in D:
        outline = D['walk_top'] + [(W, D['walk_top'][-1][1])] + shoreline(a) + D['walk_left']
        walk = finish(mask(H, W, [outline], 0), 6, 15)      # (the sand's own edges: big gentle curves)
    else: walk = np.zeros((H, W), bool)
    mobjs, cfront, cblock = marked(a, D) if 'marked' in D else ([], None, None)
    front, oblock = objects(H, W, D.get('objects', []) + mobjs, hk, gr, a=a)
    if cfront is not None: front |= cfront; oblock |= cblock
    blk = mask(H, W, D.get('block', [])) | oblock
    blk = cv2.GaussianBlur(blk.astype(np.float32), (0, 0), 3) > 0.35      # (rounded, a touch bigger)
    walk = (walk & ~blk) | mask(H, W, D.get('walk', []), 0)
    walk &= ~mask(H, W, D.get('block_on', []))
    walk &= ~oblock          # (and no walkway gets under a front piece's feet either)
    walk = finish(walk, 3, 7)
    walk |= mask(H, W, D.get('open', []), 0)
    # only what she can reach from the way in (no stray patches cut off)
    n, lab = cv2.connectedComponents(walk.astype(np.uint8))
    seeds = np.unique(lab[mask(H, W, D.get('open', []), 0) & (lab > 0)])
    if len(seeds): walk = np.isin(lab, seeds)
    return walk, soft_front(front, a)


def check(key):
    """the two maps together: every spot she can stand (from the walls written to the art folder),
    with her body drawn there at its size, tested for front pixels of things she's in front of
    (below their feet) covering her. Prints and returns those spots; there should be none."""
    import os, trace_places as TP
    a = cv2.imread(os.path.join(TP.MAPS, TP.PAINT[key])); H, W = a.shape[:2]; D = SPEC[key]; hk = D['hk']
    walk = cv2.imread(TP.find_map(key + '_collision2') or TP.find_map(key + '_collision'), 0) > 127
    front = cv2.imread(TP.find_map(key + '_front'), cv2.IMREAD_UNCHANGED)[..., 3] > 0
    foot = np.full((H, W), -1, int)
    gr = beach_ground(a) if key == 'beach' else None
    mobjs = marked(a, D)[0] if 'marked' in D else []           # (leaves she walks under aren't checked)
    for ob in D.get('objects', []) + mobjs:
        fr, _ = objects(H, W, [ob], hk, gr, a=a)
        o = ob['m'].copy() if 'm' in ob else mask(H, W, [ob['o']], 0)
        if 'struct' in ob: o |= structure(a, ob['struct'])
        for x in np.nonzero(fr.any(0))[0]:
            b = H - 1 - int(np.argmax(o[::-1, x])); foot[fr[:, x] & (foot[:, x] < b), x] = b
    sh = cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sprites', 'kaitlyn_walk.webp'), cv2.IMREAD_UNCHANGED)
    fr0 = sh[8 * 192:9 * 192, 0:98]; K = hk / (173 - np.nonzero(fr0[..., 3].max(1) > 20)[0][0])     # (facing down, standing)
    body = cv2.resize(fr0[..., 3], None, fx=K, fy=K, interpolation=cv2.INTER_AREA) > 60
    bh, bw = body.shape; fy0 = int(round(173 * K)); bad = []
    ys, xs = np.nonzero(walk[::2, ::2])
    for x, y in zip(xs * 2, ys * 2):
        fy = y + FEET; x0 = x - bw // 2; y0 = fy - fy0
        if x0 < 0 or y0 < 0 or x0 + bw > W or y0 + bh > H: continue
        reg = front[y0:y0 + bh, x0:x0 + bw] & body
        if reg.any():
            fo = foot[y0:y0 + bh, x0:x0 + bw][reg]
            n = int(((fo >= 0) & (fo < fy - 1)).sum())
            if n > 3: bad.append((int(x), int(y), n))
    print(key, '- spots where something she is in front of covers her:', len(bad))
    for b in sorted(bad, key=lambda t: -t[2])[:15]: print('   feet', b[:2], 'pixels', b[2])
    return bad


def front_from_guide(key, pink=(201, 174, 255)):
    """the user's own front layer: every pixel they painted pink (exactly that colour) on
    <key>_front_guide2, filled with the painting's own colours, written to <key>_front.png in the
    area's folder (the old one moved to backup/ first). The beach's, Dec 13."""
    import os, shutil, trace_places as TP
    u = cv2.imread(TP.find_map(key + '_front_guide2'), cv2.IMREAD_UNCHANGED)[..., :3].astype(int)
    a = cv2.imread(os.path.join(TP.MAPS, TP.PAINT[key]))
    m = np.abs(u - np.array(pink[::-1])).max(2) <= 6
    fp = TP.find_map(key + '_front') or TP.area_path(key, key + '_front.png')
    if os.path.exists(fp):
        n = 1
        while os.path.exists(os.path.join(TP.ART, 'backup', '%s_front (before guide build %d).png' % (key, n))): n += 1
        shutil.copy(fp, os.path.join(TP.ART, 'backup', '%s_front (before guide build %d).png' % (key, n)))
    cv2.imwrite(fp, np.dstack([a, np.where(m, 255, 0).astype(np.uint8)]))
    print(key, 'front layer from its guide:', int(m.sum()), 'px ->', fp)


if __name__ == '__main__':
    import sys
    if '--check' in sys.argv:
        for k in [k for k in sys.argv[1:] if k in SPEC] or list(SPEC): check(k)
    if '--front-from-guide' in sys.argv:          # (python tools/place_maps.py --front-from-guide beach)
        for k in [k for k in sys.argv[1:] if not k.startswith('-')] or ['beach']: front_from_guide(k)
