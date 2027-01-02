#!/usr/bin/env python3
"""The maps the prop editor (tools/prop-editor.html, through serve.py) can touch up, and its save:
python tools/map_edit.py --set-layer <area> <season|-> <props|walls|front|groups|ways> <mask.png> [json]

AREAS: every place with a painting, its seasons, and for each its layers' files in the art folder's
maps/ (found wherever they are: trace_places.find_map), the size it's edited at (the front layer's,
else the painting's), and how the game reads it (`game`: its size in world px, walls cells of `grid`
world px, tested `foot` world px below her feet; her height and pace there).
Saving writes the file (the old one to backup/ as "<file> (before prop editor, <date time>).png")
and the game's copy as build_art.py --maps makes it, so the game shows it on a reload."""
import os, sys, time, shutil
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trace_places as TP

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRITES = os.path.join(ROOT, 'assets', 'sprites')
SEASONS = ('spring', 'summer', 'fall', 'winter')
ROOMS = ('cafe', 'music', 'fishshop', 'bar', 'church', 'clinic', 'boutique')
KAIT_H = 69          # (her height in world px at her full size)
WALK = 0.09          # (WALK_SPEED, world px a ms)


def _area(**k): return k


# per area: `paint(season)`, `walls(season)`, `front(season)`, `props(season)` (file names, without .png
# where find_map looks; a props file is made beside the front layer when there's none yet), `game` and
# `kait` (PLACE_KAIT; `pace` 1 outdoors, where her pace isn't scaled)
AREAS = {
    # (the garden, repainted Dec 17, 2026: a place like the others, walls for all year; its withered painting is the opening's)
    'garden': _area(name='Garden', seasons=SEASONS + ('withered',), paint=lambda s: 'garden_' + s, walls=lambda s: 'garden_collision',
                    front=lambda s: 'garden_%s_front' % s, props=lambda s: 'garden_%s_props' % s, game=dict(w=864, h=864, grid=4, foot=-3), kait=0.8, pace=1),
    'town': _area(name='Town', seasons=SEASONS, paint=lambda s: 'town_' + s, walls=lambda s: 'town_%s_collision' % s,
                  front=lambda s: 'town_%s_front' % s, props=lambda s: 'town_%s_props' % s, game=dict(w=720, h=720, grid=4, foot=-3), kait=0.8, pace=1),
    'mountain': _area(name='Mount Smoky', seasons=SEASONS, paint=lambda s: 'mountain_' + s, walls=lambda s: 'mountain_%s_collision' % s,
                      front=lambda s: 'mountain_%s_front' % s, props=lambda s: 'mountain_%s_props' % s, game=dict(w=1080, h=1446, grid=4, foot=-3), kait=0.7, pace=1),
    'forest': _area(name='Deep Forest', seasons=SEASONS, paint=lambda s: 'forest_' + s, walls=lambda s: 'forest_spring_collision',
                    front=lambda s: 'forest_%s_front' % s, props=lambda s: 'forest_%s_props' % s, game=dict(w=640, h=640, grid=4, foot=-3), kait=0.75, pace=1),
    # (Dec 14: the Deeper Woods, the dune trail and the graveyard; walls for all year, front layers by season)
    'deepwoods': _area(name='Deeper Forest', seasons=SEASONS, paint=lambda s: 'deepwoods_' + s, walls=lambda s: 'deepwoods_collision',
                       front=lambda s: 'deepwoods_%s_front' % s, props=lambda s: 'deepwoods_%s_props' % s, game=dict(w=640, h=640, grid=4, foot=-3), kait=0.75, pace=1),
    'trail': _area(name='Dune trail', seasons=None, paint=lambda s: 'dune trail', walls=lambda s: 'trail_collision',
                   front=lambda s: 'trail_front', props=lambda s: 'trail_props', game=dict(w=540, h=720, grid=4, foot=-3), kait=0.8, pace=1),
    'graveyard': _area(name='Graveyard', seasons=SEASONS + ('spooky',), paint=lambda s: 'graveyard_' + s, walls=lambda s: 'graveyard_collision',
                       front=lambda s: 'graveyard_%s_front' % s, props=lambda s: 'graveyard_%s_props' % s, game=dict(w=720, h=720, grid=4, foot=-3), kait=0.8, pace=1),
    'beach': _area(name='Beach', seasons=None, paint=lambda s: 'beach', walls=lambda s: 'beach_collision2',
                   front=lambda s: 'beach_front', props=lambda s: 'beach_props', game=dict(w=1244, h=700, grid=4, foot=-3), kait=0.7, pace=1),
    'backlane': _area(name='The Back Lane', seasons=SEASONS, paint=lambda s: 'backlane_' + s, walls=lambda s: 'backlane_collision',
                      front=lambda s: 'backlane_%s_front' % s, props=lambda s: 'backlane_%s_props' % s, game=dict(w=1244, h=700, grid=4, foot=-3), kait=1.05, pace=1),
    'den': _area(name="Bigfoot's Den", seasons=None, paint=lambda s: 'bigfoot den', walls=lambda s: 'den_collision',
                 front=lambda s: 'den_front', props=lambda s: 'den_props', game=dict(w=720, h=960, grid=4, foot=-3), kait=1.0, pace=1),
    'swamp': _area(name='Cypress Slough', seasons=None, paint=lambda s: 'swamp', walls=lambda s: 'swamp_collision',
                   front=lambda s: 'swamp_front', props=lambda s: 'swamp_props', game=dict(w=1244, h=700, grid=4, foot=-3), kait=0.92, pace=1),
    # (Bottlenose Cove, Dec 18: painted once and tinted for each season by cove_seasons.py; one set of walls)
    'cove': _area(name='Bottlenose Cove', seasons=SEASONS, paint=lambda s: 'cove_' + s, walls=lambda s: 'cove_collision',
                  front=lambda s: 'cove_%s_front' % s, props=lambda s: 'cove_%s_props' % s, game=dict(w=1244, h=700, grid=4, foot=-3), kait=0.92, pace=1),
    'bayside': _area(name='Bayside Park', seasons=None, paint=lambda s: 'bayside', walls=lambda s: 'bayside_collision',
                     front=lambda s: 'bayside_front', props=lambda s: 'bayside_props', game=dict(w=1244, h=700, grid=4, foot=-3), kait=1.1, pace=1),
    # (the old orchard, Jan 1 2027: how it sleeps, `asleep` and under snow `frozen`, beside its four seasons; js/155-orchard.js shows each tree by itself)
    'orchard': _area(name='The Old Orchard', seasons=SEASONS + ('asleep', 'frozen'), paint=lambda s: 'orchard_' + s, walls=lambda s: 'orchard_collision',
                     front=lambda s: 'orchard_%s_front' % s, props=lambda s: 'orchard_%s_props' % s, game=dict(w=864, h=864, grid=4, foot=-3), kait=0.96, pace=1),
    'square': _area(name='Church square', seasons=SEASONS, paint=lambda s: 'square_' + s, walls=lambda s: 'square_collision',
                    front=lambda s: 'square_%s_front' % s, props=lambda s: 'square_%s_props' % s, game=dict(w=720, h=720, grid=4, foot=-3), kait=0.8, pace=1),
    'house': _area(name='House', seasons=None, paint=lambda s: 'house interior', walls=lambda s: 'house_collision',
                   front=lambda s: 'house_front', props=lambda s: 'house_props', game=dict(w=512, h=683, grid=1, foot=0), kait=1.15, pace=1.15,
                   hk=152),    # (drawn larger in screen px, not house px: room_maps.py's HOUSE_HK)
}
for _r, _n in zip(ROOMS, ("Big Bro's Bistro", "Rosa's music shop", 'The Chumgrinder', 'Tipsy Toad', 'Church', 'Sunshine Radiology', "Miss Ruby's boutique")):
    AREAS[_r] = _area(name=_n, seasons=None, paint=(lambda r: lambda s: r)(_r), walls=(lambda r: lambda s: r + '_collision')(_r),
                      front=(lambda r: lambda s: r + '_front')(_r), props=(lambda r: lambda s: r + '_props')(_r), game=dict(w=600, h=600, grid=4, foot=-3),
                      kait=1 if _r == 'church' else 1.15, pace=1 if _r == 'church' else 1.15)
