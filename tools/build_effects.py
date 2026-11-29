"""Animated battle effects from the art folder's effects/ sprite sheets (made in Effekseer).

    python tools/build_effects.py

Each sheet is a .png of frames read left to right and top to bottom:
  effects/<move name>.png    plays for that move by itself (named like the sounds)
  effects/library/<name>.png a sheet any move can be given in the effect tester (?fxtest),
                             saved in js/data/fxuse.js (FX_USE)
Empty frames at the start and end are dropped, each frame is cropped to a square around
everything the effect draws (over all its frames), scaled down to CELL px at most, and its
edges are faded so nothing ends in a straight line. It becomes assets/effects/<key>.webp,
and js/data/effects.js lists them (EFFECTS: key -> {file, cell, cols, n, add, lib, step, fps}).
The key is the name in lower case with spaces as underscores. A long one keeps every other
frame (step), and frames shrink so a sheet stays small enough for phones (BUDGET).

Two kinds of sheet (find_grid works out the frames of each):
- made on black, as Effekseer's Recorder exports them ("Make transparent: None"): 8 frames
  across (its "X Count"), square unless that leaves every other row empty partway through, or doesn't fit
  (a Recorder size taller or wider than square). add: drawn as
  light that adds up, so black is see-through.
- with a see-through background (Effekseer's "Original image", or RPG Maker's animation
  sheets, 5 frames of 192 px across): any grid; the one whose cut lines cross the least of
  the picture and whose frames draw in the same rows (period). Drawn as they are. RPG Maker's
  are made to play at RPG_FPS (fps).
GRID overrides a sheet's frames when it gets them wrong: name -> (frames across, width, height).
Needs: pip install opencv-python numpy
"""
import os, re, glob, json, math
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art', 'effects')
OUT = os.path.join(ROOT, 'assets', 'effects')
OUT_JS = os.path.join(ROOT, 'js', 'data', 'effects.js')
COLS = 8                 # frames across, as set in Effekseer's recorder ("X Count"), and in the built sheets
RPG_FPS = 15             # RPG Maker plays its animation sheets at this speed (a frame every 4 of 60)
CELL = 256               # frames are made no bigger than this...
MIN_CELL = 160           # ...nor smaller than this, and
BUDGET = 1.5e6           # a sheet's frames add up to about this many pixels (phones hold them all
                         # unpacked while a fight can play them: 1.5M pixels is about 6 MB)
LONG = 48                # a longer effect keeps every other frame (step 2: each frame lasts two)
EMPTY = 0.6              # a frame this dark on average (0-255) counts as empty
LIT = 8                  # what counts as drawn, for the crop
EDGE = 0.1               # the outer share of each side that fades out
GRID = {}                # e.g. 'energy shield': (8, 202, 183)
STILLS = {'Moon', 'Spooky Moon'}   # single pictures in effects/ (not sheets), by file name: EFFECT_STILLS
STILL_PX = 768           # (made no bigger than this, the longer side)


def key_of(name):
    return re.sub(r'[\s\-]+', '_', name.strip().lower())


def edge_mask(n):
    """1 in the middle, easing to 0 at the edges (EDGE of the way in)"""
    t = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / max(1, EDGE * n), 0, 1)
    t = t * t * (3 - 2 * t)
    return np.outer(t, t)


