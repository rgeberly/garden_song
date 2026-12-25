#!/usr/bin/env python3
"""The Heartwood's gates (Dec 18; the plan: drafts/world-expansion-draft.md): the blight brambles across a way out and the
Veil Lantern in the graveyard, painted by the user on white (the art folder's maps/brambles.png, maps/veil lantern.png),
cut from their white (flooded in from the edges, so the white inside them stays) and trimmed, into
assets/sprites/veil_lantern.webp. Its lit picture (Dec 21): veil_lantern_lit.webp.
The brambles since Dec 21 are pieces (the user: one picture repeated looked poor): each picture in the art folder's maps/brambles/ (dark, on
white, a name in PIECES), cut from its white (by how dark it is, so thin thorns keep soft edges), brought to one colour, and packed into
assets/sprites/brambles.webp, with where each is and where its foot is in js/data/brambles.js; js/62-gates.js lays them over each other.
python tools/build_gates.py"""
import os, json
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = 'C:/kaitlyns-garden-song-art/maps/'
OUT = os.path.join(ROOT, 'assets', 'sprites')
PICS = {'veil_lantern': ('veil lantern.png', 260, False), 'veil_lantern_lit': ('veil lantern lit.png', 260, False)}     # (name: file, longest side kept)


def cut_white(a, tol=24, pockets=False):
    """the picture with its white background see-through: near-white joined to the edges (pockets: and any white it rings
    round, for the brambles, which have none of their own)"""
    b = a[..., :3].astype(int); white = ((255 - b).max(2) < tol).astype(np.uint8)
    H, W = white.shape; m = np.zeros((H + 2, W + 2), np.uint8); bg = np.zeros((H, W), np.uint8)
    for x, y in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)] + [(x, 0) for x in range(0, W, 16)] + [(x, H - 1) for x in range(0, W, 16)]:
        if white[y, x] and not bg[y, x]:
            f = white.copy(); cv2.floodFill(f, m, (x, y), 2); bg |= (f == 2)
    if pockets: bg |= white
    al = np.where(bg > 0, 0, 255).astype(np.uint8)
    al = cv2.GaussianBlur(al, (3, 3), 0)                       # (a soft edge, not a white rim)
    o = np.dstack([a[..., :3], al])
    o[..., :3] = np.where((al < 250)[..., None], np.minimum(o[..., :3], 200), o[..., :3])     # (no pale fringe)
    return o


