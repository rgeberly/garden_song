#!/usr/bin/env python3
"""The first walls and ways in and out for the places painted Dec 14, 2026: the Deep Forest's new
painting, the Deeper Woods, the dune trail and the graveyard; and the new ways into them on the
church square (the path at the top, to the graveyard) and the beach (the trail instead of the
garden at the top left, and the boutique's door):
python tools/new_places.py [places] [--force] [--check]

Where she walks is traced by hand from each painting (`WALK`: paths as lines with a width,
`r` painting px either side, and open ground as polygons; `BLOCK`: what stands in it, ellipses
round a gravestone's or a trunk's foot), smoothed like the other places (place_maps.finish). A
starting point to touch up in the prop editor. Each way out (`EXITS`) is a patch in its place's
colour (build_art.py's ZONE_COLS) painted over the painting, in <place>_transitions.png.

Writes <place>[_<season>]_collision.png, <place>_transitions.png and an empty front layer for each
season (so the prop editor can add to it), in the place's folder of maps/ (kept if there's one
already: --force, the old one to backup/ as "(before new_places)"). The Deep Forest's old walls,
ways out, front layer and props were made for its old painting: they go to backup/ the first time.
--check writes overlays to KGS_CHECK (tools/_check)."""
import os, sys, shutil
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP, place_maps as PM

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COL = {'garden': (34, 177, 76), 'mountain': (255, 201, 14), 'forest': (0, 100, 40), 'beach': (153, 217, 234),
       'square': (255, 174, 201), 'trail': (239, 228, 176), 'deepwoods': (112, 146, 190), 'graveyard': (136, 0, 21),
       'boutique': (255, 242, 0), 'cafe': (255, 127, 39), 'music': (163, 73, 164), 'fishshop': (63, 72, 204), 'bar': (185, 122, 87),
       'backlane': (64, 128, 128), 'den': (96, 64, 32), 'swamp': (90, 120, 40), 'cove': (128, 0, 255), 'bayside': (0, 200, 160), 'orchard': (120, 200, 60), 'town': (237, 28, 36)}
import dungeon_places as DP
COL.update(DP.COLS)          # (the dungeons': Dec 24)

P = {}
# the Deep Forest (1024 painted, 640 world px since Dec 14: zoomed out, so she's her size next to its trees): two trails up from the mountain at the bottom, the
# right one on to the Deeper Woods past the big roots at the top
P['forest'] = dict(folder='forest', paint='forest_spring', seasons=('spring',), r=36,
    lines=[[(430, 1024), (415, 960), (370, 905), (325, 830), (300, 760), (272, 690), (255, 620), (265, 555), (295, 505)],
           [(455, 1024), (470, 960), (530, 880), (595, 820), (655, 765), (705, 695), (722, 630), (718, 575), (690, 528), (640, 482),
            (580, 440), (520, 408), (462, 378)]],
    polys=[[(360, 880), (450, 905), (520, 860), (470, 800), (400, 780), (350, 800)]],
    block=[(385, 720, 55, 28)],                                                     # (the fallen log)
    exits={'mountain': [(380, 968), (505, 968), (505, 1024), (380, 1024)], 'deepwoods': [(430, 360), (492, 360), (492, 394), (430, 394)]})
# the Deeper Woods (1024 painted, 640 world px): the trail up from the forest at the bottom, over the
# creek's stepping stones and up to the den in the rocks at the top (Bigfoot's, to come)
P['deepwoods'] = dict(folder='deepwoods', paint='deepwoods_spring', seasons=('spring',), r=40,
    lines=[[(455, 1024), (450, 960), (470, 900), (455, 840), (430, 780), (430, 730), (460, 690), (520, 650), (560, 610), (575, 560),
            (560, 505), (530, 460), (515, 420), (520, 380), (545, 335), (580, 295), (610, 268)]],
    exits={'forest': [(400, 968), (512, 968), (512, 1024), (400, 1024)]})
