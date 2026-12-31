"""Kaitlyn's Nightbloom sheets for the map, their parts found at the size AutoSprite drew them (Dec 22, 2026; build_nightbloom.py map).

The first way found the parts after a frame was shrunk to the game's size, where the trim is a pixel wide and every edge a mix of two
key colours: each frame guessed differently, so her colours jumped about as she walked. Here a frame is read at its video's own size
(the art folder's outfits/nightbloom/full size/<kind>_<dir>.png: 502 px cells on AutoSprite's grey, re-cut from the same videos for
nothing), every pixel of her given a part (label), and only then shrunk (shrink): each small pixel keeps the two things most of it is,
A and B, each one's own colour unmixed, and how much of it is A. The game paints both and mixes them again (36-style.js, STYLE_MIX),
so an edge is as smooth in any dye as in the drawing.
Her outline: whatever dark line the drawing has round her is taken off (some of the videos have a thick one) and an even one is drawn
at full size, so it's soft-edged and the same all round, whatever the frame."""
import os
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
    # (the rest of a gap between a lock and her neck, its ground tinged with her colours: Dec 30, it was half closed and showed black)
    lb_ = cv2.cvtColor(f, cv2.COLOR_BGR2LAB).astype(np.float32); A_, B_ = lb_[..., 1] - 128, lb_[..., 2] - 128; warm = (np.hypot(A_, B_) > 8) & (np.degrees(np.arctan2(B_, A_)) > 5) & (np.degrees(np.arctan2(B_, A_)) < 95)
    soft = red & (np.abs(px - bg).max(2) < 46) & (np.ptp(px, axis=2) < 30) & ~warm; n, lab, st, _ = comps(out, 4); inside = np.isin(lab, [i for i in range(1, n) if st[i, 4] < 2500])
    if clear is None and BEHIND: out |= grow(reach(inside & red, soft | inside & red) & ~out, 1) & (soft | grey)
    return big(~out, 900), bg


def line_depth(f, her):
    """how thick the drawn line round her is in this frame: from her edge in, how far it's black, as most of her edge has it"""
    V = f.max(2); d = cv2.distanceTransform(u8(her), cv2.DIST_L2, 5); m = her & (V < 60); prof = [m[(d > k) & (d <= k + 1)].mean() for k in range(20)]
    k = 1
    while k < 19 and prof[k] > 0.5: k += 1
    return k


BEHIND = True          # (whether she's seen from behind: row sets it. Only there can one see past her locks to the ground)


def body_of(f, her, depth, fight=False):
    """her without the line round her"""
    V = f.max(2).astype(np.int32); S = V - f.min(2); d = cv2.distanceTransform(u8(her), cv2.DIST_L2, 5)
    dark = her & (V < 74) & (S < 60) & (d <= depth + 2.5)
    # (the line: dark and reached from outside through dark, so her hair's and dress's own folds by it stay)
    seed = her & (d <= 1.6); line = reach(seed & dark, dark | seed)
    line |= seed
    # (where a thick line closes over a gap, between her legs or under her arm, it's black all through: not her)
    line |= grow(opened(her & (V < 46) & (S < 40), 4), 2) & (V < 74)
    b = her & ~line
    # (what's left of a thick line where it closed over a gap: dull dark slivers, thinner than any finger of hers. Each had an outline of its own, a black scribble by her hand or heel: Dec 29)
    if fight: b = big(b, 240); return cv2.GaussianBlur(b.astype(np.float32), (0, 0), 1.3) > 0.5          # (a fight's frames have a thin line of their own: none of this)
    ys = np.nonzero(her.any(1))[0]; low = np.arange(her.shape[0])[:, None] > ys[0] + 0.56 * (ys[-1] - ys[0]); hs = cv2.cvtColor(cv2.bilateralFilter(f, 5, 22, 2.2), cv2.COLOR_BGR2HSV)
    low = low & ~grow((hs[..., 0] >= 16) & (hs[..., 0] <= 33) & (hs[..., 1] > 120) & (hs[..., 2] > 90), 7)          # (below her waist, and not by her dress: its piping and embroidery are dull too)
    sliver = b & ~opened(b, 4) & (V < 92) & (S < 74); n, lb, st, _ = comps(sliver)
    b &= ~np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 12 and (grow(lb == i, 2) & ~her).any() | (st[i, 4] >= 40)])
    # (smoke the video left by a quick foot: dull grey, thin, along her edge)
    d2 = cv2.distanceTransform(u8(b), cv2.DIST_L2, 5); smoke = b & low & (d2 <= 11) & (S < 84) & (V < 188) & (f.argmax(2) != 2); smoke = big(opened(smoke, 1), 26); b &= ~grow(smoke, 1)
    spur = b & low & ~opened(b, 4); n, lb, st, _ = comps(spur)
    # (a thin spur of a boot's blue past the boot isn't hers either; her fingers and locks are thin too, but never blue)
    b &= ~np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 14 and f[lb == i].mean(0).argmax() == 0])
    b = big(b, 240)              # (and no crumbs of colour adrift in the line)
    # (a hole in the middle of her is a fold's dark, not a gap: only one the ground shows through is)
    n, lb, st, _ = comps(~b, 4)
    def black_gap(i):          # (but black all through, between a lock of her hair and her neck, is a gap her thick line closed over: Dec 30)
        m = lb == i; return BEHIND and st[i, 4] >= 26 and st[i, 1] < ys[0] + .3 * (ys[-1] - ys[0]) and np.median(V[m]) < 46 and (grow(m, 3) & (hs[..., 0] > 3) & (hs[..., 0] < 16) & (hs[..., 1] > 130)).sum() >= 8
    b |= np.isin(lb, [i for i in range(1, n) if st[i, 4] < 420 and not ((lb == i) & ~her).any() and not black_gap(i)])
    return cv2.GaussianBlur(b.astype(np.float32), (0, 0), 1.3) > 0.5


