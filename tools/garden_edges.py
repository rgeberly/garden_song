#!/usr/bin/env python3
"""The garden's props and front layer, finished round its edges and carried to every season (Dec 22-23, 2026):
    python tools/garden_edges.py [--check DIR] [--write [--force]]

The spring garden's pergola, porch, pots, chair and right-hand tree and flowers are the user's own, cut in the prop editor
(Dec 22); they're kept pixel for pixel, and as the garden's paintings line up exactly, the same cut is used in every season,
in that season's colours. What the user left unfinished round the edges is cut here (leafcut.py, from all the seasons at once):
the palm's lower fronds and the fence and flowers at the bottom left go in the front layer; the fences and hedge tops she can
stand behind are props with a foot of their own; and three trees are cut again without the patches of grass they had.
What the user cut is read from the art folder's backup/garden (the user's cut, Dec 22)/, so this can be run again; edit the
pieces in the prop editor afterwards (a rerun would undo that: --write asks for --force if anything was saved since)."""
import json, os, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import leafcut as LC, map_edit as ME, trace_places as TP

M = os.path.join(TP.ART, 'maps', 'garden'); KEEP = os.path.join(TP.ART, 'backup', "garden (the user's cut, Dec 22)")
SEASONS = ['spring', 'summer', 'fall', 'winter', 'withered']
s = lambda w, *l: {'w': w, 'l': list(l)}
FRONT = {
    'palm': dict(reach=[[(150, 2235), (200, 2220), (255, 2238), (288, 2252), (303, 2222), (392, 2230), (412, 2250), (404, 2285), (416, 2300), (414, 2388), (388, 2388), (368, 2362), (300, 2374), (280, 2370), (268, 2330), (250, 2302), (230, 2318), (150, 2322)]],
        sure=[s(9, (315, 2335), (362, 2247)), s(9, (315, 2335), (392, 2263)), s(8, (315, 2335), (398, 2290)), s(8, (315, 2335), (392, 2322)), s(9, (315, 2340), (398, 2368)), s(9, (315, 2330), (325, 2242)), s(9, (315, 2330), (292, 2262)), s(8, (300, 2330), (272, 2304)),
              s(9, (190, 2240), (232, 2305)), s(9, (190, 2240), (268, 2292)), s(9, (170, 2238), (160, 2285)), s(30, (300, 2345), (345, 2350))], least=60, dark=128),
    'fence': dict(reach=[[(236, 2745), (300, 2745), (312, 2735), (345, 2735), (368, 2752), (384, 2738), (406, 2760), (412, 2785), (438, 2785), (445, 2765), (460, 2758), (480, 2778), (484, 2812), (506, 2815), (512, 2800), (526, 2790), (544, 2812), (548, 2845), (566, 2850), (570, 2825), (588, 2814),
                          (604, 2835), (606, 2868), (630, 2872), (634, 2850), (650, 2838), (668, 2858), (672, 2890), (694, 2892), (696, 2855), (716, 2843), (742, 2855), (744, 2905), (775, 2905), (765, 2960), (735, 2985), (640, 2985), (520, 2960), (440, 2930), (330, 2885), (250, 2850)]],
        sure=[s(18, (270, 2760), (270, 2835)), s(20, (328, 2760), (328, 2865)), s(18, (385, 2765), (385, 2890)), s(20, (458, 2785), (458, 2905)), s(20, (523, 2812), (523, 2890)), s(18, (585, 2835), (585, 2895)), s(18, (649, 2860), (649, 2935)), s(26, (718, 2866), (718, 2970)),
              s(7, (344, 2768), (368, 2780)), s(7, (404, 2795), (438, 2812)), s(7, (545, 2860), (572, 2871)), s(8, (604, 2880), (634, 2891)), s(8, (668, 2906), (702, 2917)), s(6, (285, 2800), (312, 2814)), s(7, (404, 2862), (438, 2877))]),
    'flowers': dict(reach=[[(500, 2895), (540, 2882), (600, 2895), (625, 2915), (668, 2935), (672, 2972), (742, 2975), (742, 2925), (758, 2895), (795, 2868), (835, 2870), (858, 2854), (886, 2856), (912, 2884), (935, 2895), (955, 2864), (985, 2860), (1012, 2878), (1032, 2895), (1036, 2925), (1065, 2918), (1080, 2940), (1082, 2970), (1096, 2990), (1100, 3072), (500, 3072)]],
        sure=[[(520, 2925), (640, 2950), (680, 3000), (760, 2990), (770, 2920), (850, 2895), (900, 2920), (970, 2900), (1000, 2950), (1050, 2985), (1070, 3060), (520, 3060)]]),
    'daffodils': dict(reach=[[(1095, 2905), (1140, 2890), (1172, 2908), (1188, 2935), (1205, 2935), (1225, 2958), (1245, 2972), (1290, 2958), (1302, 2990), (1294, 3020), (1322, 3022), (1322, 3072), (1090, 3072), (1086, 2950), (1105, 2950)]],
        sure=[[(1125, 2925), (1158, 2915), (1165, 2950), (1140, 2965)], [(1185, 2965), (1208, 2965), (1212, 3000), (1185, 3005)], [(1252, 2985), (1272, 2980), (1262, 3012)], s(12, (1105, 2980), (1120, 3065)), s(14, (1165, 3015), (1165, 3065)), s(12, (1235, 3030), (1215, 3065)), s(12, (1280, 3045), (1250, 3068))])}
