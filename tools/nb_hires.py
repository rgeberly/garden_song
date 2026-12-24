"""Kaitlyn's Nightbloom sheets for the map, their parts found at the size AutoSprite drew them (Dec 22, 2026; build_nightbloom.py map).

The first way found the parts after a frame was shrunk to the game's size, where the trim is a pixel wide and every edge a mix of two
key colours: each frame guessed differently, so her colours jumped about as she walked. Here a frame is read at its video's own size
(the art folder's outfits/nightbloom/full size/<kind>_<dir>.png: 502 px cells on AutoSprite's grey, re-cut from the same videos for
nothing), every pixel of her given a part (label), and only then shrunk (shrink): each small pixel keeps the two things most of it is,
A and B, each one's own colour unmixed, and how much of it is A. The game paints both and mixes them again (36-style.js, STYLE_MIX),
so an edge is as smooth in any dye as in the drawing.
Her outline: whatever dark line the drawing has round her is taken off (some of the videos have a thick one) and an even one is drawn
at full size, so it's soft-edged and the same all round, whatever the frame."""
import cv2, numpy as np

CELL, RIM = 502, 4             # a frame's size, and the black line AutoSprite leaves round its cell
E = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
u8 = lambda m: m.astype(np.uint8)
grow = lambda m, r: cv2.dilate(u8(m), E(r)) > 0
shr = lambda m, r: cv2.erode(u8(m), E(r)) > 0
opened = lambda m, r: cv2.morphologyEx(u8(m), cv2.MORPH_OPEN, E(r)) > 0


def comps(m, conn=8): return cv2.connectedComponentsWithStats(u8(m), connectivity=conn)


def big(m, least):
    n, lab, st, _ = comps(m); return np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least])


def reach(core, m):
    """what of m is joined to core"""
    n, lab, _, _ = comps(m); return np.isin(lab, [i for i in np.unique(lab[core & m]) if i])


