"""The dune trail's walls, props and ways in and out, seen as a 3D space the way the user does the house, boutique
and garden (Dec 16, 2026; new_places.py's first try before it): python tools/trail_map.py [--check DIR] [--write]

  where she walks   the path, its grass, the boardwalk's planks (kept in from their edges) and the dunes' sand
                    (OPEN, DECK), less only what each thing stands on (FOOT)
  props             each thing she can be behind, cut from the painting to its own outline: the pines, bushes,
                    sign, map board, bench, bin, the near side of the boardwalk's railings (posts and straight
                    boards, as place_maps.structure sees them), sea oats and shrubs. Each is a group of its own
                    (maps/dune trail/trail_props_groups.png, and its foot in trail_props.json), so the prop
                    editor's Groups layer shows and changes them
  ways              in from the garden where the path comes out of the trees, out to the beach along the bottom

All of it is painting px (864 x 1152; 1.6 a world px; she's 88 tall). A file the user has edited since (there's a
backup from the prop editor) is kept, unless --force-edited."""
import json, os, shutil, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP, place_maps as PM, room_maps as RM

KEY, HK = 'trail', 88
# ---------- where her feet can go ----------
OPEN = [
    # from where the path comes out of the trees, down past the pine and bushes, to the sign, bench and boardwalk
    [(112, 62), (152, 62), (192, 74), (208, 92), (200, 108), (178, 120), (168, 132), (174, 146), (200, 158), (262, 168), (300, 174), (360, 176),
     (400, 186), (440, 182), (476, 180), (494, 206), (512, 232), (560, 240), (604, 248), (640, 246), (676, 254), (692, 268), (686, 296), (704, 318),
     (752, 342), (786, 344), (838, 350), (838, 400), (806, 404), (800, 428), (752, 432), (748, 436), (742, 424), (668, 424), (668, 404),
     (656, 378), (588, 362), (556, 346), (536, 322), (528, 298), (508, 278), (486, 258), (452, 244), (420, 234), (372, 226), (296, 224), (250, 214),
     (214, 200), (182, 184), (160, 168), (138, 152), (112, 144), (96, 134), (104, 116), (130, 104), (150, 94), (134, 84), (110, 78)],
    # the dunes: up beside the end of the boardwalk, and down to the beach
    [(366, 964), (380, 940), (460, 918), (480, 940), (496, 908), (530, 890), (584, 874), (650, 862), (704, 872), (716, 900), (726, 930), (800, 944),
     (838, 936), (838, 1152), (276, 1152), (270, 1122), (214, 1104), (186, 1070), (166, 1040), (156, 1006), (200, 990), (250, 980), (300, 988), (336, 986)]]
# the boardwalk's planks: its far side and its near one, from the path to the sand, and how far in from them she keeps
DECK_SIDES = [[(652, 421), (601, 450), (547, 478), (490, 508), (432, 540), (372, 572), (311, 603), (247, 640), (211, 684), (184, 730), (200, 795), (220, 826),
               (254, 858), (287, 890), (325, 926), (364, 962)],
              [(735, 447), (690, 474), (640, 499), (585, 529), (540, 552), (480, 582), (420, 615), (353, 652), (322, 688), (300, 715), (292, 728), (288, 738),
               (312, 790), (322, 799), (352, 830), (385, 857), (425, 895), (465, 930)]]
DECK = [(668, 400)] + DECK_SIDES[0] + [(380, 985), (475, 960)] + DECK_SIDES[1][::-1] + [(742, 420)]
DECK_IN = 13
# ---------- what things stand on ----------
E = lambda x, y, rx, ry: {'e': (x, y, rx, ry)}
FOOT = [E(667, 288, 8, 4),                                                             # the sign
        [(594, 374), (642, 386), (642, 392), (594, 380)],                                # the map board's posts
        [(690, 300), (702, 296), (784, 326), (782, 336), (752, 338), (692, 314)],        # the bench
        E(775, 440, 17, 9), E(737, 452, 6, 5), E(652, 418, 7, 5),                        # the bin; the ends of the railings
        E(361, 962, 8, 6), E(469, 930, 9, 6),
        E(333, 262, 8, 5), E(402, 284, 34, 8), E(470, 306, 30, 8),                       # the pine and bushes by the lake
        E(305, 1024, 46, 8), E(396, 1086, 60, 9), E(250, 1086, 30, 5),                   # sea oats and the grey shrub, left
        E(640, 974, 74, 9), E(706, 1050, 38, 6), E(800, 1040, 56, 10)]                   # the big sea oats, shrub and bush, right
