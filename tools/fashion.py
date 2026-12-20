"""The fashion editor's (tools/fashion-editor.html, through serve.py's /api/fashion...): which of Kaitlyn's
pictures it shows, frame by frame, and the parts painted on them by hand.

Painted parts are kept in tools/fashion_edits/<set>.png over the whole sheet (red: STYLE_PARTS' number, 255
for "no part of her": left its own colours; see-through where untouched), and which frames were painted by
hand in <set>.json ({"hand": ["x,y", ...]}: Fill in between works from those and never changes them).
build_style.py (and build_doll.py, for the boutique's doll) puts them over what it finds each time it runs.
Her legs (socks and tights) keep their own files, with where socks end: tools/legs_edits/ (build_style.py's
legs_touch), but for the doll's, painted like any part."""
import json, os, sys
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'assets', 'sprites')
EDITS = os.path.join(ROOT, 'tools', 'fashion_edits')
NONE = 255
DOLLS = {'doll:face': ('doll_face.png', "Boutique doll: her face"), 'doll:body': ('doll_body.png', "Boutique doll: everyday"),
         'doll:bikini': ('doll_bikini.png', "Boutique doll: bikini")}

fname = lambda key: key.replace(':', '__')


def ticker(i, n):
    """how far a build is, for serve.py to pass on to the editor (--progress)"""
    if '--progress' in sys.argv: print('@@ %d %d' % (i, n), flush=True)


def labels(t):
    """an edits picture as each pixel's painted part (0 untouched)"""
    if t is None: return None
    if t.ndim == 2 or t.shape[2] == 3: return None
    return np.where(t[..., 3] > 127, t[..., 2], 0).astype(np.uint8)


def any_in(png):
    """whether an edits PNG (bytes) has anything on it"""
    t = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED)
    return t is not None and t.ndim == 3 and t.shape[2] == 4 and bool((t[..., 3] > 0).any())


def painted(key, shape):
    """the parts painted on a set by hand, or None"""
    f = os.path.join(EDITS, fname(key) + '.png')
    lab = labels(cv2.imread(f, cv2.IMREAD_UNCHANGED)) if os.path.exists(f) else None
    if lab is None or not lab.any(): return None
    if lab.shape != tuple(shape[:2]):
        print('(%s: the painted parts are for a picture of another size, left out)' % key); return None
    return lab


def save_found(key, found):
    """what was found (plus 1) under the hand work of a set, for the editor's Automatic brush to show; no file
    where there's none"""
    f = os.path.join(EDITS, 'found', fname(key) + '.png')
    if not found.any():
        if os.path.exists(f): os.remove(f)
        return
    os.makedirs(os.path.dirname(f), exist_ok=True)
    cv2.imwrite(f, np.dstack([found * 0, found * 0, found, np.where(found > 0, 255, 0).astype(np.uint8)]))


def into_masks(M, pt, parts):
    """each part's mask (recolor_preview.masks') with what's painted on the frame"""
    for i, k in enumerate(parts):
        if k == 'legs': continue
        m = pt == i + 1
        if M.get(k) is not None: M[k] = (np.asarray(M[k]) > 0) & (pt == 0) | m
        elif m.any(): M[k] = m