def cut(f):
    """a frame with everything but her body see-through"""
    her = figure(f)[0]; return np.dstack([f, u8(body_of(f, her, line_depth(f, her))) * 255])


def sprig(L, A, B, C, h, a, cloth, sash, other):
    """(her flowers, their leaves): the whole of the embroidery on her dress. Anything on the yellow that isn't yellow, thick enough together to
    be a sprig and not a fold or the piping's own dark edge; purple is petal, the rest of it leaf, and the yellow glints too small to
    show between them are given to whichever is nearer (Dec 29: the purple alone was looked for before, and only the brightest of it found)"""
    ok = a & cloth & ~grow(sash, 2) & ~grow(other, 2)
    q = ok & (B < 40) & (L < 66) & ~((h > 100) | (h < -110)) | ok & (L < 34) & (C < 40)
    q |= ok & (A > 9) & (B < 34) & (L < 70)
    th = opened(cv2.GaussianBlur(q.astype(np.float32), (0, 0), 4.5) > 0.24, 3); n, lb, st, _ = comps(th); some = np.bincount(lb[q], minlength=n)
    zone = grow(np.isin(lb, [i for i in range(1, n) if some[i] >= 70]), 4); q &= zone; q = big(q, 5)
    fl = q & (A > 5) & (B < 14) & (L > 17) | q & (A > 12) & (B < 26) & (L > 20); fl = big(fl, 5); leaf = q & ~fl
    n, lb, st, _ = comps(leaf, 4); leaf_ = np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 7]); lost = leaf & ~leaf_; fl |= lost & grow(fl, 1); leaf = leaf_
    shut = cv2.morphologyEx(u8(q), cv2.MORPH_CLOSE, E(1)) > 0; hole = shut & ~q & ok; near_f = cv2.GaussianBlur(fl.astype(np.float32), (0, 0), 1.5) >= cv2.GaussianBlur(leaf.astype(np.float32), (0, 0), 1.5)
    return fl | hole & near_f, leaf | hole & ~near_f