def nearest(p, todo, src):
    """p's pixels in todo given the nearest one's in src"""
    if not todo.any() or not src.any(): return p
    _, idx = cv2.distanceTransformWithLabels(u8(~src), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(src); t = np.zeros(idx.max() + 1, p.dtype); t[idx[ys, xs]] = p[ys, xs]; p = p.copy(); p[todo] = t[idx][todo]; return p


def frames(path):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im is None: raise SystemExit('missing ' + path)
    n = im.shape[1] // CELL; out = []
    for i in range(im.shape[0] // CELL * n):
        f = im[i // n * CELL:i // n * CELL + CELL, i % n * CELL:i % n * CELL + CELL]
        if f[..., 3].max() == 0 or f[..., :3].max() == 0: break
        out.append(np.ascontiguousarray(f[..., :3]))
    return out


def figure(f, clear=None):
    """her in a frame: (all of her, line and all; how deep the dark line round her is). clear: what AutoSprite's own cut left see-through (a fight's
    frames): the gaps between a lock of her hair and her neck are too small to tell by their grey"""
    h, w = f.shape[:2]; px = f.astype(np.int32); r = RIM
    band = np.concatenate([px[r:r + 10, r:-r].reshape(-1, 3), px[-r - 10:-r, r:-r].reshape(-1, 3)]); bg = np.median(band, axis=0)
    grey = (np.abs(px - bg).max(2) < 26) & (np.ptp(px, axis=2) < 22); grey[:r] = grey[-r:] = True; grey[:, :r] = grey[:, -r:] = True
    n, lab, st, _ = comps(grey, 4); edge = set(np.unique(np.concatenate([lab[r], lab[-r - 1], lab[:, r], lab[:, -r - 1]]))) - {0}
    # (the ground seen through a gap between her arm and her, or her legs: flat grey, not the shine of an earring)
    hs = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); red = grow(opened((hs[..., 0] > 3) & (hs[..., 0] < 16) & (hs[..., 1] > 130), 2), 7)          # (by her hair, where a lock leaves only a sliver by her neck, a smaller one: Dec 22)
    def gap(i): m = lab == i; return np.abs(px[m].mean(0) - bg).max() < 9 and (st[i, 4] >= 60 or bool(red[m].mean() > 0.8))
    out = np.isin(lab, [i for i in range(1, n) if i in edge or (st[i, 4] >= 24 and gap(i))])
    # (and a gap whose ground is in her shadow or smeared with her colours: dull, about as light, and wider than anything grey of hers;
    # her fingertips are nearly as dull, so by her pink gloves only a big one)
    V = px.max(2); g2 = cv2.morphologyEx(u8((np.ptp(px, axis=2) < 20) & (V > bg.max() - 62) & (V < bg.max() + 30) & ~out), cv2.MORPH_OPEN, E(2)) > 0
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); glove = grow(opened((hsv[..., 0] > 147) & (hsv[..., 0] < 174) & (hsv[..., 1] > 130) & (hsv[..., 2] > 90), 2), 12)
    n, lab, st, _ = comps(g2)
    for i in range(1, n):
        m = lab == i
        if st[i, 4] >= (260 if (m & glove).any() else 45): out |= grow(m, 2) & (np.ptp(px, axis=2) < 30) & (V > 60)
    if clear is not None: out |= big(clear, 24)
    return big(~out, 900), bg


def line_depth(f, her):
    """how thick the drawn line round her is in this frame: from her edge in, how far it's black, as most of her edge has it"""
    V = f.max(2); d = cv2.distanceTransform(u8(her), cv2.DIST_L2, 5); m = her & (V < 60); prof = [m[(d > k) & (d <= k + 1)].mean() for k in range(20)]
    k = 1
    while k < 19 and prof[k] > 0.5: k += 1
    return k


def body_of(f, her, depth):
    """her without the line round her"""
    V = f.max(2).astype(np.int32); S = V - f.min(2); d = cv2.distanceTransform(u8(her), cv2.DIST_L2, 5)
    dark = her & (V < 74) & (S < 60) & (d <= depth + 2.5)
    # (the line: dark and reached from outside through dark, so her hair's and dress's own folds by it stay)
    seed = her & (d <= 1.6); line = reach(seed & dark, dark | seed)
    line |= seed
    # (where a thick line closes over a gap, between her legs or under her arm, it's black all through: not her)
    line |= grow(opened(her & (V < 46) & (S < 40), 4), 2) & (V < 74)
    b = big(her & ~line, 240)              # (and no crumbs of colour adrift in the line)
    return cv2.GaussianBlur(b.astype(np.float32), (0, 0), 1.3) > 0.5


def cut(f):
    """a frame with everything but her body see-through"""
    her = figure(f)[0]; return np.dstack([f, u8(body_of(f, her, line_depth(f, her))) * 255])


def label(f, N, flute=False, fight=False, clear=None):
    """(fight: she may be kicking, upside down or turned about, so nothing goes by how high on her it is; and the embroidery, too small there
    to tell petal from leaf, is all one part)
    (body, p): her without her outline, and every pixel of it a part (N: name -> number; LEAF for the embroidery's leaves)"""
    her, bg = figure(f, clear); ys, xs = np.nonzero(her); full = f.shape[:2]      # (worked on only round her: three times quicker)
    box = np.s_[max(0, ys.min() - 16):ys.max() + 17, max(0, xs.min() - 16):xs.max() + 17]; f = np.ascontiguousarray(f[box]); her = np.ascontiguousarray(her[box])
    depth = line_depth(f, her); a = body_of(f, her, depth)
    g = cv2.bilateralFilter(f, 5, 22, 2.2)
    H, S, V = [c.astype(np.int32) for c in cv2.split(cv2.cvtColor(g, cv2.COLOR_BGR2HSV))]
    lab = cv2.cvtColor(g, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] / 2.55; A, B = lab[..., 1] - 128, lab[..., 2] - 128; C = np.hypot(A, B); h = np.degrees(np.arctan2(B, A))
    p = np.zeros(a.shape, np.uint8); feet = np.nonzero(a.any(1))[0]; top, bot = feet[0], feet[-1]; tall = bot - top + 1; Y = np.arange(a.shape[0])[:, None]
    hue = lambda lo, hi, s=90, v=60: a & (H >= lo) & (H <= hi) & (S >= s) & (V >= v)
    yellow = hue(19, 33, 110, 70); lime = hue(34, 52, 120, 70); cyan = hue(84, 102, 90, 60); blue = hue(103, 124, 110, 60); pink = hue(148, 173, 120, 80); purple = hue(122, 147, 45, 45)
    core = opened(blue, 4) & (fight | (Y > top + tall * 0.35))
    if fight: core = big(core, 160)
    boots = reach(core, blue) & grow(core, 6)            # (not the trim's deep blue where it runs into a boot's)
    head = np.broadcast_to(Y < top + tall * 0.13, a.shape); hair_ = a & (C >= 34) & (h >= 26) & (h <= 62) & ~yellow & (L < 78)
    if fight: n, lb, st, _ = comps(opened(hair_, 4)); head = grow(lb == 1 + int(np.argmax(st[1:, 4])), 11) & ~grow(boots, 5) & ~grow(big(opened(pink & (S > 165) & (V > 120), 3), 90), 7) & ~grow(big(yellow, 60), 3) if n > 1 else np.zeros(a.shape, bool)
    sash = (cyan | (blue & ~boots) | (hue(74, 114, 80, 42) & grow(big(cyan, 24), 3))) & ~boots       # (its dark edges only beside its own bright cyan: black has a hue too)
    stock = reach(opened(lime, 4), lime); gloves = reach(opened(pink, 2), pink)
    hair0 = a & (C >= 34) & (h >= 26) & (h <= 62) & ~yellow & (L < 78)
    skin0 = a & (h > 8) & (h < 80) & (C >= 7) & (C < 42) & (L >= 60) & ~yellow
    hair = reach(opened(hair0, 4), hair0); hair = big(hair, 150)
    if fight and hair.any():          # (her arm in shadow is nearly as red: a patch apart from her hair stays hair only if it's as strong a red)
        n, lb, st, _ = comps(hair); m0 = 1 + int(np.argmax(st[1:, 4])); c0, b0 = C[lb == m0].mean(), B[lb == m0].mean()
        for i in range(1, n):
            if i != m0 and (C[lb == i].mean() < c0 - 7 or st[i, 4] < 260 and not (grow(lb == i, 7) & (lb == m0)).any()): hair[lb == i] = False
        thin_ = big(opened(hair0 & ~hair & grow(hair, 34), 1), 80); n, lb, st, _ = comps(thin_)          # (loose locks, too thin for the finder above)
        for i in range(1, n):
            if cv2.distanceTransform(u8(lb == i), cv2.DIST_L2, 3).max() >= 2.8: hair |= grow(lb == i, 1) & hair0
        skin0 = skin0 | (a & hair0 & ~hair)
    skin = big(skin0 & ~hair, 40)
    dress = big(yellow, 60)
    # the embroidery: its petals a dull purple, some of it near red, on the dress; their yellow hearts; and the dark leaves about them
    cloth = cv2.morphologyEx(u8(dress), cv2.MORPH_CLOSE, E(13)) > 0
    petal = a & cloth & (H >= 126) & (H <= 177) & (S >= 36) & (S <= 150) & (V >= 50) & (V <= 178) & ~grow(gloves, 5) & ~grow(boots, 4) & ~grow(skin, 2)
    petal |= purple & cloth & ~grow(gloves, 5) & ~grow(boots, 4) & ~grow(skin, 2)
    petal = big(petal, 6); n, lb, st, _ = comps(grow(petal, 5)); some = np.bincount(lb[petal], minlength=n)
    petal &= np.isin(lb, [i for i in range(1, n) if some[i] >= 70])          # (a cluster of them; a speck by itself is a mixed edge)
    zone = cv2.morphologyEx(u8(petal), cv2.MORPH_CLOSE, E(5)) > 0
    fl = petal | (zone & a & (V >= 60) & ~sash & ~hair)
    leaf = a & ~fl & ~sash & ~hair & (V < 112) & ((C < 40) | (V < 70)) & grow(zone, 13); leaf = reach(leaf & grow(zone, 6), leaf)
    leaf = big(leaf, 8) & ~stock & ~boots & ~grow(gloves, 3)
    if fight:
        dk = a & cloth & ~yellow & (V < 135) & (S < 175) & ~sash & ~hair & ~boots & ~stock & ~grow(gloves, 4) & ~grow(skin, 3); th = cv2.GaussianBlur(dk.astype(np.float32), (0, 0), 5) > 0.3
        n, lb, st, _ = comps(th); some = np.bincount(lb[dk], minlength=n); th = np.isin(lb, [i for i in range(1, n) if some[i] >= 230 and min(st[i, 2], st[i, 3]) >= 17]); fl = grow(th, 2) & a & (dk | ~yellow) & ~sash & ~hair & ~skin; leaf = np.zeros_like(fl)
    soft = lambda m: cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5) > 0.42       # (their shapes smoothed: a leaf's points came and went)
    fl = soft(fl) & a & ~sash & ~hair & ~skin; leaf = soft(leaf) & a & ~fl & ~sash & ~hair & ~skin & ~stock & ~boots
    # (and the clip in her hair: whatever up there is no colour of hers)
    clip = a & head & (((H >= 74) & (H <= 176) & (S >= 40)) | (V < 70) & (C < 20)) & ~grow(skin, 2)
    if fight: clip &= ~boots & ~((H > 147) & (S > 165) & (V > 120))
    if fight:          # (the whole of it: its black petals stand out past her hair)
        far = a & grow(head, 13) & ~hair & ~skin & ~boots & ~gloves & ~yellow & ~(lime) & ((V < 78) | ((H >= 74) & (H <= 176) & (S >= 40) & (V < 190))); clip = big(clip, 40); clip = reach(clip, clip | far) if clip.any() else clip
        clip = cv2.morphologyEx(u8(clip), cv2.MORPH_CLOSE, E(4)) > 0; clip &= a & ~skin & ~grow(skin, 3)
        n, lb, st, _ = comps(clip); m = max(range(1, n), key=lambda i: st[i, 4]) if n > 1 else 0; clip = (lb == m) & (m > 0) & (st[m, 4] >= 60)
    clip = big(clip, 12); fl |= clip & (V >= 60); leaf |= clip & (V < 60); hair &= ~clip; sash &= ~(clip if fight else head); gloves &= ~(clip if fight else head)
    dress &= ~fl & ~leaf
    # her fingers past her gloves, drawn nearly grey
    skin |= big(a & (L >= 45) & (C < 30) & ~sash & ~boots & ~dress & ~stock & ~gloves & ~hair & grow(gloves, 16), 10)
    for k, m in (('skin', skin), ('hair', hair), ('dress', dress), ('stockings', stock), ('nbboots', boots), ('gloves', gloves), ('sash', sash)): p[m] = N[k]
    p[leaf] = LEAF; p[fl] = N['flower']
    # her eyes: green in her face
    face = her & (grow(hair, 34) if fight else Y < top + tall * 0.3); eye = a & face & (H >= 38) & (H <= 98) & (S >= 40) & (V >= 50) & ~sash & ~hair & grow(skin, 4)
    n, lb, st, cen = comps(eye)
    for i in range(1, n):
        ring = grow(lb == i, 3) & (lb != i)
        if st[i, 4] >= 6 and (ring & skin).sum() >= 0.12 * ring.sum() and not (ring & (p == N['dress'])).any(): p[lb == i] = N['eyes']
    # (a pupil caught as the trim's teal is an eye too; a lock of hair gone pink in shadow is no glove)
    n, lb, st, _ = comps((p == N['sash']) & face)
    for i in range(1, n):
        r = grow(lb == i, 3) & (lb != i)
        if st[i, 4] < 90 and (r & ((p == N['skin']) | (p == N['eyes']))).sum() >= 0.4 * r.sum(): p[lb == i] = N['eyes']
    n, lb, st, _ = comps(p == N['gloves']); most = st[1:, 4].max() if n > 1 else 0
    for i in range(1, n):
        if st[i, 4] < 0.3 * most and not (fight and st[i, 4] > 110) and (grow(lb == i, 4) & (p == N['hair'])).any(): p[lb == i] = N['hair']
    if flute:          # (her silver flute: grey, and along the line of the longest grey thing about her: its own colour, no part)
        q = her & (C < 17) & (L > 22) & ~fl & ~leaf & ~boots; n, lb, st, _ = comps(opened(q, 1)); long_ = [i for i in range(1, n) if np.hypot(st[i, 2], st[i, 3]) >= 45 and st[i, 4] < 0.55 * st[i, 2] * st[i, 3] + 700]
        if long_:
            i = max(long_, key=lambda i: np.hypot(st[i, 2], st[i, 3])); yy_, xx_ = np.nonzero(lb == i); vx, vy, x0, y0 = [float(v) for v in np.ravel(cv2.fitLine(np.column_stack([xx_, yy_]).astype(np.float32), cv2.DIST_HUBER, 0, .01, .01))]
            gy_, gx_ = np.mgrid[:a.shape[0], :a.shape[1]]; off = np.abs((gx_ - x0) * vy - (gy_ - y0) * vx); half = np.percentile(off[lb == i], 90) + 2.5
            bar = q & (off <= half); bar = cv2.morphologyEx(u8(bar), cv2.MORPH_CLOSE, E(2)) > 0; bar = big(bar & her & (off <= half) & (C < 24), 14); a = a | bar; p[bar] = PLAIN
    p[~a] = 0
    # (in a fight, what's drawn in her face, her lashes, brows, mouth and the whites of her eyes, keeps its own colour: given to the
    # nearest part, half of it was her hair's, and showed as red bits round her eyes: Dec 22)
    if fight:
        sk = p == N['skin']; fz = grow(p == N['hair'], 40) & sk; fz = cv2.morphologyEx(u8(big(fz, 120)), cv2.MORPH_CLOSE, E(15)) > 0
        thin = (p == N['hair']) & ~opened(p == N['hair'], 3) & fz & (C < 44); n, lb, st, _ = comps(thin)
        for i in range(1, n):          # (a loose lock by her cheek is long: hers)
            if st[i, 3] < 30 and st[i, 4] < 170: p[lb == i] = 0
        q = a & fz & (p == 0); q &= ~grow(~her, 3); p[q] = PLAIN; a = a | (q & her)
    # everything else (her drawn lines, folds, soft edges): the nearest part's, never a leaf's or an eye's
    src = (p > 0) & (p != LEAF) & (p != PLAIN) & (p != N['eyes']) & (p != N['flower'])
    p = nearest(p, a & (p == 0), src)
    # (teal where a stocking's lime meets a boot's blue is neither's trim)
    m = p == N['sash']; n, lb, st, _ = comps(m)
    for i in range(1, n):
        r = grow(lb == i, 3) & (lb != i) & a
        if st[i, 4] < 260 and r.any() and ((p[r] == N['nbboots']) | (p[r] == N['stockings'])).mean() > 0.8 and (p[r] == N['nbboots']).any() and (p[r] == N['stockings']).any(): p = nearest(p, lb == i, r)
    # specks: a little island of one part in another is the other's
    for k in ('dress', 'sash', 'stockings', 'nbboots', 'gloves', 'hair', 'skin'):
        m = p == N[k]; n, lb, st, _ = comps(m, 4); least = {'skin': 14, 'hair': 60, 'dress': 30, 'sash': 16, 'gloves': 60, 'nbboots': 200, 'stockings': 60}[k]
        small = np.isin(lb, [i for i in range(1, n) if st[i, 4] < least])
        if small.any(): p = nearest(p, small, a & ~small & (p > 0) & (p != LEAF) & (p != PLAIN) & (p != N['eyes']) & (p != N['flower']))
    A_, P_ = np.zeros(full, bool), np.zeros(full, np.uint8); A_[box] = a; P_[box] = p
    return A_, P_