def onto_parts(p, g, bl, pt, f):
    """the frame's parts map with what's painted on it, at the end (g, bl: how far up her legs each pixel is)"""
    L = 14; on = (pt > 0) & (f[..., 3] > 0)
    put = on & (pt != L); p[put] = np.where(pt[put] == NONE, 0, pt[put]); g[put] = 0; bl[put] = 0
    new = on & (pt == L) & (p != L)
    if new.any():
        have = p == L; p[new] = L
        if have.any():                           # (painted in: as far up as the leg beside it)
            _, lab = cv2.distanceTransformWithLabels((~have).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
            ys, xs = np.nonzero(have); near = lab[new] - 1
            g[new] = g[ys[near], xs[near]]; bl[new] = bl[ys[near], xs[near]]


def sets():
    """what the editor shows: [{key, name, section, sheet, parts, w, h, legs (its leg touch-ups can be edited),
    legsFrom (from which frame), can (which parts), portrait, loop, groups: [names], frames: [[x, y, w, h, group]]}]"""
    import build_style as B
    A = B.js_const('ANIM_META', 'js/data/kaitlyn.js'); R = B.js_const('RUN_META', 'js/data/kaitlyn.js')
    BM = B.js_const('BATL_META', 'js/assets.js'); PM = B.js_const('POSE_META', 'js/assets.js')
    O = {k: B.js_const(k, 'js/data/outfits.js') for k in ('BIKINI_META', 'BIKINI_RUN_META', 'BIKINI_SWIM_META', 'SWIM_IN_META', 'SWIM_OUT_META')}
    BB = B.js_const('BATL_BIKINI_META', 'js/data/battle_bikini.js')
    made = B.js_const('STYLE_SETS', 'js/data/style.js')
    _, prect = B.party_sheet()
    size = lambda f: cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED)
    DIR = {'up': 'north', 'down': 'south', 'northeast': 'northeast', 'northwest': 'northwest', 'southeast': 'southeast', 'southwest': 'southwest', 'east': 'east', 'west': 'west'}
    KIND = {'idle': 'Standing', 'walk': 'Walking'}; MOVE = {'flute': 'Playing her flute', 'victory': 'Victory', 'kick': 'Quick Kick', 'karate': 'Karate Kick', 'moon': 'Harvest Moon', 'stance': 'Battle stance'}
    def rows(M, kind=None):
        G = ['%s, %s' % (KIND.get(r.get('anim'), kind), DIR[r['dir']]) for r in M['rows']]
        return G, [[i * M['cw'], k * M['ch'], M['cw'], M['ch'], k] for k, r in enumerate(M['rows']) for i in range(r['n'])]
    def strip(M, name): return [name], [[(i % M['per']) * M['cw'], (i // M['per']) * M['ch'], M['cw'], M['ch'], 0] for i in range(M['n'])]
    def moves(M): return [MOVE.get(r['name'], r['name']) for r in M['rows']], [[*map(int, f[:4]), k] for k, r in enumerate(M['rows']) for f in r['f']]
    CLOTHES = ['hair', 'eyes', 'skin', 'plaid', 'cuff', 'shirt', 'skirt', 'boots']; SUIT = ['hair', 'eyes', 'skin', 'bikini', 'glasses']
    FACE = ['lips', 'blush', 'freckles']
    L = [('anim', "Standing and walking", 'Everyday', 'kaitlyn_walk.webp', rows(A), CLOTHES, True),
         ('run', "Running", 'Everyday', 'kaitlyn_run.webp', rows(R, 'Running'), CLOTHES, True),
         ('pose', "Battle stance and fallen", 'Everyday', 'pose.png', (['Battle stance', 'Fallen'], [[0, 0, PM['cw'], PM['ch'], 0], [PM['cw'], 0, PM['cw'], PM['ch'], 1]]), CLOTHES, False),
         ('party', "Battle, her turn", 'Everyday', 'kaitlyn_party.webp', (['Ready'], [[*map(int, r), 0] for r in prect if r[3] > 80]), CLOTHES, True),
         ('batl', "Battle moves", 'Everyday', 'battle.png', moves(BM), CLOTHES, False),
         ('bikini', "Standing and walking", 'Bikini', 'kaitlyn_bikini.webp', rows(O['BIKINI_META']), SUIT, True),
         ('bikinirun', "Running", 'Bikini', 'kaitlyn_bikini_run.webp', rows(O['BIKINI_RUN_META'], 'Running'), SUIT, True),
         ('bikiniswim', "Swimming", 'Bikini', 'kaitlyn_bikini_swim.webp', rows(O['BIKINI_SWIM_META'], 'Swimming'), SUIT, True),
         ('batlbikini', "Battle moves", 'Bikini', 'battle_bikini.png', moves(BB), SUIT, False),
         ('swimin', "Changing into her bikini", 'Changing', 'kaitlyn_swim_in.webp', strip(O['SWIM_IN_META'], 'Changing'), CLOTHES + ['bikini', 'glasses'], False),
         ('swimout', "Changing back", 'Changing', 'kaitlyn_swim_out.webp', strip(O['SWIM_OUT_META'], 'Changing back'), CLOTHES + ['bikini', 'glasses'], False),
         ('pt', "Usual", 'Portraits', 'portrait.png', None, CLOTHES[:3] + FACE + CLOTHES[3:7], False),
         ('ptbikini', "In her bikini", 'Portraits', 'portrait_bikini.png', None, SUIT + FACE, False),
         ('ptbikinibattle', "In her bikini, battle", 'Portraits', 'portrait_bikini_battle.png', None, SUIT + FACE, False)]
    for k in sorted(made):
        if k.startswith('face:'): L.append((k, k[len('face:kaitlyn-'):].replace('-', ' ').capitalize(), 'Portraits', 'portrait_' + k[5:] + '.png', None, CLOTHES[:3] + FACE + CLOTHES[3:7], False))
    for k, (f, n) in DOLLS.items():
        L.append((k, n, "Boutique", f, None, {'doll:face': CLOTHES[:3] + FACE + CLOTHES[3:6], 'doll:body': CLOTHES + FACE + ['legs'], 'doll:bikini': SUIT + FACE}[k], False))
    out = []
    for key, name, sec, f, fr, can, loop in L:
        im = size(f); parts = made.get(key) or (os.path.splitext(f)[0] + '_parts.png' if key in DOLLS else None)
        if im is None or not parts or not os.path.exists(os.path.join(SPR, parts)): continue
        H, W = im.shape[:2]; G, F = fr or ([name], [[0, 0, W, H, 0]]); legs = key in B.LEG_SETS
        F = [r for r in F if im[r[1]:r[1] + r[3], r[0]:r[0] + r[2], 3].max() > 0]
        out.append({'key': key, 'name': name, 'section': sec, 'sheet': f, 'parts': parts, 'w': W, 'h': H, 'legs': legs, 'legsFrom': B.LEGS_FROM.get(key, 0),
                    'can': can + (['legs'] if legs else []), 'edited': os.path.exists(os.path.join(EDITS, fname(key) + '.png')) or os.path.exists(os.path.join(B.LEGS_EDITS, key + '.png')), 'portrait': fr is None, 'loop': loop, 'groups': G, 'frames': F})
    return out


def fill(key, png, hand, tick=None):
    """Fill in between for the painted parts: every frame that isn't one painted by hand gets the nearest such
    frame's painting, followed along how her picture moves (build_style.py's flows_of), up to FILL_REACH frames
    away. The frames by hand are never changed. Returns (png, how many frames)."""
    import build_style as B
    S = next(x for x in sets() if x['key'] == key)
    sheet = cv2.imread(os.path.join(SPR, S['sheet']), cv2.IMREAD_UNCHANGED)
    lab = labels(cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED))
    if lab is None or lab.shape != sheet.shape[:2]: raise ValueError("that isn't this set's painting")
    flow, carry = B.flows_of(sheet); hand = set(hand); cut = lambda M, f: M[f[1]:f[1] + f[3], f[0]:f[0] + f[2]]
    was = lab.copy(); groups = {}; n = done = 0
    for f in S['frames']: groups.setdefault(f[4], []).append(f)
    for F in groups.values():
        L = len(F); keys = [i for i, f in enumerate(F) if '%d,%d' % (f[0], f[1]) in hand]
        if not keys or len(keys) == L: continue
        got = {}
        for k in keys:
            if tick: tick(n, len(hand))
            n += 1
            for step in (1, -1):
                m = cut(was, F[k]).copy(); prev = F[k]
                for d in range(1, B.FILL_REACH + 1):
                    q = k + step * d
                    if not S['loop'] and not 0 <= q < L: break
                    q %= L
                    if q in keys: break
                    m = carry(m, prev, F[q]); prev = F[q]
                    got.setdefault(q, []).append((d, m))
        for q in range(L):
            if q in keys: continue
            o = sorted(got.get(q, []), key=lambda x: x[0]); m = np.zeros((F[q][3], F[q][2]), np.uint8)
            for d, a in o:
                if d == o[0][0]: m = np.where(m > 0, m, a)            # (the nearer frame's; both when as near)
            m[cut(sheet, F[q])[..., 3] == 0] = 0; cut(lab, F[q])[:] = m; done += 1
    out = np.zeros(lab.shape + (4,), np.uint8); out[..., 2] = lab; out[lab > 0, 3] = 255
    return cv2.imencode('.png', out)[1].tobytes(), done
