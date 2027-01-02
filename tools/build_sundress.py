#!/usr/bin/env python3
"""Kaitlyn's sunflower sundress (Dec 29, 2026): python tools/build_sundress.py [map] [battle] [ko] [faces] [doll] [--check DIR]

A whole Wardrobe outfit, fights and all (js/132-sundress.js). Its art, in the art folder's party/Kaitlyn/outfits/sundress/:
  full size/<idle|walk|run>_<dir>.png   her isometric packs, every frame, at the clip's own size (about 500 px cells), cut out by AutoSprite
      -> assets/sprites/kaitlyn_sundress.webp (idle and walk, a row each per direction) and kaitlyn_sundress_run.webp
  battle/<move>.png                     every frame of each move, 768 px cells, eight across (BATTLE: the frames kept) -> battle_sundress.png
  portrait.png, portrait battle.png, knocked out.png, reference south.png -> portrait_sundress.png, portrait_sundress_battle.png,
      ko_kaitlyn_sundress.png, doll_sundress.png
Beside each its parts map and, on the sprites, its mixed pixels, as build_nightbloom.py's, found at full size and only then shrunk (nb_hires.py's
shrink and steadying; the finder, label, is this file's). One thing takes a dye besides her hair, eyes and skin: the violet cloth ('sundress',
a part of its own after Nightbloom's), her shorts under it too. The sunflowers, buttons and sandals keep their own colours, and undyed the
dress is just as AutoSprite drew it. After it: tools/level_rows.py, tools/build_hats.py, tools/build_hands.py. Everything's in js/data/sundress.js."""
import json, os, re, sys
import cv2, numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outline
import nb_hires as X
import build_nightbloom as NB

ROOT, DIRS, FILE_DIR, BB = NB.ROOT, NB.DIRS, NB.FILE_DIR, NB.BB
SPR = os.path.join(ROOT, 'assets', 'sprites')
ART = os.path.join(os.path.dirname(NB.ART), 'sundress')
OUT_JS = os.path.join(ROOT, 'js', 'data', 'sundress.js')
PART = 'sundress'
N = dict(NB.N); N[PART] = len(NB.PARTS) + 1
PLAIN = X.PLAIN
FIG_H, CH, FOOT, MAX_W, IDLE_N = 165, 204, 185, 4096, 28          # (as the Sunday dress's sheets: hair to soles as her everyday ones)
TALL = 485.0                    # how tall she is, px, where her parts are looked for
HD = NB.HD
E2 = lambda a, b: list(range(a, b, 2))
BATTLE = json.load(open(os.path.join(ART, 'battle', 'frames.json'))) if os.path.exists(os.path.join(ART, 'battle', 'frames.json')) else {}


