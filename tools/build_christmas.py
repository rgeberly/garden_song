"""Christmas's things (js/86-christmas.js) from the art folder's christmas/ (made in AutoSprite, Dec 23, 2026, on white): the tree, its
twelve ornaments and the old one, the presents and the stockings, cut out, toned down a little to sit in the watercolour, into one sheet.
  python tools/build_christmas.py [--check FILE]      writes assets/sprites/christmas.webp and js/data/christmas.js (XMAS_ART: name: [x,y,w,h])
The hat is tools/build_hats.py's."""
import json, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = os.path.join(os.path.dirname(HERE), 'kaitlyns-garden-song-art', 'christmas')
TREE_H, ORN_H, GIFT_H, SOCK_H, OLD_H = 420, 48, 96, 96, 64       # px tall in the sheet

def cut(im, holes, least=60, dots=5):
    """BGRA: the white round it (reached from the edge) see-through, and enclosed white patches bigger than `holes` (0: none); a stippled
    shadow beside it, dots apart from it, goes with the white"""
    f = im.astype(np.int16); white = (f.min(2) > 232) & (f.max(2) - f.min(2) < 14)
    n, lab, st, _ = cv2.connectedComponentsWithStats(white.astype('u1'), connectivity=4); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, [i for i in range(1, n) if i in edge or holes and st[i, 4] > holes])
    solid = (~bg).astype('u1'); core = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((dots, dots), 'u1'))      # (the dots are 2-3 px)
    thin = cv2.dilate(core, np.ones((5, 5), 'u1')) & solid; grey = (f.max(2) - f.min(2) < 24); solid = np.where(grey, thin, solid).astype('u1')
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid, connectivity=8); solid = np.isin(lab, [i for i in range(1, n) if st[i, 4] > least]).astype('u1')
    a = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 0.8); a = np.clip((a - 0.45) / 0.5, 0, 1)         # (a hair inside: no pale rim)
    return np.dstack([im, (a * 255).astype('u1')])