PROPS = {        # number: (foot, leafcut's)
    15: (1400, dict(reach=[[(2742, 1218), (2768, 1212), (2790, 1222), (2792, 1262), (2806, 1280), (2828, 1250), (2850, 1242), (2864, 1226), (2896, 1224), (2912, 1216), (2932, 1220), (2944, 1206), (2966, 1212), (2968, 1385), (2886, 1390), (2850, 1500), (2795, 1450), (2742, 1360)]],
        sure=[s(24, (2766, 1236), (2766, 1335)), s(14, (2788, 1310), (2790, 1420)), s(12, (2812, 1340), (2814, 1450)), [(2836, 1290), (2872, 1262), (2925, 1245), (2955, 1240), (2960, 1360), (2850, 1370)]], ink=5, fill=True)),
    16: (590, dict(reach=[[(562, 496), (594, 496), (606, 486), (630, 486), (634, 476), (656, 476), (664, 464), (694, 466), (702, 450), (732, 450), (736, 426), (760, 420), (784, 434), (786, 580), (704, 610), (642, 626), (606, 634), (588, 622), (584, 560)]],
        sure=[s(14, (583, 515), (586, 590)), s(13, (617, 505), (617, 620)), s(12, (643, 494), (643, 608)), s(14, (680, 484), (680, 596)), s(13, (718, 466), (718, 575)), s(24, (758, 438), (758, 570)), s(5, (600, 540), (628, 536))])),
    17: (1040, dict(reach=[[(0, 862), (70, 850), (200, 850), (300, 862), (332, 886), (356, 920), (364, 962), (356, 1004), (330, 1034), (290, 1074), (0, 1074)]],
        sure=[[(10, 885), (290, 885), (325, 915), (340, 960), (325, 1000), (285, 1020), (285, 1060), (10, 1055)]], fill=True)),
    19: (1340, dict(reach=[[(0, 1226), (56, 1220), (76, 1226), (108, 1234), (150, 1246), (180, 1250), (206, 1236), (236, 1236), (266, 1250), (300, 1275), (312, 1320), (314, 1366), (296, 1410), (0, 1410)]],
        sure=[[(5, 1255), (100, 1262), (190, 1270), (255, 1272), (290, 1300), (295, 1390), (5, 1400)]], fill=True)),
    20: (1880, dict(reach=[[(2858, 1872), (2892, 1846), (2886, 1828), (2922, 1808), (2950, 1798), (2976, 1800), (2978, 1788), (3006, 1788), (3014, 1798), (3018, 1782), (3036, 1770), (3050, 1772), (3072, 1782), (3072, 1960), (2884, 1960), (2874, 1910)]],
        sure=[[(2905, 1870), (2920, 1835), (2960, 1820), (3000, 1812), (3065, 1800), (3065, 1950), (2900, 1950)]], fill=True)),
    1: (321, dict(reach=[[(894, 0), (1352, 0), (1362, 75), (1338, 128), (1292, 172), (1252, 188), (1200, 182), (1182, 172), (1186, 250), (1196, 330), (1122, 330), (1128, 240), (1100, 172), (1060, 206), (1030, 186), (972, 178), (958, 128), (916, 116), (896, 60)]],
        sure=[[(950, 10), (1325, 10), (1325, 60), (1280, 130), (1100, 140), (1000, 140), (990, 90), (940, 80)], [(1138, 180), (1164, 180), (1168, 325), (1136, 325)], s(12, (1080, 130), (1135, 190)), s(12, (1165, 185), (1215, 120))])),
    5: (1305, dict(reach=[[(2742, 1040), (2800, 1010), (2805, 960), (2822, 900), (2870, 898), (2900, 925), (2915, 850), (2950, 850), (2972, 870), (2985, 835), (3040, 830), (3072, 880), (3072, 1205), (3045, 1215), (3016, 1258), (3014, 1338), (2974, 1338), (2978, 1240), (2950, 1205), (2900, 1215), (2805, 1220), (2795, 1175), (2815, 1140), (2742, 1132)]],
        sure=[[(2780, 1060), (2850, 1030), (2850, 985), (2835, 915), (2925, 955), (2935, 885), (2990, 900), (3015, 850), (3060, 900), (3060, 1130), (2960, 1145), (2880, 1090), (2780, 1115)], s(34, (2992, 1120), (2994, 1330)), s(12, (2912, 1160), (2980, 1205)), s(10, (3008, 1170), (3055, 1135)), s(10, (3012, 1235), (3035, 1200)), [(2830, 1165), (2900, 1150), (2850, 1190)]],
        cut=[[(2962, 1156), (2982, 1152), (2984, 1186)]], off=[[(2958, 1158), (2984, 1152), (2984, 1190)], [(3016, 1185), (3030, 1172), (3028, 1205), (3014, 1228)]])),
    8: (2886, dict(reach=[[(0, 2402), (18, 2420), (18, 2370), (55, 2360), (56, 2322), (100, 2318), (148, 2312), (152, 2286), (185, 2278), (262, 2294), (284, 2332), (287, 2368), (335, 2360), (372, 2368), (398, 2402), (414, 2462), (402, 2496), (432, 2490), (454, 2530), (478, 2550), (490, 2612), (476, 2645), (436, 2658), (434, 2712), (400, 2734), (370, 2738), (332, 2762), (300, 2758), (276, 2736), (252, 2748), (216, 2806), (216, 2915), (146, 2915), (150, 2792), (124, 2744), (100, 2758), (46, 2774), (0, 2732)]],
        sure=[[(20, 2440), (90, 2350), (190, 2305), (250, 2320), (270, 2390), (370, 2400), (380, 2480), (440, 2550), (460, 2610), (400, 2690), (320, 2720), (240, 2650), (90, 2650), (90, 2720), (20, 2710)], [(156, 2700), (196, 2700), (204, 2900), (158, 2900)], s(12, (110, 2670), (150, 2750)), s(12, (215, 2780), (285, 2710)), s(9, (262, 2670), (255, 2740))]))}