for name, (f, longest, pockets) in PICS.items():
    a = cv2.imread(ART + f, cv2.IMREAD_UNCHANGED)
    o = cut_white(a, pockets=pockets)
    # (Dec 24: the white left between the post and its ivy, and in the scroll: any but the lamp's own panes)
    w = ((255 - a[..., :3].astype(int)).max(2) < 34) & (o[..., 3] > 0); H, W = w.shape; w[int(H * 0.19):int(H * 0.41), int(W * 0.55):] = False
    n, lab, st, _ = cv2.connectedComponentsWithStats(w.astype(np.uint8), connectivity=4); w = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 30])
    o[..., 3][cv2.dilate(w.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    ys, xs = np.nonzero(o[..., 3] > 8); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    s = longest / max(o.shape[:2]); o = cv2.resize(o, (round(o.shape[1] * s), round(o.shape[0] * s)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, name + '.webp'), o, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(name, o.shape[1], 'x', o.shape[0])

# (name: its longest side in the sheet, how far up its picture its foot is)
PIECES = {'tangle': (380, 0.03), 'thicket': (380, 0.03), 'hedge': (380, 0.05), 'arch left': (330, 0.02), 'arch right': (330, 0.02), 'creeper': (330, 0.16), 'shoots': (200, 0.03)}


def matte(a):
    """a dark thing on white: see-through by how near white it is, its colour with the white taken back out; brought toward one cold violet black"""
    b = a[..., :3].astype(np.float32); dark = 255 - b.min(2)
    al = np.clip((dark - 14) / 60, 0, 1)
    n, lb, st, _ = cv2.connectedComponentsWithStats((al > 0.15).astype(np.uint8), connectivity=8)
    al[np.isin(lb, [i for i in range(1, n) if st[i, 4] < 60])] = 0
    c = np.clip((b - 255 * (1 - al[..., None])) / np.maximum(al[..., None], 0.05), 0, 255)
    lab = cv2.cvtColor(np.clip(c, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0]; lab[..., 0] = np.clip(L * 0.86 + 6, 0, 205)
    green = np.clip((128 + 6 - lab[..., 1]) / 14, 0, 1) * np.clip((lab[..., 2] - 128 - 4) / 14, 0, 1)          # (no living green on them)
    lab[..., 1] = 128 + (lab[..., 1] - 128) * 0.55 + 3.5 + green * 10; lab[..., 2] = 128 + (lab[..., 2] - 128) * 0.45 - 4.5 - green * 10; lab[..., 0] -= green * 55
    return np.dstack([cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), (al * 255).round().astype(np.uint8)])


def pieces():
    out, cut = {}, []
    for name, (longest, foot) in PIECES.items():
        o = matte(cv2.imread(ART + 'brambles/%s.png' % name)); ys, xs = np.nonzero(o[..., 3] > 24); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        s = longest / max(o.shape[:2]); w, h = round(o.shape[1] * s), round(o.shape[0] * s); p = o.astype(np.float32); p[..., :3] *= p[..., 3:] / 255
        p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA); p[..., :3] = p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-3); cut.append((name, np.clip(p, 0, 255).round().astype(np.uint8), foot))
    W = 1024; x = y = row = 0; at = []
    for name, p, foot in sorted(cut, key=lambda c: -c[1].shape[0]):
        h, w = p.shape[:2]
        if x + w > W: x, y, row = 0, y + row + 3, 0
        at.append((name, p, x, y)); out[name] = [x, y, w, h, round(h * (1 - foot))]; x += w + 3; row = max(row, h)
    sheet = np.zeros((y + row, W, 4), np.uint8)
    for name, p, x, y in at: sheet[y:y + p.shape[0], x:x + p.shape[1]] = p
    cv2.imwrite(os.path.join(OUT, 'brambles.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 90])
    with open(os.path.join(ROOT, 'js', 'data', 'brambles.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_gates.py: the pieces of the brambles over the ways the Heartwood holds shut: [x, y, w, h, its foot] in assets/sprites/brambles.webp */\nconst BRAMBLES=%s;\n' % json.dumps(out, separators=(',', ':')))
    print('brambles', sheet.shape[1], 'x', sheet.shape[0], list(out))


def alone():
    """the Veil Lantern by itself, off its post, standing on a base of its own (Dec 22; made in AutoSprite from the user's painting of it on its post:
    maps/veil lantern alone.png and its lit twin, the same lantern pixel for pixel but for the flame and the violet in its panes), for the ending, where
    she sets it down and lights it: both cut by the unlit one's outline, so one lies exactly over the other, the white inside its carrying ring out too;
    veil_lantern_alone.webp and veil_lantern_alone_lit.webp, ALONE px tall. Prints where the flame is, as shares of the picture (LAMP_FLAME, 51-ending.js)"""
    ALONE = 240
    a = cv2.imread(ART + 'veil lantern alone.png')[..., :3]; b = cv2.imread(ART + 'veil lantern alone lit.png')[..., :3]
    o = cut_white(a); al = o[..., 3]; ys, xs = np.nonzero(al > 8); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    white = (((255 - a.astype(int)).max(2) < 24) & (al > 0)).astype(np.uint8); n, lab, st, cen = cv2.connectedComponentsWithStats(white, connectivity=4)
    for i in range(1, n):                       # (the hole in its ring: white ringed by iron, at its very top)
        if st[i][4] > 200 and cen[i][1] < y0 + (y1 - y0) * 0.2: al[cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    al = cv2.GaussianBlur(al, (3, 3), 0); s = ALONE / (y1 - y0)
    for name, c in (('veil_lantern_alone', a), ('veil_lantern_alone_lit', b)):
        p = np.dstack([c, al])[y0:y1, x0:x1].astype(np.float32); p[..., :3] = np.where((p[..., 3:] < 250), np.minimum(p[..., :3], 60), p[..., :3]) * p[..., 3:] / 255
        p = cv2.resize(p, (round((x1 - x0) * s), ALONE), interpolation=cv2.INTER_AREA); p[..., :3] = p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-3)
        cv2.imwrite(os.path.join(OUT, name + '.webp'), np.clip(p, 0, 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 94]); print(name, p.shape[1], 'x', p.shape[0])
    v = b[y0:y1, x0:x1].astype(int); hot = (v.min(2) > 225) & (v[..., 0] >= v[..., 1]); hot[:int((y1 - y0) * 0.45)] = False; hot[int((y1 - y0) * 0.8):] = False; hot[:, :int((x1 - x0) * 0.3)] = False; hot[:, int((x1 - x0) * 0.7):] = False
    n, lab, st, cen = cv2.connectedComponentsWithStats(hot.astype(np.uint8)); i = 1 + int(np.argmax(st[1:, 4]))
    print('flame at', round(cen[i][0] / (x1 - x0), 3), round(cen[i][1] / (y1 - y0), 3), 'of the picture')


alone()
pieces()
