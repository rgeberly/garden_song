#!/usr/bin/env python3
"""Kaitlyn's Sunday dress and winter coat (Dec 23, 2026): python tools/build_dress_coat.py [sunday] [coat] [map] [flute] [faces] [doll] [--check DIR]

Two Wardrobe outfits (js/77-sunday-dress.js, js/78-winter-coat.js). One colour each: only her hair, eyes and skin take a dye, so the
clothes are drawn just as AutoSprite made them and no key colour is needed. Their art, in the art folder's party/Kaitlyn/outfits/
sunday dress/ and winter coat/:
  full size/<idle|walk|run>_<dir>.png   her isometric packs at their videos' own size, every frame, on AutoSprite's grey
      -> assets/sprites/kaitlyn_<key>.webp (idle and walk, a row each per direction) and kaitlyn_<key>_run.webp
  full size/flute.png (cut by AutoSprite: 512 px, 25 frames, five across) -> kaitlyn_<key>_flute.webp, one row: playing on a map
  portrait.png -> portrait_<key>.png        reference south.png -> doll_<key>.png (the Wardrobe's figure)
Beside each its parts map and, on the sprites, its mixed pixels, as build_nightbloom.py's map: found at full size and then shrunk by
nb_hires.py, whose finder (label) is another here, as only three parts are looked for. What's no part keeps its own colour.
Everything's written to js/data/dress_coat.js. She's as big as in her everyday sheets: her eyes as far from her feet."""
import json, os, re, sys
import cv2, numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outline
import nb_hires as X
import build_nightbloom as NB

ROOT, SPR, N, DIRS, FILE_DIR = NB.ROOT, NB.SPR, NB.N, NB.DIRS, NB.FILE_DIR
OUTFITS = {'sunday': 'sunday dress', 'coat': 'winter coat'}
ART = {k: os.path.join(os.path.dirname(NB.ART), v) for k, v in OUTFITS.items()}
OUT_JS = os.path.join(ROOT, 'js', 'data', 'dress_coat.js')
PLAIN = X.PLAIN
FIG_H = 165                    # her figure in the dress, hair to shoes, as her everyday one's; the coat's is sized by her eyes
CH, FOOT, MAX_W, IDLE_N = 204, 185, 4096, 28


