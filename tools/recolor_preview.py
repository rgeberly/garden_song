"""Previews of Kaitlyn in other colours: her flannel, her skirt and her hair, each recoloured on
its own, so any flannel goes with any skirt and any hair (a proposal: nothing here is in the game
yet). Contact sheets go to overnight/ (made for the user to pick from).

How each part is found (masks):
  flannel  what build_red.py's recolor changes: the plaid, its cuffs and the white shirt under it
           (the plaid is told from the rest by its green; the shirt can go white, black or stay)
  skirt    the denim: big stretches of blue
  hair     her red-orange: strongly coloured warm pixels in big pieces, kept to where hair can
           be (the top part of her figure on the map) and off her skin: by her face, ears and
           neck only the strongest red counts, and her earrings never (off_skin)
  eyes     her irises' green (eyes): coloured contact lenses
Each colour is a tint that keeps the shading: in Lab, every pixel keeps how much lighter or
darker it was than its part's average, around the new colour (tint).

    python tools/recolor_preview.py"""
import os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_red

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'assets', 'sprites')
OUT = os.path.join(ROOT, 'overnight')


def load(name):
    return cv2.imread(os.path.join(SPR, name), cv2.IMREAD_UNCHANGED)


def walk_frame(row, col, sheet='kaitlyn_walk.webp', cw=98, ch=192):
    a = load(sheet)
    return a[row * ch:(row + 1) * ch, col * cw:(col + 1) * cw].copy()