# (the story's four dungeons, Dec 24: one painting each, a line each in dungeon_places.py)
import dungeon_places as DP
for _k, (_n, _f, _p, (_w, _h), _z, _c) in DP.PLACES.items():
    AREAS[_k] = _area(name=_n, seasons=None, paint=(lambda p: lambda s: p)(_p), walls=(lambda k: lambda s: k + '_collision')(_k), front=(lambda k: lambda s: k + '_front')(_k),
                      props=(lambda k: lambda s: k + '_props')(_k), game=dict(w=_w, h=_h, grid=4, foot=-3), kait=sum(_z) / 2, pace=1)
AREAS['cabin'] = _area(name="Gerald's house", seasons=None, paint=lambda s: 'cabin', walls=lambda s: 'cabin_collision', front=lambda s: 'cabin_front', props=lambda s: 'cabin_props',
                       game=dict(w=600, h=600, grid=4, foot=-3), kait=1.22, pace=1)      # (Dec 31)
# (the seven homes, Dec 31: homes_map.py's HOMES)
HOMES = {'gingerhome': ("Ginger's house", 'ginger home'), 'dochome': ("Doc's house", 'doc home'), 'kenhome': ("The HOA President's house", 'president home'), 'kenup': ("The President's upstairs", 'president upstairs'), 'lilhome': ("Lil's house", 'lil home'),
         'philhome': ("Scooter's house", 'phil home'), 'oldpaper': ('The old Sweetbay paper', 'newspaper'), 'rubyroom': ("Ruby's room", 'ruby room'),
         'chasonup': ("Chason's room, over Big Bro's", 'chason upstairs'), 'capnup': ("Cap'n's loft, over the Chumgrinder", 'capn upstairs'), 'philup': ("Phil's room, over the Tipsy Toad", 'phil upstairs'), 'shack': ('The Slough Shack', 'slough shack')}
