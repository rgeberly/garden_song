#!/usr/bin/env python3
"""The old orchard's own pictures (Jan 1, 2027): python tools/build_orchard.py [--check DIR]. Run it after build_place.py orchard.

-> assets/sprites/orchard_sites.png  which part of the painting wakes with which thing (768 square, its number in SITES here, times 12; 0: the grass between,
   which wakes by how near it is to something awake)
-> assets/sprites/orchard_gate.webp  the quail yard's gate, cut from the first painting of it (new paintings/Jan 1/orchard gate (from idea 2).png) and squared up,
   so the game can swing it (js/155-orchard.js)
-> assets/sprites/orchard_figs.webp  the fig tree: in leaf, in fall, bare, and as a sapling (new paintings/Jan 1/orchard things/), cut from their white
-> js/data/orchard.js   ORCH_ART = {sites: [[name, x, y, crown x, crown y, half width, half height]...] in the place's px (864 across), own: {painting: [which site
   each piece of PROPS is part of, -1: the walls']}, gate: [w, h, where its foot line is], figs: [[x, y, w, h, foot x, foot y]...] and how
   many px of it make one of the place's (figK)}"""
import json, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import orchard_map as O, map_edit as ME
ROOT = os.path.dirname(HERE); CHECK = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; SP = os.path.join(CHECK or os.path.join(ROOT, 'assets', 'sprites'), '')
SITES = list(O.TREE) + ['ring 1', 'ring 2', 'coop', 'shed']; N = 3072; K = 864 / N


def sites():
    a, f = O.PIC('asleep'), O.PIC('frozen'); m = np.zeros((N, N), np.uint8); poly = lambda ps, v, grow=0: (lambda t: m.__setitem__(cv2.dilate(t, np.ones((grow * 2 + 1,) * 2, np.uint8)) > 0 if grow else t > 0, v))(cv2.fillPoly(np.zeros((N, N), np.uint8), [np.array(p, np.int32) for p in ps], 1))
    poly([O.SHED, O.STONES, [(1850, 2040), (1940, 2040), (1940, 2300), (1850, 2300)]], 16, 70)
    for i, (cx, cy, rx, ry) in enumerate([(1466, 1326, 275, 150), (2540, 1735, 290, 158)]): poly([O.oval(cx, cy, rx + 34, ry + 30)], 13 + i); poly([[(cx - rx, cy - ry - 110), (cx + rx, cy - ry - 110), (cx + rx, cy), (cx - rx, cy)]], 13 + i)
    yard = [(p[0], p[1]) for n in ('fence back',) for p in [(1743, 930), (1915, 830), (2070, 740), (2241, 640)]] + [(2380, 690), (2470, 590), (2960, 720), (3071, 790), (3071, 1290), (2877, 1430), (2695, 1550), (2482, 1510), (2277, 1455), (2170, 1390), (2090, 1390), (1915, 1275), (1743, 1150)]
    poly([yard], 15, 16)
    for i, (n, T) in enumerate(O.TREE.items()):
        u = np.zeros((N, N), np.uint8)
        for c in (O.leafy(n), O.bare(n, a), O.bare(n, f)): h, w = c.m.shape; u[c.y:c.y + h, c.x:c.x + w] |= c.m.astype(np.uint8)
        u = cv2.dilate(u, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (37, 37))); tx, ft = T[4], T[5]; p = n in O.PECAN
        cv2.ellipse(u, (tx + 4, ft - 14), (168 if p else 118, 52 if p else 38), 0, 0, 360, 1, -1); m[u > 0] = i + 1
    return m