def label(f, N, flute=False, fight=False, clear=None):
    """(fight: she may be kicking, upside down or turned about, so nothing goes by how high on her it is; and the embroidery, too small there
    to tell petal from leaf, is all one part)
    (body, p): her without her outline, and every pixel of it a part (N: name -> number; LEAF for the embroidery's leaves)"""
    her, bg = figure(f, clear); ys, xs = np.nonzero(her); full = f.shape[:2]      # (worked on only round her: three times quicker)
    box = np.s_[max(0, ys.min() - 16):ys.max() + 17, max(0, xs.min() - 16):xs.max() + 17]; f = np.ascontiguousarray(f[box]); her = np.ascontiguousarray(her[box])
    depth = line_depth(f, her); a = body_of(f, her, depth, fight)
    if not fight:          # (slivers of the ground seen between a lock and her neck, or her hand and her sash, too thin for figure's gaps: no part of her, so her line closes over them: Dec 29)
        q_ = f.astype(np.int32); v_ = q_.max(2); g0 = int(np.max(bg)); pale = a & (np.ptp(q_, axis=2) < 30) & (v_ > g0 - 45) & (v_ < g0 + 45); pale = big(opened(pale, 1), 12)
        hs_ = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); eye_ = grow(big((hs_[..., 0] > 38) & (hs_[..., 0] < 98) & (hs_[..., 1] > 60) & (hs_[..., 2] > 50) & (np.arange(f.shape[0])[:, None] < ys.min() + .3 * np.ptp(ys)), 6), 9)
        a = a & ~(grow(pale & ~eye_, 1) & (np.ptp(q_, axis=2) < 48))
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
    if fight:          # (the piping: a thin dull teal line down her dress, greener and darker than the sash, whole in the drawing though the bright cyan above catches only bits of it: Dec 29)
        near_y = grow(big(yellow, 60), 5); teal = a & near_y & (H >= 54) & (H <= 118) & (S >= 38) & (V >= 28) & (V <= 190) & ~grow(boots, 5) & ~lime
        teal |= a & near_y & (B < 16) & (A < 4) & (C > 5) & (L > 14) & (L < 62) & ~grow(boots, 5) & ~lime & ~(pink | purple)
        teal = cv2.morphologyEx(u8(teal | (sash & near_y)), cv2.MORPH_CLOSE, E(2)) > 0; n, lb, st, _ = comps(teal & a)
        teal = np.isin(lb, [i for i in range(1, n) if max(st[i, 2], st[i, 3]) >= 13 and st[i, 4] >= 24]); sash |= teal & ~boots & ~lime
    if not fight:          # (the piping's darker lengths, as in a fight's frames; only what runs on from its bright cyan: Dec 30)
        near_y = grow(big(yellow, 60), 5); teal = a & near_y & (H >= 62) & (H <= 118) & (S >= 60) & (V >= 34) & (V <= 215) & ~grow(boots, 3) & ~lime & ~(pink | purple)
        teal = cv2.morphologyEx(u8(teal | (sash & near_y)), cv2.MORPH_CLOSE, E(2)) > 0; n, lb, st, _ = comps(teal & a & ~opened(teal, 5)); hit = np.bincount(lb[big(cyan | sash, 8)], minlength=n)
        teal = np.isin(lb, [i for i in range(1, n) if max(st[i, 2], st[i, 3]) >= 12 and hit[i] >= 6]); sash |= teal & ~boots & ~lime
    stock = reach(opened(lime, 4) if fight else big(opened(lime, 2), 60) & (Y > top + tall * 0.4), lime); gloves = reach(opened(pink, 2), pink)
    hair0 = a & (C >= 34) & (h >= 26) & (h <= 62) & ~yellow & (L < 78)
    skin0 = a & (h > 8) & (h < 80) & (C >= 7) & (C < 42) & (L >= 60) & ~yellow
    if not fight: hair0 |= a & (C >= 33) & (h >= 12) & (h < 26) & (L < 60) & (Y < top + tall * 0.34) & ~grow(big(pink & (S > 165), 60), 3)          # (her loose locks from behind are a redder red: they went to her dress and its trim, Dec 30)
    hair = reach(opened(hair0, 4), hair0); hair = big(hair, 150)
    if not fight: thin_ = big(opened(hair0 & ~hair & grow(hair, 40) & (Y < top + tall * 0.34), 1), 40); hair |= thin_; hair = reach(hair, hair | hair0 & grow(hair, 2))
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
    if fight:          # (no stocking up by her chin, where her dress shines green on her neck)
        n, lb, st, _ = comps(stock); stock = np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 520])
    if fight:
        # (the embroidery is a speckle of dark and yellow: where dark specks lie thick on her dress, in a patch and not along a line. Dec 29: found
        # by how thick they lie, so it's there side on and in a fast frame too, where the old way lost it)
        nt = ~grow(sash, 2) & ~hair & ~boots & ~stock & ~grow(gloves, 4) & ~skin
        dk = a & cloth & nt & (L < 57) & (C < 48); th = opened(cv2.GaussianBlur(dk.astype(np.float32), (0, 0), 4.5) > 0.27, 4)
        n, lb, st, _ = comps(th); some = np.bincount(lb[dk], minlength=n); deep = cv2.distanceTransform(u8(th), cv2.DIST_L2, 5)
        th = np.isin(lb, [i for i in range(1, n) if some[i] >= 110 and deep[lb == i].max() >= 6.5]); fl = grow(th, 2) & a & nt & ((L < 62) & (C < 62) | dk); leaf = np.zeros_like(fl)
    else:          # (the embroidery seen side on, its purple too thin to tell: a patch of dark speckle with no petals found in it is one all the same: Dec 29)
        nt = ~grow(sash, 2) & ~hair & ~boots & ~stock & ~grow(gloves, 4) & ~skin; dk = a & cloth & nt & (L < 57) & (C < 48); th = opened(cv2.GaussianBlur(dk.astype(np.float32), (0, 0), 4.5) > 0.27, 4)
        n, lb, st, _ = comps(th); some = np.bincount(lb[dk], minlength=n); had = np.bincount(lb[fl], minlength=n); deep = cv2.distanceTransform(u8(th), cv2.DIST_L2, 5)
        for i in range(1, n):
            if some[i] >= 90 and deep[lb == i].max() >= 5.5 and had[i] < 0.16 * st[i, 4]: q = grow(lb == i, 2) & dk & nt; core_ = q & (cv2.GaussianBlur(L * q, (0, 0), 3) / np.maximum(cv2.GaussianBlur(q.astype(np.float32), (0, 0), 3), 1e-3) < L + 2); fl |= core_ & q; leaf |= q & ~core_; leaf &= ~fl
    if not fight: fl, leaf = sprig(L, A, B, C, h, a, cloth, sash, hair | skin | boots | stock | gloves)
    soft = (lambda m: cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5) > 0.42) if fight else (lambda m: cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8) > 0.5)       # (their shapes smoothed: a leaf's points came and went)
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
    if not fight:          # (a sliver of stocking between the rear flap and her outline: too thin and dark for the lime above, it went to the piping beside it, red by her thigh: Dec 30)
        green = a & (H >= 35) & (H <= 64) & (S >= 70) & (V >= 38) & (Y > top + tall * 0.42) & (Y < top + tall * 0.86) & np.isin(p, [0, N['sash'], N['dress']]) & ~grow(big(yellow, 60), 1); green = big(opened(green, 1), 14)
        n, lb, st, _ = comps(green); by = np.bincount(lb[grow((p == N['stockings']) | (p == N['skin']), 5)], minlength=n); p[np.isin(lb, [i for i in range(1, n) if by[i] > 0 or st[i, 3] >= 14])] = N['stockings']
        p = nearest(p, a & (p == 0) & ~grow(p == N['sash'], 1), src & (p != N['sash'])); src = (p > 0) & (p != LEAF) & (p != PLAIN) & (p != N['eyes']) & (p != N['flower'])
    p = nearest(p, a & (p == 0), src)
    # (teal where a stocking's lime meets a boot's blue is neither's trim)
    m = p == N['sash']; n, lb, st, _ = comps(m)
    for i in range(1, n):
        r = grow(lb == i, 3) & (lb != i) & a
        if st[i, 4] < 260 and r.any() and ((p[r] == N['nbboots']) | (p[r] == N['stockings'])).mean() > 0.8 and (p[r] == N['nbboots']).any() and (p[r] == N['stockings']).any(): p = nearest(p, lb == i, r)
        elif r.any() and (p[r] == N['nbboots']).mean() > 0.45 and (p[r] == N['dress']).mean() < 0.3: p[lb == i] = N['nbboots']          # (a boot's dark sole)
        elif fight and st[i, 4] < 90 and r.any() and (p[r] == N['flower']).mean() > 0.6: p[lb == i] = N['flower']
        elif st[i, 4] < 130 and r.any() and not (p[r] == N['dress']).any(): p = nearest(p, lb == i, r)          # (nor is a speck away from her dress)
    if fight and (p == N['hair']).any():          # (a fist passing over her dress in a fast frame, its pink smeared orange, is no lock of hair)
        hr = p == N['hair']; n, lb, st, _ = comps(opened(hr, 5)); m0 = 1 + int(np.argmax(st[1:, 4])) if n > 1 else 0
        for i in range(1, n):
            r = grow(lb == i, 8) & a & ~grow(lb == i, 3)
            if i != m0 and 90 <= st[i, 4] < 900 and ((p[r] == N['dress']) | (p[r] == N['flower'])).mean() > 0.38: p[grow(lb == i, 5) & hr & ~grow(lb == m0, 3)] = N['gloves']
    if fight:          # (where a fast frame smears two parts into each other, the edge between them is drawn smooth: each pixel goes to what most of it's near is)
        ks = [N[k] for k in ('dress', 'stockings', 'skin', 'nbboots')]; m = np.isin(p, ks); w = np.stack([cv2.GaussianBlur((p == k).astype(np.float32), (0, 0), 3.2) for k in ks]); best = np.array(ks, np.uint8)[w.argmax(0)]
        far = grow(p == N['dress'], 7) & grow(p == N['stockings'], 7); p = np.where(m & far, best, p)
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


