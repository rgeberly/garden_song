#!/usr/bin/env python3
"""Walls and ways in and out for the places painted Dec 13, 2026, traced by hand from
outlines: python tools/trace_places.py [--check]

Each place's outlines are in its painting's own px (rooms and the church square 1024 square,
the house 864 x 1152, the beach 1344 x 756). For each one this writes, into the art folder's
maps/ (an older file of the same name is moved to backup/ first, with " (before Dec 13)"):
  <place>_collision.png    black blocked, white open, for her feet (WALK: open ground, minus BLOCK)
  <place>_transitions.png  the painting with each way in or out painted over it in its colour
                           (ZONE_COLS in build_art.py)
They're the user's to touch up like any other; build_art.py --maps builds them into the game.
--check writes overlays of them on the paintings to the scratchpad-style folder given by
KGS_CHECK (default: tools/_check/), to look over.
--force replaces walls and ways out already there (the old ones go to backup/ the first time).
A front layer (<place>_front.png: the painting cut to FRONT, what she walks behind) is written
only if there isn't one: never replaced."""
import os, sys, shutil
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ART = r'C:\kaitlyns-garden-song-art'
MAPS = os.path.join(ART, 'maps')
# each area's files are kept together in its own folder of maps/ (Dec 13, 2026)
AREA_DIR = {'cafe': 'cafe', 'music': 'music', 'fishshop': 'fishshop', 'bar': 'bar', 'church': 'church', 'clinic': 'clinic',
            'square': 'church square', 'beach': 'beach', 'house': 'house', 'boutique': 'boutique', 'trail': 'dune trail',
            'forest': 'forest', 'deepwoods': 'deepwoods', 'graveyard': 'graveyard'}


def area_path(key, fname):
    """where an area's file goes: its own folder of maps/"""
    return os.path.join(MAPS, AREA_DIR.get(key, ''), fname)


def find_map(name):
    """maps/<name> (.png/.jpg, or as given), loose or in whichever area folder holds it (or None)"""
    dirs = [MAPS] + [os.path.join(MAPS, d) for d in sorted(os.listdir(MAPS)) if os.path.isdir(os.path.join(MAPS, d)) and d.lower() not in ('old', 'new folder')]
    for d in dirs:
        for e in ('', '.png', '.jpg', '.jpeg'):
            f = os.path.join(d, name + e)
            if os.path.isfile(f): return f
    return None

# key: (painting, size)
PAINT = {
    'cafe': 'cafe/cafe.png', 'music': 'music/music.png', 'fishshop': 'fishshop/fishshop.png', 'bar': 'bar/bar.png',
    'church': 'church/church.png', 'clinic': 'clinic/clinic.png',
    'square': 'church square/church square (spring).png', 'beach': 'beach/beach.png', 'house': 'house/house interior.png',
    'boutique': 'boutique/boutique.png',
}
COL = {'garden': (34, 177, 76), 'town': (237, 28, 36), 'square': (255, 174, 201), 'church': (200, 191, 231), 'clinic': (181, 230, 29),
       'beach': (153, 217, 234)}

# The rooms in town (and the church and clinic) share a shape: the floor between the side
# walls, from the counter or back wall down to the front wall, the doorway at the bottom
# middle. WALK: polygons of open floor; BLOCK: furniture (polygons or [x0,y0,x1,y1] boxes);
# ZONES: where a patch leads, as boxes.
DOOR = [438, 792, 586, 826]
P = {}
P['cafe'] = dict(
    WALK=[[(196, 508), (350, 500), (352, 496), (842, 496), (880, 520), (934, 800), (930, 822), (96, 822), (108, 760), (150, 560)]],
    BLOCK=[[183, 506, 392, 636], [126, 650, 356, 792], [640, 506, 842, 664], [700, 652, 896, 806],
           [352, 728, 408, 826], [636, 700, 690, 826], [186, 392, 300, 512]],
    ZONES={'town': DOOR})
P['music'] = dict(
    WALK=[[(250, 530), (330, 516), (690, 516), (770, 512), (860, 516), (900, 536), (944, 800), (944, 822), (82, 822), (96, 760), (180, 560)]],
    BLOCK=[[150, 430, 262, 632], [100, 620, 196, 822], [196, 660, 316, 820], [250, 650, 316, 822],
           [700, 500, 800, 528], [714, 380, 820, 520], [730, 580, 800, 700], [776, 430, 922, 660], [840, 640, 944, 822]],
    ZONES={'town': DOOR})