def measure(path, lo_hi, period):
    """(for a worker) a row's frames measured: how many make a loop, the ground she stands on, how far she reaches from the middle, and her
    first frame's top and foot"""
    cv2.setNumThreads(1); al = [cut(f) for f in frames(path)]; n = period(al, *lo_hi) if lo_hi else len(al); al = al[:n]
    ys = [np.nonzero((f[..., 3] > 0).any(1))[0][[0, -1]] for f in al]; xs = [np.nonzero((f[..., 3] > 0).any(0))[0][[0, -1]] for f in al]
    return n, float(np.median([y[1] for y in ys])), float(max(np.abs(x - CELL / 2).max() for x in xs)), int(ys[0][0]), int(ys[0][1])


def battle(cell, z, how):
    """(for a worker) one of a fight's frames (AutoSprite's cut, 512 px), made as big as the map's full-size ones and shrunk, trimmed:
    (A, parts map, B's colours, where it begins in the canvas)"""
    cv2.setNumThreads(1); q = cell.astype(np.float32); al = q[..., 3:] / 255; g = (q[..., :3] * al + 134 * (1 - al)).astype(np.uint8)
    g = cv2.copyMakeBorder(g, BP, BP, BP, BP, cv2.BORDER_CONSTANT, value=(134, 134, 134)); g = cv2.resize(g, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC)
    clear = cv2.resize(cv2.copyMakeBorder(cell[..., 3], BP, BP, BP, BP, cv2.BORDER_CONSTANT, value=0), None, fx=z, fy=z, interpolation=cv2.INTER_LINEAR) < 70
    g = neck(g, clear); out, pa, bcol, pb, m = shrink(g, clear=clear, **how); ys, xs = np.nonzero(out[..., 3]); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return out[s], np.dstack([m, pb, pa])[s], bcol[s], int(xs.min()), int(ys.min())