def masks(im, portrait=False):
    a = im[..., 3]
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV).astype(np.int32)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    red, P = build_red.recolor(im, tight=portrait, parts=True)
    changed = (np.abs(red[..., :3].astype(int) - im[..., :3].astype(int)).sum(2) > 6) & (a > 0)
    plaid = P['plaid'] & changed
    cuff = P['cuff'] & changed
    shirt = (P['shirt'] | P['rim']) & changed & ~plaid & ~cuff
    denim = ((H >= 95) & (H <= 135) & (S >= 35) & (V >= 30) & (a > 0)).astype(np.uint8)
    denim = big(denim, 0.01)
    if not portrait:                               # (a rolled cuff as pale as the battle stance's is taken for plaid)
        pale = (plaid & (S < 62) & (V >= 125)).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(pale, connectivity=8)
        keep = np.zeros(n, bool); keep[1:] = st[1:, 4] >= 12
        cuff = cuff | keep[lab]; plaid = plaid & ~keep[lab]
    n, lab, st, _ = cv2.connectedComponentsWithStats(shirt.astype(np.uint8), connectivity=8)
    if n > 2:                                      # (a bit of 'shirt' that's mostly by the skirt is the skirt's own)
        biggest = 1 + int(np.argmax(st[1:, 4]))
        for i in range(1, n):
            if i == biggest: continue
            m = (lab == i).astype(np.uint8)
            ring = (cv2.dilate(m, np.ones((3, 3), np.uint8)) > 0) & (m == 0) & (a > 0)
            if ring.any() and denim[ring].mean() > 0.3: shirt &= lab != i
    warm = (((H <= 20) | (H >= 172)) & (S >= 115) & (V >= 45) & (a > 0)).astype(np.uint8)
    warm = cv2.morphologyEx(warm, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    if not portrait:
        ys, xs = np.nonzero(a > 0)
        top, bot = ys.min(), ys.max()
        warm[int(top + (bot - top) * 0.5):] = 0           # (hair hangs no lower than her middle on the map; boots stay brown)
    hair = big(warm, 0.03) & (a > 0) & ~changed & ~(denim > 0)
    hair = off_skin(im, hair, portrait)
    iris = eyes(im, portrait, changed, hair)
    Lq, Cq, hq = lch(im)                          # (and the green fringe round the plaid, where it blends into its outline)
    fringe = (cv2.dilate(plaid.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (hq > 75) & (hq < 200) & (Cq > 5) & (a > 0)
    plaid = plaid | (fringe & ~iris & ~cuff & ~shirt & ~hair)
    sk = skin_all(im, portrait, hair | plaid | cuff | shirt | (denim > 0) | iris)
    bt = boots(im, portrait, sk | (denim > 0))
    sk &= ~bt
    return {'plaid': plaid, 'cuff': cuff, 'shirt': shirt, 'skirt': denim > 0, 'hair': hair, 'eyes': iris,
            'boots': bt, 'skin': sk, 'freckles': freckles(im, sk, portrait, iris), 'portrait': portrait}


def boots(im, portrait, avoid):
    """her boots: the brown leather low on her figure (darker than her skin), in big pieces; their
    dark outline stays as it is"""
    a = im[..., 3] > 0
    if portrait: return np.zeros_like(a)
    L, C, h = lch(im)
    ys, xs = np.nonzero(a); top, bot = ys.min(), ys.max()
    low = np.zeros_like(a); low[int(top + (bot - top) * 0.72):] = True
    b = a & low & (h > 10) & (h < 85) & (C >= 10) & (L >= 45) & (L < 150) & ~avoid   # (not the dark outline, so
    return big(b, 0.15)                                                              #  her legs' don't join on)


def skin_all(im, portrait, avoid):
    """all her skin, its shading too: warm, softly coloured pixels joined to the light skin"""
    a = im[..., 3] > 0
    L, C, h = lch(im)
    core = skin_of(im, avoid, 0.004)
    warm = a & (h > 15) & (h < 80) & (C >= 6) & (C < 60) & (L >= 70) & ~avoid
    sk = core.copy()
    for _ in range(4 if portrait else 3):              # (grow into the shading a step at a time, only where it darkens
        nb = cv2.dilate(np.where(sk, L, 0).astype(np.float32), np.ones((3, 3), np.uint8))   #  gradually, not across an edge
        sk = sk | (warm & (nb > 0) & (nb - L < 60))                                     #  such as a boot's top)
    return sk


def freckles(im, skin, portrait, iris=None):
    """her freckles: small dots on her face's skin darker than the skin round them (portraits)"""
    if not portrait: return np.zeros_like(skin)
    L, C, h = lch(im)
    ys, xs = np.nonzero(im[..., 3] > 0); top, bot = ys.min(), ys.max()
    face = np.zeros_like(skin); face[int(top + (bot - top) * 0.35):int(top + (bot - top) * 0.62)] = True
    med = cv2.medianBlur(L.astype(np.uint8), 7).astype(np.float32)
    dots = skin & face & (L < med - 5)
    inner = cv2.erode((skin | dots).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0     # (well inside her face: not
    dots &= inner                                                                          #  by her eyes, ears or jaw)
    if iris is not None and iris.any():               # (nor her nose's own shadow, below between her eyes)
        ys, xs = np.nonzero(iris); cx = int(xs.mean()); eb = ys.max()
        dots[eb + 6:eb + 30, cx - 7:cx + 8] = False
    n, lab, st, _ = cv2.connectedComponentsWithStats(dots.astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] <= 6
    return keep[lab]


def lch(im):
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    return L, np.hypot(A, B), np.degrees(np.arctan2(B, A))


def skin_of(im, avoid, share=0.05):
    """her skin: light, softly coloured warm pixels in big pieces (face, neck, arms, legs; with a
    small share, her ears too)"""
    L, C, h = lch(im)
    skin = (im[..., 3] > 0) & (L > 150) & (C > 8) & (C < 45) & (h > 20) & (h < 80) & ~avoid
    return big(skin, share)


def off_skin(im, hair, portrait):
    """keep the hair off her face: near her skin only strongly coloured hair counts (not the
    skin's own shading, her ears or the face's dark outline);
    gold (her earrings) never; then the specks this leaves are dropped"""
    L, C, h = lch(im)
    if not portrait:                               # (on the map her ear peeks out of her hair: pale pixels a few
        near = cv2.dilate(skin_of(im, hair, 0.004).astype(np.uint8), np.ones((5, 13), np.uint8)) > 0   # px beside her face, not above it)
        hair = hair & ~(near & (L > 140) & (C / np.maximum(L, 1) < 0.22))
    skin = skin_of(im, hair, 0.004)
    r = 7 if portrait else 3
    band = cv2.dilate(skin.astype(np.uint8), np.ones((r, r), np.uint8)) > 0
    strong = (C >= (38 if portrait else 28)) & (C / np.maximum(L, 1) >= 0.28) & (L >= 45)
    gold = ((h > 58) & (h < 95) & (C > 35) & (L > 90)).astype(np.uint8)          # (her earrings, and round them)
    gold = cv2.dilate(big(gold, 0.0).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0 if portrait else np.zeros_like(hair)
    n, lab, st, _ = cv2.connectedComponentsWithStats(skin.astype(np.uint8), connectivity=8)
    if n > 2:                                      # (her ears: small pieces of skin; over them and a little round
        biggest = st[1:, 4].max()                  #  them only the strongest red is hair, as the hair hides the top)
        ears = np.isin(lab, [i for i in range(1, n) if st[i, 4] < biggest * 0.1]).astype(np.uint8)
        up, side = (36, 8) if portrait else (6, 1)
        near_ear = cv2.dilate(ears, np.ones((up + side + 1, 2 * side + 1), np.uint8), anchor=(side, side)) > 0
        hair = hair & ~(near_ear & ~((C >= (42 if portrait else 30)) & (C / np.maximum(L, 1) >= (0.38 if portrait else 0.34)) & (L >= 50)))
    pale = (L > 165) & (C / np.maximum(L, 1) < 0.22)                            # (pale and soft by her skin is skin)
    by_skin = cv2.dilate(skin.astype(np.uint8), np.ones((2 * r - 1, 2 * r - 1), np.uint8)) > 0
    hair = hair & ~(band & ~strong) & ~(pale & by_skin) & (h <= 58) & ~gold
    n, lab, st, _ = cv2.connectedComponentsWithStats(hair.astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] >= (30 if portrait else 6)
    return keep[lab]


def eyes(im, portrait, avoid, hair=None):
    """her irises: the green in her face. In a portrait the green in its top half (the flannel's
    collar is lower down); on the map and in battle, green by her face's skin in the top of her
    figure that isn't the flannel's plaid"""
    L, C, h = lch(im)
    a = im[..., 3] > 0
    ys, xs = np.nonzero(a); top, bot = ys.min(), ys.max()
    head = np.zeros_like(a); head[:int(top + (bot - top) * (0.5 if portrait else 0.17))] = True
    green = a & head & (h > 110) & (h < 200) & (C > 8)
    if portrait: return green
    skin = cv2.dilate((skin_of(im, np.zeros_like(a), 0.0) & head).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    by_hair = cv2.dilate(hair.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0 if hair is not None else True   # (not her fist)
    return green & skin & ~avoid & by_hair


def big(m, share):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    if n < 2: return np.zeros(m.shape, bool)
    keep = np.zeros(n, bool); mx = st[1:, 4].max()
    keep[1:] = st[1:, 4] >= max(12, mx * share)
    return keep[lab]


def tint(im, mask, rgb, contrast=1.0, chroma_keep=0.25, light=None):
    """recolour mask's pixels to rgb, keeping their shading (Lab: lightness around the new colour's,
    by how far each was from the part's average; a little of the old colour's variation kept)"""
    if not mask.any(): return im
    out = im.copy()
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)
    tgt = cv2.cvtColor(np.uint8([[rgb[::-1]]]), cv2.COLOR_BGR2LAB).astype(np.float32)[0, 0]
    if light is not None: tgt[0] = light
    px = lab[mask]; mean = px.mean(0)
    new = np.empty_like(px)
    new[:, 0] = tgt[0] + (px[:, 0] - mean[0]) * contrast
    new[:, 1:] = tgt[1:] + (px[:, 1:] - mean[1:]) * chroma_keep
    lab[mask] = np.clip(new, 0, 255)
    out[..., :3] = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)
    return out


FLANNELS = {          # the plaid's colour (its dark lines keep their place: the shading carries the pattern)
    'green (now)': None,
    'red (in game)': (178, 40, 40),
    'brown': (122, 78, 46),
    'tan': (176, 134, 88),
    'pink': (236, 120, 164),
    'magenta': (196, 40, 140),
    'navy': (40, 58, 120),
    'purple': (116, 70, 168),
    'mustard': (204, 160, 40),
    'teal': (30, 130, 132),
    'black & grey': (70, 70, 74),
}
SKIRTS = {'denim (now)': None, 'black': (38, 38, 44), 'brown': (104, 70, 44), 'khaki': (170, 150, 108), 'white': (226, 224, 218), 'faded': (140, 168, 198)}
HAIRS = {'red (now)': None, 'auburn': (124, 48, 30), 'brown': (98, 64, 40), 'blonde': (232, 196, 120), 'platinum': (236, 228, 208),
         'black': (34, 30, 34), 'pink': (240, 128, 176), 'lavender': (176, 150, 220)}
EYES = {'green (now)': None, 'blue': (52, 120, 214), 'ice blue': (130, 196, 236), 'brown': (110, 66, 34), 'hazel': (146, 118, 52),
        'grey': (128, 138, 150), 'violet': (146, 84, 206), 'amber': (214, 146, 34), 'red': (196, 36, 48)}


def flatten(im, mask, portrait, line_dark=52, line_pop=36):
    """a plaid made solid: its light and dark squares evened out to the shading round them (the
    lightness smoothed over about a square's width, leaving the lines out of the smoothing), keeping
    the folds and the dark seams and outlines: a line is anything really dark, or a thin stroke much
    darker than right round it (lines); the tint then keeps none of the squares' own colours"""
    if not mask.any(): return im
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0]
    k = 5 if portrait else 3
    pop = cv2.morphologyEx(L, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    line = (mask & ((L < line_dark) | (pop > line_pop))).astype(np.uint8)
    n, lab_, st, _ = cv2.connectedComponentsWithStats(line, connectivity=8)       # (a speck is a square's corner, not a line)
    keep = np.zeros(n, bool); keep[1:] = st[1:, 4] >= (10 if portrait else 4)
    line = keep[lab_]
    m = (mask & ~line).astype(np.float32)
    sig = 6.0 if portrait else 3.0
    low = cv2.GaussianBlur(L * m, (0, 0), sig) / np.maximum(cv2.GaussianBlur(m, (0, 0), sig), 1e-3)
    flat = low + (L - low) * 0.08
    lab[..., 0] = np.where(line, L, np.where(mask, np.clip(flat, 0, 255), L))
    out = im.copy(); out[..., :3] = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)
    return out


BOOTS = {'brown (now)': None, 'black': (44, 40, 42), 'tan': (192, 146, 96)}
SKINS = {'natural (now)': None, 'fair': (1.05, -2, -5), 'sun-kissed': (0.95, 2, 5), 'tan': (0.88, 4, 9),
         'deep tan': (0.79, 5, 11), 'sunburned': (0.97, 11, 2)}     # (lightness times, then a and b in Lab added)
FRECKLES = {'none': 0.0, 'light': 0.5, 'normal (now)': None, 'heavy': 2.2}


def skin_tone(im, M, tone):
    k, da, db = tone
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)
    m = M['skin']
    lab[..., 0][m] = np.clip(lab[..., 0][m] * k, 0, 255)
    lab[..., 1][m] = np.clip(lab[..., 1][m] + da, 0, 255)
    lab[..., 2][m] = np.clip(lab[..., 2][m] + db, 0, 255)
    out = im.copy(); out[..., :3] = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)
    return out


def freckle(im, M, f):
    """her freckles fainter (f under 1, none at 0) or stronger and browner (over 1): each dot's
    difference from the skin round it, times f"""
    m = M['freckles']
    if not m.any(): return im
    lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)
    for c in range(3):
        ch = lab[..., c]
        around = cv2.medianBlur(ch.astype(np.uint8), 7).astype(np.float32)
        ch[m] = np.clip(around[m] + (ch[m] - around[m]) * f, 0, 255)
    out = im.copy(); out[..., :3] = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)
    return out


