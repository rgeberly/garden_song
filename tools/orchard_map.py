"""The old orchard's walls and props (Jan 1, 2027, the user's yes): past Doc's clinic, its only way in from the left edge. Traced from close-ups in
the painting's px (3072 square). Six paintings line up with each other to a px: the four seasons as it is once it's woken, and how it sleeps (`asleep`,
and `frozen`, asleep under snow), so every thing is cut from each of them (EACH: name: (foot, the painting and which one it is -> its Cut)) and has the
same number in all six (KEEP: all of it): the game shows each thing awake or asleep by itself (js/155-orchard.js).
SHEER: the chicken wire, only as solid as its wires are."""
from functools import partial
import cv2, numpy as np
import leafcut as LC, livewire as LW, trace_places as TP

TAGS = ('spring', 'summer', 'fall', 'winter', 'asleep', 'frozen'); ASLEEP = ('asleep', 'frozen')
PIC = lambda s: cv2.imread(TP.find_map('orchard_' + s))
# each tree: its crown's middle and half sizes, where its trunk stands (x, the foot's y), and how wide the trunk is there
PECAN = {'pecan 1': (615, 745, 182, 150, 622, 962, 70), 'pecan 2': (1000, 640, 180, 138, 992, 842, 66), 'pecan 3': (1392, 760, 176, 146, 1412, 980, 70),
         'pecan 4': (312, 985, 192, 152, 308, 1220, 74), 'pecan 5': (752, 1090, 196, 152, 750, 1334, 74), 'pecan 6': (1108, 965, 174, 128, 1108, 1186, 70)}
SATSUMA = {'satsuma 1': (254, 2290, 148, 150, 256, 2490, 40), 'satsuma 2': (644, 2204, 142, 138, 644, 2416, 40), 'satsuma 3': (1034, 2318, 146, 146, 1040, 2522, 40),
           'satsuma 4': (430, 2684, 148, 158, 432, 2886, 40), 'satsuma 5': (856, 2712, 146, 148, 858, 2932, 40), 'satsuma 6': (1256, 2682, 146, 150, 1256, 2886, 40)}
TREE = {**PECAN, **SATSUMA}


def oval(cx, cy, rx, ry, k=1, n=40): t = np.linspace(0, 2 * np.pi, n, endpoint=False); return [(int(cx + np.cos(v) * rx * k), int(cy + np.sin(v) * ry * k)) for v in t]