def pieces(rgba, gap=9, least=900):
    m = (rgba[..., 3] > 60).astype('u1'); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((gap, gap), 'u1')), connectivity=8)
    L = [(st[i], (lab == i) & (m > 0)) for i in range(1, n) if st[i, 4] > least]; rows = []
    for s, k in sorted(L, key=lambda q: q[0][1] + q[0][3] / 2):                                            # (reading order: rows, then across)
        cy = s[1] + s[3] / 2
        if rows and abs(rows[-1][0] - cy) < 130: rows[-1][1].append((s, k))
        else: rows.append((cy, [(s, k)]))
    out = []
    for _, r in rows:
        for s, k in sorted(r, key=lambda q: q[0][0]):
            ys, xs = np.where(k); p = rgba.copy(); p[~k] = 0; out.append(p[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return out
def small(p, h):
    k = h / p.shape[0]; f = p.astype(np.float32); f[..., :3] *= f[..., 3:] / 255; r = cv2.resize(f, (max(1, round(p.shape[1] * k)), h), interpolation=cv2.INTER_AREA)
    r[..., :3] = np.where(r[..., 3:] > 1, r[..., :3] * 255 / np.maximum(r[..., 3:], 1), 0); return np.clip(r, 0, 255).astype('u1')
def soften(p, sat=0.84, warm=1.0):
    hsv = cv2.cvtColor(p[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] *= sat; bgr = cv2.cvtColor(np.clip(hsv, 0, 255).astype('u1'), cv2.COLOR_HSV2BGR).astype(np.float32)
    bgr = bgr * 0.93 + np.array([20, 26, 34], np.float32) * 0.55; return np.dstack([np.clip(bgr, 0, 255).astype('u1'), p[..., 3]])      # (its blacks a warm brown, as the paintings' lines are)
def warmer(p):                                    # (the second tree, Dec 24: a blue-grey green, taken toward the paintings' own)
    f = p[..., :3].astype(np.float32); g = (f[..., 1] >= f[..., 2] - 4)[..., None]; return np.dstack([np.clip(np.where(g, f * np.array([0.88, 1.0, 1.01], np.float32), f), 0, 255).astype('u1'), p[..., 3]])
rd = lambda n: cv2.imread(os.path.join(ART, n + '.png'))
P = {}
def toned(p, k=1.12, sat=0.84):                    # (the third tree, the user's pick, Dec 24: "designs Dec 24/tree C round.png", its lit tips brought down toward the paintings' greens)
    h = cv2.cvtColor(p[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); g = (h[..., 0] > 26) & (h[..., 0] < 90); h[..., 1] = np.where(g, h[..., 1] * sat, h[..., 1] * .9); h[..., 2] = np.where(g, 255 * (h[..., 2] / 255) ** k, h[..., 2])
    return np.dstack([cv2.cvtColor(np.clip(h, 0, 255).astype('u1'), cv2.COLOR_HSV2BGR), p[..., 3]])
P['tree'] = small(toned(soften(max(pieces(cut(rd('designs Dec 24/tree C round'), 20)), key=lambda p: p.size), 0.9)), TREE_H)
orn = pieces(cut(rd('ornaments'), 90)); NAMES = ['bird', 'star', 'ball', 'cone', 'shell', 'bell', 'felt', 'straw', 'heart', 'ginger', 'horse', 'wreath']; assert len(orn) == 12, len(orn)
for n, p in zip(NAMES, orn): P['o_' + n] = small(soften(p), ORN_H)
def deer(im):                                     # (the gingerbread one is a deer, a picture of its own (Dec 24, the user's); its icing is as white as the paper, so only its loop's gaps are cleared, from points)
    r = cut(im, 0); f = im.astype(np.int16); w = ((f.min(2) > 225) & (f.max(2) - f.min(2) < 20)).astype('u1'); n, lab, st, _ = cv2.connectedComponentsWithStats(w, connectivity=4)
    for x, y in LOOP: i = lab[y, x]; assert i and st[i, 4] < 20000, (x, y); r[cv2.dilate((lab == i).astype('u1'), np.ones((3, 3), 'u1')) > 0, 3] = 0
    return max(pieces(r), key=lambda p: p.size)
LOOP = [(559, 110)]
P['o_ginger'] = small(soften(deer(rd('gingerbread deer'))), 56)
P['o_old'] = small(soften(max(pieces(cut(rd('old ornament'), 200)), key=lambda p: p.size), 0.9), OLD_H)
g = pieces(cut(rd('presents'), 0, dots=13)); assert len(g) == 6, len(g); top = max(p.shape[0] for p in g)
for i, p in enumerate(g): P['g%d' % i] = small(soften(p), round(GIFT_H * p.shape[0] / top))
s = pieces(cut(rd('stockings'), 60)); assert len(s) == 4, len(s)
def dye(p, bgr):                                  # (Dracula's, black with a red heel's worth of colour left; Dizzy's, brown)
    g = cv2.cvtColor(p[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None] / 255; red = (p[..., 2].astype(int) - p[..., 1] > 40)[..., None]; q = np.where(red, np.array(bgr, np.float32) * (0.35 + 2.1 * g), p[..., :3]); return np.dstack([np.clip(q, 0, 255).astype('u1'), p[..., 3]])
s += [dye(s[0], (58, 44, 52)), dye(s[0], (60, 104, 158))]; top = max(p.shape[0] for p in s)
for i, p in enumerate(s): P['s%d' % i] = small(soften(p), round(SOCK_H * p.shape[0] / top))
W, x, y, row, at = 760, 2, 2, 0, {}
for n, p in sorted(P.items(), key=lambda q: -q[1].shape[0]):
    if x + p.shape[1] + 2 > W: x, y, row = 2, y + row + 4, 0
    at[n] = [x, y, p.shape[1], p.shape[0]]; x += p.shape[1] + 4; row = max(row, p.shape[0])
sheet = np.zeros((y + row + 2, W, 4), 'u1')
for n, (X, Y, w, h) in at.items(): sheet[Y:Y + h, X:X + w] = P[n]
cv2.imwrite(HERE + '/assets/sprites/christmas.webp', sheet, [cv2.IMWRITE_WEBP_QUALITY, 95])
open(HERE + '/js/data/christmas.js', 'w', encoding='utf-8', newline='\n').write('/* made by tools/build_christmas.py: where each of Christmas\'s things is in its sheet, [x, y, w, h] */\nconst XMAS_ART=' + json.dumps(at, separators=(',', ':')) + ';\n')
print(sheet.shape, os.path.getsize(HERE + '/assets/sprites/christmas.webp') // 1024, 'KB')
if '--check' in sys.argv:
    out = []
    for c in ((255, 0, 255), (20, 20, 20)): a = sheet[..., 3:] / 255.0; out.append((sheet[..., :3] * a + np.array(c) * (1 - a)).astype('u1'))
    cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack(out))