def battle_row(cells, z, how, still):
    """(for a worker) a row of a fight's frames, agreeing with each other first (steady_still for her ready loop, steady_move else): what battle gives for each"""
    cv2.setNumThreads(1); G = []
    for cell in cells:
        q = cell.astype(np.float32); al = q[..., 3:] / 255; g = (q[..., :3] * al + 134 * (1 - al)).astype(np.uint8)
        g = cv2.copyMakeBorder(g, BP, BP, BP, BP, cv2.BORDER_CONSTANT, value=(134, 134, 134)); g = cv2.resize(g, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC)
        clear = cv2.resize(cv2.copyMakeBorder(cell[..., 3], BP, BP, BP, BP, cv2.BORDER_CONSTANT, value=0), None, fx=z, fy=z, interpolation=cv2.INTER_LINEAR) < 70; G.append((neck(g, clear), clear))
    N = how['N']; fr = [g for g, _ in G]; lb = [label(g, N, how['flute'], True, c) for g, c in G]; st = steady_still(fr, lb, N)[0] if still else steady_move(fr, lb, N, False); out = []
    for f, a, p in st:
        o, pa, bcol, pb, m = shrink(f, known=(a, p), **how); ys, xs = np.nonzero(o[..., 3]); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; out.append((o[s], np.dstack([m, pb, pa])[s], bcol[s], int(xs.min()), int(ys.min())))
    return out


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