# ---------- the ways in and out ----------
EXITS = {'garden': [(104, 56), (196, 56), (200, 98), (104, 98)], 'beach': [(290, 1090), (720, 1090), (720, 1144), (290, 1144)]}
# ---------- the props: (name, foot, how it's cut) ----------
# traced outlines, settled onto the thing's own (snap)
TRACED = {
    'sign': (290, [[(662, 214), (671, 214), (671, 290), (662, 290)], [(643, 229), (649, 224), (681, 231), (688, 238), (680, 245), (649, 237)], [(657, 242), (671, 242), (671, 262), (657, 262)]]),
    'board': (391, [[(588, 310), (594, 302), (642, 324), (648, 331), (642, 336), (594, 316)], [(594, 312), (603, 314), (603, 379), (594, 379)], [(631, 330), (642, 332), (642, 384), (631, 389)],
                    [(602, 320), (632, 332), (632, 371), (601, 356)]]),
    'bench': (336, [[(709, 255), (720, 257), (782, 280), (774, 308), (705, 277)], [(686, 289), (692, 284), (706, 280), (774, 307), (775, 313), (756, 319), (747, 317), (691, 295)],
                    [(690, 294), (699, 296), (697, 311), (690, 311)], [(749, 316), (758, 318), (755, 336), (749, 335)], [(760, 314), (774, 311), (774, 329), (768, 329)]]),
    'bin': (450, [[(759, 409), (765, 404), (780, 403), (792, 409), (791, 446), (780, 450), (767, 450), (760, 446)]]),
}
# the railings on her side of the boardwalk, bay by bay: posts (x0, x1, top, foot), and boards (xa, ya, xb, yb, least and
# most tall: a top edge, settled by `band`)
TOP, MID = (12, 15), (6, 9)
RAILS = {
    'rail1': (470, [(731, 741, 395, 454), (685, 694, 429, 484)], [(690, 425, 733, 402, 9, 13), (694, 445, 731, 423, *MID)]),
    'rail2': (500, [(636, 645, 456, 510)], [(640, 452, 690, 425, *TOP), (645, 471, 685, 449, *MID)]),
    'rail3': (560, [(584, 593, 485, 540)], [(588, 481, 640, 453, *TOP), (593, 500, 636, 477, *MID)]),
    'rail4': (590, [(530, 539, 515, 570)], [(534, 509, 588, 481, *TOP), (539, 528, 584, 505, *MID)]),
    'rail5': (626, [(472, 481, 550, 602)], [(476, 540, 534, 509, *TOP), (481, 561, 530, 536, *MID)]),
    'rail6': (640, [(412, 421, 581, 636)], [(416, 573, 476, 540, *TOP), (421, 594, 472, 567, *MID)]),
    'rail7': (690, [(345, 355, 613, 675)], [(350, 608, 416, 573, *TOP), (355, 631, 412, 601, *MID)]),
    'rail9': (756, [(173, 181, 681, 754)], []),
    'rail10': (800, [(190, 198, 737, 795)], []),
    'rail11': (840, [(210, 219, 771, 835)], []),
    'rail12': (870, [(245, 253, 807, 866)], [(214, 769, 249, 797, *TOP), (219, 798, 245, 820, *MID)]),
    'rail13': (905, [(280, 289, 839, 901)], [(249, 797, 284, 828, *TOP), (253, 828, 280, 852, *MID)]),
    'rail14': (940, [(317, 326, 876, 939)], [(284, 828, 321, 864, *TOP), (289, 862, 317, 887, *MID)]),
    'rail15': (962, [(355, 367, 907, 960)], [(321, 864, 367, 903, *TOP), (326, 896, 355, 925, *MID)]),
    'rail16': (898, [(421, 430, 837, 897)], [(425, 837, 466, 876, *TOP), (430, 872, 462, 905, *MID)]),          # (the far side's end: from the sand she's behind it)
    'rail17': (935, [(462, 476, 874, 934)], []),
}
# ...and the two steep bits, as outlines
SLANT = {'rail8': (735, [[(286, 691), (344, 611), (353, 612), (351, 617), (295, 694)], [(300, 698), (346, 637), (346, 645), (302, 706)], [(318, 660), (326, 650), (326, 722), (318, 728)]]),
         'rail9': (756, [[(174, 688), (181, 683), (217, 769), (213, 775)]])}