def dress(im, M, flannel=None, shirt=None, skirt=None, hair=None, eyes=None, solid=False, boots=None, skin=None, freckles=None):
    out = im
    if freckles is not None: out = freckle(out, M, freckles)
    if skin: out = skin_tone(out, M, skin)
    if boots: out = tint(out, M['boots'], boots, contrast=1.0, chroma_keep=0.2)
    if flannel:
        if solid: out = flatten(out, M['plaid'], M.get('portrait', False))
        out = tint(out, M['plaid'], flannel, contrast=1.05, chroma_keep=0.04 if solid else 0.25)
        cuff_rgb = tuple(int(c + (255 - c) * 0.55) for c in flannel)       # (its cuffs a pale shade of it)
        out = tint(out, M['cuff'], cuff_rgb, contrast=0.8)
    if shirt == 'black': out = tint(out, M['shirt'], (34, 34, 38), contrast=0.6)
    if skirt: out = tint(out, M['skirt'], skirt, contrast=1.0, chroma_keep=0.15)
    if hair: out = tint(out, M['hair'], hair, contrast=1.1, chroma_keep=0.2)
    if eyes: out = tint(out, M['eyes'], eyes, contrast=1.0, chroma_keep=0.15)
    return out


def on_bg(im, bg=(46, 54, 92)):
    a = im[..., 3:4].astype(np.float32) / 255
    return (im[..., :3] * a + np.array(bg, np.float32)[::-1] * (1 - a)).astype(np.uint8)