def gate():
    a = cv2.imread(ROOT + '-art/new paintings/Jan 1/orchard gate (from idea 2).png')[..., :3]; V = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
    r = np.zeros(V.shape, np.uint8); cv2.fillPoly(r, [np.array([(95, 82), (134, 82), (286, 130), (288, 360), (250, 356), (100, 292)])], 1)
    wood = np.zeros(V.shape, np.uint8)          # (its pickets, rails and brace, by eye)
    for p in ([(97, 92), (106, 85), (124, 86), (131, 94), (131, 294), (100, 288)], [(139, 98), (150, 91), (162, 95), (167, 102), (166, 311), (140, 303)], [(177, 110), (187, 103), (198, 107), (202, 114), (202, 326), (177, 318)], [(213, 121), (225, 114), (237, 119), (240, 127), (240, 342), (214, 333)], [(252, 142), (264, 134), (277, 138), (283, 147), (283, 357), (252, 348)],
              [(122, 122), (290, 176), (290, 200), (122, 146)], [(122, 262), (290, 312), (290, 336), (122, 284)], [(119, 240), (262, 180), (268, 202), (124, 266)]): cv2.fillPoly(wood, [np.array(p)], 1)
    al = ((wood > 0) & (r > 0)).astype(np.uint8) * 255; al = cv2.GaussianBlur(al, (0, 0), 0.8)
    s = (176 - 122) / (290 - 122); M = np.float32([[1, 0, -94], [-s, 1, s * 94 - 72]]); w, h = 196, 234; o = cv2.warpAffine(np.dstack([a, al]), M, (w, h), flags=cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)); return o


FIGK = 3.4          # (px of the sheet to one of the place's)
def figs():
    D = ROOT + '-art/new paintings/Jan 1/orchard things/'; out = []
    def cut(name, tall, foot, cx):
        a = cv2.imread(D + name + '.png')[..., :3].astype(np.float32); mn = a.min(2); wh = (mn > 236).astype(np.uint8)
        n, lb, st, _ = cv2.connectedComponentsWithStats(wh, connectivity=4); bg = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 14]); al = np.clip((250 - mn) / 34., 0, 1); al[~cv2.dilate(bg.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)] = 1; al[bg] = 0
        n, lb, st, _ = cv2.connectedComponentsWithStats((al > .5).astype(np.uint8), connectivity=8); al[lb != 1 + int(st[1:, 4].argmax())] = 0
        c = np.clip((a - 255 * (1 - al[..., None])) / np.maximum(al[..., None], .25), 0, 255); ys, xs = np.nonzero(al > .3); x0, x1, y0, y1 = xs.min() - 6, xs.max() + 6, ys.min() - 6, ys.max() + 6; x0, y0 = max(0, x0), max(0, y0)
        k = tall * FIGK / (ys.max() - ys.min()); w, h = int((x1 - x0) * k), int((y1 - y0) * k); q = np.dstack([c * al[..., None], al * 255])[y0:y1, x0:x1]; q = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA); q = cv2.copyMakeBorder(q, 3, 3, 3, 3, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
        A = q[..., 3] / 255.; ink = np.clip(cv2.dilate(A, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) * 1.15, 0, 1) * .88; col = q[..., :3] + np.array([26, 36, 34.]) * (ink * (1 - A))[..., None]; AA = A + ink * (1 - A)          # (a thin ink line round it, as the painting's trees have)
        o = np.dstack([col / np.maximum(AA[..., None], 1e-3), AA * 255]); return np.clip(o, 0, 255).astype(np.uint8), (cx * 1024 - x0) * k + 3, (foot * 1024 - y0) * k + 3
    leaf = cut('fig tree', 108, .885, .505); bare = cut('fig tree bare', 100, FIG_FEET[0][1], FIG_FEET[0][0]); sap = cut('fig sapling', 34, FIG_FEET[1][1], FIG_FEET[1][0])
    f = leaf[0].copy(); hsv = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); g = ((hsv[..., 0] > 26) & (hsv[..., 0] < 75) & (hsv[..., 1] > 50)).astype(np.float32); g = cv2.GaussianBlur(g, (0, 0), .8); t = hsv.copy(); t[..., 0] = 23 + (hsv[..., 0] - 42) * .25; t[..., 1] = np.clip(hsv[..., 1] * 1.05 + 20, 0, 255); t[..., 2] = np.clip(hsv[..., 2] * 1.14 + 10, 0, 255)
    f[..., :3] = (f[..., :3] * (1 - g[..., None]) + cv2.cvtColor(t.astype(np.uint8), cv2.COLOR_HSV2BGR) * g[..., None]).astype(np.uint8)
    L = [leaf, (f, leaf[1], leaf[2]), bare, sap]; W = sum(q[0].shape[1] + 2 for q in L); H = max(q[0].shape[0] for q in L); S = np.zeros((H, W, 4), np.uint8); x = 0
    for q, fx, fy in L: h, w = q.shape[:2]; S[:h, x:x + w] = q; out.append([x, 0, w, h, round(fx, 1), round(fy, 1)]); x += w + 2
    return S, out
