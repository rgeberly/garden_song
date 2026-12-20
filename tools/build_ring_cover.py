"""The two outer stone rings in the garden, covered over with grass until Two More Rings is bought (the user, Dec 20: it wasn't
clear which rings could be used, as all four are painted alike).

For each garden painting (assets/places/garden_<season>.webp and garden_withered.webp) and each ring, the lawn round it is
searched for the patch of its size that's most like the grass right round the ring (its colour, and as little edge as it has:
no stones, paths, pergola or plants), and that patch is blended in over the ring (cv2.seamlessClone, so the light across it
matches), its edge feathered. The patches are kept as assets/sprites/ringcover_<look>.webp (see-through round them) with
js/data/ringcover.js: RING_COVER[look] = {boxes: [[x, y, w, h], ...] in garden px (864 across), src: where each is in the
sheet}, in the order of RINGS. The game draws them over the painting while the rings are locked (drawRingCovers, 02-world.js).
(The first try, Dec 20, copied the grass from straight below each ring: under the right one that's the stepping stones and
the pergola.)

  python tools/build_ring_cover.py [looks] [--check DIR]      (--check: before and after, close up, for every look)
"""
import os, sys, json
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GW = 864                                        # the garden's own px across
RINGS = [(329, 296), (533, 295)]                # their middles (GARDEN.plots 23 and 24)
R = (38, 27)                                    # the ring and the shade round its stones: half across, half down (garden px)
FEATHER = 4                                     # the patch's soft edge, past the ring (garden px)
SEARCH = 130                                    # how far round the ring its grass is taken from (garden px)
PATCH = 13                                      # the patches it's filled with (the painting's px)
REFINE_NEAR = 60                                # (how far round the ring that pass looks: garden px)
EVEN_SIG, EVEN_RAMP = 6, 16                     # (evening its light: how broad, and how far in from its edge it's fully done: painting px)
REFINE = 2                                      # how many times the patches are matched again and blended (refine)
LOOKS = ['spring', 'summer', 'fall', 'winter', 'withered']
PARTS = os.path.join(ROOT, 'tools', 'ringcover_parts')      # (each look's boxes, as made)
AVOID = [(393, 320), (469, 320), (329, 296), (533, 295)]      # (never a patch with a ring in it: the four rings)


def ellipse_mask(h, w, cx, cy, rx, ry):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    return np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)


def masked_ssd(img, img2, tp, known):
    """the squared difference between tp and every patch of img, over only what's known of tp (known: 1 or 0), as
    sum(known*I^2) - 2*sum(known*T*I) + sum(known*T^2): unmasked correlations, far quicker than a masked matchTemplate"""
    a = cv2.matchTemplate(img2, known, cv2.TM_CCORR)
    b = sum(cv2.matchTemplate(np.ascontiguousarray(img[..., c]), np.ascontiguousarray(tp[..., c] * known), cv2.TM_CCORR) for c in range(3))
    return a - 2 * b + float((known[..., None] * tp * tp).sum())