# the dune trail (864 x 1152 painted, 540 x 720 world px: she's about half again as tall as its bench): in from the garden at the top left, past
# the sign and bench, along the boardwalk over the lake's edge, and out over the dunes to the beach
P['trail'] = dict(folder='dune trail', paint='dune trail', seasons=None, r=30,
    lines=[[(160, 0), (170, 60), (155, 115), (195, 155), (270, 175), (370, 192), (450, 218), (520, 255), (590, 290), (650, 318), (700, 350), (712, 395)],
           [(560, 268), (650, 282), (740, 292), (850, 302)]],
    deck=[[(712, 395), (720, 430), (600, 488), (484, 541), (346, 599), (250, 650), (219, 691), (240, 750), (288, 806), (340, 860),
           (380, 905), (420, 942)]], deck_r=22,
    polys=[[(300, 880), (380, 868), (430, 850), (520, 820), (620, 790), (740, 770), (864, 760), (864, 1152), (0, 1152), (0, 1060),
            (80, 990), (180, 930)]],
    exits={'garden': [(110, 0), (215, 0), (215, 80), (110, 80)], 'beach': [(180, 1082), (720, 1082), (720, 1152), (180, 1152)]})
# the graveyard (1024 painted, 720 world px), up the church square's top path: inside its walls round
# the willow, the gravestones' feet blocked; in by the gate at the bottom right
GRAVES = [(65, 505), (150, 480), (225, 430), (178, 600), (258, 575), (205, 720), (282, 690), (358, 665), (345, 810), (425, 775),
          (505, 735), (520, 500), (725, 410), (785, 420), (848, 450), (780, 505), (755, 615), (820, 590)]
P['graveyard'] = dict(folder='graveyard', paint='graveyard_spring', seasons=('spring', 'summer', 'fall', 'winter'), r=0,
    polys=[[(30, 540), (110, 460), (250, 425), (420, 420), (560, 415), (700, 415), (840, 450), (870, 530), (850, 600), (790, 640),
            (775, 700), (770, 760), (790, 860), (800, 1024), (560, 1024), (620, 940), (700, 860), (700, 760), (630, 735), (520, 780),
            (380, 820), (260, 795), (150, 735), (40, 660)]],
    block=[(x, y, 26, 12) for x, y in GRAVES] + [(555, 540, 55, 22), (310, 715, 52, 22), (755, 460, 48, 16), (460, 485, 45, 20)],
    exits={'square': [(560, 960), (800, 960), (800, 1024), (560, 1024)]})
# the new town (Dec 17: town_<season>, 3072 painted, 720 world px; traced at 1024, k=3): the plaza round the fountain,
# the café's terrace, the streets up past the Tipsy Toad and to the fish shop, the dirt path behind it and Lil's stall,
# the road down to the garden at the bottom right and the lane west to the church square; each shop's door a patch
def _ell(cx, cy, rx, ry, n=36):
    import math
    return [(int(cx + rx * math.cos(i / n * 6.2832)), int(cy + ry * math.sin(i / n * 6.2832))) for i in range(n)]
P['town'] = dict(folder='town', paint='town_spring', seasons=('spring', 'summer', 'fall', 'winter'), r=28, k=3, per_season=True,
    lines=[[(520, 450), (500, 380), (470, 320), (440, 260), (400, 190), (362, 120), (335, 50)],
           [(440, 250), (460, 160), (480, 110)],
           [(540, 440), (560, 350), (590, 300), (617, 262)],
           [(640, 450), (690, 430), (720, 408)],
           [(700, 455), (780, 470), (850, 470), (920, 440), (960, 380), (975, 300), (985, 235)],
           [(790, 560), (870, 605), (930, 610)],
           [(740, 715), (800, 800), (870, 880), (915, 960), (925, 1024)],
           [(300, 470), (150, 482), (0, 472)],
           [(260, 735), (180, 780), (100, 790)]],
    polys=[_ell(520, 600, 288, 178),
           [(20, 395), (150, 385), (320, 392), (470, 372), (498, 430), (330, 492), (0, 508)],
           [(90, 765), (390, 755), (395, 815), (90, 835)]],
    block=[(512, 575, 96, 56), (248, 742, 12, 8), (775, 742, 12, 8), (628, 408, 10, 7), (373, 135, 10, 7),
           (75, 425, 26, 15), (230, 455, 26, 15), (300, 408, 22, 12)],
    exits={'square': [(0, 440), (46, 440), (46, 505), (0, 505)], 'garden': [(860, 972), (1000, 972), (1000, 1024), (860, 1024)],
           'cafe': [(205, 386), (240, 386), (240, 404), (205, 404)], 'music': [(380, 362), (420, 362), (420, 380), (380, 380)],
           'bar': [(598, 225), (636, 225), (636, 268), (598, 268)], 'fishshop': [(702, 378), (738, 378), (738, 414), (702, 414)]})
