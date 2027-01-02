#!/usr/bin/env python3
"""Kaitlyn's outfits in the game (Dec 14, 2026): python tools/build_style.py

For each of her built picture sets in assets/sprites, a map of her parts, frame by frame, found by
tools/recolor_preview.py's masks (the same as the boutique's doll and the Dec 12 previews), for the
game to recolour her to what she's bought and wears (G.style, js/36-style.js). Written next to each
as <name>_parts.png (lossless):
  red    which part each pixel is: STYLE_PARTS' number (0 none)
  green  on the flannel, its lightness made solid (recolor_preview.flatten: the squares evened out,
         its lines and folds kept), as Lab L 0-255, for a Solid flannel
  blue   on a freckle, the skin's lightness under it (recolor_preview.freckle at 0), to fade or
         deepen them
Her frames from the shared party sheet are first packed in a sheet of their own, kaitlyn_party.webp,
just as build_red.py packs her Red Flannel's (the same places: RED_PARTY), so both outfits share it.
Writes js/data/style.js: STYLE_PARTS and the sets made (STYLE_SETS: key, as RED_IMG's, to file).
Run it again after rebuilding any of her sheets (build_kaitlyn.py, build_battle.py, build_outfits.py,
build_art.py), as with build_red.py."""
import os, sys, re, json, glob, time
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recolor_preview as R
import build_doll
import mend, outline
import fashion

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'assets', 'sprites')
STYLE_PARTS = ['skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'eyes', 'boots', 'freckles', 'bikini', 'lips', 'glasses', 'blush', 'legs']    # (as the doll's DOLL_PARTS)
# sets where her bikini is (Dec 14: the user's bikini art in one flat lime key colour, found exactly: build_doll.lime_of;
# the game paints it in the colour or print she wears, and always, as the lime's never shown)
LIME_SETS = ('bikini', 'bikiniswim', 'bikinirun', 'swimin', 'swimout', 'ptbikini', 'ptbikinibattle', 'batlbikini', 'kobikini', 'mapkickbikini', 'kneelbikini')
# (socks and tights: never in her bikini. Changing, they come and go with her skirt (the user, Dec 21): changing back, from the frame it's
# pulled up, the 35th; changing in, till it starts to fall, the 15th. Until then: none changing in, and back only from the 50th, her pose)
LEGS_FROM = {'swimout': 34}
LEGS_TILL = {'swimin': 14}
RAISED = ('run', 'batl')                  # (sets where a boot's held up high: build_doll.raised_boots)
ONLY_BIKINI = ('bikini', 'bikiniswim', 'bikinirun', 'ptbikini', 'ptbikinibattle', 'batlbikini', 'kobikini', 'mapkickbikini', 'kneelbikini')       # (her in just her bikini: no flannel, skirt or boots)



def js_const(name, path):
    src = open(os.path.join(ROOT, path), encoding='utf-8').read()
    i = src.index('const ' + name + '=') + len('const ' + name + '=')
    return json.JSONDecoder().raw_decode(src[i:])[0]