# things of leaves, told from what's behind them by colour (GrabCut): how far out they could reach, and inside them for sure
LEAVES = {
    'pine': (266, [(318, 126), (334, 126), (350, 146), (362, 164), (364, 180), (380, 192), (380, 210), (364, 216), (372, 226), (368, 262), (338, 270), (326, 270), (300, 258), (276, 246), (276, 226),
                   (296, 218), (280, 210), (280, 198), (298, 190), (292, 178), (304, 164), (312, 146)],
             [[(327, 140), (336, 146), (344, 168), (350, 184), (340, 196), (326, 190), (312, 182), (318, 160)], [(292, 202), (320, 198), (326, 212), (300, 212)], [(290, 230), (325, 226), (325, 250), (300, 244)],
              [(340, 226), (358, 226), (356, 250), (338, 246)], [(344, 192), (370, 196), (366, 206), (346, 206)], [(329, 206), (335, 206), (337, 262), (331, 262)]]),
    'bush1': (290, [(380, 210), (400, 200), (424, 210), (442, 222), (448, 240), (452, 262), (440, 290), (380, 290), (346, 268), (346, 252), (360, 238), (366, 222)],
              [[(390, 214), (412, 210), (430, 230), (436, 256), (420, 276), (380, 270), (362, 256), (376, 236)]]),
    'bush2': (312, [(446, 264), (460, 250), (476, 246), (494, 258), (502, 276), (506, 296), (490, 312), (440, 310), (430, 290), (438, 276)],
              [[(454, 264), (476, 256), (492, 274), (496, 294), (470, 302), (442, 296), (446, 278)]]),
    # (the trees over the path by the garden, and the big oak's leaves and moss)
    'tree1': (170, [(84, 0), (112, 0), (134, 20), (132, 34), (120, 37), (130, 60), (124, 75), (100, 73), (84, 66)], [[(90, 8), (112, 10), (124, 24), (100, 28)], [(92, 52), (110, 54), (121, 66), (104, 68)]]),
    'tree2': (138, [(176, 0), (286, 0), (286, 14), (262, 21), (247, 24), (246, 120), (250, 136), (230, 138), (230, 26), (214, 27), (196, 26), (178, 24)],
              [[(231, 0), (239, 0), (244, 130), (233, 132)], [(196, 10), (230, 6), (228, 16), (200, 22)], [(242, 2), (268, 3), (262, 11), (244, 13)]]),
    'oak': (236, [(408, 98), (438, 60), (432, 30), (450, 0), (564, 0), (564, 120), (522, 140), (514, 174), (505, 198), (496, 196), (490, 150), (440, 152), (410, 130)],
            [[(428, 108), (450, 88), (480, 70), (540, 62), (540, 104), (470, 126), (444, 132)], [(499, 138), (514, 138), (507, 172), (502, 184)], [(476, 10), (540, 8), (536, 50), (456, 42)]]),
}
# plants on the sand: whatever in these isn't sand (blade by blade, as the user cut the beach's)
SAND = {
    'oats1': (1034, [[(240, 936), (262, 920), (284, 940), (311, 934), (311, 972), (334, 980), (350, 990), (362, 1004), (356, 1030), (340, 1042), (270, 1046), (246, 1022), (246, 984)]]),
    'oats2': (1098, [[(370, 1000), (386, 976), (412, 972), (430, 984), (456, 1000), (440, 1030), (450, 1052), (482, 1030), (500, 1060), (502, 1090), (480, 1112), (436, 1106), (420, 1108), (380, 1108),
                      (336, 1096), (322, 1080), (322, 1050), (356, 1040), (362, 1010)]]),
    'palmetto': (1138, [[(90, 996), (130, 1014), (152, 1038), (152, 1080), (159, 1096), (142, 1152), (90, 1152)]]),
    'reeds': (1146, [[(148, 1070), (190, 1038), (200, 1082), (230, 1102), (268, 1106), (262, 1152), (143, 1152)]]),
    'shrub1': (1095, [[(204, 1060), (222, 1040), (240, 1032), (262, 1036), (284, 1044), (294, 1076), (276, 1098), (236, 1098), (206, 1086)]]),
    'oats3': (988, [[(540, 914), (556, 886), (590, 878), (616, 888), (641, 902), (643, 850), (656, 848), (682, 860), (702, 868), (700, 884), (730, 886), (730, 898), (706, 914), (700, 934), (722, 944), (750, 955), (750, 967), (724, 984), (690, 990), (662, 990), (640, 976), (600, 996), (560, 996),
                     (536, 992), (546, 950), (570, 936)]]),
    'shrub2': (1060, [[(650, 1030), (664, 1012), (700, 1008), (720, 1024), (738, 1034), (734, 1048), (700, 1066), (656, 1062)]]),
    'bush3': (1050, [[(716, 990), (730, 980), (760, 950), (780, 942), (818, 942), (822, 962), (842, 962), (850, 956), (864, 964), (864, 1052), (820, 1056), (790, 1050), (756, 1048), (730, 1036), (716, 1016)]]),
}