for _k, (_n, _p) in HOMES.items():
    AREAS[_k] = _area(name=_n, seasons=None, paint=(lambda p: lambda s: p)(_p), walls=(lambda k: lambda s: k + '_collision')(_k), front=(lambda k: lambda s: k + '_front')(_k), props=(lambda k: lambda s: k + '_props')(_k),
                      game=dict(w=600, h=600, grid=4, foot=-3), kait=1.22, pace=1)
ORDER = ['garden', 'house', 'town', 'cafe', 'music', 'fishshop', 'bar', 'square', 'church', 'clinic', 'graveyard', 'mountain', 'forest',
         'deepwoods', 'trail', 'beach', 'boutique', 'backlane', 'den', 'swamp', 'cove', 'bayside'] + list(DP.KEYS) + ['cabin', 'orchard'] + list(HOMES)


def files(key, season):
    """the area's files for a season: {'paint', 'walls', 'front', 'props', 'ways'} (paths, or None)"""
    A = AREAS[key]; s = season if A['seasons'] else None
    f = lambda n: TP.find_map(n) if n else None
    return {'paint': f(A['paint'](s)), 'walls': f(A['walls'](s)), 'front': f(A['front'](s)), 'props': f(A['props'](s)),
            'ways': f(key + '_transitions')}


def props_path(key, season):
    """the props file: the one there is, or where it goes (beside the front layer or painting)"""
    F = files(key, season)
    if F['props']: return F['props']
    A = AREAS[key]; s = season if A['seasons'] else None
    return os.path.join(os.path.dirname(F['front'] or F['paint']), A['props'](s) + '.png')


def splits_path(key, season):
    """where the Split tool's lines are kept: beside the props file, <props>.json"""
    return os.path.splitext(props_path(key, season))[0] + '.json'


def props_json(key, season):
    import json
    f = splits_path(key, season)
    if not os.path.exists(f): return {}
    with open(f, encoding='utf-8') as fh: return json.load(fh)


def load_splits(key, season): return props_json(key, season).get('splits', [])


# ---- groups (the user, Dec 15): which props go together as one piece, set by hand in the editor's Groups
# layer over the automatic ones (piece_labels): <props>_groups.png, each pixel its group's number (0: left
# to the automatic), and in <props>.json "groups": {number: the y its foot is at, if set by hand} ----
def groups_path(key, season): return os.path.splitext(props_path(key, season))[0] + '_groups.png'


def load_groups(key, season, W=None, H=None):
    """(the groups picture as an array, or None; {group: foot y})"""
    f = groups_path(key, season)
    g = cv2.imread(f, cv2.IMREAD_GRAYSCALE) if os.path.exists(f) else None
    if g is not None and W and g.shape != (H, W): g = cv2.resize(g, (W, H), interpolation=cv2.INTER_NEAREST)
    feet = {int(k): v for k, v in (props_json(key, season).get('groups') or {}).items() if v is not None}
    return g, feet


# ---- ways in and out (the user, Dec 15): the transitions picture (maps/<area>_transitions; the garden's
# maps/transitions), a colour per place a patch leads to (build_art.py's ZONE_COLS), painted over a faded
# copy of the place; read and written as each pixel's place (1 up in ZONE_DESTS, 0: none) ----
def ways_dests(key):
    """[[number, name, rgb]] a patch here can lead to"""
    import build_art as BA
    names = dict(garden='Garden', town='Town', mountain='Mount Smoky', house='House', cafe="Big Bro's Bistro", music="Rosa's music shop",
                 fishshop='The Chumgrinder', bar='Tipsy Toad', forest='Deep Forest', beach='Beach', square='Church square', church='Church',
                 clinic='Sunshine Radiology', trail='Dune trail', deepwoods='Deeper Forest', graveyard='Graveyard', boutique="Miss Ruby's boutique", backlane='The Back Lane', den="Bigfoot's Den", swamp='Cypress Slough', cove='Bottlenose Cove', bayside='Bayside Park', cabin="Gerald's house", **{k: v[0] for k, v in HOMES.items()}, **{k: DP.name(k) for k in DP.KEYS})
    ds = [d for d in BA.ZONE_DESTS if d != key]
    return [[BA.ZONE_DESTS.index(d) + 1, names[d], list(BA.ZONE_COLS[d])] for d in ds]