P['fishshop'] = dict(
    WALK=[[(270, 476), (836, 476), (870, 520), (930, 800), (930, 822), (96, 822), (110, 760), (210, 560)]],
    BLOCK=[[252, 466, 456, 664], [330, 640, 384, 680], [100, 690, 280, 822], [270, 680, 420, 822],
           [652, 520, 930, 822], [726, 450, 806, 506], [770, 440, 930, 560], [150, 300, 270, 690]],
    ZONES={'town': DOOR})
P['bar'] = dict(
    WALK=[[(342, 462), (836, 462), (862, 470), (900, 640), (932, 800), (932, 822), (100, 822), (110, 740), (146, 660),
           (276, 604), (276, 440), (342, 440)]],
    BLOCK=[[556, 448, 762, 624], [756, 430, 930, 662], [120, 650, 358, 800], [700, 652, 900, 826], [236, 296, 346, 440],
           [140, 590, 216, 664]],
    ZONES={'town': DOOR})
P['church'] = dict(
    WALK=[[(180, 440), (386, 430), (398, 394), (632, 394), (646, 430), (876, 440), (900, 520), (946, 800), (946, 822),
           (80, 822), (90, 760), (150, 520)]],
    BLOCK=[[(188, 452), (430, 452), (412, 728), (276, 734), (272, 812), (84, 812), (120, 640)],
           [(592, 452), (834, 452), (872, 662), (606, 662)], [316, 708, 388, 806], [622, 768, 684, 826],
           [760, 612, 946, 806], [178, 380, 380, 452], [646, 380, 760, 452]],
    ZONES={'square': DOOR})
P['clinic'] = dict(
    WALK=[[(260, 520), (380, 520), (380, 470), (446, 470), (520, 560), (620, 540), (640, 420), (700, 420), (720, 490),
           (860, 500), (900, 540), (944, 800), (944, 822), (82, 822), (96, 760), (180, 560)]],
    BLOCK=[[50, 430, 166, 650], [168, 420, 254, 528], [286, 380, 364, 512], [376, 388, 592, 560], [210, 516, 452, 646],
           [92, 646, 394, 806], [648, 520, 884, 664], [736, 600, 806, 686], [836, 640, 902, 724], [690, 736, 944, 826],
           [640, 688, 692, 826], [690, 320, 840, 486]],
    ZONES={'square': DOOR})
# Kaitlyn's house (864 x 1152): the floor, the bed, fireplace, stove and kitchen, the left
# wall's dresser and shelves, the music stand's foot, the chest and bench, the plants
P['house'] = dict(
    WALK=[[(205, 512), (380, 512), (380, 404), (470, 404), (470, 398), (650, 400), (650, 416), (596, 416), (596, 580),
           (650, 600), (790, 610), (800, 760), (790, 950), (110, 950), (110, 760), (190, 740)]],
    BLOCK=[[200, 280, 378, 512], [370, 314, 482, 404], [450, 250, 662, 404], [596, 404, 742, 566], [556, 476, 624, 572],
           [636, 466, 800, 612], [560, 606, 796, 768], [620, 690, 704, 796], [696, 752, 800, 884], [578, 826, 700, 936],
           [686, 862, 790, 940], [104, 420, 204, 770], [184, 516, 328, 738], [318, 585, 398, 745], [112, 610, 196, 724],
           [70, 806, 306, 960]],
    ZONES={'garden': [376, 920, 524, 956]})