def label(f, N, flute=False, fight=False, clear=None):
    """(body, p): her without her outline, and every pixel of it her hair, skin, eyes or PLAIN. fight here says she's in the coat
    (nothing of her skin shows but her face)"""
    if clear is not None: her = X.big(~clear, 900); f = f.copy()
    else: her = X.figure(f)[0]
    full = f.shape[:2]; ys, xs = np.nonzero(her)
    box = np.s_[max(0, ys.min() - 16):ys.max() + 17, max(0, xs.min() - 16):xs.max() + 17]; f = np.ascontiguousarray(f[box]); her = np.ascontiguousarray(her[box])
    a = X.body_of(f, her, X.line_depth(f, her), True); g = cv2.bilateralFilter(f, 5, 22, 2.2)
    H, S, V = [c.astype(np.int32) for c in cv2.split(cv2.cvtColor(g, cv2.COLOR_BGR2HSV))]
    lab = cv2.cvtColor(g, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] / 2.55; A, B = lab[..., 1] - 128, lab[..., 2] - 128; C = np.hypot(A, B); h = np.degrees(np.arctan2(B, A))
    feet = np.nonzero(a.any(1))[0]; top, tall = feet[0], feet[-1] - feet[0] + 1; Y = np.arange(a.shape[0])[:, None]; k = tall / 485.0        # (485: how tall she is in a pack's full-size frame, which the sizes here are for)
    warm = a & (h > 8) & (h < 80); upper = Y < top + tall * 0.58
    hair0 = warm & (C >= 34) & (h >= 24) & (h <= 64) & (L < 78) & upper
    hair = X.reach(X.opened(hair0, max(2, round(4 * k))), hair0)
    n, lb, st, _ = X.comps(hair)
    if n > 1:                  # (skin in shadow is nearly as red: a patch apart from her hair is hair only if it's as strong a red and not small)
        m0 = 1 + int(np.argmax(st[1:, 4])); c0 = C[lb == m0].mean()
        for i in range(1, n):
            if i != m0 and (C[lb == i].mean() < c0 - 6 or st[i, 4] < 260 * k * k): hair[lb == i] = False
    thin = X.big(X.opened(hair0 & ~hair & X.grow(hair, max(4, round(34 * k))), 1), 80 * k * k); n, lb, st, _ = X.comps(thin)        # (loose locks)
    for i in range(1, n):
        if C[lb == i].mean() > 44: hair |= X.grow(lb == i, 1) & hair0
    skin = warm & ~hair & (C >= 7) & (L >= 46) & ~((C > 50) & (L < 60))
    if fight: skin &= Y < top + tall * 0.34
    skin = X.big(skin, max(8, round(40 * k * k)))
    p = np.zeros(a.shape, np.uint8); p[skin] = N['skin']; p[hair] = N['hair']
    # her eyes: green in her face
    face = X.grow(skin, max(3, round(9 * k))) & (Y < top + tall * 0.32); eye = a & face & (H >= 34) & (H <= 98) & (S >= 36) & (V >= 50) & ~hair
    n, lb, st, _ = X.comps(eye)
    for i in range(1, n):
        ring = X.grow(lb == i, 3) & (lb != i)
        if st[i, 4] >= 5 and st[i, 4] < 260 * max(1, k * k) and (ring & skin).sum() >= 0.12 * ring.sum(): p[lb == i] = N['eyes']
    # the drawn lines and soft edges: warm ones are her hair's or skin's, the nearest; the rest is her clothes, her lashes, her flute
    edge = a & (p == 0) & warm & (C >= 9) & X.grow((p == N['hair']) | (p == N['skin']), max(2, round(6 * k))) & (upper if fight else True)
    p = X.nearest(p, edge, (p == N['hair']) | (p == N['skin'])); p[a & (p == 0)] = PLAIN
    if clear is not None: a = a | (her & (V > 90))       # (a flute's thin end has no body to speak of)
    p[a & (p == 0)] = PLAIN; p[~a] = 0
    A_, P_ = np.zeros(full, bool), np.zeros(full, np.uint8); A_[box] = a; P_[box] = p; return A_, P_


def ready(f, a, p, N): return f.astype(np.float32)


FIGURE = X.figure
def figure(f, clear=None):
    """nb_hires's, less what it leaves of the ground round her: a patch the video smeared a little off its grey (over her head, by her hair), and
    the thin gap between her arm and her skirt"""
    her, bg = FIGURE(f, clear); d = f.astype(np.int32) - bg.astype(np.int32); L = np.abs(d.mean(2)); C = np.ptp(d, axis=2); loose = (L < 34) & (C < 40); r = X.RIM
    n, lab = cv2.connectedComponents(cv2.morphologyEx((loose | ~her).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), connectivity=4)
    e = np.unique(np.concatenate([lab[r], lab[-r - 1], lab[:, r], lab[:, -r - 1]])); out = np.isin(lab, e[e > 0])
    H, S, V = cv2.split(cv2.cvtColor(f, cv2.COLOR_BGR2HSV)); arm = X.grow(X.opened((H > 3) & (H < 16) & (S > 60) & (S < 130) & (V > 190), 2), 7)
    n, lab, st, _ = X.comps(loose & her & ~out, 4)
    for i in range(1, n):
        m = lab == i
        if st[i, 4] >= 30 and np.abs(d[m].mean(0)).max() < 26 and m[int(len(m) * 0.32):].any() and (arm[m].mean() > 0.5 or X.body_of is coat_body and np.nonzero(m.any(1))[0].mean() > len(m) * 0.5 and np.abs(d[m].mean(0)).max() < 20): out |= m
    if X.body_of is coat_body:              # (ground shut in between her running legs, smeared a little: nothing down there is that pale but a mitten, which is blue)
        g = f.astype(np.int32); m = X.opened(her & (g.max(2) > 96) & (g[..., 0] - g[..., 2] < 14), 1); m[:int(len(m) * 0.69)] = False; out |= X.grow(m, 2) & (g.max(2) > 70)
    return X.big(her & ~out, 900), bg