def ways_paint(key, season):
    """the painting the ways were painted over: spring's where there are seasons, as build_art.py has it (against
    another season's, snow and dry leaves were taken for patches: Dec 20)"""
    return files(key, 'spring' if 'spring' in (AREAS[key]['seasons'] or ()) else season)['paint']


def ways_index(key, season, size_=None):
    """each pixel's place as the build reads the file (build_art.py: its colour, near enough, where it differs
    from the painting), at the file's size or size_ (w, h)"""
    import build_art as BA
    F = files(key, season)
    t = cv2.imread(F['ways'])[..., ::-1]; h, w = t.shape[:2]; off = lambda c: cv2.absdiff(t, c).astype(np.uint16).sum(2, dtype=np.uint16)         # (small numbers: a painting's 9 million px as int64 wouldn't fit beside the others' work, Dec 24)
    idx = np.zeros((h, w), np.uint8)
    if True:
        changed = np.ones((h, w), bool)
        o = cv2.imread(ways_paint(key, season))
        if o is not None:
            o = cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA) if o.shape[:2] != (h, w) else o
            d = off(o[..., ::-1].copy()) > 60
            if d.mean() < 0.5: changed = d
        for i, dest in enumerate(BA.ZONE_DESTS):
            idx[(off(np.full_like(t, BA.ZONE_COLS[dest])) < BA.ZONE_TOL.get(dest, 90)) & changed] = i + 1
    if size_ and (w, h) != tuple(size_): idx = cv2.resize(idx, tuple(size_), interpolation=cv2.INTER_NEAREST)
    return idx


def index_png(a): return cv2.imencode('.png', a.astype(np.uint8))[1].tobytes()