def trunk(T, w, up=0): cx, cy, rx, ry, tx, foot, tw = T; return [(cx - w, cy + up), (cx + w, cy + up), (tx + int(tw * .62) + w // 3, foot - 40), (tx + tw + w // 2, foot + 14), (tx - tw - w // 2, foot + 14), (tx - int(tw * .62) - w // 3, foot - 40)]


_LEAFY = {}; GAP = 13
# (by eye: what's surely leaves, and what surely isn't the tree)
YES = {'pecan 2': [[(925, 545), (960, 515), (1010, 506), (1060, 530), (1075, 580), (1000, 620), (930, 600)]]}; NO = {'pecan 3': [[(1278, 800), (1312, 812), (1322, 838), (1318, 862), (1296, 862), (1282, 846)], [(1260, 905), (1368, 905), (1374, 958), (1350, 1000), (1260, 1000)]]}


def leafy(name):
    """the whole tree in leaf: told from the grass by its colour in spring, summer and fall together, then the grass left in its gaps and round its edge taken out: what's as
    pale as the grass beside it in all three, if it's reached from outside without crossing an ink line, or lies in a gap among the boughs"""
    if name in _LEAFY: return _LEAFY[name]
    T = TREE[name]; cx, cy, rx, ry, tx, foot, tw = T; sat = name in SATSUMA
    c = LC.leaf([partial(PIC, s) for s in ('spring', 'summer', 'fall')], reach=[oval(cx, cy, rx, ry, 1.1), trunk(T, 26 if sat else 62, int(ry * .5))], sure=[oval(cx, cy, rx, ry, .7), {'w': 12 if sat else 24, 'l': [(cx, cy), (tx, foot - 70), (tx, foot - 26)]}], ring=34, hole=150, ink=5)
    m = np.pad(c.m, 12); H, W = m.shape; x0, y0 = c.x - 12, c.y - 12; out = ~m; pale = np.ones(m.shape, bool); ink = np.zeros(m.shape, bool)
    for s in ('spring', 'summer', 'fall'):
        b = PIC(s)[y0:y0 + H, x0:x0 + W]; V = LW.grey(b).astype(np.float32); ring = (cv2.dilate(m.astype(np.uint8), np.ones((41, 41), np.uint8)) > 0) & out; g = np.median(V[ring & (V > 120)]); soft = cv2.GaussianBlur(V, (0, 0), 1.2); pale &= soft > g - 26; ink |= V < 105
    bar = cv2.dilate(ink.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (GAP, GAP))) > 0; n, lb = cv2.connectedComponents(((out | pale) & ~bar).astype(np.uint8), connectivity=4); far = np.unique(lb[:3]); far = np.union1d(far, np.unique(lb[out & ~bar])); gone = (cv2.dilate(np.isin(lb, far[far > 0]).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (GAP + 2, GAP + 2))) > 0) & m & pale & ~ink      # (an ink line with a gap narrower than GAP still keeps the outside out)
    k = cv2.morphologyEx((pale & m & ~ink).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lb, st, ce = cv2.connectedComponentsWithStats(k, connectivity=4)
    gone |= np.isin(lb, [i for i in range(1, n) if st[i, 4] > 90 and ce[i][1] + y0 > cy + ry * .05 and abs(ce[i][0] + x0 - (cx + tx) / 2) < rx * (.45 if ce[i][1] + y0 < cy + ry * .75 else .85)])
    P = lambda L: LC.polys(m.shape, L, x0, y0); gone &= ~P(YES.get(name, ())); m = m & ~gone & ~(P(NO.get(name, ())) & (cv2.dilate((pale & ~ink).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)); m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); m = lb == 1 + int(st[1:, 4].argmax())
    n, lb, st, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4); m |= np.isin(lb, [i for i in range(1, n) if st[i, 4] < 60])
    _LEAFY[name] = LW.Cut(m, x0, y0); return _LEAFY[name]


