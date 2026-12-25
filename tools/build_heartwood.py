"""The Heartwood in the garden (Dec 17, 2026): python tools/build_heartwood.py
Its six stages, the art folder's maps/garden/heartwood <n> <name>.png (on white), cut out, trimmed and packed into
assets/sprites/heartwood.webp, with js/data/heartwood.js: HEARTWOOD_ART, one [x, y, w, h, fx, fy, k] a stage (its
place in the sheet; where its foot is in it, the trunk's base, which it's sorted by and stands on; k: garden px a
sheet px). Also heartwood_line.webp (an outline round its trunk and canopy) and heartwood_parts.png (its parts).
STAGES: how tall each is drawn in the garden (garden px; the mounds by their width), and how far up
from its bottom its foot is (a share of its height: the root plate's middle)."""
import glob, json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_art as BA
import outline

STAGES = [('seed', 'w', 54, 0.48), ('sprout', 'w', 56, 0.3), ('sapling', 'h', 92, 0.07), ('young', 'h', 150, 0.08),
          ('great', 'h', 196, 0.1), ('ancient', 'h', 292, 0.1), ('eternal', 'h', 336, 0.12)]     # (the ancient one's root plate filling the clearing's ring of stones: the user, Dec 17)
# From the young tree on (GROWN), the user, Dec 17: the white left between the branches and the pale haze round the
# crown taken out wherever it is, not only where it reaches the edge (unwhite: how white a pixel is, by its lightness
# and greyness, becomes see-through, the white taken out of its colour so no pale fringe is left), and the leaves'
# teal turned toward the garden's own yellow-greens (greener: GREEN_HUE, by GREEN_K), its glowing veins and sparkles
# left cyan.
GROWN, GREEN_HUE, GREEN_K = 3, 46, 0.72


