#!/usr/bin/env python3
"""The beach boutique's dress-up doll: python tools/build_doll.py

Kaitlyn standing facing you (the art folder's party/Kaitlyn/kaitlyn idle down high res.png, made on
AutoSprite's grey and cut out like the townsfolk's standing pictures, build_people.plain_cut; Dec 14:
until then the first frame of new animations/Kaitlyn - idle 5 south.png) and her face (assets/sprites/portrait.png), with each of her parts
found by tools/recolor_preview.py's masks, for the game to recolour as the player picks
(js/35-boutique.js). Writes, in assets/sprites/:
  doll_body.png, doll_face.png              as they are
  doll_body_flat.png, doll_face_flat.png    with the flannel's squares evened out (Solid)
  doll_face_nofreck.png                     her face with no freckles (the game blends toward it)
  doll_body_parts.png, doll_face_parts.png  each pixel's part, in red: DOLL_PARTS' number (0 none)"""
import os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recolor_preview as R

ART = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\new animations\Kaitlyn - idle 5 south.png'
HIRES = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\kaitlyn idle down high res.png'
OUT = R.SPR
# (later ones win where they overlap: freckles over skin, everything over skin's edges)
DOLL_PARTS = ['skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'eyes', 'boots', 'freckles', 'bikini', 'lips', 'glasses', 'blush', 'legs']
# her in her bikini (Dec 14: the user's lime bikini, made in one flat key colour so it's found exactly;
# white sunglasses on her head, so they aren't taken for hair)
BIKINI = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\outfits\lime bikini\reference south.png'


def lime_of(im, least=30):
    """the lime bikini: its key green (hue 28-48 in OpenCV's, strong), shading and ties too"""
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV).astype(int)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = (H >= 28) & (H <= 48) & (S >= 60) & (V >= 50) & (im[..., 3] > 0)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    keep = []
    for i in range(1, n):         # (a patch of it, judged whole: the lime is bright and strong; her flannel's
        if st[i, 4] < least: continue  #  yellowish greens are duller and darker; least: smaller bits, like her sunflower's stem, aren't it)
        sel = lab == i
        if np.median(S[sel]) >= 105 and np.percentile(V[sel], 75) >= 150: keep.append(i)
    return np.isin(lab, keep)


def trim(a, pad=4):
    ys, xs = np.nonzero(a[..., 3] > 0)
    return a[max(0, ys.min() - pad):ys.max() + 1 + pad, max(0, xs.min() - pad):xs.max() + 1 + pad].copy()


HEAD = 0.295      # (the high-res body's head and shoulders: this share of its height from the top, found like a portrait)


def hair_by_colour(im, not_hair):
    """her hair by its colour alone (the bikini doll, Dec 14): strong warm red, the lighter strands only if
    strong too, so the pinker shadow under her chin and her collarbones aren't it, and the strands hanging
    between her arms and waist are"""
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(int)
    L, A, B = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    C = np.hypot(A, B); H = np.degrees(np.arctan2(B, A))
    m = (C >= 40) & (H >= 36) & (H <= 60) & ((L <= 165) | (C >= 52)) & (im[..., 3] > 0) & ~not_hair
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    return np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 25])


def face_parts(im, eyes, hair):
    """her lips and the blush on her cheeks, on a picture of her face (Dec 15: lip colours, and foundation
    clearing her blush), placed from her eyes: lips redder than her skin round them in the mouth's box,
    blush redder in the cheeks' boxes (not hair, eyes or lips)"""
    z = np.zeros(im.shape[:2], bool)
    n, lb, st, cen = cv2.connectedComponentsWithStats(eyes.astype(np.uint8), connectivity=8)
    if n < 3: return z, z
    two = sorted(range(1, n), key=lambda i: -st[i, 4])[:2]
    (x1, y1), (x2, y2) = cen[two[0]], cen[two[1]]
    cx, cy, ed = (x1 + x2) / 2, (y1 + y2) / 2, abs(x2 - x1)
    if ed < 6: return z, z
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(int); L, A = lab[..., 0], lab[..., 1]
    H, W = L.shape; yy, xx = np.mgrid[:H, :W]; on = im[..., 3] > 0
    face = (np.abs(xx - cx) < ed * 0.9) & (yy > cy - ed * 0.2) & (yy < cy + ed * 1.25) & on
    skin = face & (L > 150) & (A < 150) & ~hair
    ma = np.median(A[skin]) if skin.any() else 140
    lips = (np.abs(xx - cx) < ed * 0.38) & (yy > cy + ed * 0.62) & (yy < cy + ed * 0.98) & (A > ma + 9) & (L > 150) & on
    dx = np.abs(xx - cx)
    blush = (yy > cy + ed * 0.12) & (yy < cy + ed * 0.62) & (dx > ed * 0.22) & (dx < ed * 0.78) & (A > ma + 4) & (L > 140) & ~lips & ~hair & ~eyes & on
    return lips, blush