def neck_front(f):
    """(the map's frames from in front: just the shaded bit of neck between her ear, her lock and her collar)"""
    her = figure(f)[0]; ys = np.nonzero(her.any(1))[0]; t = np.ptp(ys); y0, y1 = int(ys[0] + .14 * t), int(ys[0] + .25 * t); px = f.astype(np.int32); V, D = px.max(2), np.ptp(px, axis=2)
    hs = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); red = big(opened((hs[..., 0] > 3) & (hs[..., 0] < 16) & (hs[..., 1] > 130), 2), 200); lab = cv2.cvtColor(f, cv2.COLOR_BGR2LAB).astype(np.float32); A, B = lab[..., 1] - 128, lab[..., 2] - 128
    dull = her & grow(red, 10) & (V > 88) & (V < 196) & (D < 66) & ~((np.degrees(np.arctan2(B, A)) > 5) & (np.degrees(np.arctan2(B, A)) < 78) & (A > 5)); dull[:y0] = dull[y1:] = False
    skin = her & (V > 200) & (A > 5) & (B > 2) & (np.hypot(A, B) < 42) & (D < 110); skin[y1 + 10:] = False; n, lb, st, _ = comps(opened(dull, 1)); do = np.zeros_like(dull)
    ear = big(skin | her & (A > 14) & (V > 150) & (D < 120) & ~red, 20)
    for i in range(1, n):
        if st[i, 4] >= 16 and (grow(lb == i, 6) & ear).any(): do |= grow(lb == i, 2) & grow(dull, 1)
    if not do.any() or not skin.any(): return f
    s0 = np.median(lab[skin], axis=0); w = cv2.GaussianBlur(do.astype(np.float32), (0, 0), .8)[..., None]; to = lab.copy(); to[..., 0] = np.minimum(s0[0] * .86, 40 + lab[..., 0] * 1.05); to[..., 1] = s0[1] + 4; to[..., 2] = s0[2] + 5
    return cv2.cvtColor(np.clip(lab * (1 - w) + to * w, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)


def row(path, pick, last, still, *how):
    """(for a worker) a row's picked frames shrunk, once all its frames (the first `last`, one loop) agree with each other"""
    global BEHIND
    cv2.setNumThreads(1); fr = frames(path)[:last]; BEHIND = any(d in os.path.basename(path) for d in ('_up', '_northeast', '_northwest', '_down'))          # (and from in front, either side of her neck)
    if '_southeast' in path: fr = [neck_front(f) for f in fr]          # (her neck behind her lock, drawn as grey as the ground: her skin's own shade)
    lb = [label(f, how[7]) for f in fr]
    if still: st = steady_still(fr, lb, how[7])[0]
    else: st = settled(fr, lb, how[7])
    return [shrink(st[i][0], *how, known=st[i][1:], gaps=not still) for i in pick]


def settled(fr, lb, N, loop=True):
    """her walk and run (Dec 30): the frames agree, the tremble's taken out of how she moves (settle, twice), and they agree again, wider, edges
    drawn softly and her piping counting for more, so a thin line stays whole"""
    st = settle(settle(steady_move(fr, lb, N, loop), N, loop), N, loop); st = steady_move([c for c, a, p in st], [(a, p) for c, a, p in st], N, loop, 4, 1.2, 1.9)
    return [own_boots(s, f, l, N) for s, f, l in zip(st, fr, lb)]


def own_boots(s, f, l, N):
    """her boots as the frame itself has them, their edge drawn smooth: agreed on by the frames round about, a quick boot's edge was ragged and
    the line round it came and went (Dec 30, 2026; the user)"""
    c, a, p = [q.copy() for q in s]; A, P = l; k = N['nbboots']; own = (P == k) & A; z = grow(own | (p == k), 7) & ~grow(np.isin(p, [N[q] for q in ('dress', 'sash', 'flower', 'gloves')]) | (p == LEAF), 2)
    b = cv2.GaussianBlur((opened(A, 3)).astype(np.float32), (0, 0), 2.2) > .5; a[z] = b[z]; n, lb, st, _ = comps(a); a &= np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 200])
    q = z & a; p[q] = np.where(A[q] & (P[q] > 0), P[q], 0); c[q & A] = f[q & A]; p[~a] = 0; lost = q & ~A; c[lost] = cv2.GaussianBlur(f, (0, 0), 1)[lost]
    return c, a, nearest(p, a & (p == 0), a & (p > 0))