BODY = X.body_of
def coat_body(f, her, depth):
    """nb_hires's body_of for the coat: her boots are nearly as dark as her line, so only what's black itself is line"""
    V = f.max(2).astype(np.int32); d = cv2.distanceTransform(X.u8(her), cv2.DIST_L2, 5); dark = her & (V < 27) & (d <= depth + 1.5); seed = her & (d <= 1.6)
    line = X.reach(seed & dark, dark | seed) | seed | (her & (V < 60) & (d <= 2.4))
    line |= X.grow(X.opened(her & (V < 15), 4), 2) & (V < 27)
    return cv2.GaussianBlur(X.big(her & ~line, 240).astype(np.float32), (0, 0), 1.3) > 0.5


FRAMES = X.frames
def coat_frames(path):
    """from behind, AutoSprite drew a tab of her hat's ribbing in her hair: hair from just under it goes over it"""
    fr = FRAMES(path)
    if not re.search(r'(idle|walk)_(up|northeast|northwest)', path): return fr
    fr = [f.copy() for f in fr]
    for f in fr:
        g = f.astype(np.int32); n, lb, st, ce = X.comps(X.opened((g[..., 0] - g[..., 2] > 12) & (g[..., 0] > 120), 1))
        for i in range(1, n):
            x, y, w, h, area = st[i]
            if not (60 < area < 1500 and 70 < y < 150 and abs(ce[i][0] - 252) < 60): continue
            m = lb == i; ring = X.grow(m, 9) & ~X.grow(m, 4)
            if (g[ring][:, 2] - g[ring][:, 0] > 50).mean() > (0 if '_up' in path else 0.72):
                x0, x1, y0, y1 = x - 5, x + w + 5, y - 5, y + h + 5; q = f[y1:y1 + (y1 - y0), x0:x1].astype(np.float32); m = np.zeros(q.shape[:2], np.float32); m[3:-3, 3:-3] = 1; m = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None]
                f[y0:y1, x0:x1] = (q * m + f[y0:y1, x0:x1] * (1 - m)).round()
    return fr


def tune(coat=False): X.label, X.ready, X.CELL, X.figure, X.body_of, X.frames = label, ready, 504, figure, coat_body if coat else BODY, coat_frames if coat else FRAMES
def coat_in(path): return OUTFITS['coat'] in path
def loop(fr, lo, hi): return len(fr) if len(fr) < 56 else NB.period(fr, lo, hi)        # (a pack's sheet of fewer than 56 frames is one loop already)
def measured(path, lo_hi): tune(coat_in(path)); return X.measure(path, lo_hi, loop)
def shrunk(path, pick, *how):
    """(for a worker) a row's picked frames shrunk"""
    cv2.setNumThreads(1); tune(coat_in(path)); fr = X.frames(path); return [X.shrink(fr[i], *how[:-1], fight=how[-1]) for i in pick]
def eyes_feet(path):
    """(for a worker) in a row's first frame: how far her eyes are above her feet, and her whole height"""
    cv2.setNumThreads(1); tune(coat_in(path)); f = X.frames(path)[0]; a, p = label(f, N); ys = np.nonzero((p == N['eyes']).any(1))[0]; r = np.nonzero(a.any(1))[0]; return float(r[-1] - np.median(np.nonzero(p == N['eyes'])[0]) if len(ys) else 0), int(r[-1] - r[0] + 1)