def label(f, N, clear, fight=False):
    """(body, p): her without the line round her, and every pixel of it a part, or PLAIN (its own colour)"""
    her = X.big(~clear, 400); full = f.shape[:2]; ys, xs = np.nonzero(her)
    box = np.s_[max(0, ys.min() - 16):ys.max() + 17, max(0, xs.min() - 16):xs.max() + 17]; f = np.ascontiguousarray(f[box]); her = np.ascontiguousarray(her[box])
    a = X.body_of(f, her, X.line_depth(f, her), True); g = cv2.bilateralFilter(f, 5, 22, 2.2)
    H, S, V = [c.astype(np.int32) for c in cv2.split(cv2.cvtColor(g, cv2.COLOR_BGR2HSV))]
    lab = cv2.cvtColor(g, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] / 2.55; A, B = lab[..., 1] - 128, lab[..., 2] - 128; C = np.hypot(A, B); h = np.degrees(np.arctan2(B, A))
    rows = np.nonzero(a.any(1))[0]; top, tall = rows[0], rows[-1] - rows[0] + 1; Y = np.arange(a.shape[0])[:, None]
    warm = a & (h > 4) & (h < 98)
    violet = a & (C >= 7) & (h > -95) & (h < -8)
    petal = X.big(a & (h > 65) & (h < 98) & (C > 36) & (L > 42), 5); mid = a & (L < 46) & (C < 40) & (h > 25) & X.grow(petal, 7) & ~violet          # (a sunflower: its petals and its brown middle; and her buttons and earrings)
    flower = petal | mid
    brown = a & (h > 47) & (C > 12) & (C < 50) & (L < 62) | a & (h > 60) & (C > 33)                       # (her sandals' leather and cork)
    hair0 = warm & (C >= 34) & (h >= 20) & (h <= 63) & (L < 80) & ~flower & ~(brown & (C < 46))
    core = X.opened(hair0, 3); n, lb, st, _ = X.comps(X.reach(core, hair0)); hair = np.zeros_like(a)
    if n > 1:
        m0 = 1 + int(np.argmax(st[1:, 4])); c0 = C[lb == m0].mean(); hair = lb == m0; near = X.grow(hair, 40)
        for i in range(1, n):
            m = lb == i
            if i != m0 and st[i, 4] >= 40 and C[m].mean() > c0 - 9 and (near & m).any() and h[m].mean() < 53: hair |= m
        thin = X.big(hair0 & ~hair & X.grow(hair, 30), 24); n, lb, st, _ = X.comps(thin)          # (loose locks)
        for i in range(1, n):
            m = lb == i
            if C[m].mean() > 47 and h[m].mean() < 53: hair |= m
    skin = warm & ~hair & ~flower & (C >= 7) & (C < 47) & (L >= 46) & ~((h > 60) & (C > 33)) & ~(brown & (L < 56)); skin = X.big(skin, 34)
    p = np.zeros(a.shape, np.uint8); p[brown & ~hair & ~skin] = PLAIN; p[flower] = PLAIN; p[violet] = N[PART]; p[skin] = N['skin']; p[hair] = N['hair']
    # her eyes: green, by her skin; and their whites
    face = X.grow(skin, 9); eye = a & face & (H >= 34) & (H <= 98) & (S >= 36) & (V >= 44) & ~hair & ~flower
    if not fight: eye &= Y < top + tall * 0.32
    n, lb, st, _ = X.comps(eye); got = np.zeros_like(a)
    for i in range(1, n):
        m = lb == i; ring = X.grow(m, 3) & ~m
        if 5 <= st[i, 4] < 420 and (ring & skin).sum() >= 0.10 * ring.sum(): p[m] = N['eyes']; got |= m
    pale = a & (C < 13) & (L > 52) & ~hair; p[pale & (X.grow(got, 9) | (p == 0))] = PLAIN; p[got] = N['eyes']          # (and her flute's silver)
    # the drawn lines and soft edges: a warm one is the hair's, skin's or plain thing's by it, any other the nearest part's
    todo = a & (p == 0); w = todo & warm & (C >= 9); p = X.nearest(p, w, (p > 0) & (p != N[PART])); p = X.nearest(p, a & (p == 0), p > 0)
    # specks: a crumb of one part in the midst of another is that one's
    for k in (N[PART], N['hair'], N['skin']):
        n, lb, st, _ = X.comps(p == k); little = np.isin(lb, [i for i in range(1, n) if st[i, 4] < 14]); 
        if little.any(): p = X.nearest(p, little, (p > 0) & ~little)
    p[~a] = 0
    A_, P_ = np.zeros(full, bool), np.zeros(full, np.uint8); A_[box] = a; P_[box] = p; return A_, P_


def as_drawn(f, a, p, N): return f.astype(np.float32)


def faded(q, on, top, skin=(146, 172, 224)):
    p = q[..., :3].astype(np.float32); b, g, r = p[..., 0], p[..., 1], p[..., 2]; sp = p.max(2) - p.min(2); warm = on & (r > g) & (g >= b - 1) & (r > 128) & (r < 215); warm[:top] = False
    n, lb, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx((warm & (sp > 17) & (sp < 42) & (r - b > 17)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), connectivity=8); flesh = cv2.dilate((on & (r > 200) & (r - b > 50) & (r - b < 120) & (g > 140)).astype(np.uint8), np.ones((19, 19), np.uint8)) > 0
    dt = cv2.distanceTransform((lb > 0).astype(np.uint8), cv2.DIST_L2, 3); thick = np.zeros(n); np.maximum.at(thick, lb, dt)          # (a gap's a thin sliver; a knee isn't)
    ok = np.zeros(n, bool); ok[1:] = (st[1:, 4] >= 30) & (thick[1:] >= 4.2) & (np.bincount(lb[flesh], minlength=n)[1:] > 3); m = ok[lb]
    if not m.any(): return
    m = (cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=7) > 0) & warm; w = np.clip((72 - sp) / 34, 0, 1) * m; k = np.clip(r / 178, .7, 1.12)[..., None] * np.float32(skin); q[..., :3] = (p * (1 - w[..., None]) + k * w[..., None]).clip(0, 255).astype(np.uint8)