def lights_of(a, foot=0.78):
    """the last stage's own whites: its lights' and veins' bright middles (small, ringed by yellow) and the flowers at its foot"""
    c = a[..., :3].astype(np.float32); hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV); m = ((c.min(2) > 196) & (hsv[..., 1] < 60) & (a[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); keep = np.zeros(m.shape, bool); H = m.shape[0]
    for i in range(1, n):
        x, y, w, h, s = st[i]
        low = y > H * foot
        if s > (110 if low else 900): continue
        x0, y0, x1, y1 = max(0, x - 4), max(0, y - 4), x + w + 4, y + h + 4; me = (lab[y0:y1, x0:x1] == i).astype(np.uint8); rg = (cv2.dilate(me, np.ones((7, 7), np.uint8)) > 0) & (me == 0); q = hsv[y0:y1, x0:x1][rg]
        if not len(q): continue
        # (Dec 22, the user: white on its edges. A flower is ringed by grass on every side, not the pale wash at the ground's rim; a light's
        # ring is strong yellow, where the white between branches has only a pale glow round it)
        if low: ok = (a[y0:y1, x0:x1, 3][rg] > 0).mean() > 0.97 and np.mean((q[:, 0] >= 25) & (q[:, 0] <= 95) & (q[:, 1] > 40)) > 0.5
        else:
            trunk = y > H * 0.52 and (abs(x + w / 2 - m.shape[1] / 2) < m.shape[1] * 0.11 or y > H * 0.68)       # (its veins' middles, down the trunk and roots: any yellow ring)
            yel = np.mean((q[:, 0] > 12) & (q[:, 0] < 36) & (q[:, 1] > 45)); ok = yel > 0.55 if trunk else yel > 0.85 and q[:, 1].mean() > 85
        if ok: keep[y0:y1, x0:x1] |= cv2.dilate(me, np.ones((5, 5), np.uint8)) > 0
    return keep


def mend_bark(a, a0, most=90):
    """the last stage: small holes unwhite made in solid bark and leaves (a pale highlight, a sparkle), with nothing else see-through
    within `far` px, put back (a0: before unwhite); the white between its pale far leaves comes in clusters, and stays out"""
    far = 10
    hole = ((a[..., 3] < 128) & (a0[..., 3] > 0)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(hole, connectivity=4); out = a.copy()
    for i in range(1, n):
        x, y, w, h, s = st[i]
        if s > most: continue
        x0, y0, x1, y1 = max(0, x - far), max(0, y - far), x + w + far, y + h + far; me = lab[y0:y1, x0:x1] == i
        if a[y0:y1, x0:x1, 3][~me].min() < 128: continue
        v = out[y0:y1, x0:x1]; v[me] = a0[y0:y1, x0:x1][me]
    return out


def mend_trunk(a, a0, most=420):
    """the last stage, Dec 22: the tiny holes still left in its trunk and roots (a vein's white middle, a highlight; in clusters, which mend_bark
    leaves): a small see-through patch in the trunk's column or down among the roots, ringed by what's solid (or by other small holes) and by
    wood, not leaves or the pale far crown, is put back (a0: before unwhite); a patch of plain paper, a real gap between roots, stays out"""
    hsv = cv2.cvtColor(a0[..., :3], cv2.COLOR_BGR2HSV).astype(int); Hh, Ss, Vv = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    wood = ~((Hh >= 36) & (Hh <= 110) & (Ss > 55)) & ~((Vv > 200) & (Ss < 45)); paper = (a0[..., :3].min(2) > 236) & (Ss < 14)
    hole = ((a[..., 3] < 250) & (a0[..., 3] > 0)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(hole, connectivity=8); out = a.copy(); H, W = hole.shape
    solid = (a[..., 3] >= 128) | np.isin(lab, [j for j in range(1, n) if st[j][4] <= most])
    for i in range(1, n):
        x, y, w, h, s = st[i]; cx, cy = x + w / 2, y + h / 2
        if s > most or not (cy > H * 0.69 or (cy > H * 0.44 and abs(cx - W * 0.5) < W * 0.085)): continue
        x0, y0, x1, y1 = max(0, x - 5), max(0, y - 5), x + w + 5, y + h + 5; me = (lab[y0:y1, x0:x1] == i).astype(np.uint8); rg = (cv2.dilate(me, np.ones((9, 9), np.uint8)) > 0) & (me == 0)
        so = solid[y0:y1, x0:x1]
        if so[rg].mean() < 0.8 or wood[y0:y1, x0:x1][rg & so].mean() < 0.8: continue
        if s > 40 and paper[y0:y1, x0:x1][me > 0].mean() > 0.5: continue
        v = out[y0:y1, x0:x1]; v[me > 0] = a0[y0:y1, x0:x1][me > 0]
    return out


def defringe(a, keep, deep=2.5):
    """the last stage: the pale rim the white left along its cut edges (leaves, moss tips, the gaps between branches): within `deep` px of
    the edge a pale pixel takes the colour of the nearest one further in, and the outermost fade by how pale they were; its lights (keep) left"""
    al = a[..., 3]; solid = (al >= 128).astype(np.uint8); d = cv2.distanceTransform(solid, cv2.DIST_L2, 3)
    inner = (d > deep).astype(np.uint8)
    _, lab = cv2.distanceTransformWithLabels(1 - inner, cv2.DIST_L2, 3, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(inner); src = np.zeros((lab.max() + 1, 3), np.float32); src[lab[ys, xs]] = a[ys, xs, :3]
    near = src[lab]
    c = a[..., :3].astype(np.float32); hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32)
    p = np.clip((c.min(2) - 150) / 60, 0, 1) * np.clip((90 - hsv[..., 1]) / 50, 0, 1)
    p = np.where((al > 0) & (d <= deep) & ~keep, p, 0)
    out = a.copy(); out[..., :3] = np.clip(c * (1 - p[..., None]) + near * p[..., None], 0, 255).astype(np.uint8)
    na = al.astype(np.float32) * np.where(d <= 1.5, 1 - 0.85 * p, 1); na[na < 24] = 0; out[..., 3] = na.astype(np.uint8)
    return out


def unwhite(a):
    c = a[..., :3].astype(np.float32); hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32)
    w = np.clip((c.min(2) - 200) / 45, 0, 1) * np.clip((50 - hsv[..., 1]) / 35, 0, 1)
    keep = np.clip(1 - w, 0, 1)
    f = (c - 255 * w[..., None]) / np.maximum(keep, 0.05)[..., None]
    out = a.copy(); out[..., :3] = np.clip(np.where(keep[..., None] > 0.05, f, c), 0, 255).astype(np.uint8)
    al = a[..., 3].astype(np.float32) * keep; al[al < 24] = 0
    # the haze: pale, greenish patches reached from what's already see-through (so the bark's own light parts, ringed by
    # darker bark, stay), see-through by how pale they are
    pale = (c.min(2) > 180) & (hsv[..., 1] >= 16) & (hsv[..., 1] < 70) & (hsv[..., 0] >= 35) & (hsv[..., 0] <= 100) & (al > 0)      # (tinted green: the bark's own light grey isn't)
    lum = c.mean(2); m1 = cv2.blur(lum, (7, 7)); rough = np.sqrt(np.maximum(cv2.blur(lum * lum, (7, 7)) - m1 * m1, 0))
    pale &= rough < 7                    # (and smooth, a wash: not the veins' thin lines against dark bark)
    seen = (al < 128).astype(np.uint8); k3 = np.ones((3, 3), np.uint8)
    for _ in range(400):
        grown = cv2.dilate(seen, k3) & (seen | pale.astype(np.uint8))
        if (grown == seen).all(): break
        seen = grown
    haze = (seen > 0) & pale
    hz = np.clip((c.min(2) - 165) / 50, 0, 1) * np.clip((80 - hsv[..., 1]) / 50, 0, 1)
    al = np.where(haze, al * (1 - hz), al); al[al < 24] = 0
    out[..., 3] = al.astype(np.uint8); return out


def greener(a):
    hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    leaf = (h >= 66) & (h <= 110) & (s > 30) & ~((v > 225) & (s > 80))
    hsv[..., 0] = np.where(leaf, h - GREEN_K * (h - GREEN_HUE), h)
    out = a.copy(); out[..., :3] = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR); return out


# A second sheet with a thin dark line round each stage, heartwood_line.webp, laid out the same (each picture padded by
# PAD first), for the user to try against the plain one (?hwline=1 in the address: js/44-trees.js). LINE: how thick, in
# sheet px.
PAD, LINE = 4, 2.2
# Its parts (the user, Dec 17: base, trunk and canopy as layers, for its shadows and outline): heartwood_parts.png, laid
# out as the sheet, each pixel's part times PART_STEP (1 base: its roots and the ground round them; 2 trunk: the bark and
# branches; 3 canopy: the leaves). PLATE: each stage's root plate as an oval round its foot, garden px (rx, ry, its middle
# below the foot, and how wide the trunk is either side, which is trunk even inside the oval); None: all of it base (the
# seed). Below the oval's middle is base too. Leaves by colour (green to teal, strong); the moss and bark the trunk.
PART_STEP = 80
PLATE = [None, (28, 12, 0, 2), (23, 9, -4, 3), (37, 13, -5, 8), (78, 22, -9, 24), (95, 26, -6, 30), (126, 34, -8, 34)]


def parts_of(a, i, fx, fy, kk):
    h, w = a.shape[:2]; on = a[..., 3] > 40
    lab = np.zeros((h, w), np.uint8)
    if PLATE[i] is None: lab[on] = 1; return lab
    rx, ry, cy, th = PLATE[i]
    hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV); H, S, V = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    yy, xx = np.mgrid[0:h, 0:w]; dx = (xx - fx) * kk; dy = (yy - fy) * kk
    plate = ((dx / rx) ** 2 + ((dy - cy) / ry) ** 2 < 1) | (dy > cy)
    leaf = (H >= 25) & (H <= 110) & (S > 45) & (V > 35)
    # (by colour, Dec 17: dirt and grass near its base are ground, wherever they are, its back rim and the tufts round
    # its trunk too; the trunk's own foot is only its grey bark; so none of its ground casts a shadow)
    ground = ((H >= 4) & (H <= 24) & (S > 45)) | ((H >= 25) & (H <= 95) & (S > 30))
    band = (dy > cy - ry * 2.2) & (np.abs(dx) < rx * 1.1)
    bark = (S < 45) & ~ground
    column = (np.abs(dx) < th) & bark & (dy < cy + ry * 0.3)
    trunkw = (np.abs(dx) < th) & (dy < cy)                     # (its trunk's width, above the base's middle: its glowing veins are green too)
    base = plate & ~(trunkw & ~ground) | (band & ground & ~trunkw)
    lab[on & base] = 1; lab[on & base & column] = 2
    lab[on & ~base] = 2; lab[on & ~base & leaf] = 3
    return lab


# The outline: round its trunk and canopy only, none where they meet its base, so the base melts into the ground.
def line_of(a, lab, outer=False):
    up = a.copy(); up[..., 3] = np.where(lab >= 2, a[..., 3], 0)
    ln = outline.even_line(up, LINE, own_dark=True)
    near_base = cv2.dilate((lab == 1).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    pix = (up[..., 3] == 0) & (ln[..., 3] > 0) & ~near_base & (a[..., 3] < 40)
    if outer:                 # (the last stage: no line round the small gaps inside its crown, which read as dark specks: only what's open to the outside)
        n, cc, st, _ = cv2.connectedComponentsWithStats((a[..., 3] < 40).astype(np.uint8), connectivity=4); pix &= np.isin(cc, [j for j in range(1, n) if st[j][4] > 1500])
    out = a.copy(); out[pix] = ln[pix]
    can = cv2.dilate((lab == 3).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    lab = lab.copy(); lab[pix] = np.where(can[pix], 3, 2)
    return out, lab


# Faint green lines the painting's glow left standing beside the Ancient tree's trunk, a boxy ghost of it (Dec 24): inside these (a stage's own px, as
# packed), whatever pale is joined to the open air goes, up to the trunk's dark outline.
GHOST = {5: [[(272, 592), (300, 592), (300, 545), (330, 545), (330, 690), (272, 690)], [(478, 548), (471, 553), (463, 563), (459, 574), (452, 583), (452, 598), (454, 611), (453, 628), (456, 635), (461, 646), (462, 662), (460, 671), (461, 690), (489, 690), (489, 570), (478, 570)]]}


def no_ghosts(a, i):
    if i not in GHOST: return a
    m = np.zeros(a.shape[:2], np.uint8)
    for q in GHOST[i]: cv2.fillPoly(m, [np.array(q, np.int32)], 1)
    lum = a[..., :3].astype(np.float32) @ np.array([0.11, 0.59, 0.3], np.float32)
    free = ((a[..., 3] < 12) | ((lum > 120) | (a[..., 3] < 110)) & (m > 0)).astype(np.uint8)
    n, cc = cv2.connectedComponents(free, connectivity=4); air = np.isin(cc, np.unique(cc[(a[..., 3] < 12) & (free > 0)]))
    a = a.copy(); a[air & (m > 0)] = 0; return a


DENSITY = 3.2           # (sheet px a garden px: as sharp as the garden's painting, 3.56)


def main():
    items, meta = [], {}
    for i, (name, by, size, foot) in enumerate(STAGES):
        f = glob.glob(os.path.join(BA.SRC, 'maps', 'garden', 'heartwood %d *' % (i + 1)))
        if not f: raise SystemExit('no heartwood %d' % (i + 1))
        a = BA.remove_white(BA.load(f[0]))
        if i >= GROWN:
            keep = lights_of(a) if name == 'eternal' else None; a0 = a; a = unwhite(a)
            if keep is not None: a = np.where((keep & (a0[..., 3] > 0))[..., None], a0, a); a = mend_trunk(defringe(mend_bark(a, a0), keep), a0)
            if name != 'eternal': a = greener(a)         # (the last, made Dec 21, has its own green and gold)
        a = BA.trim(a)
        h, w = a.shape[:2]; k = size / (w if by == 'w' else h)       # (garden px a picture px)
        s = min(1.0, k * DENSITY); a = BA.shrink(a, s) if s < 1 else a
        h0 = a.shape[0]; a = no_ghosts(cv2.copyMakeBorder(a, PAD, PAD, PAD, PAD, cv2.BORDER_CONSTANT), i)
        items.append((str(i), a)); meta[i] = (k / s, PAD + h0 * (1 - foot))
        print('heartwood', i + 1, name, a.shape[1], 'x', a.shape[0])
    sheet, pos = BA.pack(items, 2048)
    cv2.imwrite(os.path.join(BA.ROOT, 'assets', 'sprites', 'heartwood.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 90])
    lined = np.zeros_like(sheet); parts = np.zeros(sheet.shape[:2], np.uint8)
    for key, a in items:
        i = int(key); x, y, w, h = pos[key]; kk, fy = meta[i]
        lab = parts_of(a, i, w / 2, fy, kk)
        lined[y:y + h, x:x + w], lab = line_of(a, lab, outer=i == len(STAGES) - 1)
        parts[y:y + h, x:x + w] = lab * PART_STEP
    cv2.imwrite(os.path.join(BA.ROOT, 'assets', 'sprites', 'heartwood_line.webp'), lined, [cv2.IMWRITE_WEBP_QUALITY, 90])
    cv2.imwrite(os.path.join(BA.ROOT, 'assets', 'sprites', 'heartwood_parts.png'), parts, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    art = []
    for i in range(len(STAGES)):
        x, y, w, h = pos[str(i)]; k, fy = meta[i]
        art.append([x, y, w, h, round(w / 2, 1), round(fy, 1), round(k, 5)])
    with open(os.path.join(BA.ROOT, 'js', 'data', 'heartwood.js'), 'w', encoding='utf-8') as fh:
        fh.write('/* written by tools/build_heartwood.py */\nconst HEARTWOOD_ART=' + json.dumps(art, separators=(',', ':')) + ';\n')
    print('heartwood.webp', sheet.shape[1], 'x', sheet.shape[0])


if __name__ == '__main__':
    main()