def mend_top(fr, pad):
    """frames where her head runs off the top of the picture: `pad` px of ground put above each, and the top of her head laid back from the last
    frame that has all of it, moved to where the hair below it is"""
    bg = [np.median(f[RIM + 1:60, RIM + 1:60].reshape(-1, 3), axis=0) for f in fr]; out = [cv2.copyMakeBorder(f, pad, 0, 0, 0, cv2.BORDER_CONSTANT, value=tuple(map(float, b))) for f, b in zip(fr, bg)]
    for o, b in zip(out, bg): o[pad:pad + RIM + 1] = np.where(np.abs(o[pad:pad + RIM + 1].astype(int) - b).max(2, keepdims=True) > 200, b, o[pad:pad + RIM + 1])
    tops = [np.nonzero((cut(f)[..., 3] > 0).any(1))[0][0] for f in fr]; whole = [i for i, t in enumerate(tops) if t > RIM + 5]
    for i, t in enumerate(tops):
        if t > RIM + 5: continue
        s = min(whole, key=lambda k: abs(k - i)); a = cut(fr[s]); y0 = tops[s]; ys, xs = np.nonzero(a[y0:y0 + 60, :, 3] > 0); x0, x1 = xs.min(), xs.max()
        band = out[s][pad + y0 + 34:pad + y0 + 92, x0:x1]; lo, hi = max(0, pad - 40), pad + 110; R = cv2.matchTemplate(out[i][lo:hi, max(0, x0 - 40):x1 + 40], band, cv2.TM_CCOEFF_NORMED); _, v, _, (mx, my) = cv2.minMaxLoc(R)
        dx, dy = max(0, x0 - 40) + mx - x0, lo + my - (pad + y0 + 34); cutat = pad + RIM + 6; h = a[..., 3] > 0; top = np.zeros(out[i].shape[:2], np.float32)
        src = np.zeros_like(out[i]); src[:] = 0; M = np.float32([[1, 0, dx], [0, 1, dy]]); src = cv2.warpAffine(out[s], M, (out[i].shape[1], out[i].shape[0]), borderMode=cv2.BORDER_REPLICATE); hm = np.zeros(out[s].shape[:2], np.float32); hm[pad:] = h; hm = cv2.warpAffine(cv2.dilate(hm, np.ones((5, 5))), M, (hm.shape[1], hm.shape[0]))
        w = np.clip((cutat + 4 - np.arange(hm.shape[0], dtype=np.float32)) / 6, 0, 1)[:, None] * cv2.GaussianBlur(hm, (0, 0), 1); w[:, :max(0, x0 + dx - 6)] = 0; w[:, x1 + dx + 6:] = 0
        out[i] = (src * w[..., None] + out[i] * (1 - w[..., None])).round().astype(np.uint8); print('  top of frame', i, 'from', s, 'moved', dx, dy, 'match', round(v, 3))
    return out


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


def shrink(f, scale, cx, gy, cw, ch, foot, line, N, trim=1.35, flute=False, fight=False, clear=None, known=None, gaps=False):
    """a full-size frame as the game's cell: (A: BGRA, its part a, B's BGR, its part b, how much is A, 0-255). cx and gy: the frame's
    middle and the ground she stands on, which come to the cell's middle and its foot. line: her outline's width, in the cell's px"""
    a, p = known or label(f, N, flute, fight, clear); c = ready(f, a, p, N)          # (known: her body and parts as the whole row agreed on them)
    d = cv2.distanceTransform(u8(~a), cv2.DIST_L2, 5); w = line / scale
    n_, lb_, st_, _ = comps(~a, 4); hr_ = grow(p == N['hair'], 3) if not fight else np.zeros(a.shape, bool); small = np.zeros(a.shape, bool)
    for i in range(1, n_):
        if 26 <= st_[i, 4] < 1200:          # (a gap between a lock of her hair and her neck: seen through, with a thin line, not filled with one: Dec 30)
            m_ = lb_ == i
            if (hr_ & m_).any() and st_[i, 1] > 0: small |= m_
    ring = np.where(a, 0, np.clip(np.where(small, w * .3, w) + 0.5 - d, 0, 1)).astype(np.float32)          # (her outline, drawn even at full size)
    if gaps: ring = np.maximum(ring, ((cv2.morphologyEx(u8(a), cv2.MORPH_CLOSE, E(6)) > 0) & ~a & ~small).astype(np.float32))          # (a gap too narrow to see through, her elbow by her dress, is all line: it came and went)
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