def ungrey(q, least=8):
    """the plain grey AutoSprite leaves in gaps its cut missed (between an arm and her dress, in a closed hand, under the other knee) cleared, with its soft
    edge; her line's darker and her eyes are above it (the user, Jan 1, 2027: slivers of grey by her waist). A warmer grey is skin that lost its colour in
    the cut (a far knee or elbow as she runs): that gets it back"""
    on = q[..., 3] > 60; ys = np.nonzero(on.any(1))[0]
    if not len(ys): return q
    q = q.copy(); faded(q, on, ys[0] + int((ys[-1] - ys[0]) * .2)); p = q[..., :3].astype(np.int16); mx = p.max(2); sp = np.ptp(p, axis=2); g = on & (sp < 24) & (mx > 98) & (mx < 222); g[:ys[0] + int((ys[-1] - ys[0]) * .2)] = False
    n, lb, st, _ = cv2.connectedComponentsWithStats(g.astype(np.uint8), connectivity=8); core = g & (mx > 105) & (sp < 20); ok = np.zeros(n, bool); ok[1:] = (st[1:, 4] >= least) & (np.bincount(lb[core], minlength=n)[1:] >= least * .6); g = ok[lb]
    if not g.any(): return q
    for _ in range(2): g |= cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & on & (sp < 40) & (mx > 84)
    q[g] = 0; return q