def save(file, im, P, B):
    q = B[P[..., 0] < 255]; h = max(1, -(-len(q) // MAX_W)); M = np.zeros((h * MAX_W, 3), np.uint8); M[:len(q)] = q
    cv2.imwrite(os.path.join(SPR, file), im, [cv2.IMWRITE_WEBP_QUALITY, 101]); n = file[:-5]
    cv2.imwrite(os.path.join(SPR, n + '_parts.png'), P, [cv2.IMWRITE_PNG_COMPRESSION, 9]); cv2.imwrite(os.path.join(SPR, n + '_mix.png'), M.reshape(h, MAX_W, 3), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print(file, im.shape[1], 'x', im.shape[0], '| mixed', len(q), '|', round(os.path.getsize(os.path.join(SPR, file)) / 1e6, 2), 'MB', flush=True)


def scale_of(key, pool):
    """her full-size frames' scale: by her height in the dress, and the coat's by her eyes (as far from her feet as in the dress)"""
    e, t = pool.submit(eyes_feet, os.path.join(ART['sunday'], 'full size', 'idle_down.png')).result(); s = (FIG_H - 2 * outline.MAP_T) / t
    if key == 'sunday': return s
    e2, t2 = pool.submit(eyes_feet, os.path.join(ART[key], 'full size', 'idle_down.png')).result(); print('eyes to feet', e, e2, 'heights', t, t2); return s * e / e2


def build_map(key, chk):
    from concurrent.futures import ProcessPoolExecutor
    src = lambda k, d: os.path.join(ART[key], 'full size', '%s_%s.png' % (k, FILE_DIR[d])); pool = ProcessPoolExecutor(3); scale = scale_of(key, pool); mid = 504 / 2
    todo = {(d, k): pool.submit(measured, src(k, d), {'walk': (18, 46), 'run': (27, 37)}.get(k)) for d in DIRS for k in ('idle', 'walk', 'run')}
    M = {o: r.result() for o, r in todo.items()}; print({'%s %s' % o: m[0] for o, m in M.items() if o[1] != 'idle'})
    room = lambda ks: int(np.ceil((max(M[o][2] for o in M if o[1] in ks) + 1 + outline.MAP_T / scale) * scale * 2)) + 2
    cw, rw = room(('idle', 'walk')), room(('run',)); cw += cw % 2; rw += rw % 2; steps = {d: max(2, round(M[(d, 'walk')][0] / NB.STEP)) for d in DIRS}
    def sheet(order, w, file):
        pick = [NB.thin(list(range(1 if o[1] == 'idle' else 0, M[o][0])), min(IDLE_N if o[1] == 'idle' else 999, MAX_W // w)) for o in order]; W = w * max(map(len, pick))
        im = np.zeros((CH * len(order), W, 4), np.uint8); P = np.zeros(im.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros_like(P)
        for i in range(0, len(order), 3):          # (three rows at a time: a row's frames are a lot of memory)
            job = [(j, pool.submit(shrunk, src(order[j][1], order[j][0]), pick[j], scale, mid, M[order[j]][1] + 1 + outline.MAP_T / scale, w, CH, FOOT + 1, outline.MAP_T, N, key == 'coat')) for j in range(i, min(i + 3, len(order)))]
            for j, r in job:
                for c, (out, pa, bcol, pb, m) in enumerate(r.result()): s = np.s_[j * CH:(j + 1) * CH, c * w:(c + 1) * w]; im[s] = out; P[s] = np.dstack([m, pb, pa]); B[s] = bcol
        save(file, im, P, B); return [len(r) for r in pick]
    order = [(d, k) for d in DIRS for k in ('idle', 'walk')]; n1 = sheet(order, cw, 'kaitlyn_%s.webp' % key); n2 = sheet([(d, 'run') for d in DIRS], rw, 'kaitlyn_%s_run.webp' % key); pool.shutdown()
    m = lambda f, w, rows: {'img': 'assets/sprites/' + f, 'cw': w, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': rows}
    return {'map': m('kaitlyn_%s.webp' % key, cw, [dict({'dir': d, 'anim': k, 'n': n1[i]}, **({'steps': steps[d]} if k == 'walk' else {})) for i, (d, k) in enumerate(order)]),
            'run': m('kaitlyn_%s_run.webp' % key, rw, [{'dir': d, 'n': n2[i]} for i, d in enumerate(DIRS)]), 'scale': scale}


def build_flute(key, chk):
    """playing her flute on a map: AutoSprite's own cut (her silver flute is too near its grey to tell), as tall as she stands"""
    tune(key == 'coat'); im = cv2.imread(os.path.join(ART[key], 'full size', 'flute.png'), cv2.IMREAD_UNCHANGED); c = 512; cells = [cv2.flip(im[i // 5 * c:i // 5 * c + c, i % 5 * c:i % 5 * c + c], 1) for i in range(25)]      # (drawn with her hands the wrong way round: mirrored, the user, Dec 24)
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(1) as pool: scale = scale_of(key, pool); e0 = pool.submit(eyes_feet, os.path.join(ART[key], 'full size', 'idle_down.png')).result()[1] * scale
    out = []; a0 = cells[0][..., 3] > 60; r = np.nonzero(a0.any(1))[0]; col = np.nonzero(a0[int(r[0] + (r[-1] - r[0]) * .9):].any(0))[0]; s = e0 / (r[-1] - r[0] - 3); cx, gy = float(col.mean()), float(r[-1] + 1); w = 260
    for q in cells:
        al = q[..., 3:].astype(np.float32) / 255; g = (q[..., :3] * al + 60 * (1 - al)).astype(np.uint8); z = 2.0
        g = cv2.resize(g, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC); clear = cv2.resize(q[..., 3], None, fx=z, fy=z, interpolation=cv2.INTER_LINEAR) < 90
        out.append(X.shrink(g, s / z, cx * z, gy * z, w, CH, FOOT + 1, outline.MAP_T, N, fight=key == 'coat', clear=clear))
    x0 = min(np.nonzero(o[0][..., 3].any(0))[0][0] for o in out); x1 = max(np.nonzero(o[0][..., 3].any(0))[0][-1] for o in out) + 1; f = []
    stack = lambda fn: np.hstack([fn(o)[:, x0:x1] for o in out]); cw = x1 - x0; im = np.vstack([stack(lambda o: o[0])[:, i * cw * 13:(i + 1) * cw * 13] if i == 0 else np.pad(stack(lambda o: o[0])[:, 13 * cw:], ((0, 0), (0, cw), (0, 0))) for i in range(2)])
    P = stack(lambda o: np.dstack([o[4], o[3], o[1]])); B = stack(lambda o: o[2]); two = lambda q, v: np.vstack([q[:, :13 * cw], np.pad(q[:, 13 * cw:], ((0, 0), (0, cw), (0, 0)), constant_values=v)])
    P2 = two(P, 0); B2 = two(B, 0); P2[..., 0][im[..., 3] == 0] = 255; save('kaitlyn_%s_flute.webp' % key, im, P2, B2)
    return {'flute': {'img': 'assets/sprites/kaitlyn_%s_flute.webp' % key, 'cw': cw, 'ch': CH, 'foot': FOOT, 'ax': round(w / 2 - x0, 1), 'n': 25, 'per': 13}}


def find_face(f, coat=False):
    """a portrait's or the doll's head's parts (see-through already): (p, the skin's lightness under a freckle)"""
    import recolor_preview as R, build_doll as D
    a = f[..., 3] > 40; p = np.zeros(a.shape, np.uint8); bl = np.zeros_like(p); H, S, V = NB.hsv_of(f); L, C, h = NB.lch(f); area = int(a.sum()); small = max(2, area // 4000)
    shade = (L >= 58) & (C < 50); hair = a & (C >= 40) & (h >= 28) & (h <= 64) & ~shade; soft = a & (h > 8) & (h < 82) & (C >= 6) & (C < 50) & (L >= 50); tot = max(1, int(hair.sum())); n, lab, st, _ = NB.comps(hair)
    def lone(i): r = NB.near(lab == i, 3) & (lab != i) & a; return st[i, 4] < tot * 0.02 and (r & soft).sum() >= 0.7 * max(1, r.sum())
    hair = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= small * 3 and not lone(i)])
    for _ in range(4): hair |= a & (C >= 26) & (h >= 22) & (h <= 68) & (L < 74) & ~shade & NB.near(hair)
    skin = a & ~hair & (h > 8) & (h < 82) & (C >= 6) & ((C < 46) | shade) & (L >= 50); n, lab, st, _ = NB.comps(skin); skin = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= small * 6])
    eyes = a & (H >= 34) & (H <= 100) & (S >= 40) & (V >= 45) & ~hair; n, lab, st, _ = NB.comps(eyes); keep = []
    for i in range(1, n):
        r = NB.near(lab == i, 14) & (lab != i) & a
        if small <= st[i, 4] <= area * 0.02 and (r & skin).sum() > (r & hair).sum() and (r & skin).sum() >= 0.2 * r.sum(): keep.append(i)
    most = max([st[i, 4] for i in keep] or [0]); keep = [i for i in keep if st[i, 4] >= 0.15 * most]; eyes = np.isin(lab, keep)        # (not green flecks of her scarf by her chin)
    # her brows dye with her hair: the red marks just above her eyes, on her skin
    if keep:
        ey, ex = np.nonzero(eyes); eh = np.ptp(ey) + 1; zone = np.zeros_like(a); zone[max(0, ey.min() - int(1.7 * eh)):ey.min() - int(0.2 * eh), max(0, ex.min() - eh):ex.max() + eh] = True
        brow = zone & a & ~hair & (C >= 30) & (h >= 24) & (h <= 62) & (L < 70); n, lab, st, _ = NB.comps(brow); brow = np.isin(lab, [i for i in range(1, n) if st[i, 2] > 0.5 * eh and st[i, 4] > small]); hair |= brow; skin &= ~brow
    p[skin] = N['skin']; p[hair] = N['hair']; p[eyes] = N['eyes']
    fr = R.freckles(f, skin, True, eyes) & skin; lp, blu = D.face_parts(f, eyes, hair); p[lp & (p == N['skin'])] = N['lips']; p[blu & (p == N['skin']) & ~fr] = N['blush']
    if fr.any(): nof = R.freckle(f, {'freckles': fr}, 0.0); p[fr] = N['freckles']; bl[fr] = cv2.cvtColor(np.ascontiguousarray(nof[..., :3]), cv2.COLOR_BGR2LAB)[..., 0][fr]
    # (their soft edges)
    for _ in range(2):
        for k, m in (('hair', (C >= 18) & (h >= 18) & (h <= 72) & (V > 26) & (L < 60)), ('skin', (C >= 6) & (h > 4) & (h < 84) & (L >= 40) & (C < 46))): m = a & (p == 0) & m & NB.near(p == N[k]); p[m] = N[k]
    return p, bl


def cut_grey(im):
    """a portrait on plain grey cut out: the grey from the edges in and in the gaps between her locks, its soft edge kept"""
    px = im[..., :3].astype(np.int16); bg = np.median(np.concatenate([px[0], px[:, 0], px[:, -1]]), axis=0); g = (np.abs(px - bg).max(2) < 14) & (np.ptp(px, axis=2) < 12); n, lab, st, _ = NB.comps(g, 4)
    edge = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}; out = np.isin(lab, [i for i in range(1, n) if i in edge or st[i, 4] > 40 and np.abs(px[lab == i].mean(0) - bg).max() < 5])
    near = NB.near(out, 2) & ~out; al = np.where(out, 0, 255).astype(np.float32); V = px.mean(2); soft = near & (np.ptp(px, axis=2) < 30) & (V < bg.mean() + 6); al[soft] = np.clip(255 * (1 - (V[soft] - 12) / (bg.mean() - 12)), 0, 255)
    o = np.dstack([im[..., :3], al.astype(np.uint8)]); o[soft, :3] = 12; o[out] = 0; return o


def loose_ends(im, p, low):
    """ends of her hair showing past her sleeves, apart from the rest: hair too"""
    q = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32) - (0, 128, 128); C = np.hypot(q[..., 1], q[..., 2]); an = np.degrees(np.arctan2(q[..., 2], q[..., 1]))
    n, lab, st, _ = NB.comps((im[..., 3] > 90) & (p == 0) & (C > 30) & (an > 20) & (an < 66) & (np.arange(len(im))[:, None] < low)); p[np.isin(lab, [i for i in range(1, n) if st[i, 4] > 9 and C[lab == i].mean() > 38])] = N['hair']


def build_faces(key, chk):
    import build_doll as D
    im = cv2.imread(os.path.join(ART[key], 'portrait.png')); im = D.white_off(im) if im[4, 4].min() > 240 else cut_grey(im); x, y, w, h = NB.PT_BOX
    im = im[y:y + h, x:x + w].astype(np.float32); im[..., :3] *= im[..., 3:] / 255; im = cv2.resize(im, (D.PT_W, D.PT_H), interpolation=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:], 1) / 255; im = np.clip(im, 0, 255).round().astype(np.uint8)
    p, bl = find_face(im); mouth = p.copy(); loose_ends(im, p, 9999); p[:int(len(p) * 0.75)] = mouth[:int(len(p) * 0.75)]; P = np.dstack([bl, np.zeros_like(p), p]); cv2.imwrite(os.path.join(SPR, 'portrait_%s.png' % key), im); cv2.imwrite(os.path.join(SPR, 'portrait_%s_parts.png' % key), P); NB.check('portrait_' + key, im, P, chk)
    print('portrait_%s.png' % key, im.shape[1], 'x', im.shape[0]); return {'face': 'portrait_%s.png' % key}


def build_doll(key, chk):
    import build_people as BP, build_doll as D
    im = D.trim(BP.plain_cut(cv2.imread(os.path.join(ART[key], 'reference south.png'), cv2.IMREAD_UNCHANGED))); h, w = im.shape[:2]
    p, bl = find_face(im); hh = int(h * (0.3 if key == 'coat' else 0.27)); ph, pb = find_face(np.ascontiguousarray(im[:hh])); Y = np.arange(h)[:, None]
    p[(Y >= hh) & np.isin(p, [N['eyes'], N['freckles'], N['lips'], N['blush']])] = N['skin']
    m = ph > 0; p[:hh][m] = ph[m]; bl[:] = 0; bl[:hh] = pb
    if key == 'coat': p[(Y >= hh) & (p == N['skin'])] = 0; p[(Y > h * 0.6)[:, 0]] = 0        # (her buttons and mittens)
    else: p[(Y > h * 0.6) & (p == N['hair'])] = N['skin']
    loose_ends(im, p, h * 0.45)
    P = np.dstack([bl, np.zeros_like(p), p]); cv2.imwrite(os.path.join(SPR, 'doll_%s.png' % key), im); cv2.imwrite(os.path.join(SPR, 'doll_%s_parts.png' % key), P); NB.check('doll_' + key, im, P, chk); print('doll_%s.png' % key, w, 'x', h)
    return {'doll': {'w': w, 'h': h}}


def main():
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; args = [a for a in sys.argv[1:] if not a.startswith('-') and a != chk]
    who = [a for a in args if a in OUTFITS] or list(OUTFITS); want = [a for a in args if a not in OUTFITS] or ['map', 'flute', 'faces', 'doll']
    data = {k: {} for k in OUTFITS}
    if os.path.exists(OUT_JS):
        m = re.search(r'^const DC_ART=(.*);$', open(OUT_JS, encoding='utf-8').read(), re.M); data.update(json.loads(m.group(1)) if m else {})
    for key in who:
        for k, fn in (('map', build_map), ('flute', build_flute), ('faces', build_faces), ('doll', build_doll)):
            if k in want: data[key].update(fn(key, chk))
    sets, mix = {}, {}
    for key in OUTFITS:
        for s, f in ((key, 'kaitlyn_' + key), (key + 'run', 'kaitlyn_%s_run' % key), (key + 'flute', 'kaitlyn_%s_flute' % key), ('pt' + key, 'portrait_' + key)):
            if os.path.exists(os.path.join(SPR, f + '_parts.png')): sets[s] = f + '_parts.png'
            if os.path.exists(os.path.join(SPR, f + '_mix.png')): mix[s] = f + '_mix.png'
    J = lambda o: json.dumps(o, default=int, separators=(',', ':'))
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_dress_coat.py: Kaitlyn in her Sunday dress and her winter coat (js/77-sunday-dress.js, js/78-winter-coat.js): each one\'s map, run, flute, face and doll,\n   their parts maps (STYLE_SETS) and mixed pixels (NB_MIX) */\n')
        fh.write('const DC_ART=%s;\nif(typeof STYLE_PARTS!==\'undefined\'){ Object.assign(STYLE_SETS,%s); Object.assign(NB_MIX,%s); }\n' % (J(data), J(sets), J(mix)))
    print('wrote', OUT_JS)
    if 'map' in want:
        import steady_eyes
        for key in who: steady_eyes.steady(key)          # (her eyes as she blinks)


if __name__ == '__main__': main()