def glasses_of(im, hair, eyes, big=True):
    """the white frames of the sunglasses on her head: white round their lenses, or (small pictures) pure
    white touching her hair, away from her eyes. In a big picture the whole frame (Dec 21: it was only the rims,
    as only white within a few px of a lens was taken): all the white joined to the rims, so the bridge, the
    hinges and the arms going back into her hair too, with their grey shading, inside a box round the lenses"""
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV).astype(int)
    white = (hsv[..., 1] < (45 if big else 28)) & (hsv[..., 2] > (190 if big else 200)) & (im[..., 3] > 0)
    near = lambda m, r: cv2.dilate(m.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)) > 0
    lens = lenses_of(im)
    g = white & near(lens, 8 if big else 3)
    if big and lens.any():
        ys, xs = np.nonzero(lens); lw, lh = np.ptp(xs) + 1, np.ptp(ys) + 1
        box = np.zeros(im.shape[:2], bool); box[max(0, ys.min() - lh // 2):ys.max() + int(lh * 1.6), max(0, xs.min() - lw // 5):xs.max() + lw // 5] = True
        n, lb, st, _ = cv2.connectedComponentsWithStats((white & box).astype(np.uint8), connectivity=8)
        g = np.isin(lb, [i for i in np.unique(lb[g]) if i > 0])
        for _ in range(2):        # (an arm past the dark line of its hinge)
            g = np.isin(lb, [i for i in np.unique(lb[near(g, max(3, lw // 25))]) if i > 0])
        shade = (hsv[..., 1] < 60) & (hsv[..., 2] > 135) & (im[..., 3] > 0) & box & ~lens     # (its grey shading and soft edge, grown from the white)
        for _ in range(3): g |= shade & near(g, 1)
    if not big:                   # (small: pale, touching her hair, in the top fifth of her figure)
        ys = np.nonzero(im[..., 3].max(1) > 0)[0]
        if not len(ys): return np.zeros(im.shape[:2], bool)
        top = np.zeros(im.shape[:2], bool); top[ys[0]:ys[0] + int((ys[-1] - ys[0]) * 0.2)] = True
        pale = (hsv[..., 1] < 75) & (hsv[..., 2] > 160) & (im[..., 3] > 0)
        g |= pale & top & near(hair, 2) & ~near(eyes, 3)
    n, lb, st, _ = cv2.connectedComponentsWithStats(g.astype(np.uint8), connectivity=8)
    return np.isin(lb, [i for i in range(1, n) if st[i, 4] >= (30 if big else 3)])


def lenses_of(im):
    """the lenses of the white sunglasses on her head (in her bikini art): what the white frames ring"""
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV).astype(int)
    white = ((hsv[..., 1] < 45) & (hsv[..., 2] > 195) & (im[..., 3] > 0)).astype(np.uint8)
    white = cv2.morphologyEx(white, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats(1 - white, connectivity=4)
    H, W = white.shape
    holes = [i for i in range(1, n) if st[i, 0] > 0 and st[i, 1] > 0 and st[i, 0] + st[i, 2] < W and st[i, 1] + st[i, 3] < H
             and 12 <= st[i, 4] <= H * W * 0.03]
    return np.isin(lb, holes)


def grow_hair(im, hair, steps=4):
    """her hair grown into its own lighter flecks beside it (warm, a little less strong)"""
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(int)
    C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128); H = np.degrees(np.arctan2(lab[..., 2] - 128, lab[..., 1] - 128))
    ok = (C >= 40) & (H >= 32) & (H <= 62) & (im[..., 3] > 0)
    for _ in range(steps):
        hair = hair | (ok & (cv2.dilate(hair.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0))
    return hair


def drop_dull_hair(im, hair, cmin=48, share=0.03):
    """small pieces of 'hair' duller than her hair (the shading of her hands, collarbones and neck: chroma
    about 40, her hair's about 60), each under share of all her hair"""
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(int)
    C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    n, lb, st, _ = cv2.connectedComponentsWithStats(hair.astype(np.uint8), connectivity=8)
    tot = max(1, int(hair.sum()))
    bad = [i for i in range(1, n) if st[i, 4] < tot * share and np.median(C[lb == i]) < cmin]
    return hair & ~np.isin(lb, bad), np.isin(lb, bad)


def drop_pink_hair(im, hair):
    """pieces of 'hair' that are the duller, pinker shadow under her chin (Dec 14: a few of her expressions):
    her hair's strong warm red (in Lab, chroma about 60, hue about 44 degrees)"""
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(int)
    C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128); H = np.degrees(np.arctan2(lab[..., 2] - 128, lab[..., 1] - 128))
    n, lb, st, _ = cv2.connectedComponentsWithStats(hair.astype(np.uint8), connectivity=8)
    bad = [i for i in range(1, n) if np.median(C[lb == i]) < 42 and np.median(H[lb == i]) < 41]
    return hair & ~np.isin(lb, bad), np.isin(lb, bad)


def fill_skin(im, parts, steps=12, shine_from=None):
    """skin the finders missed (its lightest highlights, as beside her bikini top: the user, Dec 15): pixels in no
    part, coloured like her skin or lighter, grown into from her skin a step at a time"""
    S = DOLL_PARTS.index('skin') + 1
    skin = (parts == S) & (im[..., 3] > 0)
    if skin.sum() < 50: return parts
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.int16)
    ma, mb = np.median(lab[..., 1][skin]), np.median(lab[..., 2][skin]); lo = np.percentile(lab[..., 0][skin], 20)
    ok = (parts == 0) & (im[..., 3] > 0) & (lab[..., 0] >= lo) & (np.abs(lab[..., 1] - ma) < 12) & (np.abs(lab[..., 2] - mb) < 14)
    if shine_from is not None:     # (and its white shine, below her head: not her eyes' whites)
        shine = (lab[..., 0] >= 232) & (np.abs(lab[..., 1] - 128) < 8) & (np.abs(lab[..., 2] - 128) < 10); shine[:shine_from] = False
        ok |= (parts == 0) & (im[..., 3] > 0) & shine
    k = np.ones((3, 3), np.uint8); grown = skin.copy()
    for _ in range(steps):
        nxt = grown | (cv2.dilate(grown.astype(np.uint8), k) > 0) & ok
        if (nxt == grown).all(): break
        grown = nxt
    parts = parts.copy(); parts[grown & ~skin] = S
    return parts


def drop_buttons(im, parts, portrait=False):
    """her flannel's buttons aren't her undershirt (the user, Dec 15): small patches of it ringed by the
    flannel are left out of every part, so they stay white whatever she wears"""
    S, Pl, Cu = (DOLL_PARTS.index(k) + 1 for k in ('shirt', 'plaid', 'cuff'))
    sh = (parts == S).astype(np.uint8)
    if not sh.any(): return parts
    ys = np.nonzero(im[..., 3].max(1) > 0)[0]; H = (ys.max() - ys.min() + 1) if len(ys) else im.shape[0]
    if portrait: H = H * 2.2               # (a portrait's her head and shoulders: about this share of her)
    most = max(4, (0.04 * H) ** 2); r = max(2, int(round(H * 0.006)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(sh, connectivity=8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    parts = parts.copy()
    for i in range(1, n):
        if st[i, 4] > most: continue
        x, y, w, h = st[i, :4]; x0, y0 = max(0, x - r - 1), max(0, y - r - 1)
        c = (lb[y0:y + h + r + 1, x0:x + w + r + 1] == i).astype(np.uint8)
        ring = (cv2.dilate(c, k) > 0) & (c == 0); around = parts[y0:y + h + r + 1, x0:x + w + r + 1][ring]
        around = around[around > 0]
        if len(around) and np.isin(around, (Pl, Cu)).mean() >= 0.6: parts[lb == i] = 0
    return parts


def geo_dist(seed, mask, most):
    """steps from seed to each pixel of mask, going only through mask (8 ways); -1 if not reached"""
    d = np.full(mask.shape, -1, np.int32); cur = seed & mask; d[cur] = 0; seen = cur.copy(); k = np.ones((3, 3), np.uint8)
    for n in range(1, most + 1):
        nxt = (cv2.dilate(cur.astype(np.uint8), k) > 0) & mask & ~seen
        if not nxt.any(): break
        d[nxt] = n; seen |= nxt; cur = nxt
    return d


def fix_boots(im, parts):
    """a boot kicked up is taken for hair (the hair finder looks up top): patches of "hair" as dull as her
    boots, and much smaller than her hair, are boots (Dec 15)"""
    Hr, Bo = DOLL_PARTS.index('hair') + 1, DOLL_PARTS.index('boots') + 1
    hair = (parts == Hr).astype(np.uint8)
    if not hair.any(): return parts
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.int16); chroma = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    n, lb, st, _ = cv2.connectedComponentsWithStats(hair, connectivity=8)
    if n < 3: return parts
    big = st[1:, 4].max(); parts = parts.copy()
    k3 = np.ones((5, 5), np.uint8)
    skin = parts == DOLL_PARTS.index('skin') + 1
    top = np.isin(parts, [DOLL_PARTS.index(k) + 1 for k in ('plaid', 'cuff', 'shirt')])
    def boot_like(m):             # (a boot ends a bare leg: touching her skin, not her flannel, as hair shadows by it do)
        g = cv2.dilate(m.astype(np.uint8), k3) > 0
        return (g & skin).sum() >= 3 and (g & top).sum() <= 0.02 * g.sum()
    for i in range(1, n):
        if st[i, 4] > big * 0.3 or st[i, 4] < 6: continue
        m = lb == i
        if np.median(chroma[m]) < 40 and np.median(lab[..., 0][m]) < 105 and boot_like(m): parts[m] = Bo
    # (and one joined to her hair by a strand: a solid blob of boot-dull pixels in it)
    ys = np.nonzero(im[..., 3].max(1) > 0)[0]; H = (ys.max() - ys.min() + 1) if len(ys) else parts.shape[0]
    dull = ((parts == Hr) & (chroma < 40) & (lab[..., 0] < 110)).astype(np.uint8)
    r = max(1, int(round(H * 0.01))); dull = cv2.morphologyEx(dull, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(dull, connectivity=8)
    for i in range(1, n):
        if st[i, 4] >= (0.035 * H) ** 2:
            m = cv2.dilate((lb == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
            if boot_like(m & (parts == Hr)): parts[m & (parts == Hr) & (chroma < 46)] = Bo
    return parts


def raised_boots(im, parts):
    """a boot held up behind her (running, kicking, a long stride): recolor_preview.boots only looks low on
    her, so leather-brown pieces left over, or the top of one it found the bottom of, at the end of a bare leg
    are boots too (Dec 16). Not a piece by her hair or flannel (their shadows are as brown)."""
    Bo = DOLL_PARTS.index('boots') + 1
    a = im[..., 3] > 127
    if not a.any(): return parts
    ys = np.nonzero(a.any(1))[0]; H = ys.max() - ys.min() + 1
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32); L, A, B = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    C = np.hypot(A, B); h = np.degrees(np.arctan2(B, A))
    Hr = DOLL_PARTS.index('hair') + 1
    mist = (parts == Hr) & (C < 32) & (L < 85)                                        # (some of a dark boot up high was taken for hair)
    brown = a & ((parts == 0) | mist) & (h > 10) & (h < 85) & (C >= 9) & (C < 40) & (L >= 26) & (L < 112)
    brown[:ys.min() + int(H * 0.3)] = False
    e = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)); k5 = np.ones((5, 5), np.uint8)
    core = cv2.morphologyEx(brown.astype(np.uint8), cv2.MORPH_OPEN, e)                # (not the thin shading along her legs)
    n, lb, st, _ = cv2.connectedComponentsWithStats(core, connectivity=8)
    skin = np.isin(parts, [DOLL_PARTS.index('skin') + 1]); boot = parts == Bo
    top = np.isin(parts, [DOLL_PARTS.index(k) + 1 for k in ('plaid', 'cuff', 'shirt', 'hair')])
    out = parts.copy()
    # (and her hair, hanging down by the ground as she flips over, isn't a boot)
    nb, bl, bs, _ = cv2.connectedComponentsWithStats(boot.astype(np.uint8), connectivity=8)
    for i in range(1, nb):
        m = bl == i
        if np.median(C[m]) < 48: continue
        bright = a & np.isin(parts, (0, Bo)) & (h > 25) & (h < 60) & (C >= 40)           # (the rest of it too, down from where the hair finder stops)
        nh, hl = cv2.connectedComponents((bright | m).astype(np.uint8), connectivity=8)
        m = np.isin(hl, np.unique(hl[m])) & (hl > 0); out[m] = Hr; boot = boot & ~m
    top &= ~mist
    for i in range(1, n):
        m = lb == i; g = cv2.dilate(m.astype(np.uint8), k5) > 0
        if (g & top).sum() > 2: continue
        by = (g & boot).sum() >= 3
        if st[i, 4] >= (0.04 * H) ** 2 and (by or (g & skin).sum() >= 3) or by and st[i, 4] >= 6:
            out[(cv2.dilate(m.astype(np.uint8), e) > 0) & brown] = Bo
    return out


LEG_UNIT = 600    # (how far up a leg pixel is from the boot, in her standing height / this: about 180 at the hem)


def legs_of(im, parts, tall=None, hands=False):
    """her bare legs (the user, Dec 15: tights and socks over them) and how far up each pixel is, 0 at the
    boot's top to 255 at the skirt's hem, measured along the leg, so a kicking leg's right too: the skin
    reached from her boots, each pixel's steps from the boot over the boot-to-hem steps through it (an arm
    touching a leg is a long way round, so it's left out); and skin seen through the rips in her skirt (255)"""
    Sk, Sr, Bo = (DOLL_PARTS.index(k) + 1 for k in ('skin', 'skirt', 'boots'))
    skin, skirt, boots = parts == Sk, parts == Sr, parts == Bo
    t = np.zeros(parts.shape, np.uint8); legs = np.zeros(parts.shape, bool); ab = np.zeros(parts.shape, np.uint8)
    if skirt.sum() < 6 or skin.sum() < 6 or boots.sum() < 4: return legs, t, ab
    ys = np.nonzero(im[..., 3].max(1) > 0)[0]; H = (ys.max() - ys.min() + 1) if len(ys) else parts.shape[0]
    U = LEG_UNIT / (tall or H)                            # (steps to units: by her standing height, the same every frame)
    setab = lambda m, d: ab.__setitem__(m, np.clip(np.round(d * U), 0, 254).astype(np.uint8))
    r = max(2, int(round(H * 0.012))); k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    near_boot = (cv2.dilate(boots.astype(np.uint8), k) > 0) & skin
    near_hem = (cv2.dilate(skirt.astype(np.uint8), k) > 0) & skin
    most = int(H * 0.6)
    db = geo_dist(near_boot, skin, most)
    if (db >= 0).sum() == 0: return legs, t, ab
    dh = geo_dist(near_hem, skin & (db >= 0), most)
    n, lb, st, _ = cv2.connectedComponentsWithStats((db >= 0).astype(np.uint8), connectivity=8)
    for i in range(1, n):
        m = lb == i
        if st[i, 4] < 3: continue
        ok = m & (dh >= 0)
        if ok.any():
            tot = db + dh; L = tot[ok].min()
            leg = ok & (tot <= L * 1.3 + 2)               # (on the way from boot to hem: not out along an arm)
            leg |= m & (dh < 0) & (db <= L)               # (any skin off the path but no further up than the hem)
            tt = np.where(dh >= 0, db / np.maximum(1, db + dh), db / max(1, L))
        else:                                             # (no hem in reach: up to her height's share of a leg)
            L = H * 0.3; leg = m & (db <= L); tt = db / L
        t[leg] = np.clip(tt[leg] * 255, 0, 255).astype(np.uint8); legs |= leg
        setab(leg, np.where(db >= 0, db, 0)[leg])
    # (a leg kicked up whose boot wasn't found (taken for hair, or nothing): skin off the hem with no sleeve's
    #  cuff about, as long as a leg, measured from the hem out to its far end)
    Cu = DOLL_PARTS.index('cuff') + 1
    near_cuff = cv2.dilate((parts == Cu).astype(np.uint8), k) > 0
    n, lb, st, _ = cv2.connectedComponentsWithStats((skin & ~legs).astype(np.uint8), connectivity=8)
    for i in range(1, n):
        m = lb == i
        if st[i, 4] < 6 or not (m & near_hem).any() or (m & near_cuff).any(): continue
        dh2 = geo_dist(m & near_hem, m, most); L = dh2.max()
        if L < H * 0.12: continue
        leg = m & (dh2 >= 0); legs |= leg; t[leg] = np.clip((1 - dh2[leg] / L) * 255, 0, 255).astype(np.uint8); setab(leg, L - dh2[leg])
    # (what's left straight below the hem, column by column (a leg lifted behind her, its boot unseen): how
    #  far up by its rows, from its lowest to the hem)
    rr = max(1, int(round(H * 0.05))); Ww = parts.shape[1]
    low = np.full(Ww, -1)
    for x in np.nonzero(skirt.any(0))[0]: low[x] = np.nonzero(skirt[:, x])[0].max()
    hem = np.full(Ww, -1)
    for x in range(Ww):
        w_ = low[max(0, x - rr):x + rr + 1]; w_ = w_[w_ >= 0]
        if len(w_): hem[x] = w_.max()
    below = np.zeros(parts.shape, bool)
    for x in range(Ww):
        if hem[x] >= 0: below[hem[x] + 1:, x] = True
    n, lb, st, _ = cv2.connectedComponentsWithStats((skin & ~legs & below).astype(np.uint8), connectivity=8)
    for i in range(1, n):
        if st[i, 4] < 3: continue
        m = lb == i; yy, xx = np.nonzero(m); bot = yy.max()
        top = np.array([hem[x] if hem[x] >= 0 else yy.min() for x in xx])
        t[yy, xx] = np.clip((bot - yy) / np.maximum(1, bot - top) * 255, 0, 255).astype(np.uint8); legs |= m; setab(m, bot - yy)
    # (not a hand resting on her skirt, its fingers over the hem: where her legs never rise above her hem, as in
    #  walking, leg pixels above it (the skirt's lowest row there, as below) aren't legs; rips come back below)
    if hands and legs.any():
        rr_ = max(1, int(round(H * 0.025))); Ww_ = parts.shape[1]; low_ = np.full(Ww_, -1)
        for xx in np.nonzero(skirt.any(0))[0]: low_[xx] = np.nonzero(skirt[:, xx])[0].max()
        over = np.zeros(parts.shape, bool)
        for xx in range(Ww_):
            w_ = low_[max(0, xx - rr_):xx + rr_ + 1]; w_ = w_[w_ >= 0]
            if len(w_): over[:w_.max() + 1, xx] = True
        cut = legs & over; legs &= ~cut; t[cut] = 0; ab[cut] = 0
    # (not the dark top of a boot: by a boot, nearer the boot's darkness than the leg's; and specks it leaves: the user, Dec 15)
    if legs.any():
        Lc = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB)[..., 0].astype(np.int32)
        nearb = cv2.dilate(boots.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0
        dark = legs & nearb & (Lc < (np.median(Lc[boots]) + np.median(Lc[legs])) / 2)
        n, lb, st, _ = cv2.connectedComponentsWithStats((legs & ~dark).astype(np.uint8), connectivity=8)
        dark |= legs & nearb & np.isin(lb, [i for i in range(1, n) if st[i, 4] < 4])
        legs &= ~dark; t[dark] = 0; ab[dark] = 0
    # (skin seen through the skirt: patches ringed by it, wider than tall, as a rip is: a hand resting on it is tall)
    n, lb, st, _ = cv2.connectedComponentsWithStats((skin & ~legs).astype(np.uint8), connectivity=8)
    k5 = np.ones((5, 5), np.uint8)
    for i in range(1, n):
        if st[i, 4] > (0.06 * H) ** 2 or (st[i, 3] >= 3 and st[i, 3] > st[i, 2]): continue
        m = lb == i; ring = (cv2.dilate(m.astype(np.uint8), k5) > 0) & ~m; around = parts[ring]; around = around[around > 0]
        if len(around) and (around == Sr).mean() >= 0.7: legs |= m; t[m] = 255; ab[m] = 255
    return legs, t, ab


def build_parts(M, im):
    parts = np.zeros(im.shape[:2], np.uint8)
    for i, k in enumerate(DOLL_PARTS):
        if k in M and M[k] is not None: parts[M[k] & (im[..., 3] > 0)] = i + 1
    return parts


def build(name, im, portrait, bikini=False):
    M = R.masks(im, portrait)
    M['hair'], pink = drop_pink_hair(im, M['hair']); M['skin'] = M['skin'] | pink
    lp, bl = face_parts(im, M['eyes'], M['hair'])
    M['lips'] = lp; M['blush'] = bl & ~M['freckles']
    if bikini:                    # (the bikini is its own part: off the flannel and hair it might be taken for)
        bk = lime_of(im, 150); M['bikini'] = bk
        was = M['hair']; M['hair'], _ = drop_dull_hair(im, grow_hair(im, hair_by_colour(im, bk | M['eyes'])) & ~lenses_of(im))
        light = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB)[..., 0] >= 90     # (what was wrongly hair is skin: the shadow under her chin; not outlines)
        M['skin'] = M['skin'] | (was & ~M['hair'] & ~bk & light)
        M['glasses'] = glasses_of(im, M['hair'], M['eyes']); M['hair'] &= ~M['glasses']
        for k in ('plaid', 'cuff', 'shirt', 'skirt', 'hair', 'boots'):
            if M.get(k) is not None: M[k] = M[k] & ~bk
        for k in ('plaid', 'cuff', 'shirt', 'skirt', 'boots'): M[k] = np.zeros_like(bk)
    import fashion                # (her parts as painted by hand in the fashion editor: 'doll:<name>')
    pt = fashion.painted('doll:' + name, im.shape)
    parts = build_parts(M, im)
    nofreck = None
    if not portrait and im.shape[0] > 400:
        # (the high-res body, Dec 14: its eyes and freckles are found on its head as on a portrait, since
        # the sprite-size finders miss them at this size; and a copy with no freckles, to fade them)
        h = int(im.shape[0] * HEAD); head = im[:h].copy(); HM = R.masks(head, True)
        for k in ('eyes', 'freckles'):
            m = np.zeros(im.shape[:2], bool); m[:h] = HM[k]; parts[m & (im[..., 3] > 0)] = DOLL_PARTS.index(k) + 1
        lp, bl = face_parts(head, HM['eyes'], HM['hair'])     # (her lips and blush there too)
        for k, mk in (('lips', lp), ('blush', bl & ~HM['freckles'])):
            m = np.zeros(im.shape[:2], bool); m[:h] = mk; parts[m & (im[..., 3] > 0) & (parts != DOLL_PARTS.index('bikini') + 1)] = DOLL_PARTS.index(k) + 1
        nofreck = im.copy(); nofreck[:h] = R.freckle(head, HM, 0.0)
    parts = fill_skin(im, parts, shine_from=None if portrait else int(im.shape[0] * HEAD))
    if bikini: parts[lenses_of(im) & (parts != DOLL_PARTS.index('glasses') + 1)] = 0     # (the lenses' shine isn't her skin)
    parts = drop_buttons(im, parts, portrait)
    lg, lt, la = legs_of(im, parts) if not portrait and not bikini else (None, None, None)
    if lg is not None: parts[lg] = DOLL_PARTS.index('legs') + 1
    fashion.save_found('doll:' + name, np.where(pt > 0, parts + 1, 0).astype(np.uint8) if pt is not None else np.zeros_like(parts))
    if pt is not None:
        fashion.into_masks(M, pt, DOLL_PARTS)
        if lt is None: lt, la = np.zeros_like(parts), np.zeros_like(parts)
        fashion.onto_parts(parts, lt, la, pt, im)
    flat = R.flatten(im, M['plaid'], portrait)
    cv2.imwrite(os.path.join(OUT, 'doll_%s.png' % name), im)
    cv2.imwrite(os.path.join(OUT, 'doll_%s_flat.png' % name), flat)
    cv2.imwrite(os.path.join(OUT, 'doll_%s_parts.png' % name), np.dstack([la if la is not None else np.zeros_like(parts), lt if lt is not None else np.zeros_like(parts), parts]))   # (green: how far up her leg, its share; blue: in units)
    if portrait: cv2.imwrite(os.path.join(OUT, 'doll_%s_nofreck.png' % name), R.freckle(im, M, 0.0))
    elif nofreck is not None: cv2.imwrite(os.path.join(OUT, 'doll_%s_nofreck.png' % name), nofreck)
    print(name, im.shape[1], 'x', im.shape[0], '-', ', '.join('%s %d' % (k, int((parts == i + 1).sum())) for i, k in enumerate(DOLL_PARTS)))


def bikini_frame():
    """how the bikini portrait and doll sit on the reference: (portrait scale k, its crop's left and top,
    the doll's trim left and top, the doll's width and height), for prints placed alike on both"""
    import build_people
    ref = build_people.plain_cut(cv2.imread(BIKINI, cv2.IMREAD_UNCHANGED))
    k = (195 - 128) / (238 - 172); h, w = round(330 / k), round(299 / k); top = round(172 - 128 / k); x0 = 515 - w // 2
    ys, xs = np.nonzero(ref[..., 3] > 0)
    return k, x0, top, int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1), ref, h, w


PT_NEW = {'portrait_bikini.png': 'kaitlyn - bikini - portrait - neutral.png', 'portrait_bikini_battle.png': 'kaitlyn - bikini - portrait - battle.png'}
PT_BOX, PT_W, PT_H = (54, 14, 915, 1010), 598, 660      # (what of the 1024 px portraits shows, framed as portrait.png, at twice its size)
def white_off(im):
    """a portrait on pure white with a black line round it, cut out: the white from the edges in and the gaps between her
    locks of hair (not her sunglasses' frames, eyes or teeth), the line's soft edge kept soft"""
    c = im[..., :3].astype(np.int16); w = (c.min(2) > 236).astype(np.uint8); h, wd = w.shape
    n, lab, st, _ = cv2.connectedComponentsWithStats(w, connectivity=4); out = np.zeros((h, wd), bool)
    edge = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]])))
    for i in range(1, n):
        x, y, bw, bh, ar = st[i]
        if i in edge or (ar > 30 and y > 480 and (x + bw < 300 or x > 740) and c[lab == i].min(1).mean() > 242): out |= lab == i
    near = cv2.dilate(out.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; grey = (c.max(2) - c.min(2) < 26)
    a = np.where(out, 0, 255).astype(np.float32); soft = near & grey & ~out
    a[soft] = 255 - c.mean(2)[soft]; o = np.dstack([im[..., :3], np.zeros((h, wd), np.uint8)]); o[soft, :3] = 12; o[..., 3] = np.clip(a, 0, 255).astype(np.uint8); o[out] = 0
    return o


def bikini_portraits():
    """her two portraits in her bikini, calm and for battle (the user's high-res ones, Dec 18)"""
    for f, src in PT_NEW.items():
        im = white_off(cv2.imread(os.path.join(os.path.dirname(BIKINI), src), cv2.IMREAD_UNCHANGED)); x, y, w, h = PT_BOX
        im = im[y:y + h, x:x + w].astype(np.float32); im[..., :3] *= im[..., 3:] / 255; im = cv2.resize(im, (PT_W, PT_H), interpolation=cv2.INTER_AREA)
        im[..., :3] /= np.maximum(im[..., 3:], 1) / 255; cv2.imwrite(os.path.join(OUT, f), np.clip(im, 0, 255).round().astype(np.uint8)); print(f, PT_W, 'x', PT_H)


def portrait_xy():
    """the portraits' px on the doll's measure, for a print placed alike on both: (scale, left, top, the doll's height)"""
    _, _, _, tx, ty, W, H, _, _, _ = bikini_frame(); k = (238 - 172) / (632 - 420); s = PT_BOX[3] / PT_H     # (eyes and chin: 172, 238 on the reference; 420, 632 here)
    return [round(k * s, 5), round(515 + (PT_BOX[0] - 512) * k - tx - W / 2, 2), round(172 + (PT_BOX[1] - 420) * k - ty - H, 2), H]


def main():
    if '--portraits' in sys.argv: bikini_portraits(); return
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None      # (just this one, its picture as it is: the fashion editor)
    if only:
        build(only, R.load('doll_%s.png' % only), only == 'face', only == 'bikini'); return
    if os.path.exists(BIKINI):              # (her portrait in her bikini, for the menu while she wears it: framed as portrait.png,
        bikini_portraits()                  #  her eyes about 40% down)
    if os.path.exists(BIKINI):
        import build_people
        build('bikini', trim(build_people.plain_cut(cv2.imread(BIKINI, cv2.IMREAD_UNCHANGED))), False, True)
    if os.path.exists(HIRES):
        import build_people
        build('body', trim(build_people.plain_cut(cv2.imread(HIRES, cv2.IMREAD_UNCHANGED))), False)
    else:
        s = cv2.imread(ART, cv2.IMREAD_UNCHANGED)
        build('body', trim(s[:256, :256]), False)
    build('face', R.load('portrait.png'), True)


if __name__ == '__main__':
    main()
