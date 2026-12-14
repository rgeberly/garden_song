#!/usr/bin/env python3
"""A first cut of the outdoor places' props (Dec 14, 2026), from their front layers:
python tools/outdoor_props.py [garden town mountain forest beach] [--season spring] [--force] [--check]

Each piece of a front layer (a tree's top, a roof, the fountain's top, a rail) becomes a prop
with the rest of its object under it: what's walled off just below it (its trunk, the house's front
wall), down to her height below it, cut from the ground round it by GrabCut (the ground she walks on
and what's walled off beside it are the background; the front layer's own pixels are the object).
It reaches only straight down from the piece, column by column, as far as the walls go. A prop is
drawn in step with everyone by its lowest pixel, so she's behind it when her feet are behind its
foot and in front of it otherwise, and it leaves the front layer.

Kept in the front layer: pieces reaching the painting's bottom edge (the woods round the garden, the
trees at the bottom of the town: their foot is off the map, so they're always in front of her anyway)
and tiny bits.

Where two things joined in the front layer stand on different lines (a stall beside a house), a
Split line goes down between them where the foot of what's under them steps (step_splits), and one
between objects that touch once they're extended (contact_splits), so each stays its own piece. Long thin pieces (rails, fences) are cut into lengths about her height apart by Split lines
(<props>.json), so each length stands where its own foot is.

It always starts from the front layer as it was before it first ran (that backup), so --force
starts over. Writes <place>_<season>_props.png (garden: <season>_props.png) and its .json beside the front layer
(kept if there's one already: --force), the front layer without what became props (the old one to
backup/ as "<file> (before outdoor props, Dec 14).png"), then the game's copies (map_edit's
game_front and assets). --check writes overlays to KGS_CHECK (tools/_check) and writes nothing else."""
import os, sys, shutil, json
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import map_edit as ME, trace_places as TP

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOWN = 0.9          # (how far below a front piece its object can reach, in her heights)
SIDE = 0.2          # (and to each side)
TINY = 0.04         # (a front piece smaller than this many of her height squared stays in the front layer)
THIN = 0.7          # (a piece thinner than this much of her height on average, and
LONG = 1.3          #  longer than this many, is cut into lengths of
LENGTH = 0.7        #  this many)


def at_foot(g, pad=2):
    """reaching the painting's bottom edge: its foot is off the map, so it's always in front of her"""
    return g[-pad:].any()