BP = 30


def neck(g, clear):
    """her neck in the shadow of her chin and hair, which the video drew a cold grey or tinged with her dress: given her skin's own shade"""
    lab = cv2.cvtColor(cv2.bilateralFilter(g, 5, 22, 2.2), cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] / 2.55; A, B = lab[..., 1] - 128, lab[..., 2] - 128; C = np.hypot(A, B); h = np.degrees(np.arctan2(B, A))
    hair = big(opened((C >= 38) & (h >= 28) & (h <= 60) & (L < 78) & ~clear, 4), 600); skin = (h > 8) & (h < 80) & (C >= 7) & (C < 42) & (L >= 62) & ~clear & grow(hair, 45); skin = big(skin, 60)
    if not hair.any() or not skin.any(): return g
    near = ~clear & ~grow(clear, 2) & grow(hair, 26) & grow(skin, 9) & ~skin & (L > 44) & (L < 84) & (C < 17)
    near = opened(near, 2); n, lb, st, cen = comps(near); fy = np.nonzero(skin.any(1))[0]; ys, xs = np.nonzero(skin); mid = np.median(ys); do = np.zeros_like(near)
    for i in range(1, n):          # (not the whites of her eyes: they're up among her face, small and bright)
        r = grow(lb == i, 3) & (lb != i)
        if st[i, 4] >= 40 and (r & (skin | hair)).mean() > 0 and cen[i][1] > mid + 6 and L[lb == i].mean() < 80: do |= grow(lb == i, 2) & ~clear & (C < 24) & (L > 40)
    if not do.any(): return g
    out = cv2.cvtColor(g, cv2.COLOR_BGR2LAB).astype(np.float32); a0, b0, l0 = [np.median(lab[..., k][skin]) for k in (1, 2, 0)]
    w = cv2.GaussianBlur(do.astype(np.float32), (0, 0), 1.2); w = np.where(do, np.maximum(w, .75), w * ~clear)
    out[..., 1] += (a0 + 4 - out[..., 1]) * w; out[..., 2] += (b0 + 4 - out[..., 2]) * w; out[..., 0] += (np.minimum(out[..., 0] * 1.04, l0 * 0.88) - out[..., 0]) * w
    return cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