# the new mountain (Dec 17: mountain_<season>, 3456 x 4608 painted, 1080 x 1446 world px; traced at 864 x 1152, k=4, all four
# seasons alike): the trail up from the garden at the bottom, past the big pine and the cabin's gate, the branch west into the
# Deep Forest's dark gap, the switchbacks to the bald at the top, and down to the creek's pool on the right
P['mountain'] = dict(folder='mountain', paint='mountain_spring', seasons=('spring', 'summer', 'fall', 'winter'), r=24, k=4, per_season=True,
    lines=[[(258, 1152), (255, 1090), (265, 1030), (330, 975), (395, 925), (405, 870), (370, 820), (300, 790), (240, 750), (230, 705),
            (270, 665), (340, 640), (390, 610), (395, 575), (360, 545), (330, 525)],
           [(330, 525), (370, 495), (420, 450), (450, 405), (430, 370), (380, 340), (340, 310), (345, 275), (385, 245), (415, 215), (400, 190)],
           [(330, 525), (260, 515), (190, 512), (150, 505)],
           [(370, 560), (270, 555), (190, 545), (150, 515)],
           [(390, 605), (450, 585), (510, 572), (540, 562)],
           [(400, 905), (480, 950), (560, 975), (610, 968)],
           [(330, 1000), (400, 1040), (455, 1062)]],
    polys=[[(330, 175), (470, 170), (520, 200), (470, 235), (360, 235), (310, 205)]],
    exits={'garden': [(175, 1110), (325, 1110), (325, 1152), (175, 1152)], 'forest': [(128, 478), (172, 478), (172, 535), (128, 535)]})
# new ways into the older places: on the church square the top path into the woods (the graveyard),
# on the beach the path at the top left (now the trail's) and the boutique's door
PATCH = {'square': ('square', [('graveyard', [(296, 0), (392, 0), (392, 56), (296, 56)])]),
         # (Dec 18: the new places' ways in, painting px: the graveyard's east side to the Back Lane, the top of the Deeper Woods'
         #  trail to Bigfoot's Den, the dune trail's east branch to the swamp, the village's street at the top to the Back Lane)
         'square ways': ('square', [('bayside', [(0, 1650), (90, 1690), (90, 1970), (0, 1970)])]),          # (Dec 26: the path past the church, to Bayside Park; its painting's 3072 px)
         'graveyard ways': ('graveyard', [('backlane', [(896, 786), (936, 786), (936, 852), (896, 852)])]),
         'deepwoods ways': ('deepwoods', [('den', [(585, 248), (640, 248), (640, 292), (585, 292)])]),
         'trail ways': ('trail', [('swamp', [(788, 338), (864, 338), (864, 444), (788, 444)])]),
         # (Dec 18: the beach's two ways to Bottlenose Cove, the sand above its dune pond and the sand below it; already in beach_transitions)
         'cove': ('cove', [('seacave', [(3300, 745), (3625, 745), (3625, 835), (3300, 835)])]),          # (Dec 24: the sea cave, at the back of its mouth)
         'beach': ('beach', [('cove', [(1292, 97), (1344, 97), (1344, 134), (1292, 134)]), ('cove', [(1310, 199), (1344, 199), (1344, 253), (1310, 253)]), ('trail', 'garden'), ('boutique', [(536, 268), (559, 282), (559, 297), (536, 284)])])}


