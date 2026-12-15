#!/usr/bin/env python3
"""Kaitlyn's outfits in the game (Dec 14, 2026): python tools/build_style.py

For each of her built picture sets in assets/sprites, a map of her parts, frame by frame, found by
tools/recolor_preview.py's masks (the same as the boutique's doll and the Dec 12 previews), for the
game to recolour her to what she's bought and wears (G.style, js/36-style.js). Written next to each
as <name>_parts.png (lossless):
  red    which part each pixel is: STYLE_PARTS' number (0 none)
  green  on the flannel, its lightness made solid (recolor_preview.flatten: the squares evened out,
         its lines and folds kept), as Lab L 0-255, for a Solid flannel
  blue   on a freckle, the skin's lightness under it (recolor_preview.freckle at 0), to fade or
         deepen them
Her frames from the shared party sheet are first packed in a sheet of their own, kaitlyn_party.webp,
just as build_red.py packs her Red Flannel's (the same places: RED_PARTY), so both outfits share it.
Writes js/data/style.js: STYLE_PARTS and the sets made (STYLE_SETS: key, as RED_IMG's, to file).
Run it again after rebuilding any of her sheets (build_kaitlyn.py, build_battle.py, build_outfits.py,
build_art.py), as with build_red.py."""
import os, sys, re, json, glob, time
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recolor_preview as R
import build_doll

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'assets', 'sprites')
STYLE_PARTS = ['skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'eyes', 'boots', 'freckles', 'bikini', 'lips', 'glasses', 'blush', 'legs']    # (as the doll's DOLL_PARTS)
# sets where her bikini is (Dec 14: the user's bikini art in one flat lime key colour, found exactly: build_doll.lime_of;
# the game paints it in the colour or print she wears, and always, as the lime's never shown)
LIME_SETS = ('bikini', 'bikiniswim', 'bikinirun', 'swimin', 'swimout', 'ptbikini', 'batlbikini')
# (socks and tights: never in her bikini; changing back, only once she's dressed, for her pose: 35-boutique.js POSE.everyday)
LEGS_FROM = {'swimout': 49}
ONLY_BIKINI = ('bikini', 'bikiniswim', 'bikinirun', 'ptbikini', 'batlbikini')       # (her in just her bikini: no flannel, skirt or boots)



def js_const(name, path):
    src = open(os.path.join(ROOT, path), encoding='utf-8').read()
    i = src.index('const ' + name + '=') + len('const ' + name + '=')
    return json.JSONDecoder().raw_decode(src[i:])[0]


def grid(cw, ch):
    def cells(H, W):
        return [(x, y, cw, ch) for y in range(0, H - ch + 1, ch) for x in range(0, W - cw + 1, cw)]
    return cells


def party_sheet():
    """her frames from party.webp, packed as build_red.py packs them (the same places)"""
    src = open(os.path.join(ROOT, 'js', 'data', 'art.js'), encoding='utf-8').read()
    i = src.index('"kaitlyn":{', src.index('const PARTY_ART=')) + 10
    obj, _ = json.JSONDecoder().raw_decode(src[i:])
    rects = []
    def walk(o):
        if isinstance(o, list) and len(o) == 4 and all(isinstance(v, (int, float)) for v in o):
            if o not in rects: rects.append(o)
            return
        if isinstance(o, list): [walk(x) for x in o]
        elif isinstance(o, dict): [walk(v) for v in o.values()]
    walk(obj)
    party = cv2.imread(os.path.join(SPR, 'party.webp'), cv2.IMREAD_UNCHANGED)
    W = 2048; x = y = rowh = 0; place = {}
    for r in rects:
        sx, sy, w, h = r
        if x + w > W: x, y, rowh = 0, y + rowh + 2, 0
        place['%d,%d' % (sx, sy)] = [x, y, w, h]; x += w + 2; rowh = max(rowh, h)
    sheet = np.zeros((y + rowh, W, 4), np.uint8)
    for r in rects:
        sx, sy, w, h = r; nx, ny = place['%d,%d' % (sx, sy)][:2]
        sheet[ny:ny + h, nx:nx + w] = party[sy:sy + h, sx:sx + w]
    red = js_const('RED_PARTY', 'js/data/red.js')
    if red != place: print('(warning: the party frames are packed differently from RED_PARTY: run build_red.py again)')
    return sheet, [tuple(v) for v in place.values()]