def label(img, text, h=22):
    bar = np.full((h, img.shape[1], 3), (30, 26, 20), np.uint8)
    cv2.putText(bar, text, (4, h - 7), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (230, 236, 250), 1, cv2.LINE_AA)
    return np.vstack([img, bar])


def fit(img, h):
    s = h / img.shape[0]
    return cv2.resize(img, (max(1, int(img.shape[1] * s)), h), interpolation=cv2.INTER_NEAREST if s >= 1 else cv2.INTER_AREA)


def sheet(cells, cols):
    w = max(c.shape[1] for c in cells); h = max(c.shape[0] for c in cells)
    pad = lambda c: cv2.copyMakeBorder(c, 0, h - c.shape[0], 0, w - c.shape[1], cv2.BORDER_CONSTANT, value=(20, 20, 30))
    rows = [np.hstack([pad(c) for c in cells[i:i + cols]] + [np.full((h, w, 3), (20, 20, 30), np.uint8)] * (cols - len(cells[i:i + cols])))
            for i in range(0, len(cells), cols)]
    return np.vstack(rows)


def subjects():
    """her portrait, battle stance, and standing on the map facing down, sideways and walking"""
    return [('portrait', load('portrait.png'), True), ('battle', load('pose.png')[:, :130].copy(), False),
            ('map down', walk_frame(8, 0), False), ('map east', walk_frame(4, 0), False), ('map walk', walk_frame(9, 6), False)]