def object_of(a, comp, front, blocked, hk):
    """the front piece `comp` and the rest of its object below it"""
    H, W = comp.shape
    ys, xs = np.nonzero(comp)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    m, d = int(hk * SIDE), int(hk * DOWN)
    X0, X1, Y0, Y1 = max(0, x0 - m), min(W, x1 + m + 1), max(0, y0), min(H, y1 + d + 1)
    roi = (slice(Y0, Y1), slice(X0, X1))
    c, b, f = comp[roi], blocked[roi], front[roi]
    # what's walled off straight below the piece, down to where the walls end (a curtain under it,
    # column by column: a tree's trunk, a house's front wall) within reach of it
    cand = np.zeros_like(c)
    for x in range(c.shape[1]):
        col = np.nonzero(c[:, x])[0]
        if not len(col): continue
        y = col.max() + 1
        while y < c.shape[0] and b[y, x] and not c[y, x]: cand[y, x] = True; y += 1
    if not cand.any(): return comp
    g = np.full(c.shape, cv2.GC_PR_BGD, np.uint8)
    g[cand] = cv2.GC_PR_FGD
    g[~b & ~c] = cv2.GC_BGD                       # (the open ground round it)
    side = b & ~cand & ~c & ~(cv2.dilate(cand.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
    g[side] = cv2.GC_BGD                          # (and what's walled off beside it: flower beds, water)
    g[f & ~c] = cv2.GC_BGD                        # (other things in the front layer)
    g[c] = cv2.GC_FGD
    if not (g == cv2.GC_BGD).any() or (g == cv2.GC_BGD).sum() < 50:
        return comp                                # (nothing to tell it from: just the front piece)
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    try: cv2.grabCut(np.ascontiguousarray(a[roi]), g, None, bgd, fgd, 5, cv2.GC_INIT_WITH_MASK)
    except cv2.error: return comp
    fg = ((g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)) & (cand | c)
    fg = cv2.morphologyEx(fg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    fg |= c
    n, lab = cv2.connectedComponents(fg.astype(np.uint8), connectivity=8)
    keep = np.unique(lab[cv2.dilate(c.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0]); keep = keep[keep > 0]
    out = np.zeros_like(comp); out[roi] = np.isin(lab, keep)
    return out


STEP = 0.35         # (where the foot of what's under a piece steps up or down by this much of her height, it's two objects)


def step_splits(g, comp, hk):
    """Split lines down a piece where the foot of what's under it (trunks, front walls: what was
    added below the front layer's piece) steps up or down sharply: a stall beside a house, a tree
    beside a roof. Joined things standing on the same line needn't be apart."""
    ext = g & ~comp
    ys, xs = np.nonzero(g)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    foot = np.full(x1 - x0 + 1, np.nan)
    ey, ex = np.nonzero(ext)
    for x, y in zip(ex, ey):
        if np.isnan(foot[x - x0]) or y > foot[x - x0]: foot[x - x0] = y
    ok = ~np.isnan(foot)
    w = max(3, int(0.3 * hk)); cands = []
    for i in range(w, len(foot) - w):
        L, R = foot[i - w:i][ok[i - w:i]], foot[i:i + w][ok[i:i + w]]
        if len(L) < 0.6 * w or len(R) < 0.6 * w: continue          # (something under it on both sides)
        d = abs(np.median(L) - np.median(R))
        if d > STEP * hk: cands.append((d, i))
    out = []
    for d, i in sorted(cands, reverse=True):                        # (the biggest steps, none closer than w)
        x = float(x0 + i)
        if any(abs(x - o[0][0]) < w for o in out): continue
        out.append([[x, float(y0 - 2)], [x, float(y1 + 2)]])
    return out


def thin_splits(g, hk):
    """Split lines across a long thin piece (a rail), about LENGTH of her height apart"""
    ys, xs = np.nonzero(g)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    w = x1 - x0 + 1
    cols = np.bincount(xs - x0, minlength=w); thick = cols[cols > 0].mean()
    if thick > THIN * hk or w < LONG * hk: return []
    n = int(round(w / (LENGTH * hk)))
    return [[[float(x0 + w * k / n), float(y0 - 2)], [float(x0 + w * k / n), float(y1 + 2)]] for k in range(1, n)]


def contact_splits(objs):
    """Split lines where two objects touch (a tree over a roof's edge), so each stays its own piece:
    a straight line along where they meet, a little longer than it"""
    out = []
    k = np.ones((9, 9), np.uint8)
    dil = [(cv2.dilate(g.astype(np.uint8), k) > 0) for g in objs]
    box = [(np.nonzero(g)[1].min() - 9, np.nonzero(g)[1].max() + 9, np.nonzero(g)[0].min() - 9, np.nonzero(g)[0].max() + 9) for g in objs]
    for i in range(len(objs)):
        for j in range(i + 1, len(objs)):
            a, b = box[i], box[j]
            if a[1] < b[0] or b[1] < a[0] or a[3] < b[2] or b[3] < a[2]: continue
            c = dil[i] & dil[j]
            if c.sum() < 4: continue
            ys, xs = np.nonzero(c); pts = np.stack([xs, ys], 1).astype(float); m = pts.mean(0)
            if len(pts) < 3: continue
            u = np.linalg.svd(pts - m, full_matrices=False)[2][0]
            t = (pts - m) @ u; t0, t1 = t.min() - 6, t.max() + 6
            out.append([[float(m[0] + u[0] * t0), float(m[1] + u[1] * t0)], [float(m[0] + u[0] * t1), float(m[1] + u[1] * t1)]])
    return out


def run(key, season, force=False, check=None):
    A = ME.AREAS[key]; F = ME.files(key, season)
    W, H = ME.size(key, season)
    hk = next(x['hk'] for x in ME.info() if x['key'] == key)
    a = cv2.imread(F['paint'])
    if a.shape[:2] != (H, W): a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
    # (from the front layer as it was before this first ran, so running it again starts over)
    fpath = F['front']; base = os.path.splitext(os.path.basename(fpath))[0]
    orig = os.path.join(TP.ART, 'backup', base + ' (before outdoor props, Dec 14).png')
    fr = cv2.imread(orig if os.path.exists(orig) else fpath, cv2.IMREAD_UNCHANGED); front = fr[..., 3] > 127
    blocked = cv2.resize((cv2.imread(F['walls'], cv2.IMREAD_GRAYSCALE) <= 128).astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST) > 0
    n, lab = cv2.connectedComponents((cv2.dilate(front.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0).astype(np.uint8), connectivity=8)
    props = np.zeros((H, W), bool); splits = []; objs = []
    for i in range(1, n):
        comp = (lab == i) & front
        if comp.sum() < TINY * hk * hk or at_foot(comp): continue
        g = object_of(a, comp, front, blocked, hk)
        props |= g; objs.append(g)
        t = thin_splits(g, hk); splits += t or step_splits(g, comp, hk)
    splits += contact_splits(objs)
    stay = front & ~props
    name = key + ('_' + season if season else '')
    print(name, 'props px', int(props.sum()), 'pieces moved from the front layer; front layer px left', int(stay.sum()), 'splits', len(splits))
    if check:
        os.makedirs(check, exist_ok=True)
        o = a.copy(); o[stay] = (a[stay] * 0.4 + np.array([255, 150, 0]) * 0.6).astype(np.uint8)
        o[props] = (a[props] * 0.5 + np.array([255, 0, 255]) * 0.5).astype(np.uint8)
        for ln in splits:
            for (xa, ya), (xb, yb) in zip(ln, ln[1:]): cv2.line(o, (int(xa), int(ya)), (int(xb), int(yb)), (255, 255, 0), 2)
        sc = 1400 / max(W, H)
        cv2.imwrite(os.path.join(check, name + '_props.jpg'), cv2.resize(o, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 88])
        return
    path = ME.props_path(key, season)
    if os.path.exists(path) and not force:
        print(os.path.basename(path), 'kept (there is one already: --force to replace it)'); return
    if os.path.exists(path): ME.backup(path)
    col = a.copy(); col[front] = fr[..., :3][front]       # (the front layer's own colours where it had them)
    cv2.imwrite(path, np.dstack([col, np.where(props, 255, 0).astype(np.uint8)]))
    ME.save_splits(key, season, splits)
    if not os.path.exists(orig): shutil.copy(fpath, orig)
    else: ME.backup(fpath)
    nf = fr.copy(); nf[..., 3] = np.where(stay, fr[..., 3], 0)
    cv2.imwrite(fpath, nf)
    ME.game_front(key, season, nf)


def main():
    keys = [k for k in sys.argv[1:] if k in ('garden', 'town', 'mountain', 'forest', 'beach')] or ['garden', 'town', 'mountain', 'forest', 'beach']
    only = sys.argv[sys.argv.index('--season') + 1] if '--season' in sys.argv else None
    check = (os.environ.get('KGS_CHECK') or os.path.join(ROOT, 'tools', '_check')) if '--check' in sys.argv else None
    for k in keys:
        for s in (ME.AREAS[k]['seasons'] or [None]):
            if only and s != only: continue
            run(k, s, '--force' in sys.argv, check)
    if not check: ME.assets()


if __name__ == '__main__':
    main()