def set_ways(key, season, new):
    """the editor's ways (each pixel's place, its size) into the transitions picture: changed pixels get their
    place's colour, or a faded copy of the painting where a patch was taken away; then the game's copy"""
    import build_art as BA
    F = files(key, season); path = F['ways']
    t = cv2.imread(path); h, w = t.shape[:2]
    if new.shape != (h, w): new = cv2.resize(new, (w, h), interpolation=cv2.INTER_NEAREST)
    old = ways_index(key, season)
    o = cv2.imread(ways_paint(key, season)); o = cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA) if o.shape[:2] != (h, w) else o
    faded = (o.astype(np.float32) * 0.5 + 255 * 0.5).astype(np.uint8)
    ch = new != old
    if not ch.any(): print(os.path.basename(path), 'unchanged'); return
    backup(path)
    t[ch & (new == 0)] = faded[ch & (new == 0)]
    for v in np.unique(new[ch]):
        if v: t[ch & (new == v)] = BA.ZONE_COLS[BA.ZONE_DESTS[v - 1]][::-1]
    cv2.imwrite(path, t)
    # the game's copy, as build_art.py --maps makes it
    if key in BA.AREA_ZONE_SIZE:
        Wg, Hg = BA.AREA_ZONE_SIZE[key]
        cv2.imwrite(os.path.join(SPRITES, key + '_zones.png'), cv2.resize(new, (Wg // 4, Hg // 4), interpolation=cv2.INTER_NEAREST))
    print(os.path.basename(path), 'saved:', ', '.join('%s %d' % (BA.ZONE_DESTS[v - 1], int((new == v).sum())) for v in np.unique(new) if v))


def pkey(key, season):
    """the game's key for its props (PROPS[...]): the painting's season where there are seasons
    (17-places.js's placeMapKey; the garden's garden_<season>)"""
    return key + '_' + season if AREAS[key]['seasons'] and season else key


def size(key, season):
    """the size it's edited at: the front layer's, else the painting's"""
    F = files(key, season)
    for k in ('front', 'paint'):
        if F[k]:
            a = cv2.imread(F[k], cv2.IMREAD_UNCHANGED)
            if a is not None: return a.shape[1], a.shape[0]
    return None


def her_height(key, W):
    """her height in the editor's (the props file's) px"""
    A = AREAS[key]
    return A.get('hk') or KAIT_H * A['kait'] * W / A['game']['w']


def info():
    """the list for the editor"""
    out = []
    for key in ORDER:
        A = AREAS[key]; seasons = list(A['seasons'] or [''])
        F = files(key, seasons[0])
        if not F['paint']: continue
        W, H = size(key, seasons[0]); g = A['game']
        import room_maps as RM
        out.append(dict(key=key, outlines=key in RM.R, name=A['name'], seasons=[s for s in seasons if not s or files(key, s)['paint']],
                        layers=['props', 'groups'] + [k for k in ('walls', 'front', 'ways') if F[k]], w=W, h=H, game=g,
                        dests=ways_dests(key) if F['ways'] else [],
                        hk=round(her_height(key, W), 1), pace=WALK * A['pace'] * W / g['w']))
    return out


def walls_mask(path, W, H):
    """a walls file as the game's build reads it (grey, over 128 open), as a PNG the editor's size:
    1 blocked (black), 0 open (white)"""
    m = cv2.imread(path, cv2.IMREAD_GRAYSCALE) > 128
    if m.shape != (H, W): m = cv2.resize(m.astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST) > 0
    return cv2.imencode('.png', np.where(m, 255, 0).astype(np.uint8))[1].tobytes()


def backup(path):
    base = os.path.splitext(os.path.basename(path))[0]
    shutil.copy(path, os.path.join(TP.ART, 'backup', base + ' (before prop editor, %s).png' % time.strftime('%Y-%m-%d %H%M%S')))


def game_walls(key, season, open_):
    """the game's copies of a walls file (white open), as build_art.py --maps makes them"""
    A = AREAS[key]; g = A['game']
    def out(name, w, h, how=cv2.INTER_AREA):
        cv2.imwrite(os.path.join(SPRITES, name), np.where(cv2.resize(open_, (w, h), interpolation=how) > 128, 255, 0).astype(np.uint8))
    if key == 'house': out('house_collision.png', g['w'], g['h'], cv2.INTER_NEAREST)
    else:
        open_ = np.where(open_ > 128, 255, 0).astype(np.uint8)       # (a place's are read as open or not first: place_wall)
        gw, gh = g['w'] // 4, g['h'] // 4
        if A['seasons'] and season in A['walls'](season):          # (walls of its own each season)
            out('%s_collision_%s.png' % (key, season), gw, gh)
            if season == 'spring' and not (TP.find_map(key + '_collision') or TP.find_map(key + '_collision2')): out(key + '_collision.png', gw, gh)
        else: out(key + '_collision.png', gw, gh)


FRONT_PIECES = {'garden'}         # (its front layer goes in with its props, as pieces drawn after everyone: a whole second picture its size, 3072 square,
                                    #  is too much for a phone; and she gets the same edge under the pergola as behind a prop)


def game_front(key, season, im):
    if key in FRONT_PIECES: assets([key]); return
    name = ('front_%s_%s.webp' % (key, season)) if AREAS[key]['seasons'] else 'front_%s.webp' % key
    import glass; cv2.imwrite(os.path.join(SPRITES, name), glass.see(key, im), [cv2.IMWRITE_WEBP_QUALITY, 90])       # (its panes see-through)
    import season_tint; season_tint.refresh([key], ['front_'])
    # (the game fetches only the front layers art.js lists: one that was empty till now has to be added, or it never shows)
    import re, json; p = os.path.join(ROOT, 'js', 'data', 'art.js'); t = open(p, encoding='utf-8', newline='').read(); r = re.search(r'^const FRONT_LAYERS=([^\r\n]*);', t, re.M)
    L = json.loads(r.group(1)); k = name[6:-5]; on = im.ndim == 3 and im.shape[2] == 4 and im[..., 3].any()
    if on != (k in L): L = L + [k] if on else [x for x in L if x != k]; open(p, 'w', encoding='utf-8', newline='').write(t[:r.start(1)] + json.dumps(L) + t[r.end(1):])


def set_layer(key, season, kind, mask_path, splits_path_in=None):
    """the editor's save: mask_path is a picture the editor's size of what's to be in the layer
    (opaque: a prop, in the front layer, or blocked); for the props, splits_path_in the Split tool's
    lines (a JSON list of [[x, y], [x, y]])"""
    A = AREAS[key]; season = season if A['seasons'] else None; F = files(key, season)
    W, H = size(key, season)
    m = cv2.imread(mask_path, cv2.IMREAD_UNCHANGED)
    if m is None or m.shape[:2] != (H, W): raise SystemExit('the mask is not %dx%d' % (W, H))
    if kind in ('groups', 'ways'):          # (a value a pixel: its red)
        v = m[..., 2] if m.ndim == 3 else m
        if kind == 'ways': set_ways(key, season, v.astype(np.uint8)); return
        gp = groups_path(key, season)
        if os.path.exists(gp): backup(gp)
        cv2.imwrite(gp, v.astype(np.uint8))
        import json
        feet = {}
        if splits_path_in:
            with open(splits_path_in, encoding='utf-8') as fh: feet = json.load(fh)
        save_json(key, season, groups={str(k): round(float(y), 1) for k, y in feet.items() if y is not None and int(k) in set(np.unique(v).tolist())})
        assets()
        print(os.path.basename(gp), 'saved:', len([g for g in np.unique(v) if g]), 'groups')
        return
    on = (m[..., 3] if m.ndim == 3 and m.shape[2] == 4 else (m if m.ndim == 2 else m[..., 0])) > 127
    path = props_path(key, season) if kind == 'props' else F[kind]
    if not path: raise SystemExit('%s has no %s file' % (key, kind))
    if kind == 'walls':
        old = cv2.imread(path, cv2.IMREAD_GRAYSCALE); h, w = old.shape
        backup(path)
        blk = on if (w, h) == (W, H) else cv2.resize(on.astype(np.uint8) * 255, (w, h), interpolation=cv2.INTER_AREA) > 127
        # (where it's as it was, its own grey stays: the garden's walls have soft edges)
        open_ = np.where(blk == (old <= 128), old, np.where(blk, 0, 255)).astype(np.uint8)
        cv2.imwrite(path, open_)
        game_walls(key, season, open_)
        print(os.path.basename(path), 'saved:', int(blk.sum()), 'px blocked')
        return
    # the props and front layer: the painting's own pixels (a pixel already in the file keeps its own colour)
    a = cv2.imread(F['paint'])
    if a.shape[:2] != (H, W): a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
    old = cv2.imread(path, cv2.IMREAD_UNCHANGED) if os.path.exists(path) else None
    if old is not None and old.ndim == 3 and old.shape[2] == 4 and old.shape[:2] == (H, W):
        had = old[..., 3] > 127; a[had] = old[..., :3][had]
    if old is not None: backup(path)
    im = np.dstack([a, np.where(on, 255, 0).astype(np.uint8)])
    cv2.imwrite(path, im)
    if kind == 'front': game_front(key, season, im)
    else:
        if splits_path_in:
            import json
            with open(splits_path_in, encoding='utf-8') as fh: sp = json.load(fh)
            save_splits(key, season, sp)
        assets()
    print(os.path.basename(path), 'saved:', int(on.sum()), 'px')


def save_json(key, season, **parts):
    """the props' JSON (Split lines, groups' feet): these parts replaced, the rest kept"""
    import json
    f = splits_path(key, season); d = props_json(key, season)
    if os.path.exists(f):
        base = os.path.splitext(os.path.basename(f))[0]
        shutil.copy(f, os.path.join(TP.ART, 'backup', base + ' (before prop editor, %s).json' % time.strftime('%Y-%m-%d %H%M%S')))
    d.update(parts)
    with open(f, 'w', encoding='utf-8') as fh: json.dump(d, fh)


def save_splits(key, season, splits):
    save_json(key, season, splits=[[[round(float(x), 1), round(float(y), 1)] for x, y in ln] for ln in splits if len(ln) >= 2])


def split_lines(splits, H, W):
    """the Split tool's lines drawn 3 px wide: what pieces are cut along"""
    m = np.zeros((H, W), np.uint8)
    for ln in splits:
        for (x0, y0), (x1, y1) in zip(ln, ln[1:]): cv2.line(m, (int(round(x0)), int(round(y0))), (int(round(x1)), int(round(y1))), 1, 3)
    return m > 0


def piece_labels(al, cuts, splits, groups=None):
    """which piece each prop pixel is in (0: none). Rooms (cuts: room_maps.R's outlines): the outline
    it's in or the nearest, so a chair's legs go with it; elsewhere each patch (what's within 3 px of
    each other). A Split line cuts a piece in two along it. Returns (labels, the outline each came
    from or -1)"""
    import room_maps as RM
    H, W = al.shape
    lines = split_lines(splits, H, W)
    dil = cv2.dilate(al.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    src = {}
    if cuts:
        dist = np.stack([cv2.distanceTransform((~RM.shapes(H, W, [c['cut'] if isinstance(c, dict) else c], 0)).astype(np.uint8), cv2.DIST_L2, 3) for c in cuts])
        lab0 = np.argmin(dist, 0) + 1
        lab = np.zeros((H, W), np.int32); nid = 0
        for i in range(1, len(cuts) + 1):
            g = lab0 == i
            if not (g & al).any(): continue
            if not (g & lines & dil).any(): nid += 1; lab[g] = nid; src[nid] = i - 1; continue
            n, cc = cv2.connectedComponents((g & dil & ~lines).astype(np.uint8), connectivity=4)
            for j in range(1, n): nid += 1; lab[cc == j] = nid; src[nid] = -1
    else:
        n, lab = cv2.connectedComponents((dil & ~lines).astype(np.uint8), connectivity=4)
    # (what's on a line goes to the piece beside it, however many lines are close together: four px of it was all that was
    #  handed out, so two of the beach fence's posts were missing, Dec 23)
    left = -1
    while True:
        miss = al & (lab == 0); n = int(miss.sum())
        if n in (0, left): break
        left = n
        grown = cv2.dilate(lab.astype(np.float32), np.ones((3, 3), np.uint8)).astype(np.int32)
        lab[miss] = grown[miss]
    if groups is not None:        # (groups set by hand: each its own piece, whatever the automatic made of them)
        nid = int(lab.max())
        for g in np.unique(groups[al]):
            if not g: continue
            nid += 1; lab[al & (groups == g)] = nid; src[nid] = ('g', int(g))
        # (loose px a group's edge left of the piece it was painted over, each within 2 px of the group, are the group's
        #  too: left to the automatic they made a piece of their own, a dotted ring of the house drawn over her, Dec 21)
        rest = al & (groups == 0)
        if rest.any():
            G = np.where(al & (groups > 0), lab, 0); near = cv2.dilate(G.astype(np.float32), np.ones((5, 5), np.uint8)).astype(np.int32)
            n, cc, st, _ = cv2.connectedComponentsWithStats(rest.astype(np.uint8), connectivity=8)
            inside = np.bincount(cc[rest & (near > 0)], minlength=n); rim = np.zeros(n, bool); rim[1:] = inside[1:] == st[1:, 4]
            m = rest & rim[cc]; lab[m] = near[m]
    return lab, src


def regions_png(key, season):
    """for the editor: which traced outline (room_maps.R) each pixel is nearest, as a grey PNG (the
    outline's index + 1), so it can split props into pieces as the build does; with each outline's own
    `base` where it has one"""
    import room_maps as RM
    cuts = RM.R[key].get('props', []) if key in RM.R else []
    W, H = size(key, season)
    if not cuts: return None, []
    dist = np.stack([cv2.distanceTransform((~RM.shapes(H, W, [c['cut'] if isinstance(c, dict) else c], 0)).astype(np.uint8), cv2.DIST_L2, 3) for c in cuts])
    lab = (np.argmin(dist, 0) + 1).astype(np.uint8)
    return cv2.imencode('.png', lab)[1].tobytes(), [c['base'] if isinstance(c, dict) and 'base' in c else None for c in cuts]


def join_slivers(lab, al, src, least=30):
    """a piece too small to stand on its own (a sliver between two Split lines close together) joins the piece
    beside it: it used to be left out, so a bit of a fence was missing over her (Dec 16); a lone speck still is"""
    n = np.bincount(lab[al], minlength=int(lab.max()) + 1); k = np.ones((5, 5), np.uint8)
    for i in sorted(range(1, len(n)), key=lambda i: n[i]):
        if not 0 < n[i] < least or isinstance(src.get(i), tuple): continue
        m = (lab == i) & al; ring = (cv2.dilate(m.astype(np.uint8), k) > 0) & al & ~m & (lab > 0)
        if not ring.any(): continue
        j = int(np.bincount(lab[ring]).argmax()); lab[m] = j; n[j] += n[i]; n[i] = 0


def assets(only=None):
    """the props for the game: every props file (the rooms', house's and square's, and each outdoor
    place's for each season) split into pieces (piece_labels), packed into
    assets/sprites/props_<key>.webp, with js/data/props.js: PROPS[key] = {w, list: [[sx, sy, w, h, x, y,
    base]]} in the props file's px (base: the piece's lowest pixel, where it stands, for drawing it in
    step with everyone; a room outline's own `base` wins: a building's)"""
    import json, room_maps as RM
    data = {}
    if only:          # (just these places': the rest of props.js stays)
        t = open(os.path.join(ROOT, 'js', 'data', 'props.js'), encoding='utf-8').read(); data = json.loads(t[t.index('const PROPS=') + 12:t.rstrip().rindex(';')])
    for key in ORDER:
        if only and key not in only: continue
        A = AREAS[key]
        for season in (A['seasons'] or [None]):
            path = files(key, season)['props']
            if not path: continue
            im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
            if im is None or im.ndim < 3 or im.shape[2] < 4: continue
            al = im[..., 3] > 127; H, W = al.shape; sheer = os.path.splitext(path)[0] + '_sheer.png'          # (a net's: how solid each pixel is)
            sheer = cv2.imread(sheer, cv2.IMREAD_GRAYSCALE) if os.path.exists(sheer) else None; sheer = np.full((H, W), 255, np.uint8) if sheer is None or sheer.shape != (H, W) else sheer
            cuts = RM.R[key].get('props', []) if key in RM.R else []
            grp, feet = load_groups(key, season, W, H)
            lab, src = piece_labels(al, cuts, load_splits(key, season), grp)
            join_slivers(lab, al, src)
            pieces = []
            for i in range(1, int(lab.max()) + 1):
                g = (lab == i) & al
                mine = isinstance(src.get(i), tuple)
                if g.sum() < (1 if mine else 30): continue
                foot = int(np.nonzero(g)[0].max()) + 1
                # (a pixel of any piece it touches comes too: where two lengths of one wall met, their two soft
                #  edges let a hairline of her through, Dec 16)
                g = (cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & al & (lab > 0)
                ys, xs = np.nonzero(g); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
                c = im[y0:y1, x0:x1].copy(); c[..., 3] = np.where(g[y0:y1, x0:x1], sheer[y0:y1, x0:x1], 0)
                if mine: base = int(round(feet.get(src[i][1], foot)))                # (a group's foot, set by hand, else its lowest pixel)
                else:
                    cut = cuts[src[i]] if cuts and src.get(i, -1) >= 0 else None
                    base = cut['base'] if isinstance(cut, dict) and 'base' in cut else foot
                pieces.append((c, int(x0), int(y0), base))
            fp = files(key, season)['front'] if key in FRONT_PIECES else None; fi = cv2.imread(fp, cv2.IMREAD_UNCHANGED) if fp else None
            if fi is not None and fi.shape[:2] == (H, W) and fi.ndim == 3 and fi.shape[2] == 4:
                fa = fi[..., 3] > 127; n, fl, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(fa.astype(np.uint8), np.ones((7, 7), np.uint8)), connectivity=4)
                for i in range(1, n):
                    x0, y0, w, h = (int(v) for v in st[i, :4]); g = (fl[y0:y0 + h, x0:x0 + w] == i) & fa[y0:y0 + h, x0:x0 + w]
                    if g.sum() < 30: continue
                    c = fi[y0:y0 + h, x0:x0 + w].copy(); c[..., 3] = np.where(g, 255, 0); pieces.append((c, x0, y0, H + 200))          # (after everyone)
            # (the strips of what stands there below its foot (scene_maps.py's skirts), laid on before everyone, base 0: only
            #  over the shadows on the ground, so hers never falls on the wall or trunk she's behind)
            sk = os.path.splitext(path)[0] + '_skirts.png'; sk = cv2.imread(sk, cv2.IMREAD_GRAYSCALE) if os.path.exists(sk) else None
            if sk is not None and sk.shape == (H, W):
                sa = (sk > 127) & ~al; n, fl, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(sa.astype(np.uint8), np.ones((7, 7), np.uint8)), connectivity=4)
                for i in range(1, n):
                    x0, y0, w, h = (int(v) for v in st[i, :4]); g = (fl[y0:y0 + h, x0:x0 + w] == i) & sa[y0:y0 + h, x0:x0 + w]
                    if g.sum() < 30: continue
                    c = im[y0:y0 + h, x0:x0 + w].copy(); c[..., 3] = np.where(g, 255, 0); pieces.append((c, x0, y0, 0))
            pk = pkey(key, season)
            out = os.path.join(SPRITES, 'props_' + pk + '.webp')
            if not pieces:
                if os.path.exists(out): os.remove(out)
                continue
            pieces.sort(key=lambda p: -p[0].shape[0])                 # (packed in shelves, tallest first)
            SW = max(2048, max(p[0].shape[1] for p in pieces)); sx = sy = rowh = 0; placed = []
            for c, x0, y0, base in pieces:
                h, w = c.shape[:2]
                if sx + w > SW: sx, sy, rowh = 0, sy + rowh + 2, 0
                placed.append((sx, sy, c, x0, y0, base)); sx += w + 2; rowh = max(rowh, h)
            atlas = np.zeros((sy + rowh, max(p[0] + p[2].shape[1] for p in placed), 4), np.uint8)
            for sx, sy, c, x0, y0, base in placed: atlas[sy:sy + c.shape[0], sx:sx + c.shape[1]] = c
            cv2.imwrite(out, atlas, [cv2.IMWRITE_WEBP_QUALITY, 92])
            data[pk] = {'w': W, 'list': [[sx, sy, c.shape[1], c.shape[0], x0, y0, base] for sx, sy, c, x0, y0, base in placed]}
            print('props_' + pk + '.webp', len(placed), 'pieces')
    with open(os.path.join(ROOT, 'js', 'data', 'props.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* the props, what she can walk behind, drawn in step with everyone (tools/map_edit.py) */\n')
        fh.write('const PROPS=' + json.dumps(data, separators=(',', ':')) + ';\n')
    import season_tint; season_tint.refresh([k for k in ORDER if k in season_tint.SIZE and (not only or k in only)], ['props_'])       # (the beach's, slough's and dune trail's tinted copies)


if __name__ == '__main__':
    if '--set-layer' in sys.argv:
        i = sys.argv.index('--set-layer'); k, s, kind, f = sys.argv[i + 1:i + 5]
        sp = sys.argv[i + 5] if len(sys.argv) > i + 5 and not sys.argv[i + 5].startswith('--') else None
        set_layer(k, None if s == '-' else s, kind, f, sp)
    elif '--assets' in sys.argv: assets()
    else:
        import json
        print(json.dumps(info(), indent=1))