def bare(name, a):
    """its twigs and trunk: darker than what's round them, or bark between two such edges; its trunk, the same in every painting, from the tree in leaf"""
    T = TREE[name]; cx, cy, rx, ry, tx, foot, tw = T; x0, y0, x1, y1 = cx - rx - 40, cy - ry - 40, cx + rx + 40, foot + 24; b = a[y0:y1, x0:x1]; off = lambda p: np.array([(x - x0, y - y0) for x, y in p], np.int32)
    V = LW.grey(b).astype(np.float32); bg = cv2.medianBlur(b, 101); r = np.zeros(V.shape, np.uint8); cv2.fillPoly(r, [off(oval(cx, cy, rx, ry, 1.16))], 1); D = np.maximum(LW.grey(bg).astype(np.float32), np.median(V) - 14)
    d = (V < np.minimum(D - 30, 128)) | (V < 78)
    lab, lg = (cv2.cvtColor(cv2.GaussianBlur(x, (0, 0), 1.2), cv2.COLOR_BGR2LAB).astype(np.float32) for x in (b, bg)); t = np.zeros(V.shape, np.uint8); cv2.fillPoly(t, [off(trunk(T, 60, int(-ry * .5)))], 1); bark = (lab[..., 1] > lg[..., 1] + 3) & (V < D - 12) & (t > 0)
    d = cv2.morphologyEx(((d | bark) & (r > 0)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(1 - d, connectivity=4)
    for i in range(1, n):          # (a bough's pale middle, its two dark edges round it; not the ground between two boughs)
        if st[i, 4] < 900 and np.median(D[lb == i] - V[lb == i]) > 10: d[lb == i] = 1
    low = cy + int(ry * (.62 if name in PECAN else .86)) - y0; L = leafy(name).full(a.shape[:2])[y0:y1, x0:x1]; tr = np.zeros(V.shape, np.uint8); cv2.fillPoly(tr, [off(trunk(T, 70 if name in PECAN else 26, int(ry * .6)))], 1); mid = (r == 0) | (np.arange(V.shape[0])[:, None] > cy + ry * .98 - y0)
    d[mid] = 0; core = np.zeros(V.shape, np.uint8); cv2.fillPoly(core, [off([(cx - tw // 3, cy + int(ry * 1.1)), (cx + tw // 3, cy + int(ry * 1.1)), (tx + tw // 3, foot), (tx - tw // 3, foot)])], 1); d[low:] |= (L & (tr > 0) & ((V < D - 12) | (core > 0)))[low:].astype(np.uint8)
    n, lb, st, _ = cv2.connectedComponentsWithStats(d, connectivity=8); return LW.Cut(lb == 1 + int(st[1:, 4].argmax()), x0, y0)


def tree(name, a, s):
    if s in ASLEEP or s == 'winter' and name in PECAN: return bare(name, a)
    return leafy(name)


# ---------- the quail yard's fence: each length from one post to another: (post, post), each (x, its top, its foot) ----------
POSTS = {'corner': (1743, 955, 1134), 'back 1': (1915, 852, 1012), 'back 2': (2070, 760, 944), 'top': (2241, 660, 848), 'far 1': (2700, 780, 900), 'far 2': (3020, 792, 942), 'far 3': (3100, 815, 965),
         'near 1': (1915, 1086, 1262), 'gate left': (2090, 1170, 1372), 'gate right': (2277, 1236, 1440), 'near 2': (2482, 1308, 1490), 'point': (2695, 1338, 1532), 'near 3': (2877, 1234, 1414), 'near 4': (3031, 1124, 1298), 'near 5': (3120, 1075, 1240)}
LINES = {'fence back': ['corner', 'back 1', 'back 2', 'top'], 'fence far': ['top', 'far 1', 'far 2', 'far 3'], 'fence left': ['corner', 'near 1', 'gate left'], 'fence right': ['gate right', 'near 2', 'point', 'near 3', 'near 4', 'near 5']}


def fence(name):
    L = [POSTS[k] for k in LINES[name]]; top = [(x, t + 22) for x, t, f in L]; low = [(x, f - 6) for x, t, f in L]; P = [top + low[::-1]]
    for x, t, f in L: P.append([(x - 17, t + 6), (x - 8, t - 3), (x + 8, t - 3), (x + 18, t + 6), (x + 20, f), (x - 20, f)])
    return [[(min(3071, x), y) for x, y in p] for p in P]


def mesh(name):
    L = [POSTS[k] for k in LINES[name]]; return [[(a[0] + 20, a[1] + 56), (b[0] - 18, b[1] + 56), (b[0] - 18, b[2] - 6), (a[0] + 20, a[2] - 6)] for a, b in zip(L, L[1:])]


def flat(polys):
    P = np.array([p for q in polys for p in q]); x0, y0 = np.maximum(P.min(0), 0); x1, y1 = np.minimum(P.max(0) + 1, 3072); m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    for q in polys: cv2.fillPoly(m, [np.array(q, np.int32) - [x0, y0]], 1)
    return LW.Cut(m > 0, int(x0), int(y0))


def along(line, step=45):
    out = []
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        n = max(1, round(abs(x1 - x0) / step)); out += [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * (i + .5) / n)) for i in range(n)]
    return [(0, out[0][1])] + [q for q in out[1:] if q[0] < 3050]


# ---------- the coop, its run and its ramp; the shed; the walls ----------
COOP = [(2390, 742), (2482, 606), (2500, 603), (2860, 690), (2944, 757), (2930, 765), (2922, 764), (2915, 900), (2907, 905), (2905, 1012), (2878, 1014), (2876, 940), (2784, 1010), (2782, 1106), (2750, 1106), (2748, 1016), (2702, 1000), (2656, 974), (2572, 1122), (2478, 1094),
        (2556, 942), (2458, 930), (2456, 1014), (2425, 1014), (2423, 930), (2413, 905), (2413, 752)]
RUN = [(2068, 828), (2246, 728), (2300, 742), (2413, 776), (2424, 800), (2424, 928), (2320, 1012), (2300, 1014), (2290, 1006), (2078, 946)]
PEN = [[(2092, 852), (2184, 880), (2184, 972), (2094, 940)], [(2200, 884), (2296, 912), (2296, 1000), (2200, 976)], [(2322, 905), (2412, 838), (2412, 924), (2322, 996)]]
SHED = [(1909, 1922), (1914, 1916), (2118, 1883), (2130, 1885), (2215, 1907), (2425, 1962), (2423, 1974), (2402, 1982), (2402, 2100), (2425, 2280), (2412, 2286), (2382, 2302), (2376, 2312), (2348, 2290), (2345, 2310), (2336, 2340), (2310, 2346), (2280, 2338), (2266, 2300), (2246, 2322), (2244, 2336), (2222, 2336),
        (2216, 2300), (2180, 2310), (2145, 2300), (2120, 2266), (2035, 2248), (1965, 2244), (1950, 2242), (1935, 2242), (1885, 2230), (1858, 2205), (1853, 2147), (1934, 2110), (1934, 1958), (1926, 1940)]
STONES = [(2400, 2080), (2440, 2115), (2500, 2155), (2490, 2210), (2455, 2215), (2405, 2190)]
TOPWALL = [(1660, 3071), (1722, 3006), (1790, 2946), (1846, 2876), (1900, 2796), (1982, 2716), (2062, 2636), (2146, 2556), (2240, 2474), (2340, 2394), (2440, 2332), (2520, 2264), (2604, 2202), (2702, 2122), (2840, 2022), (2960, 1942), (3071, 1882)]      # (its far side's top: she's always behind it)
WALLFOOT = [(x + 20, y + 150) for x, y in TOPWALL]
LEFTWALL = [(0, 1530), (60, 1520), (130, 1510), (250, 1494), (330, 1480), (440, 1474), (510, 1480), (560, 1506), (604, 1530), (612, 1545), (560, 1582), (470, 1592), (330, 1612), (200, 1640), (110, 1660), (0, 1668)]

# (asleep, the fence's own rails are gone and its wire sags) the wood of it, which is solid: each rail's two ends (its middle line) and how thick; the rest of the fence and the run is wire, only as solid as it's dark
RAILS = [(20, (1750, 972), (1905, 880)), (20, (1925, 866), (2062, 788)), (20, (2080, 778), (2232, 694)), (18, (2250, 690), (2410, 729)), (18, (2910, 796), (3012, 820)), (18, (3030, 824), (3071, 834)),
         (20, (1750, 1000), (1905, 1102)), (20, (1925, 1116), (2078, 1212)), (22, (2290, 1292), (2474, 1332)), (22, (2490, 1337), (2684, 1380)), (22, (2706, 1372), (2868, 1270)), (22, (2886, 1253), (3022, 1158)), (22, (3040, 1142), (3071, 1120)),
         (18, (2072, 835), (2246, 738)), (16, (2246, 740), (2414, 784)), (18, (2072, 836), (2306, 905)), (16, (2306, 905), (2414, 838)), (18, (2080, 836), (2080, 946)), (12, (2190, 870), (2190, 974)), (20, (2306, 905), (2306, 1012)),
         (12, (2164, 790), (2164, 850)), (12, (2347, 770), (2347, 850)), (14, (2080, 946), (2306, 1008)), (12, (2312, 1008), (2424, 930))]


def sheer(a, s):
    """how solid each px of the chicken wire is (0 to 255), everything else whole"""
    H, W = a.shape[:2]; V = LW.grey(a).astype(np.float32); m = np.zeros((H, W), np.uint8); q = lambda p: np.array(p, np.int32)
    for n in LINES: cv2.fillPoly(m, [q(p) for p in fence(n)[:1]], 1); [cv2.fillPoly(m, [q(p)], 1) for p in fence(n)[1:]]
    cv2.fillPoly(m, [q(RUN)], 1); cv2.fillPoly(m, [q(COOP)], 0)
    for w, p0, p1 in RAILS[13 if s in ASLEEP else 0:]: cv2.line(m, p0, p1, 0, w)
    for k, (x, t, f) in POSTS.items():
        w = 18 if k.startswith('gate') else 15; cv2.fillPoly(m, [q([(x - w, t + 8), (x - w + 7, t), (x + w - 7, t), (x + w, t + 8), (x + w + 2, f), (x - w + 2, f)])], 0)
    cv2.fillPoly(m, [q(COOP)], 0); bg = cv2.morphologyEx(cv2.GaussianBlur(V, (0, 0), 1), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
    return np.where(m > 0, np.clip((bg - V - 12) * 5.5, 0, 235), 255).astype(np.uint8)


WIRE, SEASON, BARE, LEAF = {}, {}, (), {}
GROW = {}
EACH = {n: (T[5] - 12, partial(lambda n, a, s: tree(n, a, s), n)) for n, T in TREE.items()}
for _n in LINES: EACH[_n] = (along([(POSTS[k][0], POSTS[k][2] - 4) for k in LINES[_n]]), partial(lambda n, a, s: flat(fence(n)), _n))
EACH['the coop'] = ([(0, 1012), (2470, 1096), (2660, 1010), (2740, 1100), (2800, 1010)], lambda a, s: flat([COOP]))
EACH['the run'] = (along([(2070, 944), (2310, 1008), (2424, 928)]), lambda a, s: flat([RUN]))
EACH['the shed'] = ([(0, 2212), (1935, 2244), (2040, 2262), (2150, 2300), (2260, 2336), (2346, 2300), (2400, 2276)], lambda a, s: flat([SHED]))
EACH['the long wall'] = (along(WALLFOOT, 60), lambda a, s: flat([TOPWALL + [(x, min(3071, y)) for x, y in WALLFOOT[::-1]]]))
EACH['the low wall'] = ([(0, 1650), (120, 1636), (230, 1616), (340, 1596), (470, 1572)], lambda a, s: flat([LEFTWALL]))
KEEP = tuple(EACH) + tuple('%s.%d' % (n, i) for n in EACH for i in range(1, 60))
SHEER = sheer

E_ = lambda cx, cy, rx, ry: oval(cx, cy, rx, ry, 1, 28)
BASE = {n: E_(T[4], T[5] - 16, T[6] + 12, 30 if n in PECAN else 20) for n, T in TREE.items()}
BASE.update({'ring 1': E_(1466, 1330, 272, 142), 'ring 2': E_(2540, 1736, 282, 150),
    'coop': [(2420, 1012), (2560, 1000), (2478, 1094), (2572, 1122), (2660, 1000), (2768, 1106), (2906, 1012), (2906, 900), (2600, 830), (2420, 900)], 'run': [(2070, 944), (2310, 1014), (2426, 934), (2426, 850), (2241, 830)],
    'shed': [(1856, 2205), (1940, 2244), (2130, 2290), (2240, 2336), (2310, 2344), (2412, 2284), (2500, 2210), (2480, 2130), (2120, 2110), (1900, 2130)],
    'long wall': [(x + 6, y + 74) for x, y in TOPWALL] + [(3072, 3072), (1660, 3072)], 'low wall': [(0, 1590), (330, 1550), (560, 1526), (612, 1545), (560, 1582), (330, 1612), (110, 1662), (0, 1670)], 'bush 1': [(2900, 1450), (3072, 1330), (3072, 1660), (2960, 1660), (2880, 1600)], 'bush 2': [(2800, 1910), (2860, 1790), (2960, 1720), (3072, 1700), (3072, 2010), (2860, 2060)], 'bush 3': [(0, 1310), (120, 1370), (260, 1440), (330, 1500), (0, 1560)], 'flowers': [(0, 2900), (150, 2860), (330, 2900), (420, 2990), (420, 3072), (0, 3072)]})
for _n, _L in LINES.items():
    q = [POSTS[k] for k in _L]; BASE[_n] = [(x, f - 10) for x, t, f in q] + [(x, f + 2) for x, t, f in q[::-1]]
BASE_SEASON = {}
OPEN = [[(470, 520), (700, 512), (1200, 520), (1700, 536), (2100, 548), (2500, 556), (2860, 560), (2900, 600), (3000, 620), (3072, 640), (3072, 1500), (2960, 1560), (2880, 1620), (2900, 1720), (3072, 1760), (3072, 1900), (2400, 2450), (1900, 2900), (1700, 3072), (0, 3072), (0, 820), (170, 790), (190, 700), (360, 600)]]
EXITS = {'square': [(0, 1690), (64, 1690), (64, 1960), (0, 1960)]}
BACK = {}