# The church square (1024 square): the cobbles and grass, the church and clinic, the hedges,
# trees and lamp posts; the way back to town off the bottom right, the two doors
P['square'] = dict(
    WALK=[[(290, 0), (560, 0), (600, 230), (700, 260), (720, 380), (660, 600), (720, 660), (830, 700), (1024, 690),
           (1024, 1024), (640, 1024), (640, 830), (380, 820), (300, 900), (240, 760), (60, 700), (0, 720), (0, 620),
           (60, 610), (250, 600), (360, 590), (420, 560), (430, 420), (330, 300), (290, 120)]],
    BLOCK=[[(0, 0), (290, 0), (300, 120), (420, 300), (440, 420), (418, 520), (352, 520), (346, 590), (200, 600), (0, 600)],
           [(660, 150), (1024, 140), (1024, 680), (830, 690), (770, 650), (700, 600)], [762, 612, 864, 708], [896, 620, 990, 712],
           [585, 410, 700, 560], [(0, 742), (232, 752), (290, 880), (300, 1024), (0, 1024)], [(390, 868), (640, 874), (660, 1024), (300, 1024)],
           [350, 885, 382, 955], [700, 740, 732, 812], [830, 732, 1024, 870], [548, 0, 1024, 150], [498, 60, 548, 140], [590, 110, 650, 160],
           [700, 170, 760, 220]],
    # (her height here is about 63 painting px: behind a lamp post or the tree's trunk, that much
    # is blocked, so she's only ever where its top, in the front layer, covers her)
    FRONT=[('dark', [(345, 785), (385, 785), (385, 890), (345, 890)]), ('dark', [(696, 630), (740, 630), (740, 745), (696, 745)]),
           ('green', [(470, 0), (700, 0), (700, 90), (600, 122), (470, 112)]),
           ('green', [(0, 688), (100, 688), (240, 698), (302, 842), (302, 900), (240, 770), (100, 752), (0, 752)]),
           ('green', [(380, 815), (640, 825), (662, 900), (380, 880)]), ('green', [(830, 688), (1024, 678), (1024, 742), (830, 742)]),
           ('green', [(580, 368), (700, 368), (700, 422), (580, 422)])],
    STEPS=[[200, 496, 350, 600], [690, 564, 790, 650]],
    ZONES={'town': [650, 994, 900, 1024], 'church': [226, 500, 290, 530], 'clinic': [736, 588, 806, 616]})
# The beach (1344 x 756): the sand down to the water, the dock, the boardwalk; the dunes'
# trees, the house on its deck, the cabana, the fences and logs, the tide pools; the path
# back to the garden at the top left
P['beach'] = dict(
    WALK=[[(0, 60), (70, 60), (130, 200), (180, 210), (330, 160), (430, 150), (430, 60), (480, 60), (480, 150), (760, 160),
           (900, 150), (1344, 70), (1344, 240), (1100, 280), (900, 330), (700, 410), (560, 470), (380, 560), (200, 640),
           (0, 700)],
          [(770, 344), (808, 336), (1040, 470), (1024, 520), (976, 522), (758, 384)]],
    BLOCK=[[420, 150, 770, 372], [44, 515, 156, 596], [776, 222, 914, 242], [976, 176, 1046, 196], [1140, 124, 1248, 144],
           [1196, 180, 1294, 236], [1220, 110, 1344, 196], [0, 250, 60, 360], [(110, 40), (430, 40), (430, 150), (330, 160), (180, 200), (140, 190)],
           [130, 320, 200, 370]],
    ZONES={'garden': [0, 60, 44, 150]},
    # (her height about 62 px: the left trees' tops, the cabana's roof, the house's roof and
    # the fences go over her; their feet are blocked)
    FRONT=[('green', [(0, 130), (75, 130), (75, 280), (0, 300)]), ('notsand', [(40, 395), (160, 395), (160, 520), (40, 520)]),
           ('notsand', [(430, 55), (660, 55), (770, 170), (770, 200), (430, 200)]),
           ('notsand', [776, 176, 914, 242]), ('notsand', [976, 130, 1046, 196]), ('notsand', [1140, 84, 1248, 144])])


def poly(m, p, v):
    if len(p) == 4 and isinstance(p[0], (int, float)):
        x0, y0, x1, y1 = p; p = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    cv2.fillPoly(m, [np.array(p, np.int32)], v)


def rounded(m, p, v):
    """a piece of furniture: its box with its corners rounded off (a round table and its chairs
    nearly an oval), or its outline as drawn"""
    if len(p) == 4 and isinstance(p[0], (int, float)):
        x0, y0, x1, y1 = map(int, p); r = int(min(x1 - x0, y1 - y0) * 0.38)
        cv2.rectangle(m, (x0 + r, y0), (x1 - r, y1), v, -1); cv2.rectangle(m, (x0, y0 + r), (x1, y1 - r), v, -1)
        for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)): cv2.circle(m, (cx, cy), r, v, -1)
    else: poly(m, p, v)


# places whose walls and front layer come from sorting the painting (segment_places.py)
SORTED = {'square': 78, 'beach': 78}       # (her height there, painting px)