def snap(a, polys, band=3):
    """a traced outline settled onto the thing's own: sure inside it, sure outside it, and GrabCut in the band
    between; then its light fringe off, so its last pixel is its dark outline"""
    H, W = a.shape[:2]; m = np.zeros((H, W), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.round(np.array(p)).astype(np.int32)], 1)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * band + 1,) * 2)
    ins, out = cv2.erode(m, np.ones((3, 3), np.uint8)) > 0, cv2.dilate(m, k) > 0
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); green = (hsv[..., 0] >= 27) & (hsv[..., 0] <= 88) & (hsv[..., 1] > 62) & (hsv[..., 2] > 62)    # (grass: none of it's wood)
    return tidy(cut(a, out, ins & ~green | ((m > 0) & (PM.gray(a) < 60)), m > 0) & ~green)


def cut(a, reach, sure, likely):
    ys, xs = np.nonzero(reach); y0, y1, x0, x1 = max(0, ys.min() - 20), ys.max() + 20, max(0, xs.min() - 20), xs.max() + 20
    s = (slice(y0, y1), slice(x0, x1)); g = np.full(reach[s].shape, cv2.GC_BGD, np.uint8)
    g[reach[s]] = cv2.GC_PR_BGD; g[likely[s]] = cv2.GC_PR_FGD; g[sure[s]] = cv2.GC_FGD
    cv2.grabCut(np.ascontiguousarray(a[s]), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    o = np.zeros(reach.shape, bool); o[s] = (g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)
    return tidy(PM.trim_halo(o, a, passes=2))


def tidy(o, least=40):
    n, lab, st, _ = cv2.connectedComponentsWithStats(o.astype(np.uint8), connectivity=8)
    return np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least])


def poly(a, ps):
    m = np.zeros(a.shape[:2], np.uint8)
    for p in ps: cv2.fillPoly(m, [np.round(np.array(p)).astype(np.int32)], 1)
    return m > 0


def band(V, M, xa, ya, xb, yb, t0, t1):
    """a straight board: its top edge a thin dark line from (xa, ya) to (xb, yb), moved up to 4 px at each end onto the
    painting's, and its bottom edge, t0 to t1 lower, where it goes from dark to what's lighter below"""
    xs = np.arange(int(xa), int(xb) + 1); u = (xs - xa) / (xb - xa); H = V.shape[0] - 1
    at = lambda y: V[np.clip(np.round(y).astype(int), 0, H), xs]
    best = None
    for da in np.arange(-4, 4.01, 0.5):
        for db in np.arange(-4, 4.01, 0.5):
            t = ya + da + (yb + db - ya - da) * u; line = np.minimum(at(t), 140)
            top = np.mean((at(t - 2) - line) + (at(t + 2) - line))
            for th in np.arange(t0, t1 + 0.01, 0.5):
                b = t + th; s = top + 1.5 * np.mean(at(b + 2) - at(b)) - 0.3 * np.mean(at(b)) - 1.5 * (abs(da) + abs(db))
                if best is None or s > best[0]: best = (s, t, b)
    for x, t, b in zip(xs, best[1], best[2]): M[int(round(t)):int(round(b)) + 1, x] = True