LEGS_EDITS = os.path.join(ROOT, 'tools', 'legs_edits')     # (the legs touch-up editor's: <set>.png, red leg, blue not)
LEG_SETS = ('anim', 'run', 'batl', 'pose', 'party', 'swimout')


def legs_touch(key):
    """the touch-ups painted in tools/legs-editor.html for a set: (add, remove) masks over its sheet, or None"""
    f = os.path.join(LEGS_EDITS, key + '.png')
    t = cv2.imread(f, cv2.IMREAD_UNCHANGED) if os.path.exists(f) else None
    if t is None or t.ndim < 3: return None
    a = t[..., 3] > 0 if t.shape[2] == 4 else np.ones(t.shape[:2], bool)
    return (t[..., 2] > 127) & a, (t[..., 0] > 127) & a


def touch_legs(f, p, g, bl, add, rem):
    """a frame's legs as touched up: what's painted out goes back to skin, what's painted in is legs, how far
    up it is taken from the legs beside it"""
    L, S = STYLE_PARTS.index('legs') + 1, STYLE_PARTS.index('skin') + 1
    out = rem & (p == L); p[out] = S; g[out] = 0; bl[out] = 0
    new = add & ~rem & (f[..., 3] > 0) & (p != L)
    if not new.any(): return
    p[new] = L; have = (p == L) & ~new
    if not have.any(): return
    _, lab = cv2.distanceTransformWithLabels((~have).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(have)                            # (labels count the leg pixels in scan order: each new one gets its nearest's)
    near = lab[new] - 1; g[new] = g[ys[near], xs[near]]; bl[new] = bl[ys[near], xs[near]]


def parts_of(im, regions, portrait, face=None, lime=False, key='', anchor=None, legs_from=0, touch=None):
    """the parts map for a sheet, region by region (each a frame); her legs (for socks and tights) only from
    frame legs_from on, none if None"""
    import build_red, build_doll
    H, W = im.shape[:2]; out = np.zeros((H, W, 3), np.uint8)
    hs = [int(np.ptp(np.nonzero(im[y:y + h, x:x + w, 3].max(1) > 0)[0])) + 1 for x, y, w, h in regions if im.shape[2] == 4 and im[y:y + h, x:x + w, 3].max() > 0]
    tall = float(np.percentile(hs, 75)) if hs else None   # (her standing height in this sheet: legs measured by it, every frame alike)
    for fi, (x, y, w, h) in enumerate(regions):
        f = im[y:y + h, x:x + w]
        if f.shape[2] < 4 or f[..., 3].max() == 0: continue
        f = np.ascontiguousarray(f)
        M = R.masks(f, portrait)
        if lime:                  # (her bikini, by its key colour: taken out of anything else it was counted as)
            bk = build_doll.lime_of(f, 150 if portrait else 30)       # (a portrait's sunflower stem isn't bikini)
            if lime == 'only':    # (in her bikini pictures, with no flannel, its green is the lime's own darker shading)
                for k in ('plaid', 'cuff'):
                    if M.get(k) is not None: bk = bk | M[k]
                hsv = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(int)   # (and every bit of its colour, its straps and ties: but her eyes)
                raw = (hsv[..., 0] >= 26) & (hsv[..., 0] <= 50) & (hsv[..., 1] >= 50) & (hsv[..., 2] >= 60) & (f[..., 3] > 40) & ~M['eyes']
                if portrait:      # (in a portrait only what touches the bikini: not her sunflower's stem)
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(raw.astype(np.uint8), connectivity=8)
                    raw = np.isin(lb_, [i for i in range(1, n_) if st_[i, 4] >= 150])
                    near = cv2.dilate((bk | raw).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0     # (and the thin straps off it, a little paler: grown along them)
                    faint = (hsv[..., 0] >= 26) & (hsv[..., 0] <= 52) & (hsv[..., 1] >= 28) & (f[..., 3] > 40) & ~M['eyes']
                    for _ in range(25):
                        grow = faint & near & ~raw
                        if not grow.any(): break
                        raw |= grow; near = cv2.dilate(raw.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
                    # (a strap cut off by her hair: long, unlike the stem; shaded, so a little darker and warmer)
                    strap = (hsv[..., 0] >= 18) & (hsv[..., 0] <= 52) & (hsv[..., 1] >= 120) & (hsv[..., 2] >= 30) & ~((hsv[..., 0] < 26) & (hsv[..., 2] > 140)) & (f[..., 3] > 40) & ~M['eyes'] & ~M['hair']   # (not the sunflower's bright petals)
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(strap.astype(np.uint8), connectivity=8)
                    raw |= np.isin(lb_, [i for i in range(1, n_) if st_[i, 3] >= 25 and st_[i, 4] >= 20])
                bk = bk | raw
                if key == 'batlbikini':   # (the flute's pale green notes, floating off her, aren't her bikini: only what touches her skin)
                    n_, lb_, _, _ = cv2.connectedComponentsWithStats(bk.astype(np.uint8), connectivity=8)
                    near_s = cv2.dilate(M['skin'].astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
                    keep = [i for i in range(1, n_) if (near_s & (lb_ == i)).sum() >= 3]
                    bk = np.isin(lb_, keep)
                    # (and Karate Kick's impact flash isn't her skin: its near-white core and the rays off it)
                    lab_ = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2LAB).astype(np.int16)
                    core = (lab_[..., 0] >= 244) & (np.hypot(lab_[..., 1] - 128, lab_[..., 2] - 128) < 30)
                    M['skin'] = M['skin'] & ~core
                    pale = (M['skin'] & (lab_[..., 1] - 128 < 9)).astype(np.uint8)      # (its glow: a beige much less red than her skin, in a big patch)
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(pale, connectivity=8)
                    M['skin'] = M['skin'] & ~np.isin(lb_, [i for i in range(1, n_) if st_[i, 4] >= 150])
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(M['skin'].astype(np.uint8), connectivity=8)
                    big_ = st_[1:, 4].max() if n_ > 1 else 0
                    M['skin'] = np.isin(lb_, [i for i in range(1, n_) if st_[i, 4] >= max(30, big_ * 0.02)])
                for k in ('boots', 'skirt', 'shirt'):              # (none in her bikini: the bottom of her swimming facing down is her head)
                    if M.get(k) is not None: M[k] = np.zeros_like(bk)
                M['hair'] = build_doll.grow_hair(f, M['hair'] | build_doll.hair_by_colour(f, bk | M['eyes'])) & ~build_doll.lenses_of(f) & ~bk   # (not the sunglasses' lenses)
                if portrait:      # (nor the duller shading of her collarbones and neck)
                    M['hair'], dull = build_doll.drop_dull_hair(f, M['hair']); M['skin'] = M['skin'] | dull   # (her hair by its colour too: swimming facing down her head's at the bottom, where the finder doesn't look)
            if lime is True:      # (changing, flannel and bikini both about: the bikini's hue, about 35, and
                hsv = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(int)   #  bright, against the flannel's 55)
                c = (hsv[..., 0] >= 24) & (hsv[..., 0] <= 44) & (hsv[..., 1] >= 50) & (hsv[..., 2] >= 100) & (f[..., 3] > 40) & ~M['eyes']
                n, lb, st, _ = cv2.connectedComponentsWithStats(c.astype(np.uint8), connectivity=8)
                ok = [i for i in range(1, n) if st[i, 4] >= 8 and np.median(hsv[..., 0][lb == i]) <= 41 and np.median(hsv[..., 2][lb == i]) >= 130]
                bk = bk | np.isin(lb, ok)
            M['bikini'] = bk
            for k in STYLE_PARTS:
                if k != 'bikini' and M.get(k) is not None: M[k] = M[k] & ~bk
        if lime and portrait:                                     # (the sunglasses on her head: on her portrait; on the small sprites they're
                                                                  #  a couple of px of pale, too like her skin to find, and stay white)
            M['glasses'] = build_doll.glasses_of(f, M['hair'], M['eyes'], big=portrait); M['hair'] = M['hair'] & ~M['glasses']
        if portrait:              # (the shadow under her chin isn't hair: it's skin)
            M['hair'], pink = build_doll.drop_pink_hair(f, M['hair']); M['skin'] = M['skin'] | pink
            # (her eyes are two small patches: a spell's big green glow isn't them)
            n, lab, st, _ = cv2.connectedComponentsWithStats(M['eyes'].astype(np.uint8), connectivity=8)
            M['eyes'] = np.isin(lab, [i for i in range(1, n) if st[i, 4] <= 800])
            if face in build_red.GREEN_THINGS:       # (the coffee portrait's frog mug stays green, as in her Red Flannel)
                kept = build_red.keep_green(f, build_red.recolor(f, tight=True))
                M['plaid'] &= ~(kept[..., :3] == f[..., :3]).all(2)
            lp, blu = build_doll.face_parts(f, M['eyes'], M['hair'])    # (her lips and blush: Dec 15)
            M['lips'] = lp & ~M.get('bikini', np.zeros_like(lp)); M['blush'] = blu & ~M['freckles']
        p = np.zeros(f.shape[:2], np.uint8)
        for i, k in enumerate(STYLE_PARTS):
            if M.get(k) is not None: p[M[k] & (f[..., 3] > 0)] = i + 1
        if portrait and lime:     # (her skin's lightest highlights and shine, by her bikini: as on the doll, Dec 15; below her chin, 59% down)
            p = build_doll.fill_skin(f, p, shine_from=int(h * 0.62))
        p = build_doll.drop_buttons(f, p, portrait)    # (her flannel's buttons stay white: Dec 15)
        if key in ('batl', 'party'): p = build_doll.fix_boots(f, p)    # (a kicked-up boot isn't hair: in battle, where she kicks)
        lg, lt, la = build_doll.legs_of(f, p, tall) if not portrait and legs_from is not None and fi >= legs_from else (None, None, None)   # (her bare legs, for tights and socks: green how far up)
        if lg is not None: p[lg] = STYLE_PARTS.index('legs') + 1
        g = np.zeros_like(p); bl = np.zeros_like(p)
        if lg is not None: g[lg] = lt[lg]; bl[lg] = la[lg]     # (green: how far up her leg, its share; blue: in units of her height)
        if touch is not None and not portrait and legs_from is not None and fi >= legs_from:   # (and as touched up by hand)
            touch_legs(f, p, g, bl, touch[0][y:y + h, x:x + w], touch[1][y:y + h, x:x + w])
        if M['plaid'].any():
            flat = R.flatten(f, M['plaid'], portrait)
            L = cv2.cvtColor(flat[..., :3], cv2.COLOR_BGR2LAB)[..., 0]; g[M['plaid']] = L[M['plaid']]
        if M['freckles'].any():
            nof = R.freckle(f, M, 0.0)
            L = cv2.cvtColor(nof[..., :3], cv2.COLOR_BGR2LAB)[..., 0]; bl[M['freckles']] = L[M['freckles']]
        if lime and not portrait and isinstance(anchor, dict):   # (packed frames, her battle sheet: each one's top left from her feet, as drawn)
            bkm = p == STYLE_PARTS.index('bikini') + 1; ys_, xs_ = np.nonzero(bkm); ox_, oy_ = anchor['offs'][fi]
            g[ys_, xs_] = np.clip(128 + ox_ + xs_, 0, 255).astype(np.uint8)
            bl[ys_, xs_] = np.clip(anchor['y'] + 3 + oy_ + ys_, 0, 255).astype(np.uint8)
        elif lime and not portrait and anchor:  # (on the bikini, each pixel's place in its frame from the middle of her feet
            bkm = p == STYLE_PARTS.index('bikini') + 1         #  (or of her, swimming), as the doll's is: a print's drawn from there,
            ys_, xs_ = np.nonzero(bkm)                         #  so it's the same frame to frame, and as on the doll; green x+128, blue y+oy)
            g[ys_, xs_] = np.clip(128 + xs_ - w // 2, 0, 255).astype(np.uint8)
            bl[ys_, xs_] = np.clip(anchor[1] + ys_ - anchor[0], 0, 255).astype(np.uint8)
        out[y:y + h, x:x + w] = np.dstack([bl, g, p])          # (BGR: red is the part)
    return out


def leg_frames():
    """for the legs touch-up editor (tools/legs-editor.html, through serve.py's /api/legs): each sheet with her
    legs in it, its parts map and its frames (from LEGS_FROM on) as [x, y, w, h]"""
    AM = js_const('ANIM_META', 'js/data/kaitlyn.js'); RM = js_const('RUN_META', 'js/data/kaitlyn.js')
    BM = js_const('BATL_META', 'js/assets.js'); PM = js_const('POSE_META', 'js/assets.js'); SO = js_const('SWIM_OUT_META', 'js/data/outfits.js')
    made = js_const('STYLE_SETS', 'js/data/style.js')
    _, prect = party_sheet()
    frames = {'anim': ('kaitlyn_walk.webp', grid(AM['cw'], AM['ch'])), 'run': ('kaitlyn_run.webp', grid(RM['cw'], RM['ch'])),
              'batl': ('battle.png', lambda H, W: [tuple(f[:4]) for r in BM['rows'] for f in r['f']]), 'pose': ('pose.png', grid(PM['cw'], PM['ch'])),
              'party': ('kaitlyn_party.webp', lambda H, W: prect), 'swimout': ('kaitlyn_swim_out.webp', grid(SO['cw'], SO['ch']))}
    out = []
    for key in LEG_SETS:
        f, fr = frames[key]; im = cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED)
        if im is None or key not in made: continue
        rs = [list(map(int, r)) for i, r in enumerate(fr(*im.shape[:2])) if i >= LEGS_FROM.get(key, 0) and im[r[1]:r[1] + r[3], r[0]:r[0] + r[2], 3].max() > 0]
        out.append({'key': key, 'sheet': f, 'parts': made[key], 'w': im.shape[1], 'h': im.shape[0], 'frames': rs})
    return out


def main():
    t0 = time.time()
    AM = js_const('ANIM_META', 'js/data/kaitlyn.js'); RM = js_const('RUN_META', 'js/data/kaitlyn.js')
    BM = js_const('BATL_META', 'js/assets.js'); PM = js_const('POSE_META', 'js/assets.js')
    BK = js_const('BIKINI_META', 'js/data/outfits.js'); BS = js_const('BIKINI_SWIM_META', 'js/data/outfits.js')
    BR = js_const('BIKINI_RUN_META', 'js/data/outfits.js') or {'cw': 1, 'ch': 1}
    SI = js_const('SWIM_IN_META', 'js/data/outfits.js'); SO = js_const('SWIM_OUT_META', 'js/data/outfits.js')
    batl = [tuple(f[:4]) for r in BM['rows'] for f in r['f']]
    party, prect = party_sheet()
    cv2.imwrite(os.path.join(SPR, 'kaitlyn_party.webp'), party, [cv2.IMWRITE_WEBP_QUALITY, 92])
    # key (as RED_IMG's): file, its frames, whether it's a portrait
    SETS = [('anim', 'kaitlyn_walk.webp', grid(AM['cw'], AM['ch']), False, None),
            ('run', 'kaitlyn_run.webp', grid(RM['cw'], RM['ch']), False, None),
            ('batl', 'battle.png', lambda H, W: batl, False, None),
            ('pose', 'pose.png', grid(PM['cw'], PM['ch']), False, None),
            ('party', 'kaitlyn_party.webp', lambda H, W: prect, False, None),
            ('swimin', 'kaitlyn_swim_in.webp', grid(SI['cw'], SI['ch']), False, None),
            ('swimout', 'kaitlyn_swim_out.webp', grid(SO['cw'], SO['ch']), False, None),
            ('bikini', 'kaitlyn_bikini.webp', grid(BK['cw'], BK['ch']), False, None),
            ('bikiniswim', 'kaitlyn_bikini_swim.webp', grid(BS['cw'], BS['ch']), False, None),
            ('bikinirun', 'kaitlyn_bikini_run.webp', grid(BR['cw'], BR['ch']), False, None),
            ('pt', 'portrait.png', lambda H, W: [(0, 0, W, H)], True, None),
            ('ptbikini', 'portrait_bikini.png', lambda H, W: [(0, 0, W, H)], True, None)]
    BBM = js_const('BATL_BIKINI_META', 'js/data/battle_bikini.js') if os.path.exists(os.path.join(ROOT, 'js', 'data', 'battle_bikini.js')) else None
    if BBM:                       # (her battle sheet in her bikini: tools/build_battle_bikini.py)
        bbf = [f for r in BBM['rows'] for f in r['f']]
        SETS.append(('batlbikini', 'battle_bikini.png', lambda H, W: [tuple(f[:4]) for f in bbf], False, None))
    for p in sorted(glob.glob(os.path.join(SPR, 'portrait_kaitlyn-*.png'))):
        if p.endswith('_red.png') or p.endswith('_parts.png'): continue
        m = re.match(r'portrait_(kaitlyn-.+)\.png$', os.path.basename(p))
        SETS.append(('face:' + m.group(1), os.path.basename(p), lambda H, W: [(0, 0, W, H)], True, m.group(1)))
    # (where a print's measured from in a frame: [her feet's row in the cell, the blue that stands for it])
    ANCHOR = {'bikini': [BK['foot'], 192], 'bikinirun': [BR.get('foot', 173), 192], 'swimin': [SI['foot'], 192], 'swimout': [SO['foot'], 192],
              'bikiniswim': [BS['mid'], 128]}
    if BBM: ANCHOR['batlbikini'] = {'offs': [(f[4], f[5]) for f in bbf], 'y': 192, 1: 192}
    have = os.path.exists(os.path.join(ROOT, 'js', 'data', 'style.js'))
    made = js_const('STYLE_SETS', 'js/data/style.js') if have else {}
    try: lime = js_const('STYLE_LIME', 'js/data/style.js') if have else {}
    except Exception: lime = {}
    only = [a for a in sys.argv[1:] if not a.startswith('-')]
    for key, f, regions, portrait, face in SETS:
        if only and key not in only and not any(key.startswith(o) for o in only): continue
        im = cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED)
        if im is None: print('(no', f + ')'); continue
        t = time.time()
        P = parts_of(im, regions(*im.shape[:2]), portrait, face, ('only' if key in ONLY_BIKINI else True) if key in LIME_SETS else False, key, ANCHOR.get(key),
                     LEGS_FROM.get(key) if key in LIME_SETS else 0, legs_touch(key) if key in LEG_SETS else None)
        bk = P[..., 2] == STYLE_PARTS.index('bikini') + 1
        if bk.sum() > 500:        # (her height in its frames, for the size of a print on it)
            hs = [int(np.ptp(np.nonzero(im[y:y + h, x:x + w, 3].max(1) > 0)[0])) for x, y, w, h in regions(*im.shape[:2])
                  if im[y:y + h, x:x + w, 3].max() > 0]
            lime[key] = int(np.median(hs))
        else: lime.pop(key, None)
        name = os.path.splitext(f)[0] + '_parts.png'
        cv2.imwrite(os.path.join(SPR, name), P, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        made[key] = name
        counts = ', '.join('%s %d' % (k, int((P[..., 2] == i + 1).sum())) for i, k in enumerate(STYLE_PARTS) if (P[..., 2] == i + 1).any())
        print('%-22s %5.1fs  %s' % (name, time.time() - t, counts))
    with open(os.path.join(ROOT, 'js', 'data', 'style.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_style.py: the parts of each of Kaitlyn\'s picture sets, for her outfits (36-style.js) */\n')
        fh.write('const STYLE_PARTS=%s;\n' % json.dumps(STYLE_PARTS))
        fh.write('const STYLE_SETS=%s;\n' % json.dumps(made, separators=(',', ':')))
        fh.write('/* sets with her lime bikini in them: her height in their frames */\n')
        fh.write('const STYLE_LIME=%s;\n' % json.dumps(lime, separators=(',', ':')))
        fh.write('/* sets whose bikini pixels hold their place in the frame (green: x+128 from its middle; blue: y + the second from her feet, or her middle swimming), for a print placed alike in every frame and on the doll */\n')
        fh.write('const STYLE_ANCHOR=%s;\n' % json.dumps({k: [128, v[1]] for k, v in ANCHOR.items() if k in lime}, separators=(',', ':')))
        k_, x0_, top_, tx_, ty_, W_, H_ = build_doll.bikini_frame()[:7]      # (the bikini portrait on the doll's measure: doll x = px*a+bx, y = py*a+by)
        fh.write('const STYLE_XY={ptbikini:%s};\n' % json.dumps([round(1 / k_, 5), round(x0_ - tx_ - W_ / 2, 2), round(top_ - ty_ - H_, 2), H_]))
    print('done in %.0fs' % (time.time() - t0))


if __name__ == '__main__':
    main()
