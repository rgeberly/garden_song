"""Kaitlyn's map (Dec 26, 2026; js/106-world-map.js): python tools/build_world_map.py [--check FILE]
From the art folder's menus/world map/world map.png (Gemini, 4:3; a simple map of its own since the user's second look, Dec 26: the one made from the places' own
paintings is in its old/), painted all at once; the game uncovers it place by place.
  assets/menus/world_map.webp: the painting; world_map_paper.webp: the blank paper it's painted on (her pencil lines of the coast and hills, faint);
  world_map_water.webp: where its water is (SEA, WET), for the light on it; world_map_parts.webp: how each place's piece of it soaks into the paper (its alpha), PER_ROW across, PART px each, in SEEDS' order, wet edges and
  all, overlapping a little so two beside each other leave no seam; js/data/worldmap.js: WORLD_MAP {w, h, part, per, areas}.
SEEDS: points in each place (px of the 1152 x 864 it came as); a bit of the map belongs to the nearest. About 10 s."""
import json, sys
import cv2
import numpy as np
A = 'C:/kaitlyns-garden-song-art/menus/world map/world map.png'; W, H = 1600, 1200; PART = (400, 300); PER = 4
SEEDS = {
    'garden': [(640, 560), (580, 560), (700, 560), (600, 610), (690, 610), (560, 640), (640, 650), (560, 500), (640, 480), (720, 500), (540, 580), (600, 680), (660, 660), (712, 575), (620, 420), (700, 420), (560, 430), (730, 630), (780, 430)],
    'town': [(380, 500), (320, 480), (440, 480), (360, 550), (430, 540), (480, 470), (470, 540), (300, 520), (300, 560), (420, 590), (340, 600), (450, 620), (260, 580), (500, 660), (520, 610), (380, 660), (300, 700), (420, 740), (480, 720), (320, 445), (355, 432), (415, 430), (450, 445), (300, 500), (470, 490), (352, 448), (330, 452)],
    'square': [(250, 480), (210, 490), (290, 450), (192, 452), (215, 500), (200, 425), (240, 408), (278, 444), (300, 446)],
    'bayside': [(110, 490), (90, 540), (150, 470), (180, 540), (120, 590), (60, 600), (180, 590), (100, 440), (40, 500), (30, 430), (60, 400), (30, 560), (40, 680), (120, 680), (200, 640), (210, 720), (150, 800), (150, 430), (30, 800), (215, 535), (225, 555), (205, 580), (170, 520), (155, 455)],
    'orchard': [(300, 405), (264, 388), (288, 380), (270, 410), (292, 424), (318, 418), (336, 404), (346, 420), (312, 390)],
    'graveyard': [(200, 340), (160, 330), (240, 350), (210, 385), (120, 350), (130, 390), (60, 340), (40, 370), (170, 300), (255, 335), (255, 355), (225, 395)],
    'backlane': [(380, 370), (330, 380), (430, 370), (390, 410), (330, 340), (310, 355), (460, 395), (480, 360), (520, 380), (390, 415)],
    'mountain': [(630, 120), (570, 170), (700, 170), (500, 180), (610, 200), (760, 190), (540, 240), (660, 260), (740, 250), (600, 290), (680, 300), (820, 200), (490, 270), (650, 340), (720, 330), (560, 340), (860, 260), (820, 120), (900, 100), (980, 120), (1080, 140), (960, 200), (1060, 220), (950, 280), (1080, 300), (780, 310), (880, 320), (480, 210)],
    'forest': [(330, 250), (290, 240), (380, 240), (430, 250), (330, 290), (270, 280), (400, 290), (220, 260), (150, 240), (80, 250), (430, 220)],
    'deepwoods': [(310, 150), (270, 160), (360, 160), (310, 190), (410, 160), (230, 180), (170, 180), (90, 180), (400, 190)],
    'den': [(300, 70), (240, 80), (360, 70), (300, 110), (420, 80), (180, 90), (120, 110), (280, 30), (400, 40), (460, 110)],
    'trail': [(830, 590), (790, 560), (870, 600), (780, 610), (830, 640), (920, 590), (820, 670), (760, 570), (800, 530), (870, 530), (890, 640), (950, 580), (745, 590), (840, 440), (840, 380), (890, 400), (870, 460)],
    'swamp': [(1010, 500), (950, 480), (1080, 480), (960, 530), (1040, 550), (1050, 430), (980, 430), (1120, 500), (1050, 590), (1110, 400), (1000, 370), (1120, 580), (1045, 605), (920, 520), (915, 450), (912, 485), (930, 410)],
    'beach': [(730, 740), (640, 730), (690, 780), (780, 770), (590, 720), (840, 750), (820, 710), (740, 700), (580, 790), (680, 840), (800, 830), (530, 740), (870, 780), (840, 700), (700, 690), (710, 700)],
    'cove': [(1010, 700), (940, 690), (1080, 690), (960, 740), (1050, 750), (900, 720), (1110, 640), (1120, 740), (980, 790), (1090, 800), (900, 660), (960, 650), (910, 760), (1040, 650), (1075, 640)]}