def rail(a, posts, boards):
    """posts (each on its own dark sides: place_maps.outline_posts) and straight boards"""
    V = PM.gray(a); M = np.zeros(V.shape, bool); PM.outline_posts(V, posts, M)
    for b in boards: band(V, M, *b)
    return M


def off_sand(a, ps, top=0):
    """what isn't sand inside an outline: sand's light and a pale cream, its shadows a light grey-blue"""
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    lab = cv2.cvtColor(a, cv2.COLOR_BGR2LAB).astype(int); L, B = lab[..., 0], lab[..., 2] - 128
    plant = (v < 120) | ((s > 82) & (L < 210)) | ((h >= 24) & (h <= 90) & (s > 58) & (L < 190)) | ((h >= 32) & (h <= 95) & (s > 30) & (L < 178))
    o = plant & poly(a, ps)
    if top: o[:top] &= (h[:top] <= 23) & (s[:top] > 80)                 # (higher up, where there's grass behind: just their golden heads)
    return tidy(PM.trim_halo(o, a, passes=1, dark=150, step=45), 16)


def props(a):
    """[(name, foot, mask)], each thing's own pixels, the nearest to the camera keeping what two share"""
    L = []
    for k, (f, ps) in TRACED.items(): L.append((k, f, snap(a, ps)))
    for k, (f, p, b) in RAILS.items():
        m = rail(a, p, b)
        if k in SLANT: m |= poly(a, SLANT[k][1])
        L.append((k, f, m))
    for k, (f, ps) in SLANT.items():
        if k not in RAILS: L.append((k, f, poly(a, ps)))
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); far = tidy((hsv[..., 0] >= 42) & (hsv[..., 0] <= 110) & (hsv[..., 1] > 45), 12)      # (the far woods' blue-green, between the oak's leaves)
    for k, (f, reach, sure) in LEAVES.items():
        m = cut(a, poly(a, [reach]), poly(a, sure), poly(a, sure)); L.append((k, f, tidy(m & ~far) if k == 'oak' else m))
    L = [(k, f, m & ~pine_gaps(a, m) if k == 'pine' else m) for k, f, m in L]
    rails = np.any([m for k, f, m in L if k.startswith('rail')], 0) | poly(a, [DECK])
    for k, (f, ps) in SAND.items(): L.append((k, f, tidy(off_sand(a, ps, 950 if k == 'oats1' else 0) & ~rails, 16)))
    return L


def pine_gaps(a, tree):
    """what shows between the pine's branches (the user, Dec 19: she vanished behind it): the trail's pale sand, by colour, and the grass by its trunk"""
    h, s, v = cv2.split(cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(np.int32)); core = (v > 175) & (s < 105) & (h < 32)
    n, lab, _, _ = cv2.connectedComponentsWithStats(((v > 150) & (s < 115) & (h < 34) & tree).astype(np.uint8), connectivity=8); k = np.zeros_like(tree)
    for i in range(1, n):
        if (core & (lab == i)).sum() >= 2: k |= lab == i
    k |= (cv2.dilate(k.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & tree & (v > 118) & (s < 125) & (h < 36)
    by = poly(a, [[(336, 221), (341, 221), (343, 226), (339, 229), (335, 229)], [(336, 243), (343, 245), (348, 250), (349, 256), (344, 261), (338, 262), (336, 252)]])
    k |= by & tree & (v > 95)
    # and the deep shade between its tiers of needles (the painting has the same shade, so it only shows with her behind it), not at its edge or trunk
    trunk = np.zeros(tree.shape, np.uint8); cv2.polylines(trunk, [np.array([(329, 140), (331, 175), (332, 200), (333, 262)])], False, 1, 6)
    dark = tree & (cv2.GaussianBlur(v.astype(np.float32), (0, 0), 0.8) < np.where(np.arange(tree.shape[1]) < 328, 113, 84)) & (h > 30) & (cv2.distanceTransform(tree.astype(np.uint8), cv2.DIST_L2, 5) > 2.2) & (trunk == 0)
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark.astype(np.uint8), connectivity=8)
    return k | np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 6])