FIG_FEET = [(.5, .885), (.479, .95)]

if __name__ == '__main__':
    m = sites(); s = cv2.resize(m, (768, 768), interpolation=cv2.INTER_NEAREST); cv2.imwrite(SP + 'orchard_sites.png', s * 12)
    FS, FL = figs(); cv2.imwrite(SP + 'orchard_figs.webp', FS, [cv2.IMWRITE_WEBP_QUALITY, 92]); g = gate(); cv2.imwrite(SP + 'orchard_gate.webp', g, [cv2.IMWRITE_WEBP_QUALITY, 101]); own = {}
    P = json.loads((lambda t: t[t.index('const PROPS=') + 12:t.rstrip().rindex(';')])(open(os.path.join(ROOT, 'js', 'data', 'props.js'), encoding='utf-8').read()))
    for t in O.TAGS:
        L = P['orchard_' + t]['list']; k = N / P['orchard_' + t]['w']; grp = cv2.imread(os.path.join(ROOT + '-art', 'maps', 'orchard', 'orchard_%s_props_groups.png' % t), cv2.IMREAD_GRAYSCALE); out = []
        for sx, sy, w, h, x, y, base in L:
            x0, y0, x1, y1 = (int(v * k) for v in (x, y, x + w, y + h)); q = m[y0:y1, x0:x1][grp[y0:y1, x0:x1] > 0] if base else m[y0:y1, x0:x1].ravel(); q = q if len(q) else m[y0:y1, x0:x1].ravel(); v = int(np.bincount(q).argmax()); out.append(v - 1)
        own[t] = out; print(t, len(L), np.bincount(np.array(out) + 1).tolist())
    S = [[n, round(T[4] * K, 1), round((T[5] - 12) * K, 1), round(T[0] * K, 1), round(T[1] * K, 1), round(T[2] * K, 1), round(T[3] * K, 1)] for n, T in O.TREE.items()] + [['ring 1', 412.3, 373, 412.3, 373, 77, 42], ['ring 2', 714.4, 488, 714.4, 488, 82, 44], ['coop', 690, 330, 690, 250, 190, 120], ['shed', 610, 652, 610, 600, 80, 70]]
    open(os.path.join(CHECK or os.path.join(ROOT, 'js', 'data'), 'orchard.js'), 'w', encoding='utf-8').write('/* made by tools/build_orchard.py, whose head says what each thing is */\nconst ORCH_ART=' + json.dumps({'sites': S, 'own': own, 'gate': [196, 234, 220], 'figs': FL, 'figK': FIGK}, separators=(',', ':')) + ';\n')
    if CHECK: z = np.zeros(FS.shape[:2] + (3,)); z[:] = (90, 150, 110); z[:, ::1][:, FS.shape[1] // 2:] = (255, 0, 255); q = FS[..., 3:] / 255.; cv2.imwrite(SP + 'figs_look.png', FS[..., :3] * q + z * (1 - q))
    if CHECK: c = np.random.default_rng(2).integers(60, 255, (256, 3)); a = O.PIC('asleep'); cv2.imwrite(SP + 'sites_look.jpg', cv2.resize(np.where(m[..., None] > 0, a * .5 + c[m] * .5, a).astype(np.uint8), (1536, 1536))); z = np.full((234, 196, 3), 255.); z[:] = (255, 0, 255); q = g[..., 3:] / 255.; cv2.imwrite(SP + 'gate_look.png', g[..., :3] * q + z * (1 - q))
