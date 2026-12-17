"""The garden's walls, ways in and out and props (Dec 17, 2026: the garden repainted, 3072 square, 864 world px),
cut the way scene_maps.py cuts the graveyard: python tools/garden_map.py [--check DIR] [--write]

Everything here is traced in px of the painting shrunk to 1024 (U: what it's traced at; the paintings are K times
that), cut there, and the masks made full size. The four seasons and the withered garden line up, so the walls and
ways are traced once; props are cut again for each painting (the trees' leaves change).
  open    where her feet can go (the lawn, the paths, the pool's deck, the porch steps and deck), less `foot`
  foot    what stands on the ground: the U-shaped raised bed's soil (its channel open), the bird feeder, the lounge
          chair, the pots along the pool's deck
  solid   things she can be behind, each a group with its foot: the house (its foot behind the porch's deck, so she
          shows on it), the porch's front railing, the bird feeder, the lounge chair; cut on its own dark line
  pergola the raised bed's wooden frame and roof: only its wood (not the soil, where the crops are drawn, nor the
          channel's planks, which she walks on), so crops and Kaitlyn show under its beams
  leaves  trees whose crowns she can walk under: (foot, how far it could reach, what's surely leaves)
  exits   the ways out, in build_art.py's ZONE_COLS: town (left), mountain (top), the dune trail (right), the house
          (its door, on the porch)
A file saved from the prop editor since is kept (trail_map.write), unless --force-edited."""
import json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP, place_maps as PM, room_maps as RM, trail_map as TM, scene_maps as SM
import build_art as BA
poly = TM.poly
U = 1024
SEASONS = ('spring', 'summer', 'fall', 'winter', 'withered')

D = dict(hk=65,                       # (her height in U px: 55 world px of 864)
    open=[[(0, 360), (60, 360), (100, 358), (108, 330), (115, 306), (150, 270), (185, 238), (200, 214), (250, 206), (255, 192), (256, 150),
           (256, 64), (252, 0), (310, 0), (318, 64), (318, 128), (322, 176), (342, 202), (400, 204), (460, 202), (520, 200), (580, 188),
           (640, 188), (660, 198), (652, 225), (662, 256), (668, 300), (700, 322), (708, 318), (712, 300), (735, 284), (786, 284), (792, 300),
           (788, 318), (764, 320), (766, 368), (830, 374), (845, 392), (900, 396), (912, 385), (912, 420), (906, 470), (915, 520), (960, 534),
           (1024, 538), (1024, 602), (972, 606), (958, 650), (950, 700), (935, 760), (925, 830), (905, 895), (870, 918), (845, 946),
           (600, 952), (260, 950), (200, 948), (160, 925), (125, 900), (112, 860), (106, 760), (110, 660), (82, 600), (80, 470), (95, 422),
           (60, 418), (0, 420)]],
    foot=[[(616, 468), (864, 468), (864, 530), (616, 530)],                        # (the U's base)
          [(616, 530), (700, 530), (700, 695), (616, 695)], [(770, 530), (864, 530), (864, 695), (770, 695)],     # (its arms: the channel open)
          TM.E(158, 334, 6, 3),                                                    # (the bird feeder's post)
          [(552, 928), (640, 918), (645, 952), (558, 960)],                        # (the lounge chair)
          [(194, 714), (262, 714), (262, 904), (194, 904)], [(762, 736), (826, 736), (828, 904), (764, 904)]],   # (the pots along the deck)
    exits={'town': [(0, 356), (44, 356), (44, 424), (0, 424)], 'mountain': [(248, 0), (314, 0), (316, 44), (252, 44)],      # (deep enough that she
           'trail': [(980, 534), (1024, 534), (1024, 606), (980, 606)], 'house': [(716, 286), (788, 286), (790, 312), (714, 312)]},  # reaches them at the edge)
    solid={
        'house': (280, [[(672, 262), (668, 246), (700, 205), (742, 168), (790, 118), (826, 66), (838, 54), (868, 56), (874, 98), (930, 150), (962, 178),
                         (972, 192), (958, 214), (952, 330), (905, 348), (880, 336), (880, 300), (790, 298), (786, 284), (735, 284), (712, 300),
                         (708, 318), (700, 322), (670, 304)]]),
        'porch rail': (366, [[(762, 298), (882, 298), (884, 336), (882, 368), (764, 372)]]),
        'bird feeder': (336, [[(137, 250), (183, 250), (183, 298), (163, 300), (163, 338), (153, 338), (153, 300), (137, 298)]]),
        'lounge chair': (962, [[(549, 915), (560, 906), (612, 906), (625, 895), (642, 898), (644, 925), (630, 948), (612, 962), (600, 960), (560, 946), (549, 930)]])},
    pergola=(697, [(606, 412), (878, 412), (882, 460), (872, 702), (610, 704), (604, 460)], [(704, 532), (766, 532), (766, 697), (704, 697)],
             [[(626, 470), (854, 470), (854, 532), (626, 532)], [(626, 532), (700, 532), (700, 682), (626, 682)], [(772, 532), (854, 532), (854, 682), (772, 682)]]),
    leaves={
        'gate tree': (107, [(298, 0), (452, 0), (452, 72), (420, 82), (402, 114), (370, 114), (360, 76), (298, 68)],
                      [[(332, 4), (440, 4), (440, 52), (396, 58), (392, 100), (378, 100), (372, 58), (332, 52)]]),
        'cherry': (435, [(922, 268), (1024, 268), (1024, 442), (990, 442), (922, 404)], [[(948, 292), (1024, 292), (1024, 420), (996, 422), (952, 382)]]),
        'oak': (1000, [(878, 756), (1024, 754), (1024, 1024), (958, 1024), (948, 962), (898, 904), (878, 862)],
                [[(888, 776), (1020, 772), (1020, 940), (986, 1000), (974, 940), (902, 880)]]),
        'pink tree': (962, [(0, 756), (160, 756), (165, 830), (158, 900), (90, 970), (40, 976), (0, 960)], [[(10, 790), (120, 790), (130, 860), (75, 945), (50, 945), (10, 890)]])})