def walls(a):
    H, W = a.shape[:2]; deck = poly(a, [DECK]); ground = poly(a, OPEN)
    # (her feet kept in from the planks' edges along its sides, not at its two ends, where it meets the ground)
    side = np.full((H, W), 1, np.uint8)
    for ln in DECK_SIDES: cv2.polylines(side, [np.array(ln, np.int32)], False, 0, 1)
    walk = (ground | deck) & (cv2.distanceTransform(side, cv2.DIST_L2, 5) > DECK_IN)
    foot = RM.shapes(H, W, FOOT, 0)
    foot = cv2.dilate(foot.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * RM.FOOT_X + 1, 2 * RM.FOOT_Y + 1))) > 0
    walk = RM.no_squeeze(PM.finish(walk & ~foot, 2, 7), HK)
    for p in EXITS.values(): walk |= poly(a, [p]) & ground
    n, lab, st, _ = cv2.connectedComponentsWithStats(walk.astype(np.uint8), connectivity=4)      # (nowhere she couldn't get to)
    return lab == 1 + int(st[1:, 4].argmax())


def main():
    import new_places as NP
    a = cv2.imread(TP.find_map('dune trail')); H, W = a.shape[:2]; d = os.path.dirname(TP.find_map('dune trail'))
    walk = walls(a); L = sorted(props(a), key=lambda p: p[1])
    grp = np.zeros((H, W), np.uint8)
    for i, (k, f, m) in enumerate(L): grp[m] = i + 1                # (a nearer thing over a further one)
    t = a.copy()
    for dest, p in EXITS.items(): r, g, b = NP.COL[dest]; cv2.fillPoly(t, [np.array(p, np.int32)], (b, g, r))
    if '--check' in sys.argv:
        out = sys.argv[sys.argv.index('--check') + 1]; o = a.copy(); o[~walk] = (o[~walk] * 0.55 + np.array((0, 0, 255)) * 0.45).astype(np.uint8)
        for p in EXITS.values(): cv2.polylines(o, [np.array(p, np.int32)], True, (0, 255, 255), 2)
        cv2.imwrite(os.path.join(out, 'trail_walls.png'), o)
        red = np.zeros_like(a); red[:] = (0, 0, 200); red[grp > 0] = a[grp > 0]; cv2.imwrite(os.path.join(out, 'trail_cut.png'), red)
        print('open %.1f%%' % (walk.mean() * 100), ', '.join('%s %d' % (k, (grp == i + 1).sum()) for i, (k, f, m) in enumerate(L)))
    if '--write' not in sys.argv: return
    put = lambda n, im: write(os.path.join(d, n), im)
    put('trail_collision.png', np.where(walk, 255, 0).astype(np.uint8)); put('trail_transitions.png', t)
    if put('trail_props.png', np.dstack([a, np.where(grp > 0, 255, 0).astype(np.uint8)])):
        cv2.imwrite(os.path.join(d, 'trail_props_groups.png'), grp)
        with open(os.path.join(d, 'trail_props.json'), 'w', encoding='utf-8') as fh: json.dump({'splits': [], 'groups': {str(i + 1): float(f) for i, (k, f, m) in enumerate(L)}}, fh)


def write(path, im, was='(before trail_map, Dec 16)'):
    if os.path.exists(path):
        if RM.edited(path) and '--force-edited' not in sys.argv: print(os.path.basename(path), 'kept (edited in the prop editor)'); return False
        base, ext = os.path.splitext(os.path.basename(path)); dst = os.path.join(TP.ART, 'backup', base + ' ' + was + ext)
        if not os.path.exists(dst): shutil.copy(path, dst)
    cv2.imwrite(path, im); print('wrote', os.path.basename(path)); return True


if __name__ == '__main__':
    main()