# ---- one drawing for a whole animation (Dec 29, 2026; the user: laid over each other, her frames wiggled) ----
# Each frame's parts used to be found by itself, so a flower or a bit of piping came out a little different every time, and the video's own
# drawing boils a little too. Now how she moves is followed from frame to frame (optical flow), and the frames agree with each other first:
# where she stands still (steady_still: an idle, her ready stance) one frame's drawing, its parts voted on by all of them, is carried along
# with her through the lot; where she moves (steady_move) each frame's parts are voted on by the few either side of it.
_yx = {}


def grid(shape):
    if shape not in _yx: y, x = np.mgrid[:shape[0], :shape[1]].astype(np.float32); _yx[shape] = (x, y)
    return _yx[shape]


def flow_maker():
    D = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(0); return D


def tone(f):
    """what the flow is followed on: her light and dark, with her key colours told apart too"""
    q = cv2.bilateralFilter(f, 5, 18, 2).astype(np.float32); return np.clip(q[..., 0] * .22 + q[..., 1] * .48 + q[..., 2] * .30, 0, 255).astype(np.uint8)


def carry(im, fl, how=cv2.INTER_LINEAR):
    x, y = grid(fl.shape[:2]); return cv2.remap(im, x + fl[..., 0], y + fl[..., 1], how, borderMode=cv2.BORDER_REPLICATE)


def vote(P, A, W, soft=.7, more=None):
    """the part most of the frames have at each pixel (P: their parts, A: whether it's her, W: how far each is trusted there)"""
    ks = sorted(set(int(k) for p in P for k in np.unique(p))); S = np.zeros((len(ks),) + P[0].shape, np.float32); on = np.zeros(P[0].shape, np.float32); all_ = np.zeros_like(on)
    for p, a, w in zip(P, A, W):
        on += w * a; all_ += w
        for i, k in enumerate(ks):
            if k: S[i] += w * ((p == k) & a)
    for i in range(len(ks)): S[i] = cv2.GaussianBlur(S[i], (0, 0), soft) * (more or {}).get(ks[i], 1)
    if 0 in ks: S[ks.index(0)] = -1
    a = on > all_ * .5; p = np.array(ks, np.uint8)[S.argmax(0)]; p[~a] = 0; return a, p


def eyes_at(p, N):
    e = p == N['eyes']; return grow(e, 11) if e.any() else None


