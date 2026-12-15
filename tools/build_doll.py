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
DOLL_PARTS = ['skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'eyes', 'boots', 'freckles', 'bikini']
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


def build(name, im, portrait, bikini=False):
    M = R.masks(im, portrait)
    M['hair'], pink = drop_pink_hair(im, M['hair']); M['skin'] = M['skin'] | pink
    if bikini:                    # (the bikini is its own part: off the flannel and hair it might be taken for)
        bk = lime_of(im, 150); M['bikini'] = bk
        was = M['hair']; M['hair'], _ = drop_dull_hair(im, grow_hair(im, hair_by_colour(im, bk | M['eyes'])) & ~lenses_of(im))
        light = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB)[..., 0] >= 90     # (what was wrongly hair is skin: the shadow under her chin; not outlines)
        M['skin'] = M['skin'] | (was & ~M['hair'] & ~bk & light)
        for k in ('plaid', 'cuff', 'shirt', 'skirt', 'hair', 'boots'):
            if M.get(k) is not None: M[k] = M[k] & ~bk
        for k in ('plaid', 'cuff', 'shirt', 'skirt', 'boots'): M[k] = np.zeros_like(bk)
    parts = np.zeros(im.shape[:2], np.uint8)
    for i, k in enumerate(DOLL_PARTS):
        if k in M and M[k] is not None: parts[M[k] & (im[..., 3] > 0)] = i + 1
    nofreck = None
    if not portrait and im.shape[0] > 400:
        # (the high-res body, Dec 14: its eyes and freckles are found on its head as on a portrait, since
        # the sprite-size finders miss them at this size; and a copy with no freckles, to fade them)
        h = int(im.shape[0] * HEAD); head = im[:h].copy(); HM = R.masks(head, True)
        for k in ('eyes', 'freckles'):
            m = np.zeros(im.shape[:2], bool); m[:h] = HM[k]; parts[m & (im[..., 3] > 0)] = DOLL_PARTS.index(k) + 1
        nofreck = im.copy(); nofreck[:h] = R.freckle(head, HM, 0.0)
    flat = R.flatten(im, M['plaid'], portrait)
    cv2.imwrite(os.path.join(OUT, 'doll_%s.png' % name), im)
    cv2.imwrite(os.path.join(OUT, 'doll_%s_flat.png' % name), flat)
    cv2.imwrite(os.path.join(OUT, 'doll_%s_parts.png' % name), np.dstack([np.zeros_like(parts), np.zeros_like(parts), parts]))
    if portrait: cv2.imwrite(os.path.join(OUT, 'doll_%s_nofreck.png' % name), R.freckle(im, M, 0.0))
    elif nofreck is not None: cv2.imwrite(os.path.join(OUT, 'doll_%s_nofreck.png' % name), nofreck)
    print(name, im.shape[1], 'x', im.shape[0], '-', ', '.join('%s %d' % (k, int((parts == i + 1).sum())) for i, k in enumerate(DOLL_PARTS)))


def main():
    if os.path.exists(BIKINI):              # (her portrait in her bikini, for the menu while she wears it: framed as portrait.png,
        import build_people                 #  her eyes 39% down and her chin 59%: from the reference's own px, eyes ~172, chin ~238)
        ref = build_people.plain_cut(cv2.imread(BIKINI, cv2.IMREAD_UNCHANGED))
        k = (195 - 128) / (238 - 172); h, w = round(330 / k), round(299 / k); top = round(172 - 128 / k); x0 = 515 - w // 2
        pt = cv2.resize(ref[top:top + h, x0:x0 + w], (299, 330), interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(OUT, 'portrait_bikini.png'), pt)
        print('portrait_bikini 299 x 330')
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