def row(path, pick, *how):
    """(for a worker) a row's picked frames shrunk"""
    cv2.setNumThreads(1); fr = frames(path); return [shrink(fr[i], *how) for i in pick]


LEAF, PLAIN = 200, 201         # her embroidery's leaves; what keeps its own colour (her flute)
FLOWER_AB, FLOWER_L = (22, -30), 46      # the embroidery's own purple (Lab), evened out, and how light it is on average
LEAF_LAB = (27, -9, 9)                  # its leaves: one quiet green
LINE_RGB = 10                            # her outline, near black


def ready(f, a, p, N):
    """a frame's colours made ready to shrink: BGR floats, the key parts as greys, the embroidery one purple"""
    lab = cv2.cvtColor(f, cv2.COLOR_BGR2LAB).astype(np.float32)
    keys = np.isin(p, [N[k] for k in ('dress', 'sash', 'gloves', 'stockings', 'nbboots')]); lab[..., 1:][keys] = 128
    fl = p == N['flower']
    if fl.any():
        L = lab[..., 0]; L[fl] = FLOWER_L * 2.55 + (L[fl] - L[fl].mean()) * 0.6; lab[..., 1][fl] = 128 + FLOWER_AB[0]; lab[..., 2][fl] = 128 + FLOWER_AB[1]
    lf = p == LEAF
    if lf.any(): lab[lf] = (LEAF_LAB[0] * 2.55, 128 + LEAF_LAB[1], 128 + LEAF_LAB[2])
    out = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
    return out