def walk_of(key, H, W):
    D = P[key]; k = D.get('k', 1)
    if k != 1: return cv2.resize(walk_of_at(key, H // k, W // k).astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST) > 0
    return walk_of_at(key, H, W)


def walk_of_at(key, H, W):
    D = P[key]; m = np.zeros((H, W), np.uint8)
    for ln in D.get('lines', []): cv2.polylines(m, [np.array(ln, np.int32)], False, 1, 2 * D['r'] + 1, cv2.LINE_AA)
    for ln in D.get('deck', []): cv2.polylines(m, [np.array(ln, np.int32)], False, 1, 2 * D['deck_r'] + 1, cv2.LINE_AA)
    for pg in D.get('polys', []): cv2.fillPoly(m, [np.array(pg, np.int32)], 1)
    for cx, cy, rx, ry in D.get('block', []): cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 0, -1)
    walk = m > 0
    return PM.finish(walk, 2, 7) if hasattr(PM, 'finish') else walk


def put(path, im, force):
    if os.path.exists(path):
        if not force: print(os.path.basename(path), 'kept (--force to replace it)'); return
        base, ext = os.path.splitext(os.path.basename(path))
        dst = os.path.join(TP.ART, 'backup', base + ' (before new_places)' + ext)
        if not os.path.exists(dst): shutil.copy(path, dst)
    cv2.imwrite(path, im); print('wrote', os.path.relpath(path, TP.MAPS))


def build(key, force, check):
    D = P[key]; d = os.path.join(TP.MAPS, D['folder'])
    a = cv2.imread(TP.find_map(D['paint'])); H, W = a.shape[:2]
    walk = walk_of(key, H, W)
    t = a.copy()
    k = D.get('k', 1); ex = {dest: [(x * k, y * k) for x, y in pg] for dest, pg in D['exits'].items()}
    for dest, pg in ex.items():
        r, g, b = COL[dest]; cv2.fillPoly(t, [np.array(pg, np.int32)], (b, g, r))
        walk |= cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array(pg, np.int32)], 1) > 0     # (she can walk into it)
    if check:
        os.makedirs(check, exist_ok=True)
        o = a.copy(); o[~walk] = (o[~walk] * 0.5 + np.array([0, 0, 170]) * 0.5).astype(np.uint8)
        for dest, pg in ex.items():
            r, g, b = COL[dest]; cv2.polylines(o, [np.array(pg, np.int32)], True, (b, g, r), 3)
        cv2.imwrite(os.path.join(check, key + '_new.jpg'), cv2.resize(o, None, fx=0.7, fy=0.7), [cv2.IMWRITE_JPEG_QUALITY, 85])
        print(key, 'open %.1f%%' % (walk.mean() * 100)); return
    if key == 'forest':            # (the old painting's maps, to backup/ once)
        for n in ('forest_spring_collision.png', 'forest_transitions.png', 'forest_spring_front.png', 'forest_spring_props.png', 'forest_spring_props.json'):
            f = os.path.join(d, n)
            if os.path.exists(f):
                img = cv2.imread(f, cv2.IMREAD_UNCHANGED) if n.endswith('.png') else None
                if img is None or img.shape[:2] != (H, W):
                    base, ext = os.path.splitext(n); shutil.move(f, os.path.join(TP.ART, 'backup', base + ' (old painting, before Dec 14)' + ext))
                    print('moved', n, 'to backup (the old painting\'s)')
    seasons = D['seasons'] or [None]
    for s in seasons:
        cname = (key + ('_' + s if s and key == 'forest' else '') + '_collision.png') if key != 'trail' else 'trail_collision.png'
        if key == 'forest': cname = 'forest_spring_collision.png'
        if D.get('per_season'): cname = '%s_%s_collision.png' % (key, s)
        put(os.path.join(d, cname), np.where(walk, 255, 0).astype(np.uint8), force)
        if not D.get('per_season'): break                                                                       # (one set of walls for all year)
    put(os.path.join(d, key + '_transitions.png'), t, force)
    for s in seasons:
        fname = ('%s_%s_front.png' % (key, s)) if s else ('%s_front.png' % key)
        f = os.path.join(d, fname)
        if not os.path.exists(f): cv2.imwrite(f, np.zeros((H, W, 4), np.uint8)); print('wrote empty', fname)


def patch(key, force, check):
    area, items = PATCH[key]
    f = TP.area_path(area, area + '_transitions.png'); t = cv2.imread(f)
    for dest, where in items:
        r, g, b = COL[dest]
        if isinstance(where, str):              # (another way out's patch, given this colour instead)
            r0, g0, b0 = COL[where]; m = np.abs(t[..., ::-1].astype(int) - np.array([r0, g0, b0])).sum(2) < 12
            t[m] = (b, g, r); print(area, ':', where, 'patch is now', dest, int(m.sum()), 'px')
        else:
            cv2.fillPoly(t, [np.array(where, np.int32)], (b, g, r)); print(area, ': a', dest, 'patch')
    if check: return
    base = os.path.splitext(os.path.basename(f))[0]
    dst = os.path.join(TP.ART, 'backup', base + ' (before new_places).png')
    if not os.path.exists(dst): shutil.copy(f, dst)
    cv2.imwrite(f, t)


def main():
    keys = [k for k in sys.argv[1:] if k in P or k in PATCH] or list(P) + list(PATCH)
    check = (os.environ.get('KGS_CHECK') or os.path.join(ROOT, 'tools', '_check')) if '--check' in sys.argv else None
    for k in keys:
        if k in P: build(k, '--force' in sys.argv, check)
        else: patch(k, '--force' in sys.argv, check)


if __name__ == '__main__':
    main()