def period(prof, p):
    """how alike each band of p rows is to the next (-1 to 1; None if too few have anything):
    the frames of one sheet draw in about the same rows of their frame, so the true frame
    height repeats best"""
    segs = [prof[i * p:(i + 1) * p] for i in range(len(prof) // p)]
    segs = [s for s in segs if s.max() > 0.02 * prof.max()]
    cs = [float(np.corrcoef(a, b)[0, 1]) for a, b in zip(segs, segs[1:]) if a.std() > 1e-6 and b.std() > 1e-6]
    return float(np.mean(cs)) if cs else None


def find_grid(name, im, add):
    """(frames across, frame width, frame height)"""
    if name in GRID: return GRID[name]
    H, W = im.shape[:2]
    v = (im[..., :3].max(axis=2) if add else im[..., 3]).astype(np.float32)
    prof, rmax = v.mean(axis=1), v.max(axis=1)
    cut = lambda cw, ch: float(np.mean([v[:, x - 1:x + 1].mean() for x in range(cw, W, cw)]
                                       + [v[y - 1:y + 1, :].mean() for y in range(ch, H, ch)] or [0]))
    ps = lambda ch: period(prof, ch)
    if add:
        # Effekseer: 8 across, square frames, unless that leaves many empty frames partway
        # through (a frame taller than wide cut in two: every other row empty), or doesn't fit;
        # then the height that leaves none and cuts the least, nearest square
        cw = W // COLS
        def empty(ch):
            lit = [v[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw].max() > 12 for r in range(H // ch) for c in range(COLS)]
            if True not in lit: return 1
            mid = lit[lit.index(True):len(lit) - lit[::-1].index(True)]
            return mid.count(False) / len(mid)
        def every_other(ch):         # whole rows empty partway through, never two together
            R = [v[r * ch:(r + 1) * ch, :].max() > 12 for r in range(H // ch)]
            if True not in R: return False
            mid = R[R.index(True):len(R) - R[::-1].index(True)]
            gaps = [i for i, x in enumerate(mid) if not x]
            return len(gaps) >= 2 and all(b - a >= 2 for a, b in zip(gaps, gaps[1:]))
        if H % cw == 0 and not every_other(cw): ch = cw
        else:
            hs = [H // r for r in range(1, 400) if H % r == 0 and 0.4 * cw <= H // r <= 2.5 * cw]
            hs = [ch for ch in hs if empty(ch) < 0.05 and not every_other(ch)] or hs
            ch = min(hs, key=lambda ch: cut(cw, ch) / 100 + abs(math.log(ch / cw))) if hs else cw
        # a frame wider than tall can look like two frames stacked in a square (needles2 was
        # 512x256): a smaller height whose cuts all fall on empty lines and that repeats better
        clean = lambda h: all(rmax[max(0, y - 1):y + 1].max() <= 12 for y in range(h, H, h))
        p0 = ps(ch); p0 = -1 if p0 is None else p0
        alt = [h for h in range(int(0.4 * cw), ch) if ch % h == 0 and H % h == 0 and clean(h) and (ps(h) or -1) > p0 + 0.05]
        return COLS, cw, min(alt) if alt else ch
    best = None
    for cols in range(1, 17):
        if W % cols or W // cols < 40: continue
        cw = W // cols
        for rows in range(1, 200):
            if H % rows: continue
            ch = H // rows
            if not (0.6 * cw <= ch <= 1.67 * cw) or cols * rows < 2: continue
            p = ps(ch)               # (blood spikes2 grows from the bottom of its frames, so the cuts cross it)
            score = (cut(cw, ch) + (0 if cols == COLS else 0.4 if cols == 5 else 0.8) + abs(math.log(ch / cw)) * 3
                     + (1 - (0.5 if p is None else p)) * 2)
            if best is None or score < best[0]: best = (score, cols, cw, ch)
    return best[1:] if best else (COLS, W // COLS, W // COLS)


def build(path, lib):
    name = os.path.splitext(os.path.basename(path))[0]; key = key_of(name)
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    add = not (im.shape[2] == 4 and im[..., 3].min() < 255)        # (no see-through background: made on black)
    if add: im = im[..., :3]
    cols, cw, chh = find_grid(name, im, add)
    rows = im.shape[0] // chh
    frames = [im[r * chh:(r + 1) * chh, c * cw:(c + 1) * cw] for r in range(rows) for c in range(cols)]
    lit = [f.mean() > EMPTY if add else (f.shape[2] == 4 and f[..., 3].max() > 0) for f in frames]
    first = lit.index(True); last = len(lit) - 1 - lit[::-1].index(True)
    frames = frames[first:last + 1]
    step = 2 if len(frames) > LONG else 1
    frames = frames[::step]
    # the square around everything it draws
    m = np.max(np.stack([f.max(axis=2) if add else f[..., 3] for f in frames]), axis=0) > LIT
    ys, xs = np.nonzero(m)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    half = max(xs.max() - xs.min(), ys.max() - ys.min()) / 2 + 3
    x0, y0, side = int(round(cx - half)), int(round(cy - half)), max(8, int(round(half * 2)))
    fit = int((BUDGET / len(frames)) ** 0.5) // 8 * 8
    out_cell = min(CELL, side, max(MIN_CELL, fit))
    mask = edge_mask(out_cell)[..., None]
    sheet_rows = -(-len(frames) // COLS)
    ch = 3 if add else 4
    sheet = np.zeros((sheet_rows * out_cell, COLS * out_cell, ch), np.uint8)
    for i, f in enumerate(frames):
        big = np.zeros((side, side, ch), np.uint8)
        sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(cw, x0 + side), min(chh, y0 + side)
        big[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = f[sy0:sy1, sx0:sx1]
        if add:
            if out_cell != side: big = cv2.resize(big, (out_cell, out_cell), interpolation=cv2.INTER_AREA)
            big = (big * mask).astype(np.uint8)
        else:            # (scaled by colour times opacity, so the see-through black doesn't darken the edges)
            f4 = big.astype(np.float32); a = f4[..., 3:] / 255; f4[..., :3] *= a
            if out_cell != side: f4 = cv2.resize(f4, (out_cell, out_cell), interpolation=cv2.INTER_AREA)
            a = f4[..., 3:] / 255; f4[..., :3] = np.where(a > 0, f4[..., :3] / np.maximum(a, 1e-6), 0)
            f4[..., 3] *= mask[..., 0]
            big = np.clip(f4, 0, 255).astype(np.uint8)
        r, c = divmod(i, COLS)
        sheet[r * out_cell:(r + 1) * out_cell, c * out_cell:(c + 1) * out_cell] = big
    dst = os.path.join(OUT, key + '.webp')
    cv2.imwrite(dst, sheet, [cv2.IMWRITE_WEBP_QUALITY, 85])
    print(f'{key:16s} {len(frames):3d} frames{" (every other)" if step > 1 else ""} of {out_cell}px '
          f'(the drawn part was {side}px of its {cw}x{chh}px frames, {cols} across), {os.path.getsize(dst) // 1024} KB, '
          f'{sheet_rows * out_cell * COLS * out_cell * 4 / 1e6:.1f} MB unpacked{"  (library)" if lib else ""}')
    E = {'file': 'assets/effects/' + key + '.webp', 'cell': out_cell, 'cols': COLS, 'n': len(frames), 'add': add}
    if step > 1: E['step'] = step
    if not add and cols == 5 and cw == 192: E['fps'] = RPG_FPS          # (an RPG Maker animation)
    if lib: E['lib'] = True
    return key, E


def main():
    os.makedirs(OUT, exist_ok=True)
    effects, stills = {}, {}
    for lib, pattern in ((False, '*.png'), (True, os.path.join('library', '*.png'))):
        for path in sorted(glob.glob(os.path.join(ART, pattern))):
            name = os.path.splitext(os.path.basename(path))[0]
            if not lib and name in STILLS:
                im = cv2.imread(path, cv2.IMREAD_UNCHANGED); k = key_of(name)
                if max(im.shape[:2]) > STILL_PX:
                    s = STILL_PX / max(im.shape[:2])
                    im = cv2.resize(im, (round(im.shape[1] * s), round(im.shape[0] * s)), interpolation=cv2.INTER_AREA)
                cv2.imwrite(os.path.join(OUT, k + '.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 90])
                stills[k] = 'assets/effects/' + k + '.webp'
                print(f'{k:16s} a still picture, {im.shape[1]}x{im.shape[0]}')
                continue
            k, E = build(path, lib); effects[k] = E
    # sheets no longer in the art folder
    for f in glob.glob(os.path.join(OUT, '*.webp')):
        k = os.path.splitext(os.path.basename(f))[0]
        if k not in effects and k not in stills: os.remove(f)
    with open(OUT_JS, 'w', encoding='utf-8') as f:
        f.write('/* made by tools/build_effects.py from the art folder\'s effects/ sheets: key -> its sheet, frame\n'
                '   size, frames across, how many, whether it\'s drawn as added light (made on black), and\n'
                '   lib: from effects/library (played only by a move FX_USE gives it) */\n')
        f.write('const EFFECTS=' + json.dumps(effects, separators=(',', ':')) + ';\n')
        f.write('/* single pictures (STILLS) */\nconst EFFECT_STILLS=' + json.dumps(stills, separators=(',', ':')) + ';\n')
    print(len(effects), 'effects ->', os.path.relpath(OUT_JS, ROOT))


if __name__ == '__main__':
    main()