def make(key):
    D = P[key]
    a = cv2.imread(os.path.join(MAPS, PAINT[key]))
    H, W = a.shape[:2]
    import place_maps as PM
    if key in PM.SPEC:                    # (laid out object by object: place_maps.py)
        walk, f = PM.build(key, a)
        m = np.where(walk, 255, 0).astype(np.uint8)
        for z in D['ZONES'].values(): poly(m, z, 255)
        t = a.copy()
        for dest, z in D['ZONES'].items():
            r, g, b_ = COL[dest]; poly(t, z, (b_, g, r))
        return a, m, t, f
    if key in SORTED:
        import segment_places as SG
        cls, blk, fr = SG.place_masks(key, a, SORTED[key])
        m = np.where(blk, 0, 255).astype(np.uint8)
        for z in D['ZONES'].values(): poly(m, z, 255)
        t = a.copy()
        for dest, z in D['ZONES'].items():
            r, g, b_ = COL[dest]; poly(t, z, (b_, g, r))
        return a, m, t, np.dstack([a, fr])
    m = np.zeros((H, W), np.uint8)
    for p in D['WALK']: poly(m, p, 255)
    for p in D.get('BLOCK', []): rounded(m, p, 0)
    for p in D.get('STEPS', []): poly(m, p, 255)          # (steps up to a door, over what's blocked)
    m = np.where(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 5) > 127, 255, 0).astype(np.uint8)   # (smooth edges, not steps)
    for z in D['ZONES'].values(): poly(m, z, 255)          # (a way out is always open)
    t = a.copy()
    for dest, z in D['ZONES'].items():
        r, g, b_ = COL[dest]; poly(t, z, (b_, g, r))
    f = None
    if D.get('FRONT') and False:      # (the hand-cut front layers of Dec 13: replaced by the sorted ones, SORTED)
        # each outline cut to the object itself by its colour, so the ground round it isn't
        # drawn over her: 'dark' (a lamp post), 'green' (leaves, with their dark shading), or
        # 'notsand' (anything but the pale sand)
        hsv = cv2.cvtColor(cv2.GaussianBlur(a, (3, 3), 0), cv2.COLOR_BGR2HSV).astype(int)
        h_, s_, v_ = hsv[..., 0], hsv[..., 1], hsv[..., 2]
        rule = {'dark': v_ < 95, 'green': ((h_ >= 30) & (h_ <= 95) & (s_ > 45)) | (v_ < 55),
                'notsand': ~((h_ >= 10) & (h_ <= 35) & (s_ < 110) & (v_ > 150))}
        fm = np.zeros((H, W), np.uint8)
        for kind, p in D['FRONT']:
            pm = np.zeros((H, W), np.uint8); poly(pm, p, 255)
            k = (rule[kind] & (pm > 0)).astype(np.uint8)
            k = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))       # (no specks)
            k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) & (pm > 0)
            fm[k > 0] = 255
        f = np.dstack([a, cv2.GaussianBlur(fm, (3, 3), 0)])
    return a, m, t, f


def save(path, im, force=False):
    if os.path.exists(path) and not force:
        print('  kept', os.path.basename(path), '(already there: --force to replace it)'); return
    if os.path.exists(path):
        base, ext = os.path.splitext(os.path.basename(path))
        dst = os.path.join(ART, 'backup', base + ' (before Dec 13)' + ext)
        if not os.path.exists(dst): shutil.move(path, dst)
    cv2.imwrite(path, im)


def main():
    check = '--check' in sys.argv
    out = os.environ.get('KGS_CHECK') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '_check')
    for key in [k for k in sys.argv[1:] if k in P] or list(P):          # (just the places named, if any)
        a, m, t, f = make(key)
        if check:
            os.makedirs(out, exist_ok=True)
            o = a.copy(); o[m == 0] = (o[m == 0] * 0.35).astype(np.uint8)
            for dest, z in P[key]['ZONES'].items():
                r, g, b_ = COL[dest]; poly(o, z, (b_, g, r))
            cv2.imwrite(os.path.join(out, key + '.jpg'), cv2.resize(o, None, fx=900 / max(o.shape[:2]), fy=900 / max(o.shape[:2])))
            continue
        force = '--force' in sys.argv
        save(area_path(key, key + '_collision.png'), m, force)
        save(area_path(key, key + '_transitions.png'), t, force)
        fp = area_path(key, key + '_front.png')
        if f is not None:
            if os.path.exists(fp) and '--force-front' in sys.argv:            # (only when asked, and the old one kept)
                for n in ('first', 'second', 'third', 'fourth'):
                    dst = os.path.join(ART, 'backup', key + '_front (%s try, Dec 13).png' % n)
                    if not os.path.exists(dst): shutil.move(fp, dst); break
            if not os.path.exists(fp): cv2.imwrite(fp, f)                     # (a front layer is never replaced otherwise)
        print(key, m.shape[1], 'x', m.shape[0], '-', ', '.join(P[key]['ZONES']))


if __name__ == '__main__':
    main()