DROP = [1, 5, 6, 8, 9]          # (of the user's: the trees cut again, a crumb, and a strip at the right edge nobody can stand behind)


def user(name):
    p = os.path.join(KEEP, name)
    if not os.path.exists(p): os.makedirs(KEEP, exist_ok=True); shutil.copy(os.path.join(M, name), p)
    return p


def main():
    pic = {k: cv2.imread(os.path.join(M, 'garden_%s.png' % k))[..., :3] for k in SEASONS}
    al = cv2.imread(user('garden_spring_props.png'), -1)[..., 3] > 127; g = cv2.imread(user('garden_spring_props_groups.png'), 0); fr = cv2.imread(user('garden_spring_front.png'), -1)[..., 3] > 127
    J = json.load(open(user('garden_spring_props.json'))); feet = {int(k): v for k, v in J['groups'].items()}
    wp = cv2.imread(user('garden_withered_props.png'), -1)[..., 3] > 127; wg = cv2.imread(user('garden_withered_props_groups.png'), 0); wf = json.load(open(user('garden_withered_props.json')))['groups']
    full = lambda c: (lambda m: (m.__setitem__((slice(c.y, c.y + c.m.shape[0]), slice(c.x, c.x + c.m.shape[1])), c.m), m)[1])(np.zeros(al.shape, bool))
    def one(k):
        k = dict(k); dark = k.pop('dark', 0); fill = k.pop('fill', False)          # (dark: nothing lighter than this in spring; fill: no holes in it)
        if fill: k['must'] = k['sure']
        k.setdefault('least', 400); m = full(LC.leaf([(lambda w=w: pic[w]) for w in SEASONS], **k))
        if dark: m &= cv2.GaussianBlur(cv2.cvtColor(pic['spring'], cv2.COLOR_BGR2GRAY), (0, 0), .8) < dark
        if fill: n, lab, st, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4); m |= np.isin(lab, [i for i in range(1, n) if st[i, 4] < 900])
        return m
    names = [('f', k, v) for k, v in FRONT.items()] + [('p', k, v[1]) for k, v in PROPS.items()]
    with ThreadPoolExecutor(5) as ex: cuts = list(ex.map(lambda n: one(n[2]), names))
    cut = {(a, k): m for (a, k, _), m in zip(names, cuts)}
    keep = al & ~np.isin(g, DROP); G = np.where(keep, g, 0).astype(np.uint8)
    chair = keep & (g == 0); chair[:2690] = False; chair[:, :1600] = False; G[chair] = 7
    out = {}
    for w in SEASONS:
        a, q, f = keep.copy(), G.copy(), fr.copy(); ft = {k: v for k, v in feet.items() if k not in DROP}
        for (kind, k), m in cut.items():
            if kind == 'f': f |= m
        for (kind, k), m in cut.items():
            if kind == 'f': continue
            if k == 5 and w == 'winter':        # (bare: just its trunk and branches, dark on the snow)
                x = pic[w]; d = cv2.cvtColor(x, cv2.COLOR_BGR2GRAY); R = LC.polys(al.shape, PROPS[5][1]['reach'], 0, 0); b = cv2.medianBlur(((d < 118) & (x[..., 0].astype(int) - x[..., 2] < 22) & R).astype(np.uint8), 3)
                n, lab, st, _ = cv2.connectedComponentsWithStats(b, connectivity=8); m = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 400]) | (cv2.morphologyEx(b, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)) > 0) & LC.polys(al.shape, [s(34, (2992, 1130), (2994, 1330))], 0, 0)
            m = m & ~f & ~a; a |= m; q[m] = k; ft[k] = PROPS[k][0]
            if k == 17: r = m.copy(); r[:, :288] = False; q[r] = 18; ft[18] = 950.0
        if w == 'withered':         # (its feeder has fallen)
            m = q == 3; a[m] = False; q[m] = 0; m = wp & (wg == 3) & ~a & ~f; a |= m; q[m] = 3; ft[3] = wf['3']
        if w == 'withered':         # (its broken pickets, dead pot plants and bare chair: not the grass and stone seen where spring has more)
            h = cv2.cvtColor(cv2.GaussianBlur(pic[w], (0, 0), 1), cv2.COLOR_BGR2HSV).astype(int); bg = (h[..., 2] > 135) & (h[..., 0] > 27) & (h[..., 1] > 60) | (h[..., 2] > 150) & (h[..., 1] < 75)
            box = np.zeros(al.shape, bool); box[2120:2700, 560:820] = box[2190:2690, 2260:2510] = box[2690:2840, 1630:1950] = True; box |= q == 16; m = bg & box & a; a[m] = False
        a &= ~f; n, lab, st, _ = cv2.connectedComponentsWithStats(a.astype(np.uint8), connectivity=8); a &= ~np.isin(lab, [i for i in range(1, n) if st[i, 4] < 150])          # (crumbs)
        q[~a] = 0; out[w] = (a, q, f, {str(k): round(float(v), 1) for k, v in sorted(ft.items()) if (q == k).any()})
    if '--check' in sys.argv:
        D = sys.argv[sys.argv.index('--check') + 1]; rs = np.random.RandomState(4); col = rs.randint(60, 255, (64, 3)); col[0] = (255, 255, 255)
        for w, (a, q, f, ft) in out.items():
            P = pic[w]; v = np.zeros_like(P) + np.array([200, 60, 220], np.uint8); m = a | f; v[m] = P[m]; o = (P * .4).astype(np.uint8); o[a] = (P[a] * .5 + col[q[a]] * .5).astype(np.uint8); o[f] = (P[f] * .5 + np.array([255, 0, 255]) * .5).astype(np.uint8)
            cv2.imwrite(os.path.join(D, 'e_%s.png' % w), v); cv2.imwrite(os.path.join(D, 'o_%s.png' % w), o); print(w, int(a.sum()), int(f.sum()), ft)
    if '--write' in sys.argv:
        since = min(os.path.getmtime(os.path.join(M, 'garden_%s_props.json' % w)) for w in SEASONS); B = os.path.join(TP.ART, 'backup')          # (this writes every season's, the editor one at a time: its backups newer than it are the user's work since)
        mine = [f for f in os.listdir(B) if f.startswith('garden_') and '(before prop editor' in f and os.path.getctime(os.path.join(B, f)) > since]
        if mine and '--force' not in sys.argv: print('NOT written: saved in the prop editor since:', *mine, sep='\n  '); return
        for w, (a, q, f, ft) in out.items():
            for kind, m in (('props', a), ('front', f)):
                p = os.path.join(M, 'garden_%s_%s.png' % (w, kind))
                if os.path.exists(p): user(os.path.basename(p))
                src = pic[w].copy(); old = cv2.imread(os.path.join(KEEP, 'garden_spring_%s.png' % kind), -1)
                if w == 'spring': h = old[..., 3] > 127; src[h] = old[..., :3][h]
                cv2.imwrite(p, np.dstack([src, np.where(m, 255, 0).astype(np.uint8)]))
            for n in ('groups.png', '.json'):
                n = 'garden_%s_props%s' % (w, '_groups.png' if n[0] == 'g' else n)
                if os.path.exists(os.path.join(M, n)): user(n)
            cv2.imwrite(os.path.join(M, 'garden_%s_props_groups.png' % w), q); json.dump({'splits': J['splits'], 'groups': ft}, open(os.path.join(M, 'garden_%s_props.json' % w), 'w')); print('wrote', w)


if __name__ == '__main__': main()