def shrink(f, scale, cx, gy, cw, ch, foot, line, N, trim=1.35, flute=False, fight=False, clear=None):
    """a full-size frame as the game's cell: (A: BGRA, its part a, B's BGR, its part b, how much is A, 0-255). cx and gy: the frame's
    middle and the ground she stands on, which come to the cell's middle and its foot. line: her outline's width, in the cell's px"""
    a, p = label(f, N, flute, fight, clear); c = ready(f, a, p, N); p = np.where(p == LEAF, LEAF, p)
    d = cv2.distanceTransform(u8(~a), cv2.DIST_L2, 5); w = line / scale
    ring = np.where(a, 0, np.clip(w + 0.5 - d, 0, 1)).astype(np.float32)          # (her outline, drawn even at full size)
    # (area shrinking to a cell: enlarge the canvas so her middle and ground land just where they should)
    SS = 4; M = np.float32([[scale * SS, 0, (cw / 2) * SS - cx * scale * SS], [0, scale * SS, foot * SS - gy * scale * SS]])
    def down(m): return cv2.resize(cv2.warpAffine(m, M, (cw * SS, ch * SS), flags=cv2.INTER_AREA if scale * SS < 1 else cv2.INTER_LINEAR), (cw, ch), interpolation=cv2.INTER_AREA)
    parts = [int(k) for k in np.unique(p[a])]; W, CO = [], []
    for k in parts:
        m = (p == k).astype(np.float32); w_ = down(m); col = down(c * m[..., None]) / np.maximum(w_, 1e-4)[..., None]
        W.append(w_ * (trim if k == N['sash'] else 1)); CO.append(col)
    W.append(down(ring)); CO.append(np.full((ch, cw, 3), LINE_RGB, np.float32)); parts.append(0)
    W = np.stack(W); CO = np.stack(CO); al = np.clip(down(np.maximum(a.astype(np.float32), ring)), 0, 1)
    o = np.argsort(-W, axis=0); yy, xx = np.mgrid[:ch, :cw]; i0, i1 = o[0], o[1]; w0, w1 = W[i0, yy, xx], W[i1, yy, xx]
    P = np.array([0 if k in (LEAF, PLAIN) else k for k in parts], np.uint8)
    mix = w0 / np.maximum(w0 + w1, 1e-5); solid = w1 < 0.03; mix[solid] = 1
    out = np.zeros((ch, cw, 4), np.uint8); out[..., :3] = np.clip(CO[i0, yy, xx], 0, 255).round(); out[..., 3] = (al * 255).round(); see = out[..., 3] >= 6; out[~see] = 0
    bcol = np.clip(CO[i1, yy, xx], 0, 255).round().astype(np.uint8); m8 = np.clip(mix * 255, 128, 255).round().astype(np.uint8); m8[~see] = 255; bcol[m8 == 255] = 0
    pa = np.where(see, P[i0], 0).astype(np.uint8); pb = np.where(m8 < 255, P[i1], 0).astype(np.uint8)
    return out, pa, bcol, pb, m8