# where its water is (px of 1200 x 900): the sea's shore, and the stream, its fall, the cove's and the slough's water; only what's cool in colour there counts
SEA = [(0, 418), (30, 418), (75, 430), (92, 460), (88, 490), (66, 505), (50, 540), (60, 565), (95, 590), (130, 592), (112, 625), (165, 642), (270, 640), (330, 655), (430, 668), (480, 680), (500, 715), (540, 745), (600, 752), (640, 775), (720, 792), (800, 810), (860, 800), (920, 785), (960, 785), (1010, 790), (1040, 752), (1066, 745), (1055, 690), (1115, 688), (1100, 775), (1200, 800), (1200, 900), (0, 900)]
WET = [[(718, 180), (732, 180), (742, 215), (750, 258), (775, 272), (885, 300), (885, 314), (770, 292), (735, 268)], [(945, 510), (975, 500), (1040, 500), (1105, 515), (1140, 545), (1085, 575), (1010, 560), (960, 535)], [(690, 592), (722, 586), (730, 600), (698, 611)], [(380, 515), (416, 515), (416, 534), (380, 534)]]


def noise(seed, s, amp):
    r = np.random.default_rng(seed); return cv2.resize(r.normal(size=(PART[1] // s + 2, PART[0] // s + 2)).astype(np.float32), PART, interpolation=cv2.INTER_CUBIC) * amp


def main():
    P = cv2.resize(cv2.imread(A), (W, H), interpolation=cv2.INTER_AREA); cv2.imwrite('assets/menus/world_map.webp', P, [cv2.IMWRITE_WEBP_QUALITY, 90])
    k = PART[0] / 1152; yy, xx = np.mgrid[0:PART[1], 0:PART[0]].astype(np.float32); xx = xx + noise(1, 24, 5) + noise(2, 9, 2.2); yy = yy + noise(3, 24, 5) + noise(4, 9, 2.2)
    D = np.stack([np.min([np.hypot(xx - x * k, yy - y * k) for x, y in L], axis=0) for L in SEEDS.values()]); near = D.argmin(0); parts = []; box = {}
    for i, a in enumerate(SEEDS):
        m = (near == i).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); d = cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)
        al = np.clip((d + 7 + noise(20 + i, 6, 1.6) + noise(40 + i, 3, .8)) / 7.5, 0, 1); al = al * al * (3 - 2 * al); parts.append((al * 255).round().astype(np.uint8)); ys, xs = np.nonzero(m); box[a] = [round(float(v), 3) for v in (xs.min() / PART[0], ys.min() / PART[1], (xs.max() + 1) / PART[0], (ys.max() + 1) / PART[1])]
    rows = -(-len(parts) // PER); S = np.zeros((rows * PART[1], PER * PART[0], 4), np.uint8); S[..., :3] = 255
    for i, p in enumerate(parts): S[i // PER * PART[1]:(i // PER + 1) * PART[1], i % PER * PART[0]:(i % PER + 1) * PART[0], 3] = p
    cv2.imwrite('assets/menus/world_map_parts.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 101])
    q = np.zeros((900, 1200), np.uint8); cv2.fillPoly(q, [np.array(L, np.int32) for L in [SEA] + WET], 1); f = cv2.resize(P, (1200, 900), interpolation=cv2.INTER_AREA).astype(np.int32)
    q = cv2.morphologyEx(((q > 0) & (f[..., 0] > f[..., 2] - 6) & (f.max(2) > 70)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); q = cv2.GaussianBlur(cv2.erode(q, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 2)
    cv2.imwrite('assets/menus/world_map_water.webp', cv2.resize(np.dstack([np.full((900, 1200, 3), 255, np.uint8), (q * 255).astype(np.uint8)]), (800, 600), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 101])
    # the paper: old cream, its fibres and stains, darker round its edge; the painting's lines on it only as faint pencil
    r = np.random.default_rng(7); g = lambda s, amp: cv2.resize(r.normal(size=(H // s + 2, W // s + 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * amp
    L = 247 + g(220, 3.4) + g(60, 2) + g(9, 1.2) + g(2, 1.1); Y, X = np.mgrid[0:H, 0:W].astype(np.float32); e = np.minimum(np.minimum(X, W - X), np.minimum(Y, H - Y)) + g(40, 9); L = L - 40 * np.exp(-np.clip(e, 0, None) / 34)
    pap = np.dstack([L * .865, L * .945, L * 1.005]); cv2.imwrite('assets/menus/world_map_paper.webp', np.clip(pap, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
    open('js/data/worldmap.js', 'w', encoding='utf8', newline='\n').write('/* made by tools/build_world_map.py */\nconst WORLD_MAP=' + json.dumps(dict(w=W, h=H, part=PART, per=PER, areas=list(SEEDS), box=box), separators=(',', ':')) + ';\n')
    if '--check' in sys.argv:
        out = []
        for known in (['garden'], ['garden', 'town', 'square', 'graveyard', 'trail', 'beach'], list(SEEDS)):
            a = np.clip(np.sum([cv2.resize(parts[list(SEEDS).index(q)], (W, H), interpolation=cv2.INTER_CUBIC) / 255. for q in known], axis=0), 0, 1)[..., None]; out.append(cv2.resize((P * a + np.clip(pap, 0, 255) * (1 - a)).astype(np.uint8), (800, 600), interpolation=cv2.INTER_AREA))
        c = cv2.resize(P, (800, 600)).copy(); c[cv2.Canny(cv2.resize(near.astype(np.uint8) * 15, (800, 600), interpolation=cv2.INTER_NEAREST), 5, 10) > 0] = (0, 0, 255); out.append(c); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([np.hstack(out[:2]), np.hstack(out[2:])]))


main()