def main():
    os.makedirs(OUT, exist_ok=True)
    S = [(n, im, p, masks(im, p)) for n, im, p in subjects()]
    # 1. the masks themselves, to see what each part takes in
    cells = []
    for n, im, p, M in S:
        vis = on_bg(im).copy()
        for k, col in (('plaid', (255, 0, 255)), ('cuff', (255, 255, 255)), ('shirt', (0, 255, 255)), ('skirt', (0, 140, 255)), ('hair', (255, 255, 0)), ('eyes', (0, 0, 255))):   # (BGR: magenta, white, yellow, orange, cyan, red)
            vis[M[k]] = (vis[M[k]] * 0.25 + np.array(col) * 0.75).astype(np.uint8)
        cells.append(label(fit(vis, 260), n))
    cv2.imwrite(os.path.join(OUT, 'recolor-0-masks.png'), sheet(cells, 5))
    # 2. flannels (with her white shirt), on her portrait, battle stance and the map
    for idx, (title, fn) in enumerate((('flannel', lambda M, v: dict(flannel=v)), ('skirt', lambda M, v: dict(skirt=v)), ('hair', lambda M, v: dict(hair=v)))):
        table = (FLANNELS, SKIRTS, HAIRS)[idx]
        cells = []
        for name, rgb in table.items():
            row = []
            for n, im, p, M in S:
                if title == 'skirt' and n == 'portrait': continue
                row.append(fit(on_bg(dress(im, M, **fn(M, rgb))), 200 if n != 'portrait' else 200))
            cells.append(label(np.hstack(row), title + ': ' + name))
        cv2.imwrite(os.path.join(OUT, 'recolor-%d-%s.png' % (idx + 1, title)), sheet(cells, 2))
    # 3. outfits mixed and matched, as she'd wear them
    LOOKS = [('brown flannel, black skirt, black shirt', dict(flannel=FLANNELS['brown'], skirt=SKIRTS['black'], shirt='black')),
             ('tan flannel, brown skirt, blonde', dict(flannel=FLANNELS['tan'], skirt=SKIRTS['brown'], hair=HAIRS['blonde'])),
             ('pink flannel, white skirt', dict(flannel=FLANNELS['pink'], skirt=SKIRTS['white'])),
             ('magenta flannel, black skirt, black hair', dict(flannel=FLANNELS['magenta'], skirt=SKIRTS['black'], hair=HAIRS['black'])),
             ('navy flannel, khaki skirt, brown hair', dict(flannel=FLANNELS['navy'], skirt=SKIRTS['khaki'], hair=HAIRS['brown'])),
             ('purple flannel, black skirt, lavender hair', dict(flannel=FLANNELS['purple'], skirt=SKIRTS['black'], hair=HAIRS['lavender'])),
             ('mustard flannel, brown skirt, auburn', dict(flannel=FLANNELS['mustard'], skirt=SKIRTS['brown'], hair=HAIRS['auburn'])),
             ('teal flannel, faded denim, platinum', dict(flannel=FLANNELS['teal'], skirt=SKIRTS['faded'], hair=HAIRS['platinum']))]
    cells = []
    for name, kw in LOOKS:
        cells.append(label(np.hstack([fit(on_bg(dress(im, M, **kw)), 200) for n, im, p, M in S]), name))
    cv2.imwrite(os.path.join(OUT, 'recolor-4-outfits.png'), sheet(cells, 2))
    # 4. a whole walk cycle each way, to show the colours hold steady from frame to frame
    kw = dict(flannel=FLANNELS['purple'], skirt=SKIRTS['black'], hair=HAIRS['blonde'], eyes=EYES['blue'])
    cells = []
    for name, row in (('down', 9), ('east', 5), ('up', 1), ('west', 13)):
        fr = [walk_frame(row, c) for c in range(0, 23, 2)]
        cells.append(label(np.hstack([on_bg(dress(f, masks(f), **kw)) for f in fr]), name + ' walk (purple flannel, black skirt, blonde, blue eyes): every other frame'))
    cv2.imwrite(os.path.join(OUT, 'recolor-5-frames.png'), sheet(cells, 1))
    # 5. eyes: her face close up, then her battle stance and the map
    cells = []
    for name, rgb in EYES.items():
        row = []
        for n, im, p, M in S:
            if n in ('map east', 'map walk'): continue
            o = on_bg(dress(im, M, eyes=rgb))
            if n == 'portrait':
                ys, xs = np.nonzero(M['eyes']); y0, y1 = ys.min() - 22, ys.max() + 22; x0, x1 = xs.min() - 26, xs.max() + 26
                o = o[max(0, y0):y1, max(0, x0):x1]
            else:
                ys, xs = np.nonzero(im[..., 3] > 0); top = ys.min(); hh = (ys.max() - top) // 4
                o = o[top:top + hh, xs.min():xs.max() + 1]
            row.append(fit(o, 200))
        cells.append(label(np.hstack(row), 'eyes: ' + name))
    cv2.imwrite(os.path.join(OUT, 'recolor-6-eyes.png'), sheet(cells, 2))
    # 6. solid flannels: the same shades with the squares evened out (its cuffs still a pale shade)
    cells = []
    for name, rgb in FLANNELS.items():
        rgb = rgb or (66, 128, 58)                                   # (her green itself, made solid)
        name = name.replace(' (now)', '').replace(' (in game)', '').replace('black & grey', 'charcoal')
        cells.append(label(np.hstack([fit(on_bg(dress(im, M, flannel=rgb, solid=True)), 200) for n, im, p, M in S]), 'solid flannel: ' + name))
    cv2.imwrite(os.path.join(OUT, 'recolor-7-solid.png'), sheet(cells, 2))
    # 7. boots, skin tones and freckles
    cells = []
    for name, rgb in BOOTS.items():
        cells.append(label(np.hstack([fit(on_bg(dress(im, M, boots=rgb)), 200) for n, im, p, M in S if n != 'portrait']), 'boots: ' + name))
    cv2.imwrite(os.path.join(OUT, 'recolor-9-boots.png'), sheet(cells, 1))
    cells = []
    for name, tone in SKINS.items():
        cells.append(label(np.hstack([fit(on_bg(dress(im, M, skin=tone)), 200) for n, im, p, M in S]), 'skin: ' + name))
    cv2.imwrite(os.path.join(OUT, 'recolor-10-skin.png'), sheet(cells, 2))
    cells = []
    n0, im0, p0, M0 = S[0]
    ys, xs = np.nonzero(M0['eyes']); y0, y1, x0, x1 = ys.min() - 10, ys.max() + 70, xs.min() - 30, xs.max() + 30
    for tname, tone in (('natural', None), ('tan', SKINS['tan']), ('sunburned', SKINS['sunburned'])):
        for name, f in FRECKLES.items():
            cells.append(label(fit(on_bg(dress(im0, M0, skin=tone, freckles=f))[y0:y1, x0:x1], 220), '%s, freckles %s' % (tname, name.replace(' (now)', ''))))
    cv2.imwrite(os.path.join(OUT, 'recolor-11-freckles.png'), sheet(cells, 4))
    # 8. whole looks: hair, flannel (patterned or solid), undershirt, skirt and eyes together
    F, K, Hr, E = FLANNELS, SKIRTS, HAIRS, EYES
    B, T = BOOTS, SKINS
    LOOKS = [('solid brown flannel, black shirt, khaki skirt, blonde, blue eyes, tan, black boots', dict(flannel=F['brown'], solid=True, shirt='black', skirt=K['khaki'], hair=Hr['blonde'], eyes=E['blue'], skin=T['tan'], boots=B['black'])),
             ('red flannel, black skirt, black hair, grey eyes', dict(flannel=F['red (in game)'], skirt=K['black'], hair=Hr['black'], eyes=E['grey'])),
             ('solid navy flannel, white skirt, platinum, ice blue eyes, tan boots, no freckles', dict(flannel=F['navy'], solid=True, skirt=K['white'], hair=Hr['platinum'], eyes=E['ice blue'], boots=B['tan'], freckles=0.0)),
             ('teal flannel, brown skirt, auburn, amber eyes, sunburned, heavy freckles', dict(flannel=F['teal'], skirt=K['brown'], hair=Hr['auburn'], eyes=E['amber'], skin=T['sunburned'], freckles=2.2)),
             ('solid charcoal flannel, all black, lavender, violet eyes, fair', dict(flannel=F['black & grey'], solid=True, shirt='black', skirt=K['black'], hair=Hr['lavender'], eyes=E['violet'], skin=T['fair'], boots=B['black'])),
             ('pink flannel, faded denim, pink hair, brown eyes', dict(flannel=F['pink'], skirt=K['faded'], hair=Hr['pink'], eyes=E['brown'])),
             ('solid mustard flannel, black skirt, brown hair, hazel eyes, deep tan', dict(flannel=F['mustard'], solid=True, skirt=K['black'], hair=Hr['brown'], eyes=E['hazel'], skin=T['deep tan'])),
             ('solid purple flannel, black shirt, khaki skirt, black hair, red eyes', dict(flannel=F['purple'], solid=True, shirt='black', skirt=K['khaki'], hair=Hr['black'], eyes=E['red']))]
    cells = []
    for name, kw in LOOKS:
        cells.append(label(np.hstack([fit(on_bg(dress(im, M, **kw)), 200) for n, im, p, M in S]), name))
    cv2.imwrite(os.path.join(OUT, 'recolor-8-looks.png'), sheet(cells, 2))
    print('written to', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