def settled(a, polys, band=4):
    """a traced outline settled onto the thing's own outline (scene_maps.settled, with more room either way)"""
    m = poly(a, polys).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * band + 1,) * 2)
    o = TM.cut(a, cv2.dilate(m, k) > 0, cv2.erode(m, np.ones((2 * band + 1,) * 2, np.uint8)) > 0, m > 0)
    return cv2.morphologyEx(o.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0


def pergola(a):
    """the raised bed's wood: the lighter, warmer browns in its outline, not the dark soil, nor the channel's planks
    (but the beam across over them)"""
    f, out, floor, soil = D['pergola']
    hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(int); H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    warm = (H >= 5) & (H <= 21) & (S > 70); so = poly(a, soil)      # (not the fall's yellow lawn, hue 23 and up)
    wood = warm & np.where(so, V > 132, V > 100)                   # (over the soil only the brighter beams: the soil's own browns are darker)
    m = poly(a, [out]) & wood
    m |= (cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (V < 80) & ~so & poly(a, [out])   # (its dark outline)
    fl = poly(a, [floor]); fl[575:592] = False                     # (the beam across the channel stays)
    m &= ~fl
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0
    return TM.tidy(m & poly(a, [out]), 30)


def props(a):
    L = [(k, f, settled(a, ps)) for k, (f, ps) in D['solid'].items()]
    L.append(('pergola', D['pergola'][0], pergola(a)))
    for k, (f, reach, sure) in D['leaves'].items(): L.append((k, f, TM.cut(a, poly(a, [reach]), poly(a, sure), poly(a, sure))))
    return sorted(L, key=lambda p: p[1])


def main():
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; wr = '--write' in sys.argv
    pics = {s: TP.find_map('garden_' + s) for s in SEASONS}
    big = cv2.imread(pics['spring']); K = big.shape[1] / U; a = cv2.resize(big, (U, U), interpolation=cv2.INTER_AREA)
    d = os.path.dirname(pics['spring']); put = lambda n, im: TM.write(os.path.join(d, n), im, '(before garden_map)')
    walk = SM.walls(a, D)
    if chk:
        o = a.copy(); o[~walk] = (o[~walk] * 0.55 + np.array((0, 0, 255)) * 0.45).astype(np.uint8)
        for p in D['exits'].values(): cv2.polylines(o, [np.array(p, np.int32)], True, (0, 255, 255), 1)
        cv2.imwrite(os.path.join(chk, 'garden_walls.png'), o); print('garden open %.1f%%' % (walk.mean() * 100))
    if wr:
        put('garden_collision.png', np.where(walk, 255, 0).astype(np.uint8))
        t = big.copy()
        for dest, p in D['exits'].items():
            r, g, b = BA.ZONE_COLS[dest]; cv2.fillPoly(t, [(np.array(p, float) * K).round().astype(np.int32)], (b, g, r))
        put('garden_transitions.png', t)
    for s in SEASONS:
        B = big if s == 'spring' else cv2.imread(pics[s]); b = cv2.resize(B, (U, U), interpolation=cv2.INTER_AREA)
        L = props(b); grp = np.zeros((U, U), np.uint8)
        for i, (k, f, m) in enumerate(L): grp[m] = i + 1
        if chk:
            red = np.zeros_like(b); red[:] = (0, 0, 200); red[grp > 0] = b[grp > 0]; cv2.imwrite(os.path.join(chk, 'garden_%s_cut.png' % s), red)
        if not wr: continue
        G = cv2.resize(grp, (B.shape[1], B.shape[0]), interpolation=cv2.INTER_NEAREST)
        al = cv2.resize((grp > 0).astype(np.float32), (B.shape[1], B.shape[0]), interpolation=cv2.INTER_LINEAR) > 0.5
        G[~al] = 0
        name = 'garden_%s_props' % s
        if put(name + '.png', np.dstack([B, np.where(al, 255, 0).astype(np.uint8)])):
            cv2.imwrite(os.path.join(d, name + '_groups.png'), G)
            with open(os.path.join(d, name + '.json'), 'w', encoding='utf-8') as fh:
                json.dump({'splits': [], 'groups': {str(i + 1): float(f) * K for i, (k, f, m) in enumerate(L)}}, fh)


if __name__ == '__main__':
    main()