def ko_fix(key, P, im):
    """what the finders miss in the two knocked-out pictures (lying down, her head to the right), as [x0, y0, x1, y1] of the built sheet"""
    N = {k: i + 1 for i, k in enumerate(STYLE_PARTS)}; p = P[..., 2]; solid = im[..., 3] > 128
    hsv = cv2.cvtColor(np.ascontiguousarray(im[..., :3]), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    def box(x0, y0, x1, y1): m = np.zeros(p.shape, bool); m[y0:y1, x0:x1] = True; return m & solid
    if key == 'ko':               # (her collar, by her far shoulder)
        p[box(118, 30, 134, 44) & (p == 0) & (h > 40) & (h < 85) & (s > 70)] = N['plaid']
    else:
        arm = box(155, 23, 172, 38) & (p == N['hair']); p[arm] = N['skin']
        shades = np.zeros(p.shape, bool)       # (the sunglasses, orange as her hair: by where their frame starts in each row, from the 3rd down)
        for y, x0 in enumerate([206, 206, 205, 206, 206, 207, 207, 208, 209, 211, 213, 213, 212, 211, 211, 211, 211, 211, 211, 212, 213, 214, 214, 214]): shades[y + 3, x0:] = True
        p[shades & (p == N['hair'])] = 0
        p[solid & (h > 17) & (h < 62) & (s > 88) & (v > 55) & ~box(160, 8, 174, 20) & ~shades & (p != N['hair'])] = N['bikini']                           # (the ties' darker greens; not the sunflower's stem)


def grid(cw, ch):
    def cells(H, W):
        return [(x, y, cw, ch) for y in range(0, H - ch + 1, ch) for x in range(0, W - cw + 1, cw)]
    return cells


def party_sheet():
    """her frames from party.webp, packed as build_red.py packs them (the same places)"""
    src = open(os.path.join(ROOT, 'js', 'data', 'art.js'), encoding='utf-8').read()
    i = src.index('"kaitlyn":{', src.index('const PARTY_ART=')) + 10
    obj, _ = json.JSONDecoder().raw_decode(src[i:])
    rects = []
    def walk(o):
        if isinstance(o, list) and len(o) == 4 and all(isinstance(v, (int, float)) for v in o):
            if o not in rects: rects.append(o)
            return
        if isinstance(o, list): [walk(x) for x in o]
        elif isinstance(o, dict): [walk(v) for v in o.values()]
    walk(obj)
    party = cv2.imread(os.path.join(SPR, 'party.webp'), cv2.IMREAD_UNCHANGED)
    W = 2048; x = y = rowh = 0; place = {}
    for r in rects:
        sx, sy, w, h = r
        if x + w > W: x, y, rowh = 0, y + rowh + 2, 0
        place['%d,%d' % (sx, sy)] = [x, y, w, h]; x += w + 2; rowh = max(rowh, h)
    sheet = np.zeros((y + rowh, W, 4), np.uint8)
    for r in rects:
        sx, sy, w, h = r; nx, ny = place['%d,%d' % (sx, sy)][:2]
        sheet[ny:ny + h, nx:nx + w] = party[sy:sy + h, sx:sx + w]
    red = js_const('RED_PARTY', 'js/data/red.js')
    if red != place: print('(warning: the party frames are packed differently from RED_PARTY: run build_red.py again)')
    return sheet, [tuple(v) for v in place.values()]




LEGS_EDITS = os.path.join(ROOT, 'tools', 'legs_edits')     # (the legs touch-up editor's: <set>.png, red leg, blue not)
LEG_SETS = ('anim', 'run', 'batl', 'pose', 'party', 'swimout')


# where each Length's socks end, a share of the way from boot to hem (js/35-boutique.js's legLen values: keep them alike)
LEG_ENDS = {'crew': 0.18, 'knee': 0.5, 'thigh': 0.86}


def legs_touch(key):
    """the touch-ups made in tools/fashion-editor.html for a set: {'add', 'rem': masks over its sheet (or None),
    'lines': {"x,y" (a frame's top left): {length: [[x1, y1, x2, y2], ...] in sheet px}}}, or None"""
    f = os.path.join(LEGS_EDITS, key + '.png'); j = os.path.join(LEGS_EDITS, key + '.json')
    t = cv2.imread(f, cv2.IMREAD_UNCHANGED) if os.path.exists(f) else None
    out = {'add': None, 'rem': None, 'lines': {}}
    if t is not None and t.ndim == 3:
        a = t[..., 3] > 0 if t.shape[2] == 4 else np.ones(t.shape[:2], bool)
        out['add'], out['rem'] = (t[..., 2] > 127) & a, (t[..., 0] > 127) & a
    if os.path.exists(j):
        with open(j, encoding='utf-8') as fh: out['lines'] = json.load(fh).get('lines', {})
    return out if out['add'] is not None or out['lines'] else None


def bent(q, n=16):
    """a sock-end line as points along it: [x1, y1, x2, y2] straight, or [x1, y1, x2, y2, mx, my] bent through
    its middle point (a quadratic curve passing through it)"""
    x1, y1, x2, y2 = q[:4]
    mx, my = (q[4], q[5]) if len(q) >= 6 else ((x1 + x2) / 2, (y1 + y2) / 2)
    cx, cy = 2 * mx - (x1 + x2) / 2, 2 * my - (y1 + y2) / 2
    t = np.linspace(0, 1, n + 1)
    return np.stack([(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2], 1)


def line_geom(px, py, q):
    """pixels (their middles px, py) against a sock-end line q: how far along it by its ends (u), how far from
    its curve (dist), that signed by the side of the curve it's on (d), and its length"""
    x1, y1, x2, y2 = q[:4]; dx, dy = x2 - x1, y2 - y1; l = max(1.0, float(np.hypot(dx, dy)))
    u = ((px - x1) * dx + (py - y1) * dy) / l ** 2
    Q = bent(q); A, B = Q[:-1], Q[1:]; D = B - A; LL = np.maximum(1e-6, (D ** 2).sum(1))
    w = np.clip(((px[:, None] - A[:, 0]) * D[:, 0] + (py[:, None] - A[:, 1]) * D[:, 1]) / LL, 0, 1)
    ex, ey = px[:, None] - (A[:, 0] + w * D[:, 0]), py[:, None] - (A[:, 1] + w * D[:, 1])
    k = np.argmin(ex ** 2 + ey ** 2, 1); r = np.arange(len(px))
    dist = np.hypot(ex[r, k], ey[r, k]); cr = D[k, 0] * (py - A[k, 1]) - D[k, 1] * (px - A[k, 0])
    return u, dist, np.where(cr >= 0, dist, -dist), l


DIP = 0.08         # (an automatic line's dip toward the boot, a share of its length: a sock's top curves round the leg; the editor's DIP)


def leg_ids(p):
    """which leg each leg pixel is: reached first from which of her two boots (the two biggest), through her legs;
    one leg where only one boot shows. 0 where not a leg"""
    L, Bo = STYLE_PARTS.index('legs') + 1, STYLE_PARTS.index('boots') + 1
    leg = p == L; ids = np.zeros(p.shape, np.int32)
    n, lb, st, _ = cv2.connectedComponentsWithStats((p == Bo).astype(np.uint8), connectivity=8)
    bs = sorted(range(1, n), key=lambda i: -st[i, 4])
    bs = [i for i in bs[:2] if st[i, 4] >= max(4, st[bs[0], 4] * 0.2)] if bs else []
    if not bs: ids[leg] = 1; return ids
    k3 = np.ones((3, 3), np.uint8); reach = leg | (p == Bo)
    for j, b in enumerate(bs): ids[lb == b] = j + 1
    for _ in range(p.shape[0] + p.shape[1]):            # (outward from each boot a step at a time, the nearer first)
        grew = False
        for j in range(len(bs)):
            m = (cv2.dilate((ids == j + 1).astype(np.uint8), k3) > 0) & reach & (ids == 0)
            if m.any(): ids[m] = j + 1; grew = True
        if not grew: break
    ids[~leg] = 0; ids[leg & (ids == 0)] = 1
    return ids


def auto_ends(p, g, im=None):
    """the build's own sock ends in a frame (the legs editor shows them dashed, from tools/legs_edits/auto/): for
    each length, a line across each leg (leg_ids) where its share up the leg passes the length's end, fitted
    straight to those pixels and dipped a little toward the boot; none on a leg that doesn't reach that far.
    {length: [[x1, y1, x2, y2, mx, my]]} in the frame's px"""
    L = STYLE_PARTS.index('legs') + 1; leg = p == L; up = np.where(leg, g.astype(np.int32), -1); H, W = p.shape
    ids = leg_ids(p)
    out = {}
    for name, v in LEG_ENDS.items():
        thr = int(v * 255); below = leg & (up <= thr); above = leg & (up > thr)
        nb = np.zeros_like(leg); nb[1:] |= below[:-1]; nb[:-1] |= below[1:]; nb[:, 1:] |= below[:, :-1]; nb[:, :-1] |= below[:, 1:]
        on = above & nb
        segs = []
        if ids.max() >= 2: groups = [on & (ids == i) for i in range(1, int(ids.max()) + 1)]     # (one a leg)
        else:                                            # (one boot showing: the edge's pieces, each split where it leaves a gap along
            n_, lb_ = cv2.connectedComponents(cv2.dilate(on.astype(np.uint8), np.ones((3, 3), np.uint8)), connectivity=8)   #  itself, the line between two legs; the two biggest)
            groups = []
            for i in range(1, n_):
                ys_, xs_ = np.nonzero(on & (lb_ == i))
                if len(xs_) < 3: continue
                mx_, my_ = xs_.mean(), ys_.mean(); a_ = 0.5 * np.arctan2(2 * ((xs_ - mx_) * (ys_ - my_)).sum(), ((xs_ - mx_) ** 2).sum() - ((ys_ - my_) ** 2).sum())
                u_ = (xs_ - mx_) * np.cos(a_) + (ys_ - my_) * np.sin(a_); o_ = np.argsort(u_); cuts = np.nonzero(np.diff(u_[o_]) > 1.6)[0]
                for part in np.split(o_, cuts + 1):
                    m_ = np.zeros_like(on); m_[ys_[part], xs_[part]] = True; groups.append(m_)
            groups = sorted(groups, key=lambda m: -int(m.sum()))[:2]
        for grp in groups:
            ys, xs = np.nonzero(grp)
            if len(xs) < 3: continue
            mx, my = xs.mean(), ys.mean(); sxx, syy, sxy = ((xs - mx) ** 2).sum(), ((ys - my) ** 2).sum(), ((xs - mx) * (ys - my)).sum()
            a = 0.5 * np.arctan2(2 * sxy, sxx - syy); dx, dy = np.cos(a), np.sin(a)
            uu = (xs - mx) * dx + (ys - my) * dy; lo, hi = uu.min() - 1.5, uu.max() + 1.5
            ln, nx, ny = hi - lo, -dy, dx; cx0, cy0 = mx + dx * (lo + hi) / 2, my + dy * (lo + hi) / 2
            def at(k):
                vs = [up[yy, xx] for r in range(2, 6) for xx, yy in [(int(round(cx0 + nx * r * k)), int(round(cy0 + ny * r * k)))]
                      if 0 <= xx < W and 0 <= yy < H and up[yy, xx] >= 0]
                return float(np.mean(vs)) if vs else -1
            pa, pb = at(1), at(-1)
            sg = 0 if pa < 0 and pb < 0 else -1 if pa < 0 else 1 if pb < 0 else 1 if pa < pb else -1
            segs.append([float(v_) for v_ in (mx + dx * lo + 0.5, my + dy * lo + 0.5, mx + dx * hi + 0.5, my + dy * hi + 0.5,
                                               cx0 + nx * sg * DIP * ln + 0.5, cy0 + ny * sg * DIP * ln + 0.5)])
        out[name] = segs
    # (a line across both legs where they touch, the thighs most often: much longer than a leg is wide, by the frame's
    #  other lines, split where the picture's darkest near its middle, the crease between them)
    ln_ = lambda q: float(np.hypot(q[2] - q[0], q[3] - q[1]))
    widths = [ln_(q) for n in out for q in out[n] if len(out[n]) == 2]
    if im is not None and widths:
        wref = float(np.median(widths)); Lc = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
        for name, segs in out.items():
            if len(segs) != 1 or ln_(segs[0]) < 1.6 * wref: continue
            q = segs[0]; ts = np.linspace(0.3, 0.7, 21); vals = []
            for t_ in ts:
                xx, yy = int(q[0] + (q[2] - q[0]) * t_), int(q[1] + (q[3] - q[1]) * t_)
                vals.append(Lc[min(max(yy, 0), H - 1), min(max(xx, 0), W - 1)])
            t0 = ts[int(np.argmin(vals))]; sx, sy = q[0] + (q[2] - q[0]) * t0, q[1] + (q[3] - q[1]) * t0
            dmx, dmy = q[4] - (q[0] + q[2]) / 2, q[5] - (q[1] + q[3]) / 2           # (the dip kept, by each half's length)
            out[name] = [[q[0], q[1], sx, sy, (q[0] + sx) / 2 + dmx * t0, (q[1] + sy) / 2 + dmy * t0],
                         [sx, sy, q[2], q[3], (sx + q[2]) / 2 + dmx * (1 - t0), (sy + q[3]) / 2 + dmy * (1 - t0)]]
    return out


def merge_lines(mine, auto):
    """the lines a frame's socks follow: those set by hand, and the build's own where none set by hand covers
    them (by the middle of its ends: the legs editor's endLines)"""
    out = {}
    for n in LEG_ENDS:
        M = [q for q in (mine.get(n) or []) if len(q) >= 4]
        keep = [q for q in M if not (len(q) >= 7 and q[6] == 0)]     # (a seventh number 0: a line taken away, hiding the build's)
        for q in auto.get(n) or []:
            dx, dy = q[2] - q[0], q[3] - q[1]; l = max(1.0, float(np.hypot(dx, dy)))
            hid = any((lambda cx, cy: -0.3 < (cx * dx + cy * dy) / l / l < 1.3 and abs(cx * dy - cy * dx) / l < 3 * l)((m[0] + m[2]) / 2 - q[0], (m[1] + m[3]) / 2 - q[1]) for m in M)
            if not hid: keep.append(q)
        out[n] = keep
    return out


def sock_lines(p, g, segs, tall):
    """where socks end, by lines (bendable) across each leg: the leg pixels a line spans (along its ends, and
    out from it up to 2.5 times its length; the nearest line's where two do) are sock on its boot side (the
    side lower up the leg) and not on the other, its ribbed top right at the line (as js/35-boutique.js's
    legsPaint reads green: sock up to the length's share, ribbed its last 9)"""
    L = STYLE_PARTS.index('legs') + 1
    ys, xs = np.nonzero(p == L)
    if not len(ys): return
    near = max(1.5, (tall or p.shape[0]) * 0.012); gv = g[ys, xs].astype(np.int32)
    px, py = xs + 0.5, ys + 0.5
    for name in ('crew', 'knee', 'thigh'):
        S = [q for q in (segs.get(name) or []) if len(q) >= 4]
        if not S: continue
        thr = int(LEG_ENDS[name] * 255)
        best = np.full(len(ys), np.inf); sock = np.zeros(len(ys), bool); close = np.zeros(len(ys), bool)
        for q in S:
            u, dist, d, l = line_geom(px, py, q)
            ok = (u >= -0.1) & (u <= 1.1) & (dist <= 2.5 * l)
            if not ok.any(): continue
            a_, b_ = gv[ok & (d > 0)], gv[ok & (d < 0)]
            boot = 1 if (a_.mean() if len(a_) else 255) < (b_.mean() if len(b_) else 255) else -1
            mine = ok & (dist < best)
            best[mine] = dist[mine]; sock[mine] = (d * boot > 0)[mine]; close[mine] = (dist <= near)[mine]
        cov = np.isfinite(best)
        gv = np.where(cov & sock, np.where(close, thr - 4, np.minimum(gv, thr - 10)), np.where(cov & ~sock, np.maximum(gv, thr + 1), gv))
    g[ys, xs] = np.clip(gv, 0, 255).astype(np.uint8)


def stripe_warp(p, g0, bl, segs, tall):
    """stripes running with the sock-end lines (the user, Dec 15): how far up each leg pixel is in units (the
    parts map's blue, which stripes are counted in) made the same all along each line, the line's own
    average there, and blended from one line to the next in between, so near a line the stripes lie along
    it; below the lowest and above the highest, on by distance from it (g0: how far up as a share, before
    the lines, for which side is the boot's)"""
    L = STYLE_PARTS.index('legs') + 1
    ys, xs = np.nonzero((p == L) & (bl < 255))           # (not what shows through her skirt's rips)
    if not len(ys): return
    px, py = xs + 0.5, ys + 0.5; U = build_doll.LEG_UNIT / (tall or p.shape[0]); av = bl[ys, xs].astype(np.float64); gv = g0[ys, xs].astype(np.float64)
    Sk, Ak = [], []
    for name in ('crew', 'knee', 'thigh'):
        S = [q for q in (segs.get(name) or []) if len(q) >= 4]
        s_ = np.full(len(ys), np.nan); a_ = np.full(len(ys), np.nan); best = np.full(len(ys), np.inf)
        for q in S:
            u, dist, d, l = line_geom(px, py, q)
            ok = (u >= -0.1) & (u <= 1.1) & (dist <= 2.5 * l)
            if not ok.any(): continue
            on = dist <= 1.5
            if not on.any(): continue
            A = av[on].mean()
            a1, b1 = gv[ok & (d > 0)], gv[ok & (d < 0)]
            hem = -1 if (a1.mean() if len(a1) else 255) < (b1.mean() if len(b1) else 255) else 1   # (the side away from the boot)
            mine = ok & (dist < best); best[mine] = dist[mine]; s_[mine] = (d * hem)[mine]; a_[mine] = A
        Sk.append(s_); Ak.append(a_)
    f = np.full(len(ys), np.nan); prevA = np.full(len(ys), np.nan); prevS = np.full(len(ys), np.nan); done = np.zeros(len(ys), bool)
    for s_, a_ in zip(Sk, Ak):
        v = ~np.isnan(s_) & ~done; b = v & (s_ < 0); hp = ~np.isnan(prevA)
        m1 = b & hp; f[m1] = prevA[m1] + (a_[m1] - prevA[m1]) * prevS[m1] / np.maximum(1e-6, prevS[m1] - s_[m1])
        m2 = b & ~hp; f[m2] = a_[m2] + s_[m2] * U
        done |= b; ab = v & (s_ >= 0); prevA = np.where(ab, a_, prevA); prevS = np.where(ab, s_, prevS)
    rest = ~done & ~np.isnan(prevA); f[rest] = prevA[rest] + prevS[rest] * U
    ok = ~np.isnan(f)
    bl[ys[ok], xs[ok]] = np.clip(np.round(f[ok]), 0, 254).astype(np.uint8)


def touch_legs(f, p, g, bl, add, rem):
    """a frame's legs as touched up: what's painted out goes back to skin, what's painted in is legs, how far
    up it is taken from the legs beside it"""
    L, S = STYLE_PARTS.index('legs') + 1, STYLE_PARTS.index('skin') + 1
    out = rem & (p == L); p[out] = S; g[out] = 0; bl[out] = 0
    new = add & ~rem & (f[..., 3] > 0) & (p != L)
    if not new.any(): return
    p[new] = L; have = (p == L) & ~new
    if not have.any(): return
    _, lab = cv2.distanceTransformWithLabels((~have).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(have)                            # (labels count the leg pixels in scan order: each new one gets its nearest's)
    near = lab[new] - 1; g[new] = g[ys[near], xs[near]]; bl[new] = bl[ys[near], xs[near]]


def kick2_boots(f, p):
    """her turning back kick (battle row kick2, Dec 22): the boot she kicks with is up by her hip, beside her hair and flannel, where
    the finders take it for hair or leave it out. Leather-brown blobs with her skin by them and little bright hair round them are boots"""
    Hr, Bo, near_ = STYLE_PARTS.index('hair') + 1, STYLE_PARTS.index('boots') + 1, [STYLE_PARTS.index(k) + 1 for k in ('skin', 'legs', 'boots')]
    a = f[..., 3] > 127
    lab = cv2.cvtColor(np.ascontiguousarray(f[..., :3]), cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0]
    C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128); hu = np.degrees(np.arctan2(lab[..., 2] - 128, lab[..., 1] - 128))
    brown = a & np.isin(p, [0, Hr]) & (hu > 10) & (hu < 85) & (C >= 9) & (C < 51) & (L >= 26) & (L < 104)
    core = cv2.morphologyEx(brown.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(core, connectivity=8)
    k5 = np.ones((5, 5), np.uint8); took = np.zeros(p.shape, bool)
    for i in range(1, n):
        if not 60 <= st[i, 4] <= 1600: continue
        m = lb == i; ring = (cv2.dilate(m.astype(np.uint8), k5) > 0) & ~m & a
        if (ring & np.isin(p, near_)).sum() < 3: continue
        if (ring & (p == Hr) & ((C >= 51) | (L >= 104))).sum() > 0.3 * ring.sum(): continue        # (a shadow in her hair)
        took |= m
    if not took.any(): return p
    p = p.copy()            # (and its darker edge and shading)
    p[took | (cv2.dilate(took.astype(np.uint8), k5) > 0) & a & np.isin(p, [0, Hr]) & (C < 51) & (L < 104)] = Bo
    return p


def parts_of(im, regions, portrait, face=None, lime=False, key='', anchor=None, legs_from=0, touch=None, autos=None, paint=None, tick=None, found=None, moves=None, legs_till=None):
    """the parts map for a sheet, region by region (each a frame); her legs (for socks and tights) only from
    frame legs_from on (and before legs_till, if given), none if None. paint: parts painted by hand (fashion.py); found: a map to fill with what
    was found, plus 1, where hand work (painted parts, leg touch-ups) covers it, for the fashion editor;
    moves: {'group': which animation each frame's in, 'loop', 'offs'}, for mend.py's look over them all together"""
    import build_red, build_doll
    H, W = im.shape[:2]; out = np.zeros((H, W, 3), np.uint8)
    hs = [int(np.ptp(np.nonzero(im[y:y + h, x:x + w, 3].max(1) > 0)[0])) + 1 for x, y, w, h in regions if im.shape[2] == 4 and im[y:y + h, x:x + w, 3].max() > 0]
    tall = float(np.percentile(hs, 75)) if hs else None   # (her standing height in this sheet: legs measured by it, every frame alike)
    legs_on = lambda fi: not portrait and legs_from is not None and fi >= legs_from and (legs_till is None or fi < legs_till)
    seen = []                     # (each frame as it's first found; then all of them looked over together: mend.py; then the rest)
    for fi, (x, y, w, h) in enumerate(regions):
        f = im[y:y + h, x:x + w]; notHer = None
        if tick: tick(fi, len(regions))
        if f.shape[2] < 4 or f[..., 3].max() == 0: continue
        f = np.ascontiguousarray(f)
        M = R.masks(f, portrait)
        if lime:                  # (her bikini, by its key colour: taken out of anything else it was counted as)
            bk = build_doll.lime_of(f, 150 if portrait else 30)       # (a portrait's sunflower stem isn't bikini)
            if lime == 'only':    # (in her bikini pictures, with no flannel, its green is the lime's own darker shading)
                for k in ('plaid', 'cuff'):
                    if M.get(k) is not None: bk = bk | M[k]
                hsv = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(int)   # (and every bit of its colour, its straps and ties: but her eyes)
                raw = (hsv[..., 0] >= 26) & (hsv[..., 0] <= 50) & (hsv[..., 1] >= 50) & (hsv[..., 2] >= 60) & (f[..., 3] > 40) & ~M['eyes']
                if portrait:      # (in a portrait only what touches the bikini: not her sunflower's stem)
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(raw.astype(np.uint8), connectivity=8)
                    raw = np.isin(lb_, [i for i in range(1, n_) if st_[i, 4] >= 150])
                    near = cv2.dilate((bk | raw).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0     # (and the thin straps off it, a little paler: grown along them)
                    faint = (hsv[..., 0] >= 26) & (hsv[..., 0] <= 52) & (hsv[..., 1] >= 28) & (f[..., 3] > 40) & ~M['eyes']
                    for _ in range(25):
                        grow = faint & near & ~raw
                        if not grow.any(): break
                        raw |= grow; near = cv2.dilate(raw.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
                    # (a strap cut off by her hair: long, unlike the stem; shaded, so a little darker and warmer)
                    strap = (hsv[..., 0] >= 18) & (hsv[..., 0] <= 52) & (hsv[..., 1] >= 120) & (hsv[..., 2] >= 30) & ~((hsv[..., 0] < 26) & (hsv[..., 2] > 140)) & (f[..., 3] > 40) & ~M['eyes'] & ~M['hair']   # (not the sunflower's bright petals)
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(strap.astype(np.uint8), connectivity=8)
                    raw |= np.isin(lb_, [i for i in range(1, n_) if st_[i, 3] >= 25 and st_[i, 4] >= 20])
                bk = bk | raw
                if key == 'batlbikini':   # (the flute's pale green notes, floating off her, aren't her bikini: only what touches her skin)
                    n_, lb_, _, _ = cv2.connectedComponentsWithStats(bk.astype(np.uint8), connectivity=8)
                    near_s = cv2.dilate(M['skin'].astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
                    keep = [i for i in range(1, n_) if (near_s & (lb_ == i)).sum() >= 3]
                    bk = np.isin(lb_, keep)
                    # (and Karate Kick's impact flash isn't her skin: its near-white core and the rays off it)
                    lab_ = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2LAB).astype(np.int16)
                    had = M['skin'].copy()
                    core = (lab_[..., 0] >= 244) & (np.hypot(lab_[..., 1] - 128, lab_[..., 2] - 128) < 30)
                    M['skin'] = M['skin'] & ~core
                    pale = (M['skin'] & (lab_[..., 1] - 128 < 9)).astype(np.uint8)      # (its glow: a beige much less red than her skin, in a big patch)
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(pale, connectivity=8)
                    M['skin'] = M['skin'] & ~np.isin(lb_, [i for i in range(1, n_) if st_[i, 4] >= 150])
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(M['skin'].astype(np.uint8), connectivity=8)
                    big_ = st_[1:, 4].max() if n_ > 1 else 0
                    M['skin'] = np.isin(lb_, [i for i in range(1, n_) if st_[i, 4] >= max(30, big_ * 0.02)])
                    notHer = cv2.dilate((had & ~M['skin']).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0 if (had & ~M['skin']).sum() > 200 else None
                for k in ('boots', 'skirt', 'shirt'):              # (none in her bikini: the bottom of her swimming facing down is her head)
                    if M.get(k) is not None: M[k] = np.zeros_like(bk)
                M['hair'] = build_doll.grow_hair(f, M['hair'] | build_doll.hair_by_colour(f, bk | M['eyes'])) & ~build_doll.lenses_of(f) & ~bk   # (not the sunglasses' lenses)
                if portrait:      # (nor the duller shading of her collarbones and neck)
                    M['hair'], dull = build_doll.drop_dull_hair(f, M['hair']); M['skin'] = M['skin'] | dull   # (her hair by its colour too: swimming facing down her head's at the bottom, where the finder doesn't look)
            if lime is True:      # (changing, flannel and bikini both about: the bikini's hue, about 35, and
                hsv = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(int)   #  bright, against the flannel's 55)
                c = (hsv[..., 0] >= 24) & (hsv[..., 0] <= 44) & (hsv[..., 1] >= 50) & (hsv[..., 2] >= 100) & (f[..., 3] > 40) & ~M['eyes']
                n, lb, st, _ = cv2.connectedComponentsWithStats(c.astype(np.uint8), connectivity=8)
                ok = [i for i in range(1, n) if st[i, 4] >= 8 and np.median(hsv[..., 0][lb == i]) <= 41 and np.median(hsv[..., 2][lb == i]) >= 130]
                bk = bk | np.isin(lb, ok)
            M['bikini'] = bk
            for k in STYLE_PARTS:
                if k != 'bikini' and M.get(k) is not None: M[k] = M[k] & ~bk
        if lime and portrait:                                     # (the sunglasses on her head: on her portrait; on the small sprites they're
                                                                  #  a couple of px of pale, too like her skin to find, and stay white)
            M['glasses'] = build_doll.glasses_of(f, M['hair'], M['eyes'], big=portrait); M['hair'] = M['hair'] & ~M['glasses']
        if portrait:              # (the shadow under her chin isn't hair: it's skin)
            M['hair'], pink = build_doll.drop_pink_hair(f, M['hair']); M['skin'] = M['skin'] | pink
            # (her eyes are two small patches: a spell's big green glow isn't them)
            n, lab, st, _ = cv2.connectedComponentsWithStats(M['eyes'].astype(np.uint8), connectivity=8)
            M['eyes'] = np.isin(lab, [i for i in range(1, n) if st[i, 4] <= 800])
            if face in build_red.GREEN_THINGS:       # (the coffee portrait's frog mug stays green, as in her Red Flannel)
                kept = build_red.keep_green(f, build_red.recolor(f, tight=True))
                M['plaid'] &= ~(kept[..., :3] == f[..., :3]).all(2)
            lp, blu = build_doll.face_parts(f, M['eyes'], M['hair'])    # (her lips and blush: Dec 15)
            M['lips'] = lp & ~M.get('bikini', np.zeros_like(lp)); M['blush'] = blu & ~M['freckles']
        p = np.zeros(f.shape[:2], np.uint8)
        for i, k in enumerate(STYLE_PARTS):
            if M.get(k) is not None: p[M[k] & (f[..., 3] > 0)] = i + 1
        if portrait and lime:     # (her skin's lightest highlights and shine, by her bikini: as on the doll, Dec 15; below her chin, 59% down)
            p = build_doll.fill_skin(f, p, shine_from=int(h * 0.62))
        if key == 'batl': p = build_doll.fix_boots(f, p)    # (a kicked-up boot isn't hair: in battle, where she kicks)
        if key in RAISED: p = build_doll.raised_boots(f, p)
        if key == 'batl' and moves and moves.get('names') and moves['names'][moves['group'][fi]] == 'kick2': p = kick2_boots(f, p)
        if key in LIME_SETS and not portrait and moves:       # (her sunglasses take no dye)
            ln = mend.shades(f, 0.42 if key == 'swimin' and 29 <= fi < 33 else 0.17)
            if key in ONLY_BIKINI: ln |= build_doll.lenses_of(f)
            if key == 'batlbikini' and moves['group'][fi] == 1: ln |= mend.bar(f)      # (nor her wooden flute)
            notHer = ln if notHer is None else notHer | ln; p[ln] = 0
        if key == 'swimout' and fi < 19:                      # (drying off: a white towel, no undershirt till the 19th frame, when the towel's on the floor)
            towel = p == STYLE_PARTS.index('shirt') + 1
            if fi == 18: towel[:int(h * 0.62)] = False
            p[towel] = 0; notHer = notHer | (towel | (cv2.dilate(towel.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & (p == 0))
            if fi < 18:
                pale = R.lch(f); pale = (f[..., 3] > 0) & (pale[1] < 10) & (pale[0] > 120); p[pale & (p != STYLE_PARTS.index('bikini') + 1)] = 0; notHer |= pale
        if key == 'swimout' and fi >= 18:                     # (and the towel lying on the ground while she dresses, apart from her: no part of her, Dec 21;
            n_, lb_, st_, _ = cv2.connectedComponentsWithStats((f[..., 3] > 0).astype(np.uint8), connectivity=8)      #  build_outfits.towel_lies)
            if n_ > 2:
                heap = (lb_ > 0) & (lb_ != 1 + int(np.argmax(st_[1:, 4]))); p[heap] = 0; notHer = heap if notHer is None else notHer | heap
        seen.append([fi, f, M, p, notHer])
    if moves and seen:
        only = ('skin', 'hair', 'bikini') if key in ONLY_BIKINI else None if key in LIME_SETS else ('skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'boots')
        mend.mend(im, [tuple(regions[s[0]]) + (moves['group'][s[0]],) for s in seen], [s[3] for s in seen], STYLE_PARTS, moves['loop'], [s[4] for s in seen],
                  [moves['offs'][s[0]] for s in seen] if moves.get('offs') else None, only, swim=key == 'bikiniswim')
        for s in seen:
            if key in ('swimin', 'swimout'):                  # (with her flannel off, green's her bikini's: its ties, darker than the rest)
                fl = np.isin(s[3], [STYLE_PARTS.index('plaid') + 1, STYLE_PARTS.index('cuff') + 1])
                if fl.sum() < 300: s[3][fl] = STYLE_PARTS.index('bikini') + 1
                else:
                    n_, lb_, st_, _ = cv2.connectedComponentsWithStats(fl.astype(np.uint8), connectivity=8); bk_ = cv2.dilate((s[3] == STYLE_PARTS.index('bikini') + 1).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
                    for i in range(1, n_):
                        if st_[i, 4] < 45 and (bk_ & (lb_ == i)).any(): s[3][lb_ == i] = STYLE_PARTS.index('bikini') + 1
            if key in ONLY_BIKINI:                             # (a dark patch on its own isn't her bikini: the shadow between her arm and her side, running,
                n_, lb_, st_, _ = cv2.connectedComponentsWithStats((s[3] == STYLE_PARTS.index('bikini') + 1).astype(np.uint8), connectivity=8)       #  which took a print brightly. Dec 21)
                v_ = s[1][..., :3].max(2)
                for i in range(1, n_):
                    if 10 <= st_[i, 4] < 400 and np.median(v_[lb_ == i]) < 70: s[3][lb_ == i] = 0
            for i, k in enumerate(STYLE_PARTS):
                if s[2].get(k) is not None: s[2][k] = s[3] == i + 1
    for fi, f, M, p, _ in seen:
        x, y, w, h = regions[fi]
        if portrait:
            mend.portrait(f, p, STYLE_PARTS)
            if lime:                                           # (her irises' darker greens aren't her bikini, Dec 21: the flannel's finder takes them, and in
                ez = (p == STYLE_PARTS.index('eyes') + 1).astype(np.uint8)     #  her bikini pictures all of the flannel's green is bikini; round each eye they're her eye)
                n_, lb_, st_, _ = cv2.connectedComponentsWithStats(ez, connectivity=8); zone = np.zeros_like(ez)
                for i in range(1, n_):
                    if st_[i, 4] >= 40: cv2.fillPoly(zone, [cv2.convexHull(np.argwhere(lb_ == i)[:, ::-1].astype(np.int32))], 1)
                zone = cv2.dilate(zone, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
                p[zone & np.isin(p, [STYLE_PARTS.index(k) + 1 for k in ('bikini', 'plaid', 'cuff')])] = STYLE_PARTS.index('eyes') + 1
            if face == 'kaitlyn-incantation':                  # (her hair under the spell's glow: warm still, but washed out)
                lc_ = mend.lch(f); hr_ = (p == STYLE_PARTS.index('hair') + 1).astype(np.uint8); hr_[int(h * 0.36):] = 0; hull = cv2.convexHull(np.argwhere(hr_)[:, ::-1].astype(np.int32)); near = np.zeros_like(hr_); cv2.fillPoly(near, [hull], 1); near[int(h * 0.36):] = 0
                p[(near > 0) & (p != STYLE_PARTS.index('eyes') + 1) & (lc_[2] > 15) & (lc_[2] < 66) & (lc_[1] > 17) & (mend.hairy(lc_[0], lc_[1]) > -16) & ((p != STYLE_PARTS.index('skin') + 1) | (np.indices(p.shape)[0] < h * 0.2) | (np.abs(np.indices(p.shape)[1] - w / 2) > w * 0.17))] = STYLE_PARTS.index('hair') + 1
            if face in build_red.GREEN_THINGS:                 # (nor any bit of her mug: its rim, handle and feet, by what's round it)
                lt_ = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV); body = ((lt_[..., 0] >= 32) & (lt_[..., 0] <= 50) & (lt_[..., 1] >= 45) & (lt_[..., 2] >= 130) & (f[..., 3] > 0)).astype(np.uint8); body[:h // 2] = 0
                n_, lb_, st_, _ = cv2.connectedComponentsWithStats(body, connectivity=8); j = 1 + int(np.argmax(st_[1:, 4])); hull = cv2.convexHull(np.argwhere(lb_ == j)[:, ::-1].astype(np.int32)); near = np.zeros_like(body); cv2.fillPoly(near, [hull], 1)
                near = cv2.dilate(near, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27))) > 0
                n_, lb_, st_, _ = cv2.connectedComponentsWithStats((p == STYLE_PARTS.index('plaid') + 1).astype(np.uint8), connectivity=8)
                for i in range(1, n_):
                    if st_[i, 4] < 900 and near[lb_ == i].mean() > 0.6: p[lb_ == i] = 0
                x_, y_, w_, h_, _ = cv2.boundingRect(hull) + (0,); tight = np.zeros_like(body); cv2.fillPoly(tight, [hull], 1); tight = cv2.dilate(tight, np.ones((9, 9), np.uint8)) > 0
                feet = np.zeros_like(tight); feet[y_ + h_ - 14:y_ + h_ + 26, x_ - 6:x_ + w_ + 14] = True
                p[(p == STYLE_PARTS.index('plaid') + 1) & (tight | feet & (lt_[..., 0] <= 54))] = 0
            for i, k in enumerate(STYLE_PARTS):
                if M.get(k) is not None: M[k] = p == i + 1
        p = build_doll.drop_buttons(f, p, portrait)    # (her flannel's buttons stay white: Dec 15)
        lg, lt, la = build_doll.legs_of(f, p, tall, key in ('anim', 'run')) if legs_on(fi) else (None, None, None)   # (her bare legs, for tights and socks: green how far up)
        if lg is not None: p[lg] = STYLE_PARTS.index('legs') + 1
        g = np.zeros_like(p); bl = np.zeros_like(p)
        if lg is not None: g[lg] = lt[lg]; bl[lg] = la[lg]     # (green: how far up her leg, its share; blue: in units of her height)
        if legs_on(fi):
            if touch is not None and touch['add'] is not None:   # (as touched up by hand)
                if found is not None:
                    on = touch['add'][y:y + h, x:x + w] | touch['rem'][y:y + h, x:x + w]; found[y:y + h, x:x + w][on] = p[on] + 1
                touch_legs(f, p, g, bl, touch['add'][y:y + h, x:x + w], touch['rem'][y:y + h, x:x + w])
            if (p == STYLE_PARTS.index('legs') + 1).any():       # (where socks end, and stripes along: the lines set by hand, and the build's own)
                fl = touch['lines'].get('%d,%d' % (x, y)) if touch is not None else None
                mine = {k: [[c - (x if m % 2 == 0 else y) for m, c in enumerate(q)] for q in v] for k, v in fl.items()} if fl else {}
                au = auto_ends(p, g, f); lines = merge_lines(mine, au)
                if autos is not None: autos['%d,%d' % (x, y)] = {k: [[round(c + (x if m % 2 == 0 else y), 2) for m, c in enumerate(q)] for q in v] for k, v in au.items() if v}
                g0 = g.copy(); sock_lines(p, g, lines, tall); stripe_warp(p, g0, bl, lines, tall)
        # (her parts as painted by hand in the fashion editor, over what's found: the last word, changing just what's painted)
        pt = paint[y:y + h, x:x + w] if paint is not None and paint[y:y + h, x:x + w].any() else None
        if pt is not None:
            if found is not None: q = found[y:y + h, x:x + w]; on = (pt > 0) & (q == 0); q[on] = p[on] + 1
            fashion.into_masks(M, pt, STYLE_PARTS); fashion.onto_parts(p, g, bl, pt, f)
        if M['plaid'].any():
            flat = R.flatten(f, M['plaid'], portrait)
            L = cv2.cvtColor(flat[..., :3], cv2.COLOR_BGR2LAB)[..., 0]; g[M['plaid']] = L[M['plaid']]
        if M['freckles'].any():
            nof = R.freckle(f, M, 0.0)
            L = cv2.cvtColor(nof[..., :3], cv2.COLOR_BGR2LAB)[..., 0]; bl[M['freckles']] = L[M['freckles']]
        out[y:y + h, x:x + w] = np.dstack([bl, g, p])          # (BGR: red is the part)
    if lime and not portrait and anchor: stuck(im, regions, out, key, anchor, moves)
    return out


STUCK = {}                        # (each set's STYLE_ANCHOR, as stuck() made it)
def stuck(im, regions, out, key, anchor, moves):
    """on the bikini, where each pixel's bit of fabric is in its animation's reference frame, from the middle of her feet there
    (or of her, swimming), as the doll's is measured: a print's drawn from there, so it's as on the doll and goes with the
    fabric as she moves (Dec 21: tools/stick.py; till then each pixel's own place in its frame, so the print stood still
    while she moved under it). Green: x, blue: y, each times STYLE_ANCHOR's third number (2: half pixels, where they fit
    in a byte) plus its first and second. An idle and its walk share a reference (moves' 'pair'), so setting off doesn't
    change the print."""
    import stick
    BK = STYLE_PARTS.index('bikini') + 1; packed = isinstance(anchor, dict); frames = []
    for fi, (x, y, w, h) in enumerate(regions):
        ox, oy = (anchor['offs'][fi][0], anchor['offs'][fi][1] + 3) if packed else (-(w // 2), -anchor[0])
        frames.append((im[y:y + h, x:x + w], out[y:y + h, x:x + w, 2] == BK, int(ox), int(oy)))
    groups = list(moves['group']) if moves else [0] * len(frames); ref_of = {}; seqs = list(groups)
    if moves and moves.get('pair'):
        groups = [g // moves['pair'] for g in groups]
    if moves and moves.get('loop'):       # (a loop's reference is its first frame; else the one with the usual amount of bikini showing)
        for g in set(groups): ref_of[g] = next((i for i, k in enumerate(groups) if k == g and frames[i][1].any()), 0)
    uv = stick.places(frames, groups, ref_of, seqs, bool(moves and moves.get('loop')), say=lambda g, r, n, bad: bad and print('   %s: animation %s, %d piece-frames of %d frames not found (settled from those beside them)' % (key, g, bad, n)))
    US, VS = [], []
    for fr, q in zip(frames, uv):
        m = fr[1]; ys, xs = np.nonzero(m)
        US.append(q[0][m] if q is not None else (xs + fr[2]).astype(np.float32)); VS.append(q[1][m] if q is not None else (ys + fr[3]).astype(np.float32))
    au, av = np.concatenate(US), np.concatenate(VS)
    if not len(au): return
    lo_u, hi_u, lo_v, hi_v = [float(np.percentile(a, p)) for a, p in ((au, 0.2), (au, 99.8), (av, 0.2), (av, 99.8))]
    sc = 2 if max(hi_u - lo_u, hi_v - lo_v) * 2 <= 250 else 1
    a0 = int(round(128 - sc * (lo_u + hi_u) / 2)); a1 = int(round(128 - sc * (lo_v + hi_v) / 2))
    for (x, y, w, h), fr, U, V in zip(regions, frames, US, VS):
        m = fr[1]; o = out[y:y + h, x:x + w]
        o[..., 1][m] = np.clip(np.round(a0 + sc * U), 0, 255).astype(np.uint8); o[..., 0][m] = np.clip(np.round(a1 + sc * V), 0, 255).astype(np.uint8)
    STUCK[key] = [a0, a1, sc]


def leg_frames():
    """for the fashion editor's legs (tools/fashion-editor.html, by fill_between): each sheet with her
    legs in it, its parts map and its frames (from LEGS_FROM on) as [x, y, w, h, group]: the animation it's
    in (a row of a walking sheet, a battle move), for filling between key frames; loop, whether they loop"""
    AM = js_const('ANIM_META', 'js/data/kaitlyn.js'); RM = js_const('RUN_META', 'js/data/kaitlyn.js')
    BM = js_const('BATL_META', 'js/assets.js'); PM = js_const('POSE_META', 'js/assets.js'); SO = js_const('SWIM_OUT_META', 'js/data/outfits.js')
    made = js_const('STYLE_SETS', 'js/data/style.js')
    _, prect = party_sheet()
    def by_row(cw, ch):
        return lambda H, W: [(x, y, w, h, y // ch) for x, y, w, h in grid(cw, ch)(H, W)]
    frames = {'anim': ('kaitlyn_walk.webp', by_row(AM['cw'], AM['ch']), True), 'run': ('kaitlyn_run.webp', by_row(RM['cw'], RM['ch']), True),
              'batl': ('battle.png', lambda H, W: [tuple(f[:4]) + (k,) for k, r in enumerate(BM['rows']) for f in r['f']], False),
              'pose': ('pose.png', lambda H, W: [r + (0,) for r in grid(PM['cw'], PM['ch'])(H, W)], False),
              'party': ('kaitlyn_party.webp', lambda H, W: [tuple(r) + (0,) for r in prect], True),
              'swimout': ('kaitlyn_swim_out.webp', lambda H, W: [r + (0,) for r in grid(SO['cw'], SO['ch'])(H, W)], False)}
    out = []
    for key in LEG_SETS:
        f, fr, loop = frames[key]; im = cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED)
        if im is None or key not in made: continue
        rs = [list(map(int, r)) for i, r in enumerate(fr(*im.shape[:2])) if i >= LEGS_FROM.get(key, 0) and im[r[1]:r[1] + r[3], r[0]:r[0] + r[2], 3].max() > 0]
        out.append({'key': key, 'sheet': f, 'parts': made[key], 'w': im.shape[1], 'h': im.shape[0], 'frames': rs, 'loop': loop})
    return out


FILL_REACH = 12         # frames a hand edit is followed to, at the most
FILL_SLIDE = 0.2        # how far along the leg (a share of it) a followed line may slide from its length's end before it's lost
FILL_UP = 3             # her picture enlarged this much to find how it moves


def flows_of(sheet):
    """how a sheet's frames move one to the next, for the fills: flow(a, b) how each pixel of frame a moves to
    frame b (optical flow on the two enlarged FILL_UP times; None where their cells differ), and carry(M, a, b)
    a mask or map of labels on frame a moved onto frame b"""
    greys, flows = {}, {}
    def grey(f):
        k = (f[0], f[1])
        if k not in greys:
            c = sheet[f[1]:f[1] + f[3], f[0]:f[0] + f[2]].astype(np.float32); a = c[..., 3:4] / 255
            g = cv2.cvtColor((c[..., :3] * a + 128 * (1 - a)).astype(np.uint8), cv2.COLOR_BGR2GRAY)
            greys[k] = cv2.resize(g, None, fx=FILL_UP, fy=FILL_UP, interpolation=cv2.INTER_CUBIC)
        return greys[k]
    def flow(a, b):
        k = (a[0], a[1], b[0], b[1])
        if k not in flows:
            ga, gb = grey(a), grey(b)
            flows[k] = None if ga.shape != gb.shape else cv2.resize(
                cv2.calcOpticalFlowFarneback(ga, gb, None, 0.5, 4, 21, 4, 7, 1.5, 0), (a[2], a[3]), interpolation=cv2.INTER_AREA) / FILL_UP
        return flows[k]
    def carry(M, a, b):
        fl = flow(b, a)
        if fl is None: return np.zeros((b[3], b[2]), np.uint8)
        X, Y = np.meshgrid(np.arange(b[2], dtype=np.float32), np.arange(b[3], dtype=np.float32))
        return cv2.remap(M.astype(np.uint8), X + fl[..., 0], Y + fl[..., 1], cv2.INTER_NEAREST)
    return flow, carry


def fill_between(key, png, lines, hand, tick=None):
    """the legs editor's Fill in between (the user, Dec 16; redone, as it had followed the build's lines and gone by
    every 2nd, 4th or 8th frame, writing over frames edited by hand between): hand: the frames edited by hand
    ("x,y"), which are never changed, whatever their spacing. Every other frame of an animation with any is
    filled afresh from the nearest of them before and after (looping animations round their end): their sock
    ends as they show there (by hand, and the build's they left; merge_lines) and their painting, each followed
    frame by frame along how her picture moves (optical flow), the two blended by how far between. A line whose
    leg goes behind the other is lost there (the flow there and back disagreeing, or no leg under it) and isn't
    followed past it; where neither can be, the build's own line stands. Lines taken away are followed too.
    png: the touch-ups (red leg, blue not). Returns (png, lines, how many frames)."""
    S = next(x for x in leg_frames() if x['key'] == key)
    sheet = cv2.imread(os.path.join(SPR, S['sheet']), cv2.IMREAD_UNCHANGED)
    parts = cv2.imread(os.path.join(SPR, S['parts']), cv2.IMREAD_UNCHANGED)
    try: auto = json.load(open(os.path.join(LEGS_EDITS, 'auto', key + '.json'), encoding='utf-8'))['lines']
    except Exception: auto = {}
    t = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED)
    if t.shape[2] == 3: t = cv2.cvtColor(t, cv2.COLOR_BGR2BGRA)
    on = t[..., 3] > 0; add = on & (t[..., 2] > 127); rem = on & (t[..., 0] > 127)
    cut = lambda M, f: M[f[1]:f[1] + f[3], f[0]:f[0] + f[2]]
    name = lambda f: '%d,%d' % (f[0], f[1])
    hand = set(hand); lines = {k: v for k, v in lines.items()}
    LEG = STYLE_PARTS.index('legs') + 1
    flow, carry = flows_of(sheet)
    def leg(f): return ((cut(parts, f)[..., 2] == LEG) | cut(add, f)) & ~cut(rem, f) & (cut(sheet, f)[..., 3] > 0)
    six = lambda q: list(q[:6]) if len(q) >= 6 else [*q[:4], (q[0] + q[2]) / 2, (q[1] + q[3]) / 2]
    mid = lambda q: ((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)
    dist = lambda q, r: float(np.hypot(mid(q)[0] - mid(r)[0], mid(q)[1] - mid(r)[1]))
    shift = lambda q, f, k: [c + k * f[m % 2] for m, c in enumerate(six(q))]
    def follow(q, a, b, n):         # (a line on frame a, its own px, moved onto frame b with the leg round it; None: lost)
        ab, ba = flow(a, b), flow(b, a)
        if ab is None or ba is None: return None
        m = leg(a); l = max(1.0, float(np.hypot(q[2] - q[0], q[3] - q[1]))); cx, cy = mid(q); ux, uy = (q[2] - q[0]) / l, (q[3] - q[1]) / l
        ys, xs = np.nonzero(m); px, py = xs + 0.5, ys + 0.5
        near = (np.abs((px - cx) * ux + (py - cy) * uy) < l * 0.6) & (np.abs((py - cy) * ux - (px - cx) * uy) < max(4, l * 0.4))
        if near.sum() < 8: return None
        ys, xs = ys[near], xs[near]; d = ab[ys, xs]; h, w = m.shape
        tx, ty = np.clip(np.round(xs + d[:, 0]).astype(int), 0, w - 1), np.clip(np.round(ys + d[:, 1]).astype(int), 0, h - 1)
        back = np.hypot(*(d + ba[ty, tx]).T); ok = back < 1.5
        if ok.mean() < 0.6: return None                                       # (there and back disagree: hidden)
        v = np.median(d[ok], axis=0); r = [c + float(v[k % 2]) for k, c in enumerate(q)]
        mb = leg(b); u = np.linspace(0.15, 0.85, 9); X = np.clip((r[0] + (r[2] - r[0]) * u).astype(int), 0, w - 1); Y = np.clip((r[1] + (r[3] - r[1]) * u).astype(int), 0, h - 1)
        if mb[Y, X].mean() <= 0.6: return None
        P = cut(parts, b); c = P[Y, X]; c = c[c[:, 2] == LEG, 1]              # (bare skin shows little along the leg: how far up it's got to)
        return None if len(c) and abs(float(np.median(c)) / 255 - LEG_ENDS[n]) > FILL_SLIDE else r
    def same(q, r):                 # (two lines on one leg: near, and lying alike)
        a = abs(np.degrees(np.arctan2(q[3] - q[1], q[2] - q[0]) - np.arctan2(r[3] - r[1], r[2] - r[0]))) % 180
        return dist(q, r) < 0.7 * max(np.hypot(q[2] - q[0], q[3] - q[1]), np.hypot(r[2] - r[0], r[3] - r[1]), 8) and min(a, 180 - a) < 40
    def along(q, r):                # (r up or down the same leg from q: the merge_lines rule)
        dx, dy = q[2] - q[0], q[3] - q[1]; l = max(1.0, float(np.hypot(dx, dy))); cx, cy = mid(r)[0] - q[0], mid(r)[1] - q[1]
        return -0.1 < (cx * dx + cy * dy) / l / l < 1.1 and abs(cx * dy - cy * dx) / l < 3 * l
    def blend(q, r, w):
        if np.hypot(q[0] - r[0], q[1] - r[1]) + np.hypot(q[2] - r[2], q[3] - r[3]) > np.hypot(q[0] - r[2], q[1] - r[3]) + np.hypot(q[2] - r[0], q[3] - r[1]):
            r = [*r[2:4], *r[:2], *r[4:6]]
        return [a + (b - a) * w for a, b in zip(q, r)]

    groups = {}
    for f in S['frames']: groups.setdefault(f[4], []).append(f)
    add0, rem0 = add.copy(), rem.copy(); out_lines = dict(lines); done = 0; todo = []; seen = []
    for F in groups.values():
        L = len(F); keys = [p for p in range(L) if name(F[p]) in hand]
        if not keys or len(keys) == L: continue
        reach = {}                              # (frame: [(how far, from before or after, its lines, gone lines, paint)])
        for k in keys:
            if tick: tick(sum(1 for q in seen), len(hand)); seen.append(k)
            f = F[k]; mine = lines.get(name(f)) or {}; shown = merge_lines(mine, auto.get(name(f)) or {})
            for step in (1, -1):
                live = {n: [shift(q, f, -1) for q in shown[n]] for n in LEG_ENDS}
                gone = {n: [shift(q, f, -1) for q in (mine.get(n) or []) if len(q) >= 7 and q[6] == 0] for n in LEG_ENDS}
                ma, mr = cut(add0, f).copy(), cut(rem0, f).copy(); prev = f
                for d in range(1, FILL_REACH + 1):
                    p = k + step * d
                    if not S['loop'] and not 0 <= p < L: break
                    p %= L
                    if p in keys: break
                    g = F[p]
                    live = {n: [r for r in (follow(q, prev, g, n) for q in v) if r] for n, v in live.items()}
                    gone = {n: [r for r in (follow(q, prev, g, n) for q in v) if r] for n, v in gone.items()}
                    ma, mr = carry(ma, prev, g) > 0, carry(mr, prev, g) > 0; prev = g
                    reach.setdefault(p, []).append((d, step, live, gone, ma, mr))
        for p in range(L):
            if p in keys: continue
            f = F[p]; got = sorted(reach.get(p, []), key=lambda o: o[0]); todo.append((f, got)); res = {}
            for n in LEG_ENDS:
                A = got[0][2][n] if got else []; B = got[1][2][n] if len(got) > 1 else []; put, used = [], set()
                for q in A:                     # (the nearer's, blended with the other's on the same leg)
                    c = [(dist(q, r), j) for j, r in enumerate(B) if j not in used and same(q, r)]
                    if c: j = min(c)[1]; used.add(j); q = blend(q, B[j], got[0][0] / (got[0][0] + got[1][0]))
                    put.append(q)
                put += [r for j, r in enumerate(B) if j not in used and not any(dist(r, q) < 8 or along(q, r) or along(r, q) for q in put)]
                take = []                       # (the build's lines where one was taken away on the nearest frame by hand)
                for q in (auto.get(name(f)) or {}).get(n) or []:
                    a = shift(q, f, -1)
                    if got and any(same(a, r) for r in got[0][3][n]) and not any(same(a, r) for r in put): take.append([round(c, 1) for c in shift(a, f, 1)] + [0])
                v = [[round(c, 1) for c in shift(q, f, 1)] for q in put] + take
                if v: res[n] = v
            if res: out_lines[name(f)] = res
            else: out_lines.pop(name(f), None)
            done += 1
    for f, got in todo:                         # (the painting, after the lines: what was filled before goes)
        ma = np.zeros((f[3], f[2]), bool); mr = ma.copy()
        for o in got:
            if o[0] == got[0][0]: ma |= o[4]; mr |= o[5]      # (the nearer frame's; both when as near)
        cut(add, f)[:] = ma & ~mr & (cut(sheet, f)[..., 3] > 0); cut(rem, f)[:] = mr
    out = np.zeros(add.shape + (4,), np.uint8)
    out[add] = (0, 0, 255, 255); out[rem] = (255, 0, 0, 255)       # (BGRA: red leg, blue not; erasing wins)
    return cv2.imencode('.png', out)[1].tobytes(), out_lines, done


def write_whole(path, text):
    """Write a file (words, or bytes) in full beside itself, then swap it in, so it's never blank or half written:
    style.js was once committed blank, caught while a legs editor save was rewriting it (Dec 15)."""
    tmp = '%s.%d.tmp' % (path, os.getpid())
    try:
        with (open(tmp, 'wb') if isinstance(text, bytes) else open(tmp, 'w', encoding='utf-8', newline='\n')) as fh: fh.write(text)
        for i in range(20):
            try: os.replace(tmp, path); return
            except PermissionError:             # (Windows: something's reading it just now)
                if i == 19: raise
                time.sleep(0.1)
    finally:
        if os.path.exists(tmp): os.remove(tmp)


TO_EDGE = ('skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'boots', 'bikini', 'legs')
RIM, RIM_REACH = 3.2, 3.2           # (how near her line a rim pixel is, and how near the part it joins, px)
def white_top(f,p):
    """her undershirt where it was taken for a rolled-up cuff (kicking and running at a slant it was, so it stayed white under a dyed one: Jan 1, 2027): cuffs are a pale green, it's
    plain white. p: the parts, painted as the map's red; gives the pixels that are shirt"""
    b,g,r=[f[...,i].astype(int) for i in range(3)]; gr=g-(r+b)/2; lo=np.minimum(np.minimum(r,g),b); hi=np.maximum(np.maximum(r,g),b)
    c=(p==STYLE_PARTS.index('cuff')+1)&(f[...,3]>128); seed=c&(lo>205)&(gr<7); near=c&((lo>200)&(gr<17)|(gr<6.5)&(lo>95))&(hi-lo<40)
    n,l,s,_=cv2.connectedComponentsWithStats(near.astype('uint8'),connectivity=8); k=np.bincount(l[seed],minlength=n); ok=(k>=5)&(k>=0.2*s[:,4]); ok[0]=False; m=ok[l]
    # (the thin rim left between it and her flannel or skin: what's two pixels wide at most there)
    for _ in range(2):
        r_=c&~m; fat=cv2.erode(cv2.copyMakeBorder(r_.astype('uint8'),1,1,1,1,cv2.BORDER_CONSTANT),np.ones((3,3),'uint8')); fat=cv2.dilate(fat,np.ones((3,3),'uint8'))[1:-1,1:-1]>0
        t=cv2.dilate(m.astype('uint8'),np.ones((3,3),'uint8'))>0; m|=r_&~fat&t
    return m


def to_edge(P, f, pt=None):
    """a frame's parts run out to her line (the user, Dec 16): the thin rim the finders leave between a part and her
    outline (her hair's and skin's darker edge) joins the part beside it, so a dye or tan goes right up to the line.
    What's drawn there of its own, wider than a rim (her flute, a towel), and what's painted as no part are left."""
    p = P[..., 2]; line = outline.on_line(f); solid = f[..., 3] > 60
    u = solid & ~line & (p == 0) & (f[..., :3].max(2) > 26)
    if pt is not None: u &= pt != fashion.NONE
    n, lab, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 40).astype(np.uint8), connectivity=8)
    if n > 1: u &= np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 0.2 * st[1:, 4].max()])       # (her own figure: not the flute's notes)
    if not u.any() or not line.any(): return
    wide = cv2.dilate(cv2.morphologyEx(u.astype(np.uint8), cv2.MORPH_OPEN, np.ones((4, 4), np.uint8)), np.ones((3, 3), np.uint8)) > 0
    rim = u & ~wide & (cv2.distanceTransform((~line & solid).astype(np.uint8), cv2.DIST_L2, 5) <= RIM)
    if not rim.any(): return
    # (each joins the nearest part it could be by its colour: a sliver of her far hand by her skirt isn't skirt;
    #  what's nearly grey, the line's own soft edge, just the nearest)
    ab = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)[..., 1:] - 128; ch = np.hypot(ab[..., 0], ab[..., 1]); hue = np.arctan2(ab[..., 1], ab[..., 0])
    best = np.full(p.shape, RIM_REACH, np.float32); take = np.full(p.shape + (2,), -1, np.int32)
    for k in TO_EDGE:
        m = (p == STYLE_PARTS.index(k) + 1) & ~line
        if m.sum() < 6: continue
        d, lab = cv2.distanceTransformWithLabels((~m).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        a0, b0 = np.median(ab[m], 0)
        if np.hypot(a0, b0) < 8: like = ch < 11                                     # (a white shirt)
        else: like = (ch < 7) | (np.abs(np.angle(np.exp(1j * (hue - np.arctan2(b0, a0))))) < 0.7)
        w = rim & like & (d <= best); ys, xs = np.nonzero(m); n = lab[w] - 1; best[w] = d[w]; take[w] = np.stack([ys[n], xs[n]], 1)
    w = take[..., 0] >= 0; P[w] = P[take[w][:, 0], take[w][:, 1]]


def main():
    t0 = time.time()
    AM = js_const('ANIM_META', 'js/data/kaitlyn.js'); RM = js_const('RUN_META', 'js/data/kaitlyn.js')
    BM = js_const('BATL_META', 'js/assets.js'); PM = js_const('POSE_META', 'js/assets.js')
    BK = js_const('BIKINI_META', 'js/data/outfits.js'); BS = js_const('BIKINI_SWIM_META', 'js/data/outfits.js')
    BR = js_const('BIKINI_RUN_META', 'js/data/outfits.js') or {'cw': 1, 'ch': 1}
    SI = js_const('SWIM_IN_META', 'js/data/outfits.js'); SO = js_const('SWIM_OUT_META', 'js/data/outfits.js')
    KM = js_const('KAIT_MOVES', 'js/data/moves.js')
    MK = js_const('MAPKICK', 'js/data/mapkick.js')
    batl = [tuple(f[:4]) for r in BM['rows'] for f in r['f']]
    party, prect = party_sheet()
    outline.even_sheet(party, prect, outline.BATTLE_T, (), 1)            # (her thin black line)
    cv2.imwrite(os.path.join(SPR, 'kaitlyn_party.webp'), party, [cv2.IMWRITE_WEBP_QUALITY, 92])
    # key (as RED_IMG's): file, its frames, whether it's a portrait
    SETS = [('anim', 'kaitlyn_walk.webp', grid(AM['cw'], AM['ch']), False, None),
            ('run', 'kaitlyn_run.webp', grid(RM['cw'], RM['ch']), False, None),
            ('batl', 'battle.png', lambda H, W: batl, False, None),
            ('pose', 'pose.png', grid(PM['cw'], PM['ch']), False, None),
            ('moves', 'kaitlyn_moves.webp', grid(KM['cw'], KM['ch']), False, None),
            ('mapkick', 'kaitlyn_mapkick.webp', grid(MK['cw'], MK['ch']), False, None),          # (her kick on the map: tools/build_mapkick.py)
            ('inbed', 'kaitlyn_in_bed.png', lambda H, W: [(0, 0, W // 2 - 2, H), (W // 2 + 2, 0, W // 2 - 2, H)], True, None),         # (asleep in her bed: tools/build_in_bed.py)
            ('ko', 'ko_kaitlyn.png', lambda H, W: [(0, 0, W, H)], False, None),
            ('kobikini', 'ko_kaitlyn_bikini.png', lambda H, W: [(0, 0, W, H)], False, None),
            ('party', 'kaitlyn_party.webp', lambda H, W: prect, False, None),
            ('swimin', 'kaitlyn_swim_in.webp', grid(SI['cw'], SI['ch']), False, None),
            ('swimout', 'kaitlyn_swim_out.webp', grid(SO['cw'], SO['ch']), False, None),
            ('bikini', 'kaitlyn_bikini.webp', grid(BK['cw'], BK['ch']), False, None),
            ('bikiniswim', 'kaitlyn_bikini_swim.webp', grid(BS['cw'], BS['ch']), False, None),
            ('bikinirun', 'kaitlyn_bikini_run.webp', grid(BR['cw'], BR['ch']), False, None),
            ('pt', 'portrait.png', lambda H, W: [(0, 0, W, H)], True, None),
            ('ptbikini', 'portrait_bikini.png', lambda H, W: [(0, 0, W, H)], True, None),
            ('ptbikinibattle', 'portrait_bikini_battle.png', lambda H, W: [(0, 0, W, H)], True, None)]
    OK_ = js_const('OUTFIT_KICK', 'js/data/outfit_moves.js').get('bikini'); ON_ = js_const('OUTFIT_KNEEL', 'js/data/outfit_moves.js').get('bikini')          # (her kick on the map and her kneeling in it: tools/build_outfit_moves.py)
    for k_, M_ in (('mapkickbikini', OK_), ('kneelbikini', ON_)):
        if M_: SETS.append((k_, os.path.basename(M_['img']), grid(M_['cw'], M_['ch']), False, None))
    BBM = js_const('BATL_BIKINI_META', 'js/data/battle_bikini.js') if os.path.exists(os.path.join(ROOT, 'js', 'data', 'battle_bikini.js')) else None
    if BBM:                       # (her battle sheet in her bikini: tools/build_battle_bikini.py)
        bbf = [f for r in BBM['rows'] for f in r['f']]
        SETS.append(('batlbikini', 'battle_bikini.png', lambda H, W: [tuple(f[:4]) for f in bbf], False, None))
    for p in sorted(glob.glob(os.path.join(SPR, 'portrait_kaitlyn-*.png'))):
        if p.endswith('_red.png') or p.endswith('_parts.png'): continue
        m = re.match(r'portrait_(kaitlyn-.+)\.png$', os.path.basename(p))
        SETS.append(('face:' + m.group(1), os.path.basename(p), lambda H, W: [(0, 0, W, H)], True, m.group(1)))
    # (which animation each frame's in, for looking at each with those before and after: mend.py; none for a single picture)
    by_y = lambda ch, loop: lambda R_: {'group': [r[1] // ch for r in R_], 'loop': loop}
    by_row = lambda M_: lambda R_: {'group': [k for k, r in enumerate(M_['rows']) for f in r['f']], 'names': [r['name'] for r in M_['rows']], 'loop': False, 'offs': [(int(f[4]), int(f[5])) for r in M_['rows'] for f in r['f']]}
    MOVES = {'moves': by_y(KM['ch'], False), 'mapkick': by_y(MK['ch'], False), 'anim': by_y(AM['ch'], True), 'run': by_y(RM['ch'], True), 'batl': by_row(BM), 'pose': by_y(PM['ch'], False), 'party': lambda R_: {'group': list(range(len(R_))), 'loop': False},
             'swimin': lambda R_: {'group': [0] * len(R_), 'loop': False}, 'swimout': lambda R_: {'group': [0] * len(R_), 'loop': False},
             'bikini': lambda R_: dict(by_y(BK['ch'], True)(R_), pair=2), 'bikiniswim': by_y(BS['ch'], True), 'bikinirun': by_y(BR['ch'], True)}
    if BBM: MOVES['batlbikini'] = by_row(BBM)
    for k_, M_ in (('mapkickbikini', OK_), ('kneelbikini', ON_)):
        if M_: MOVES[k_] = by_y(M_['ch'], False)
    # (where a print's measured from in a frame: [her feet's row in the cell, the blue that stands for it])
    ANCHOR = {'bikini': [BK['foot'], 192], 'bikinirun': [BR.get('foot', 173), 192], 'swimin': [SI['foot'], 192], 'swimout': [SO['foot'], 192],
              'bikiniswim': [BS['mid'], 128]}
    for k_, M_ in (('mapkickbikini', OK_), ('kneelbikini', ON_)):
        if M_: ANCHOR[k_] = [M_['foot'], 192]
    if BBM: ANCHOR['batlbikini'] = {'offs': [(f[4], f[5]) for f in bbf], 'y': 192, 1: 192}
    have = os.path.exists(os.path.join(ROOT, 'js', 'data', 'style.js'))
    made = js_const('STYLE_SETS', 'js/data/style.js') if have else {}
    try: lime = js_const('STYLE_LIME', 'js/data/style.js') if have else {}
    except Exception: lime = {}
    try: anch = js_const('STYLE_ANCHOR', 'js/data/style.js') if have else {}
    except Exception: anch = {}
    only = [a for a in sys.argv[1:] if not a.startswith('-')]
    for key, f, regions, portrait, face in SETS:
        if only and key not in only and ('--exact' in sys.argv or not any(key.startswith(o) for o in only)): continue
        im = cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED)
        if im is None: print('(no', f + ')'); continue
        t = time.time()
        if key in ('ko', 'kobikini'): im = np.rot90(im).copy()          # (lying down, head to the right: found as if she stood)
        P = parts_of(im, regions(*im.shape[:2]), portrait, face, ('only' if key in ONLY_BIKINI else True) if key in LIME_SETS else False, key, ANCHOR.get(key),
                     LEGS_FROM.get(key, 0 if key in LEGS_TILL else None) if key in LIME_SETS else 0, legs_touch(key) if key in LEG_SETS else None, autos := ({} if key in LEG_SETS else None),
                     paint=(painting := fashion.painted(key, im.shape)), tick=fashion.ticker, found=(found := np.zeros(im.shape[:2], np.uint8)),
                     moves=MOVES[key](regions(*im.shape[:2])) if key in MOVES else None, legs_till=LEGS_TILL.get(key))
        fashion.save_found(key, found)
        if not portrait:          # (the line round her is no part of her: dye and clothes leave it black)
            for x, y, w, h in regions(*im.shape[:2]): P[y:y + h, x:x + w][outline.on_line(im[y:y + h, x:x + w])] = 0
            for x, y, w, h in regions(*im.shape[:2]): to_edge(P[y:y + h, x:x + w], im[y:y + h, x:x + w], painting[y:y + h, x:x + w] if painting is not None else None)
        if key in ('mapkick', 'run', 'anim', 'batl', 'party'):
            sh = white_top(im, P[..., 2]); P[..., 2][sh & (painting == 0 if painting is not None else True)] = STYLE_PARTS.index('shirt') + 1
        if key in ('ko', 'kobikini'): P = np.rot90(P, -1).copy(); im = np.rot90(im, -1).copy(); ko_fix(key, P, im)
        if key == 'inbed':        # (her lips and blush are only found with her eyes open; the same places asleep)
            w = im.shape[1] // 2 - 2; A, B = P[:, :w], P[:, -w:]; q = np.isin(B[..., 2], [STYLE_PARTS.index(n) + 1 for n in ('lips', 'blush')]) & (A[..., 2] == STYLE_PARTS.index('skin') + 1); A[q] = B[q]
        if autos is not None:     # (the build's own sock ends, for the legs editor to show)
            os.makedirs(os.path.join(LEGS_EDITS, 'auto'), exist_ok=True)
            with open(os.path.join(LEGS_EDITS, 'auto', key + '.json'), 'w', encoding='utf-8') as fh: json.dump({'lines': autos}, fh, separators=(',', ':'))
        if key.startswith('ptbikini') and painting is None:      # (the shadow under her chin is skin, not hair)
            x0, x1, y0, y1 = 235, 372, 384, 436; q = P[y0:y1, x0:x1, 2]; lc_ = mend.lch(im[y0:y1, x0:x1]); q[(q == STYLE_PARTS.index('hair') + 1) & (mend.hairy(lc_[0], lc_[1]) < 3)] = STYLE_PARTS.index('skin') + 1
        bk = P[..., 2] == STYLE_PARTS.index('bikini') + 1
        if bk.sum() > (100 if key == 'kobikini' else 500):        # (her height in its frames, for the size of a print on it)
            hs = [int(np.ptp(np.nonzero(im[y:y + h, x:x + w, 3].max(0 if key == 'kobikini' else 1) > 0)[0])) for x, y, w, h in regions(*im.shape[:2])
                  if im[y:y + h, x:x + w, 3].max() > 0]
            lime[key] = int(np.median(hs))
        else: lime.pop(key, None)
        if key in STUCK: anch[key] = STUCK[key]
        name = os.path.splitext(f)[0] + '_parts.png'
        cv2.imwrite(os.path.join(SPR, name), P, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        made[key] = name
        counts = ', '.join('%s %d' % (k, int((P[..., 2] == i + 1).sum())) for i, k in enumerate(STYLE_PARTS) if (P[..., 2] == i + 1).any())
        print('%-22s %5.1fs  %s' % (name, time.time() - t, counts))
    XY = build_doll.portrait_xy()      # (the bikini portrait on the doll's measure: doll x = px*a+bx, y = py*a+by)
    write_whole(os.path.join(ROOT, 'js', 'data', 'style.js'), ''.join([
        '/* made by tools/build_style.py: the parts of each of Kaitlyn\'s picture sets, for her outfits (36-style.js) */\n',
        'const STYLE_PARTS=%s;\n' % json.dumps(STYLE_PARTS),
        'const STYLE_SETS=%s;\n' % json.dumps(made, separators=(',', ':')),
        '/* sets with her lime bikini in them: her height in their frames */\n',
        'const STYLE_LIME=%s;\n' % json.dumps(lime, separators=(',', ':')),
        '/* sets whose bikini pixels hold where their bit of fabric is in the reference frame of its animation, from her feet (or her middle swimming): green x, blue y, each times the third number, plus the first and second (tools/stick.py), for a print that goes with her and is placed as on the doll */\n',
        'const STYLE_ANCHOR=%s;\n' % json.dumps({k: v for k, v in anch.items() if k in lime and k in ANCHOR}, separators=(',', ':')),
        'const STYLE_XY={ptbikini:%s,ptbikinibattle:%s};\n' % (json.dumps(XY), json.dumps(XY))]))
    print('done in %.0fs' % (time.time() - t0))


if __name__ == '__main__':
    main()