def steady_still(fr, lb, N, loop=True):
    """fr: an idle's frames; lb: each one's (body, parts). -> each frame's (colours, body, parts), all the one drawing"""
    n = len(fr); D = flow_maker(); g = [tone(f) for f in fr]
    # (the frame the others have least far to go to)
    cand = range(0, n, max(1, n // 8)); far = lambda c: sum(float(np.hypot(*np.moveaxis(D.calc(g[c], g[i], None)[::3, ::3], 2, 0))[lb[c][0][::3, ::3]].mean()) for i in range(0, n, max(1, n // 9)))
    m = min(cand, key=far); to = [D.calc(g[m], g[i], None) if i != m else np.zeros(g[m].shape + (2,), np.float32) for i in range(n)]
    P, A, W = [], [], []
    for i in range(n):
        c = carry(fr[i], to[i]); e = cv2.GaussianBlur(np.abs(c.astype(np.float32) - fr[m]).max(2), (0, 0), 1.5); W.append(np.exp(-(e / 40) ** 2) + .02)
        P.append(carry(lb[i][1], to[i], cv2.INTER_NEAREST)); A.append(carry(lb[i][0].astype(np.float32), to[i]) > .5)
    a, p = vote(P, A, W); p = nearest(p, a & (p == 0), a & (p > 0)); f = fr[m]
    back = np.stack([D.calc(g[i], g[m], None) if i != m else np.zeros(g[m].shape + (2,), np.float32) for i in range(n)])          # (from each frame, where in the one drawing)
    # (its small shakes smoothed out from frame to frame and side to side, so nothing trembles)
    k = np.exp(-np.arange(-3, 4) ** 2 / (2 * 1.3 ** 2)); k /= k.sum(); sm = np.zeros_like(back)
    for j, w in zip(range(-3, 4), k): sm += w * back[[(i + j) % n if loop else min(n - 1, max(0, i + j)) for i in range(n)]]
    out = []
    for i in range(n):
        fl = cv2.GaussianBlur(sm[i], (0, 0), 2.0); c = carry(f, fl); q = carry(p, fl, cv2.INTER_NEAREST); b = carry(a.astype(np.float32), fl) > .5; q[~b] = 0; q = nearest(q, b & (q == 0), b & (q > 0))
        z = eyes_at(q, N)          # (a blink is the frame's own)
        if z is not None:
            e = np.abs(carry(f, back[i]).astype(np.float32) - fr[i]).max(2)
            if e[z & b].mean() > 26: own = lb[i][1]; z2 = z & b & lb[i][0]; c[z2] = fr[i][z2]; q[z2] = own[z2]
        out.append((c, b, q))
    return out, m


def steady_move(fr, lb, N, loop=True, reach_=2, soft=.7, trim=1):
    """the same for her moving: each frame's parts voted on by the frames up to reach_ either side, followed to it, as far as each still looks like it"""
    n = len(fr); D = flow_maker(); g = [tone(f) for f in fr]; out = []
    for i in range(n):
        P, A, W, C = [lb[i][1]], [lb[i][0]], [np.full(g[i].shape, 1.15, np.float32)], [fr[i].astype(np.float32)]
        for j in range(-reach_, reach_ + 1):
            s = i + j
            if j == 0 or not loop and not 0 <= s < n: continue
            s %= n; fl = D.calc(g[i], g[s], None); c = carry(fr[s], fl).astype(np.float32); e = cv2.GaussianBlur(np.abs(c - fr[i]).max(2), (0, 0), 2)
            r_ = D.calc(g[s], g[i], None); away = np.hypot(*np.moveaxis(fl + carry(r_, fl), 2, 0)); e = e + 14 * np.clip(away - 1, 0, 6)          # (there and back it should come home: where it doesn't, something passed in front)
            P.append(carry(lb[s][1], fl, cv2.INTER_NEAREST)); A.append(carry(lb[s][0].astype(np.float32), fl) > .5); W.append(np.exp(-(e / 26) ** 2) * (1 if abs(j) == 1 else .8)); C.append(c)
        a, p = vote(P, A, W, soft, {N['sash']: trim}); p = nearest(p, a & (p == 0), a & (p > 0)); w = np.stack(W)[..., None]; w[1:] = w[1:] ** 3 * .7          # (its colours only from where they truly match, or a quick hand leaves a ghost)
        c = (np.stack(C) * w).sum(0) / w.sum(0); z = eyes_at(lb[i][1], N); c = np.clip(c, 0, 255).astype(np.uint8)
        if z is not None: z &= a & lb[i][0]; c[z] = fr[i][z]; p[z] = lb[i][1][z]
        out.append((c, a, p))
    return out

SG = {-3: -2 / 21, -2: 3 / 21, -1: 6 / 21, 0: 7 / 21, 1: 6 / 21, 2: 3 / 21, 3: -2 / 21}       # (a smooth curve through seven frames: her stride goes through it unchanged, a tremble doesn't)
def settle(st, N, loop=True, most=5.0):
    """the tremble taken out of her moving frames (Dec 30, 2026; the user: her neckline, piping and dress flaps still wiggled): each spot on
    her is followed through the three frames either side, and set down on the smooth path through them. st: steady_move's frames"""
    n = len(st); D = flow_maker(); g = [tone(np.where(a[..., None], c, 134).astype(np.uint8)) for c, a, p in st]; F = {}
    def fl(i, s):
        if (i, s) not in F: F[i, s] = D.calc(g[i], g[s], None)
        return F[i, s]
    out = []
    for i in range(n):
        c, a, p = st[i]; e = np.zeros(g[i].shape + (2,), np.float32); ok = np.ones(g[i].shape, np.float32)
        for j, w in SG.items():
            s = i + j
            if j == 0: continue
            if not loop and not 0 <= s < n: ok[:] = 0; continue
            s %= n; f = fl(i, s); e += w * f
            if abs(j) < 3: away = np.hypot(*np.moveaxis(f + carry(fl(s, i), f), 2, 0)); ok *= np.exp(-(np.maximum(away - .7, 0) / 1.6) ** 2)
        for k in [q for q in F if (q[0] - i) % n > 3 and (i - q[0]) % n > 3]: del F[k]
        ok *= a; w = cv2.GaussianBlur(ok, (0, 0), 3.5) + 1e-3; e = cv2.GaussianBlur(e * ok[..., None], (0, 0), 3.5) / w[..., None]; e *= np.clip(cv2.GaussianBlur(ok, (0, 0), 5) * 1.6, 0, 1)[..., None]
        d = np.hypot(e[..., 0], e[..., 1]); e *= np.minimum(1, most / np.maximum(d, 1e-3))[..., None]
        e *= 1 - np.clip(cv2.GaussianBlur(grow(p == N['nbboots'], 9).astype(np.float32), (0, 0), 4), 0, 1)[..., None]          # (her boots are drawn clean, and being moved about put burrs on them: Dec 30)
        b = carry(a.astype(np.float32), -e) > .5; q = carry(p, -e, cv2.INTER_NEAREST); q[~b] = 0; q = nearest(q, b & (q == 0), b & (q > 0)); c2 = carry(c, -e, cv2.INTER_CUBIC); c2[~b] = c[~b]
        out.append((c2, b, q))
    return out