def inpaint(img, hole, avoid, patch=PATCH):
    """Fill hole (True: to fill) from the rest of img, a patch at a time (exemplar-based, as Criminisi et al.): the
    surest spot on the hole's edge first (most of its patch already there), filled from the patch elsewhere in img that best
    matches what's there of it (cv2.matchTemplate, masked), never one in avoid (the other rings, the hole itself)."""
    img = img.astype(np.float32).copy(); hole = hole.copy(); H, W = hole.shape; r = patch // 2
    conf = (~hole).astype(np.float32)
    # (a source patch must be wholly known and clear of what's avoided)
    bad = (hole | avoid).astype(np.uint8)
    srcok = cv2.dilate(bad, np.ones((patch, patch), np.uint8)) == 0
    srcok[:r, :] = srcok[-r:, :] = False; srcok[:, :r] = srcok[:, -r:] = False
    okmap = srcok[r:H - r, r:W - r]                                   # (where matchTemplate's results are)
    kern = np.ones((patch, patch), np.float32)
    img2 = (img * img).sum(axis=2)
    while hole.any():
        front = hole & (cv2.dilate((~hole).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
        ys, xs = np.nonzero(front)
        c = cv2.filter2D(conf, -1, kern / kern.sum(), borderType=cv2.BORDER_CONSTANT)
        i = int(np.argmax(c[ys, xs])); y, x = int(np.clip(ys[i], r, H - r - 1)), int(np.clip(xs[i], r, W - r - 1))
        tp = img[y - r:y + r + 1, x - r:x + r + 1]; known = (~hole[y - r:y + r + 1, x - r:x + r + 1]).astype(np.float32)
        res = masked_ssd(img, img2, tp, known)
        res[~okmap] = np.inf; res[~np.isfinite(res)] = np.inf
        j = int(np.argmin(res)); sy, sx = divmod(j, res.shape[1])
        sp = img[sy:sy + patch, sx:sx + patch]; m = hole[y - r:y + r + 1, x - r:x + r + 1]
        tp[m] = sp[m]
        conf[y - r:y + r + 1, x - r:x + r + 1][m] = c[y, x]
        hole[y - r:y + r + 1, x - r:x + r + 1][m] = False
    return np.clip(img, 0, 255).astype(np.uint8)


def refine(img, hole, avoid, patch=PATCH, iters=REFINE):
    """Then (as Wexler et al.) every patch overlapping the hole, half a patch apart, finds its best match again, and each
    pixel of the hole becomes the blend of all the matches over it, weighted to their middles: no seams between patches."""
    out = img.astype(np.float32).copy(); H, W = hole.shape; r = patch // 2; step = max(2, patch // 2)
    bad = (hole | avoid).astype(np.uint8)
    srcok = cv2.dilate(bad, np.ones((patch, patch), np.uint8)) == 0
    srcok[:r, :] = srcok[-r:, :] = False; srcok[:, :r] = srcok[:, -r:] = False
    okmap = srcok[r:H - r, r:W - r]
    win = np.outer(np.hanning(patch + 2)[1:-1], np.hanning(patch + 2)[1:-1]).astype(np.float32)[..., None]
    ys, xs = np.nonzero(hole); y0, y1, x0, x1 = max(r, ys.min() - r), min(H - r - 1, ys.max() + r), max(r, xs.min() - r), min(W - r - 1, xs.max() + r)
    for _ in range(iters):
        acc = np.zeros_like(out); wacc = np.zeros(out.shape[:2] + (1,), np.float32)
        for y in range(y0, y1 + 1, step):
            for x in range(x0, x1 + 1, step):
                if not hole[y - r:y + r + 1, x - r:x + r + 1].any(): continue
                tp = out[y - r:y + r + 1, x - r:x + r + 1]
                res = cv2.matchTemplate(out, tp, cv2.TM_SQDIFF); res[~okmap] = np.inf
                j = int(np.argmin(res)); sy, sx = divmod(j, res.shape[1])
                acc[y - r:y + r + 1, x - r:x + r + 1] += out[sy:sy + patch, sx:sx + patch] * win
                wacc[y - r:y + r + 1, x - r:x + r + 1] += win
        m = hole & (wacc[..., 0] > 1e-4)
        out[m] = acc[m] / wacc[m]
    return np.clip(out, 0, 255).astype(np.uint8)


def even_light(sub, filled, hole, sig=EVEN_SIG, ramp=EVEN_RAMP):
    """the fill's light evened out to the lawn's round it (a patch from a darker or lighter stretch had left a faint block):
    its broad light taken off and the lawn's, carried smoothly in from round the ring, put on instead; nothing changes at the
    fill's edge, more toward its middle"""
    out = ~(cv2.dilate(hole.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
    base = np.clip(cv2.GaussianBlur(sub.astype(np.float32), (0, 0), 4), 0, 255).astype(np.uint8)
    tgt = cv2.GaussianBlur(cv2.inpaint(base, (~out).astype(np.uint8) * 255, 25, cv2.INPAINT_TELEA).astype(np.float32), (0, 0), sig)
    own = cv2.GaussianBlur(filled.astype(np.float32), (0, 0), sig)
    wg = np.clip(cv2.distanceTransform(hole.astype(np.uint8), cv2.DIST_L2, 5) / ramp, 0, 1)[..., None]
    return np.clip(filled.astype(np.float32) + (tgt - own) * wg, 0, 255).astype(np.uint8)


def ring_hole(im, lab, cx, cy, rx, ry, withered):
    """what's to go: the ring (an ellipse round its stones and their shade), and in the withered garden the dead stalks
    standing up out of it (darker than the lawn, joined to the ring)"""
    H, W = im.shape[:2]
    d = ellipse_mask(H, W, cx, cy, rx, ry)
    hole = d <= 1
    if withered:
        band = (d > 1.15) & (d < 1.9)
        ref = np.median(lab[band], axis=0)
        k = W / GW
        box = np.zeros_like(hole); box[int(cy - ry - 40 * k):int(cy), int(cx - rx * 1.1):int(cx + rx * 1.1)] = True
        dark = box & (lab[..., 0] < ref[0] - 12) & (np.linalg.norm(lab - ref, axis=2) > 18)
        # (never the border stones above the ring, nor their dark outlines: pale and greyish, and a few px round them)
        stone = (lab[..., 0] > ref[0] + 14) & (np.hypot(lab[..., 1] - 128, lab[..., 2] - 128) < np.hypot(ref[1] - 128, ref[2] - 128) * 0.8)
        stone = cv2.morphologyEx(stone.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        dark &= ~(cv2.dilate(stone, np.ones((int(5 * k) | 1, int(5 * k) | 1), np.uint8)) > 0)
        dark = cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        n, labl = cv2.connectedComponents((dark | hole).astype(np.uint8), connectivity=8)
        keep = np.unique(labl[hole]); keep = keep[keep > 0]
        stalks = np.isin(labl, keep) & ~hole
        hole |= cv2.dilate(stalks.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    return hole


def cover(im, lab, cx, cy, others, withered):
    k = im.shape[1] / GW
    rx, ry = R[0] * k, R[1] * k
    pad = int(SEARCH * k)
    x0, y0 = max(0, int(cx * k - pad)), max(0, int(cy * k - pad)); x1, y1 = min(im.shape[1], int(cx * k + pad)), min(im.shape[0], int(cy * k + pad))
    sub, sl = im[y0:y1, x0:x1], lab[y0:y1, x0:x1]
    hole = ring_hole(sub, sl, cx * k - x0, cy * k - y0, rx, ry, withered)
    avoid = np.zeros_like(hole)
    for ax, ay in others:
        avoid |= ellipse_mask(*hole.shape, ax * k - x0, ay * k - y0, rx * 1.25, ry * 1.4) <= 1
    # (nor anything much lighter or darker than the lawn round the ring: stones, paths, the deck, their outlines)
    d = ellipse_mask(*hole.shape, cx * k - x0, cy * k - y0, rx, ry); band = (d > 1.15) & (d < 1.9) & ~hole
    ref = np.median(sl[band], axis=0)
    avoid |= cv2.dilate((np.abs(sl[..., 0] - ref[0]) > 34).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    filled = inpaint(sub, hole, avoid)
    # (the blending pass looks a little nearer the ring: quicker, and the light's more alike there)
    ys, xs = np.nonzero(hole); q = int(REFINE_NEAR * k)
    ry0, ry1, rx0, rx1 = max(0, ys.min() - q), min(hole.shape[0], ys.max() + q), max(0, xs.min() - q), min(hole.shape[1], xs.max() + q)
    filled[ry0:ry1, rx0:rx1] = refine(filled[ry0:ry1, rx0:rx1], hole[ry0:ry1, rx0:rx1], avoid[ry0:ry1, rx0:rx1])
    filled = even_light(sub, filled, hole)
    ys, xs = np.nonzero(hole); fe = int(FEATHER * k)
    bx0, by0, bx1, by1 = xs.min() - fe, ys.min() - fe, xs.max() + fe + 1, ys.max() + fe + 1
    a = cv2.GaussianBlur(cv2.dilate(hole.astype(np.uint8) * 255, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.2)
    a[hole] = 255
    rgba = np.dstack([filled, np.clip(a, 0, 255).astype(np.uint8)])[by0:by1, bx0:bx1]
    return rgba, ((x0 + bx0) / k, (y0 + by0) / k, (bx1 - bx0) / k, (by1 - by0) / k)


def main():
    check = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    os.makedirs(PARTS, exist_ok=True)
    only = [a for a in sys.argv[1:] if a in LOOKS]
    data = {}
    for s in only or LOOKS:
        f = os.path.join(ROOT, 'assets', 'places', 'garden_%s.webp' % s)
        im = cv2.imread(f)
        if im is None:
            print('no', f); continue
        lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
        parts, boxes = [], []
        for cx, cy in RINGS:
            p, box = cover(im, lab, cx, cy, [q for q in AVOID if q != (cx, cy)], s == 'withered'); parts.append(p); boxes.append([round(v, 2) for v in box])
            print(s, (cx, cy), 'filled', p.shape[1], 'x', p.shape[0], flush=True)
        H = max(p.shape[0] for p in parts); sheet = np.zeros((H, sum(p.shape[1] for p in parts) + 2, 4), np.uint8); x = 0
        for p in parts:
            sheet[:p.shape[0], x:x + p.shape[1]] = p; x += p.shape[1] + 2
        cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'ringcover_%s.webp' % s), sheet, [cv2.IMWRITE_WEBP_QUALITY, 95])
        data[s] = {'boxes': boxes, 'src': [[sum(q.shape[1] + 2 for q in parts[:i]), 0, p.shape[1], p.shape[0]] for i, p in enumerate(parts)]}
        if check:
            k = im.shape[1] / GW; v = im.copy()
            for p, (bx, by, bw, bh) in zip(parts, boxes):
                X, Y = int(round(bx * k)), int(round(by * k)); ph, pw = p.shape[:2]
                a = p[:, :, 3:4] / 255.0; v[Y:Y + ph, X:X + pw] = (p[:, :, :3] * a + v[Y:Y + ph, X:X + pw] * (1 - a)).astype(np.uint8)
            os.makedirs(check, exist_ok=True)
            for i, (cx, cy) in enumerate(RINGS):
                x0, y0, x1, y1 = [int(q * k) for q in (cx - 70, cy - 55, cx + 70, cy + 55)]
                pair = np.hstack([im[y0:y1, x0:x1], np.full((y1 - y0, 6, 3), 40, np.uint8), v[y0:y1, x0:x1]])
                cv2.imwrite(os.path.join(check, 'ring%d_%s.png' % (i, s)), cv2.resize(pair, None, fx=0.85, fy=0.85, interpolation=cv2.INTER_AREA))
        with open(os.path.join(PARTS, s + '.json'), 'w') as fh: json.dump(data[s], fh)
    # (each look's own, kept apart, so several can be made at once: the data file is all of them that have been made)
    for f in sorted(os.listdir(PARTS)):
        if f.endswith('.json') and f[:-5] in LOOKS: data[f[:-5]] = json.load(open(os.path.join(PARTS, f)))
    with open(os.path.join(ROOT, 'js', 'data', 'ringcover.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* grass over the garden\'s two outer stone rings while they\'re locked (tools/build_ring_cover.py) */\n')
        fh.write('const RING_COVER=' + json.dumps({s: data[s] for s in LOOKS if s in data}, separators=(',', ':')) + ';\n')
    print('done', list(data))


if __name__ == '__main__':
    main()