def cells_of(path, nx=0):
    """a sheet's frames, cut out as they are (and the grey left in gaps cleared)"""
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im is None: raise SystemExit('missing ' + path)
    W, H = im.shape[1], im.shape[0]; c = W // nx if nx else next(W // q for q in (8, 7, 6, 5) if W % q == 0 and H % (W // q) == 0 and 440 < W // q < 540); out = []
    for i in range(H // c * (W // c)):
        q = im[i // (W // c) * c:(i // (W // c) + 1) * c, i % (W // c) * c:(i % (W // c) + 1) * c]
        if (q[..., 3] > 40).sum() < 400: break
        out.append(ungrey(np.ascontiguousarray(q)))
    return out


def on_grey(q, z=1.0, pad=0):
    """(her on plain grey, what's see-through), z times the size"""
    if pad: q = cv2.copyMakeBorder(q, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    al = q[..., 3:].astype(np.float32) / 255; g = q[..., :3] * al + 134 * (1 - al); al = al[..., 0]
    if z != 1: how = cv2.INTER_AREA if z < 1 else cv2.INTER_CUBIC; g = cv2.resize(g, None, fx=z, fy=z, interpolation=how); al = cv2.resize(al, None, fx=z, fy=z, interpolation=cv2.INTER_AREA if z < 1 else cv2.INTER_LINEAR)
    return np.clip(g, 0, 255).astype(np.uint8), al < 0.35


def measured(path, kind):
    """(for a worker) how many frames make a loop; the ground; how far she reaches; her first frame's top and foot; the cell"""
    cv2.setNumThreads(1); F = cells_of(path); n = len(F); c = F[0].shape[0]; al = [f[..., 3] > 90 for f in F]
    if kind != 'idle' and n >= 50: n = NB.period(F, *{'walk': (18, 46), 'run': (18, 37)}[kind])
    ys = [np.nonzero(m.any(1))[0][[0, -1]] for m in al[:n]]; xs = [np.nonzero(m.any(0))[0][[0, -1]] for m in al[:n]]
    return n, float(np.median([y[1] for y in ys]) if kind == 'idle' else max(y[1] for y in ys)), float(max(np.abs(x - c / 2).max() for x in xs)), int(ys[0][0]), int(ys[0][1]), c


def row(path, pick, last, still, scale, gy, w):
    """(for a worker) a row's picked frames shrunk, once they all agree with each other"""
    cv2.setNumThreads(1); X.ready = as_drawn; F = [on_grey(q) for q in cells_of(path)[:last]]; c = F[0][0].shape[0]; fr = [f for f, _ in F]; lb = [label(f, N, cl) for f, cl in F]
    st = X.steady_still(fr, lb, N)[0] if still else X.steady_move(fr, lb, N)
    return [X.shrink(st[i][0], scale, c / 2, gy, w, CH, FOOT + 1, outline.MAP_T, N, known=st[i][1:]) for i in pick]


def save(file, im, P, B, W=MAX_W):
    q = B[P[..., 0] < 255]; h = max(1, -(-len(q) // W)); M = np.zeros((h * W, 3), np.uint8); M[:len(q)] = q; n = file.rsplit('.', 1)[0]
    cv2.imwrite(os.path.join(SPR, file), im, [cv2.IMWRITE_WEBP_QUALITY, 101] if file.endswith('webp') else [cv2.IMWRITE_PNG_COMPRESSION, 9])
    cv2.imwrite(os.path.join(SPR, n + '_parts.png'), P, [cv2.IMWRITE_PNG_COMPRESSION, 9]); cv2.imwrite(os.path.join(SPR, n + '_mix.png'), M.reshape(h, W, 3), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print(file, im.shape[1], 'x', im.shape[0], '| mixed', len(q), '|', round(os.path.getsize(os.path.join(SPR, file)) / 1e6, 2), 'MB', flush=True)


def pool_of(n):
    from concurrent.futures import ProcessPoolExecutor
    return ProcessPoolExecutor(int(os.environ.get('NB_WORKERS', n)))


def build_map(chk):
    src = lambda k, d: os.path.join(ART, 'full size', '%s_%s.png' % (k, FILE_DIR[d])); pool = pool_of(4)
    todo = {(d, k): pool.submit(measured, src(k, d), k) for d in DIRS for k in ('idle', 'walk', 'run')}; M = {o: r.result() for o, r in todo.items()}
    f0 = M[('down', 'idle')]; scale = (FIG_H - 2 * outline.MAP_T) / (f0[4] - f0[3] + 1 - 2); print('scale', round(scale, 4), {'%s %s' % o: m[0] for o, m in M.items() if o[1] != 'idle'})
    room = lambda ks: int(np.ceil((max(M[o][2] for o in M if o[1] in ks) + 1 + outline.MAP_T / scale) * scale * 2)) + 2
    cw, rw = room(('idle', 'walk')), room(('run',)); cw += cw % 2; rw += rw % 2; steps = {d: max(2, round(M[(d, 'walk')][0] / NB.STEP)) for d in DIRS}
    def sheet(order, w, file):
        pick = [NB.thin(list(range(M[o][0])), min(IDLE_N if o[1] == 'idle' else 999, MAX_W // w)) for o in order]; W = w * max(map(len, pick))
        im = np.zeros((CH * len(order), W, 4), np.uint8); P = np.zeros(im.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros_like(P)
        job = [pool.submit(row, src(o[1], o[0]), pk, M[o][0], o[1] == 'idle', scale, M[o][1] + 1, w) for o, pk in zip(order, pick)]
        for i, r in enumerate(job):
            for j, (out, pa, bcol, pb, m) in enumerate(r.result()): s = np.s_[i * CH:(i + 1) * CH, j * w:(j + 1) * w]; im[s] = out; P[s] = np.dstack([m, pb, pa]); B[s] = bcol
        save(file, im, P, B); return [len(r) for r in pick]
    order = [(d, k) for d in DIRS for k in ('idle', 'walk')]; n1 = sheet(order, cw, 'kaitlyn_sundress.webp'); n2 = sheet([(d, 'run') for d in DIRS], rw, 'kaitlyn_sundress_run.webp'); pool.shutdown()
    m = lambda f, w, rows: {'img': 'assets/sprites/' + f, 'cw': w, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': rows}
    return {'map': m('kaitlyn_sundress.webp', cw, [dict({'dir': d, 'anim': k, 'n': n1[i]}, **({'steps': steps[d]} if k == 'walk' else {})) for i, (d, k) in enumerate(order)]),
            'run': m('kaitlyn_sundress_run.webp', rw, [{'dir': d, 'n': n2[i]} for i, d in enumerate(DIRS)])}


BP = 20
def battle_row(path, keep, still, k0, feet_y, mid_x, CW, CHh):
    """(for a worker) one of her moves: every frame kept, trimmed, with where it goes from her cell's bottom middle"""
    cv2.setNumThreads(1); X.ready = as_drawn; F = cells_of(path, 8); m = F[0][..., 3] > 90; ys = np.nonzero(m.any(1))[0]; xs = np.nonzero(m.any(0))[0]; z = TALL / (ys[-1] - ys[0] + 1)
    k = k0 / (ys[-1] - ys[0] + 1); cx, gy = (xs[0] + xs[-1] + 1) / 2, ys[-1] + 1; F = [F[i] for i in keep]; G = [on_grey(q, z, BP) for q in F]; del F
    fr = [g for g, _ in G]; lb = [label(g, N, c, True) for g, c in G]; st = X.steady_still(fr, lb, N)[0] if still else X.steady_move(fr, lb, N, False); pad = 270; w, h = CW + 2 * pad, CHh + 2 * pad; out = []
    for f, a, p in st:
        o, pa, bcol, pb, mx = X.shrink(f, k / z, (cx + BP) * z - (mid_x - CW / 2) / (k / z), (gy + BP) * z, w, h, round(feet_y) + pad, outline.BATTLE_T * HD, N, known=(a, p))
        ys, xs = np.nonzero(o[..., 3]); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; out.append((o[s], np.dstack([mx, pb, pa])[s], bcol[s], int(xs.min()) - pad - CW // 2, int(ys.min()) - pad - CHh))
    return out


def build_battle(chk):
    pm = json.loads(re.search(r'const POSE_META=(\{.*?\});', open(os.path.join(ROOT, 'js', 'assets.js'), encoding='utf-8').read()).group(1))
    pose = cv2.imread(os.path.join(SPR, 'pose.png'), cv2.IMREAD_UNCHANGED)[:pm['ch'], :pm['cw']]; px0, py0, px1, py1 = BB.stance_box(pose); CW, CHh = BB.CW, BB.CH
    feet_y = (CHh + (py1 - pm['ch'])) * HD; mid_x = (CW / 2 + ((px0 + px1) / 2 - pm['cw'] / 2)) * HD; CW, CHh = round(CW * HD / 2) * 2, round(CHh * HD); pool = pool_of(3)
    job = [(n, pool.submit(battle_row, os.path.join(ART, 'battle', n + '.png'), keep, n == 'stance', (py1 - py0) * HD * SIZE, feet_y, mid_x, CW, CHh)) for n, keep in BATTLE.items()]
    rows = [(n, j.result()) for n, j in job]; pool.shutdown(); place, x, y, shelf = [], 0, 0, 0
    for _, fr in rows:
        for t, *_ in fr:
            h, w = t.shape[:2]
            if x + w > BB.SHEET_W: x, y, shelf = 0, y + shelf + 1, 0
            place.append((x, y)); x += w + 1; shelf = max(shelf, h)
    sheet = np.zeros((y + shelf, BB.SHEET_W, 4), np.uint8); P = np.zeros(sheet.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros_like(P); meta = {'cw': CW, 'ch': CHh, 'hd': HD, 'rows': []}; j = 0
    for name, fr in rows:
        F = []
        for t, P_, B_, ox, oy in fr: qx, qy = place[j]; j += 1; s = np.s_[qy:qy + t.shape[0], qx:qx + t.shape[1]]; sheet[s] = t; P[s] = P_; B[s] = B_; F.append([qx, qy, t.shape[1], t.shape[0], ox, oy])
        meta['rows'].append({'name': name, 'n': len(F), 'f': F})
    save('battle_sundress.png', sheet, P, B, BB.SHEET_W); print(', '.join('%s %d' % (r['name'], r['n']) for r in meta['rows'])); return {'battle': meta}


SIZE = 1.0
def build_ko(chk):
    """lying knocked out: as big as her everyday one (by its area)"""
    import build_ko as K
    pose = K.read(os.path.join(SPR, 'pose.png')); st = pose[:, :pose.shape[1] // 2]; want = (st[..., 3] > 128).sum() * 0.85 * 1.02
    c = off_grey(cv2.imread(os.path.join(ART, 'knocked out.png')), True); ys, xs = np.nonzero(c[..., 3] > 90); c = np.ascontiguousarray(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); X.ready = as_drawn
    have = (c[..., 3] > 128).sum(); k = (want / have) ** 0.5; g, cl = on_grey(c, 1, BP); a, p = label(g, N, cl, True); w, h = int(c.shape[1] * k) + 10, int(c.shape[0] * k) + 10
    o, pa, b, pb, m = X.shrink(g, k, BP + c.shape[1] / 2, BP + c.shape[0], w, h, h - 4, outline.BATTLE_T, N, known=(a, p)); P = np.dstack([m, pb, pa]); save('ko_kaitlyn_sundress.png', o, P, b, w)
    return {'ko': {'r': [0, 0, w, h, 74], 'ax': w // 2, 'ay': round(h * 0.7)}}


def off_grey(im, lying=False):
    """a picture on plain grey cut out; lying: and the soft shadow under her taken away"""
    import build_dress_coat as DC
    o = DC.cut_grey(im)
    if lying:
        q = im.astype(np.int32); bg = np.median(np.concatenate([q[0], q[:, 0]]), 0); d = q - bg; grey = (np.ptp(q, axis=2) < 16) & (d.mean(2) < 14) & (q.max(2) > 58); n, lb, st, _ = X.comps(X.opened(grey, 1), 4); out = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 60]); m = X.grow(out, 2) & (np.ptp(q, axis=2) < 26) & (q.max(2) > 40); o[m] = 0
        o[~X.big(o[..., 3] > 90, 900)] = 0
    return o


def face_parts(im):
    """a portrait's or the doll's head's parts: the dress's build's, and the violet"""
    import build_dress_coat as DC
    p, bl = DC.find_face(im); q = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32) - (0, 128, 128); C = np.hypot(q[..., 1], q[..., 2]); h = np.degrees(np.arctan2(q[..., 2], q[..., 1])); a = im[..., 3] > 40
    v = a & (C >= 7) & (h > -95) & (h < -8) & ~np.isin(p, [N['eyes'], N['hair'], N['skin']]); v = X.big(v, 30); gold = a & (h > 60) & (h < 98) & (C > 32) & ~np.isin(p, [N['skin'], N['hair']])
    p[v] = N[PART]; dark = a & (p == 0) & ~gold & X.grow(v, 5) & ~X.grow(gold, 3); p[dark] = N[PART]; return p, bl


def build_faces(chk):
    import build_doll as D
    out = {}; x, y, w, h = NB.PT_BOX
    for key, src, file in (('ptsundress', 'portrait.png', 'portrait_sundress.png'), ('ptsundressbattle', 'portrait battle.png', 'portrait_sundress_battle.png')):
        if not os.path.exists(os.path.join(ART, src)): continue
        im = off_grey(cv2.imread(os.path.join(ART, src)))[y:y + h, x:x + w].astype(np.float32); im[..., :3] *= im[..., 3:] / 255; im = cv2.resize(im, (D.PT_W, D.PT_H), interpolation=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:], 1) / 255; im = np.clip(im, 0, 255).round().astype(np.uint8)
        p, bl = face_parts(im); cv2.imwrite(os.path.join(SPR, file), im); cv2.imwrite(os.path.join(SPR, file[:-4] + '_parts.png'), np.dstack([bl, np.zeros_like(p), p])); out[key] = file; print(file)
    return {'faces': out}


def build_doll(chk):
    import build_people as BP_, build_doll as D
    im = D.trim(BP_.plain_cut(cv2.imread(os.path.join(ART, 'reference south.png'), cv2.IMREAD_UNCHANGED))); h, w = im.shape[:2]; k = TALL / h; g, cl = on_grey(im, 1, BP)
    z = 485.0 / h; gs = cv2.resize(g, None, fx=z, fy=z, interpolation=cv2.INTER_AREA); cs = cv2.resize(cl.astype(np.uint8), (gs.shape[1], gs.shape[0]), interpolation=cv2.INTER_NEAREST) > 0; a, p = label(gs, N, cs)
    p = cv2.resize(X.nearest(p, p == 0, p > 0), (g.shape[1], g.shape[0]), interpolation=cv2.INTER_NEAREST)[BP:-BP, BP:-BP]; p[p == PLAIN] = 0; p[im[..., 3] < 40] = 0
    q, bl = face_parts(im); own = np.isin(p, [N[PART], N['hair'], N['skin']]); Y = np.arange(h)[:, None]          # (found small, then each edge settled at full size by its own colour)
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32) - (0, 128, 128); C = np.hypot(lab[..., 1], lab[..., 2]); an = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])); v = (C >= 7) & (an > -95) & (an < -8); gold = (an > 60) & (an < 98) & (C > 32) & (lab[..., 0] > 90)
    p[v & (im[..., 3] > 40)] = N[PART]; p[gold & (p == N[PART])] = 0; hh = int(h * .27); head = q[:hh]; m = np.isin(head, [N['eyes'], N['freckles'], N['lips'], N['blush'], N['hair']]); p[:hh][m] = head[m]; b = np.zeros_like(p); b[:hh] = np.where(head == N['freckles'], bl[:hh], 0)
    p[(Y >= hh) & (p == N['eyes'])] = 0; cv2.imwrite(os.path.join(SPR, 'doll_sundress.png'), im); cv2.imwrite(os.path.join(SPR, 'doll_sundress_parts.png'), np.dstack([b, np.zeros_like(p), p])); print('doll_sundress.png', w, 'x', h); return {'doll': {'w': w, 'h': h}}


LOUD = {'skin': (150, 190, 255), 'hair': (0, 100, 255), 'eyes': (0, 255, 0), PART: (255, 200, 0), 'freckles': (0, 0, 120), 'lips': (120, 120, 255), 'blush': (200, 160, 255)}
def main():
    argv = sys.argv[1:]; chk = argv[argv.index('--check') + 1] if '--check' in argv else None; want = [a for a in argv if not a.startswith('-') and a != chk] or ['map', 'battle', 'ko', 'faces', 'doll']; data = {}
    if os.path.exists(OUT_JS): m = re.search(r'^const SD_ART=(.*);$', open(OUT_JS, encoding='utf-8').read(), re.M); data = json.loads(m.group(1)) if m else {}
    for k, fn in (('map', build_map), ('battle', build_battle), ('ko', build_ko), ('faces', build_faces), ('doll', build_doll)):
        if k in want: data.update(fn(chk))
    F = {'sundress': 'kaitlyn_sundress', 'sundressrun': 'kaitlyn_sundress_run', 'batlsundress': 'battle_sundress', 'kosundress': 'ko_kaitlyn_sundress', 'ptsundress': 'portrait_sundress', 'ptsundressbattle': 'portrait_sundress_battle'}
    has = lambda e: {k: f + e for k, f in F.items() if os.path.exists(os.path.join(SPR, f + e))}; J = lambda o: json.dumps(o, default=int, separators=(',', ':'))
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write("/* made by tools/build_sundress.py: Kaitlyn in her sunflower sundress (js/132-sundress.js): her map sheets, fights, knocked out, faces and doll, their\n   parts maps (STYLE_SETS), mixed pixels (NB_MIX) and the part of its own the cloth is (after Nightbloom's in STYLE_PARTS) */\n")
        fh.write("const SD_ART=%s;\nif(typeof STYLE_PARTS!=='undefined'&&typeof NB_MIX!=='undefined'){ if(!STYLE_PARTS.includes('%s')) STYLE_PARTS.push('%s'); Object.assign(STYLE_SETS,%s); Object.assign(NB_MIX,%s); }\n" % (J(data), PART, PART, J(has('_parts.png')), J(has('_mix.png'))))
    print('wrote', OUT_JS)
    if 'map' in want: import steady_eyes; steady_eyes.steady('sundress'); import hair_specks; hair_specks.run()


if __name__ == '__main__': main()
