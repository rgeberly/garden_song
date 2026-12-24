#!/usr/bin/env python3
"""Kaitlyn's other outfits: python tools/build_outfits.py

From the art folder's party/Kaitlyn/outfits/bikini/ (AutoSprite sheets, 5x5 cells of 256 px):
  Kaitlyn - bikini - idle <n> <dir>.png, Kaitlyn - bikini - walk <n> <dir>.png
    -> assets/sprites/kaitlyn_bikini.webp, a row per direction and kind, all eight directions
       (DIRS, in the game's dir order: none are mirrored, as her bikini isn't the same both
       sides), BIKINI_META
  Kaitlyn - bikini - swimming <n> <dir>.png (5 across, 4 down, of 256 px): swimming, lying in
    the water, her running in the pool -> assets/sprites/kaitlyn_bikini_swim.webp, a row per
    direction, each frame placed so the middle of her (the median of each direction's frames'
    centroids) is at mid of a cw x ch cell, BIKINI_SWIM_META
  Kaitlyn - ready_to_swim*.png (8x8 cells of 256 px): changing into the bikini
    -> assets/sprites/kaitlyn_swim_in.webp, SWIM_IN_META
  Kaitlyn - done_swimming*.png, when there is one: changing back
    -> assets/sprites/kaitlyn_swim_out.webp, SWIM_OUT_META
Since Dec 14 her bikini's in the user's lime key colour (the game paints it: 36-style.js), from
party/Kaitlyn/outfits/lime bikini/ (AutoSprite's own names, 5x5 cells of 256 px, when there):
  Kaitlyn-iso_idle|walk_<dir>.png (a walk row is one stride, as her everyday one)
  Kaitlyn-iso_run_<dir>.png (two strides) -> assets/sprites/kaitlyn_bikini_run.webp, BIKINI_RUN_META
  Kaitlyn-iso_custom_swim_<dir>.png -> the swimming sheet
  (dirs up, down, left, right, northeast...); Kaitlyn-ready_to_swim.png, Kaitlyn-done_swimming.png (8x8 cells) -> the changing sheets
Everything is scaled so her standing figure matches her walking sheet's (FIG_H px, feet on FOOT of a
CH-tall cell), and written to js/data/outfits.js."""
import os, re, glob, json
import cv2, numpy as np
import outline

ART = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\outfits\bikini'
LIME = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\outfits\lime bikini'
LIME_DIR = {'up': 'up', 'northeast': 'northeast', 'right': 'east', 'southeast': 'southeast', 'down': 'down',
            'southwest': 'southwest', 'left': 'west', 'northwest': 'northwest'}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_SPR = os.path.join(ROOT, 'assets', 'sprites')
OUT_JS = os.path.join(ROOT, 'js', 'data', 'outfits.js')

FIG_H, CH, FOOT = 165, 192, 173          # her walking sheet's figure height, the cell's, where her feet are
DIRS = ['up', 'northeast', 'east', 'southeast', 'down', 'southwest', 'west', 'northwest']   # G.player.dir 0-7
FILE_DIR = {'north': 'up', 'northeast': 'northeast', 'east': 'east', 'southeast': 'southeast', 'south': 'down',
            'southwest': 'southwest', 'west': 'west', 'northwest': 'northwest'}
ALPHA = 20                               # an alpha above this counts as drawn
WEBP_Q = 92                              # (its alpha is kept exactly)


def cells(img, n, c=None):
    """the grid's cells (n across and down, or of c px) that have anything in them, in reading order"""
    c = c or img.shape[0] // n
    out = []
    for r in range(img.shape[0] // c):
        for k in range(img.shape[1] // c):
            cell = img[r * c:(r + 1) * c, k * c:(k + 1) * c]
            if (cell[:, :, 3] > ALPHA).sum() > 200:
                out.append(cell)
    return out


def grid_of(img):
    """5 across for idle/walk sheets, 8 for the changing ones: the one whose cells line up
    with the gaps between frames"""
    a = img[:, :, 3] > ALPHA
    best = None
    for n in (5, 8, 4, 6, 7):
        c = img.shape[0] // n
        cross = sum(a[:, k * c].sum() + a[k * c, :].sum() for k in range(1, n))
        if best is None or cross < best[0]:
            best = (cross, n)
    return best[1]


def ground(frames):
    """the row her feet stand on: the lowest drawn row, as most frames have it"""
    rows = [np.where((f[:, :, 3] > ALPHA).any(1))[0][-1] for f in frames]
    return int(np.median(rows))


def pack(frames, scale, foot_src, cw):
    """each frame scaled, centred, its feet on FOOT of a cw x CH cell; one row"""
    out = np.zeros((CH, cw * len(frames), 4), np.uint8)
    for i, f in enumerate(frames):
        s = outline.clear_grey(cv2.resize(f, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA), 148, 14)
        sh, sw = s.shape[:2]
        x0 = i * cw + cw // 2 - sw // 2
        y0 = FOOT - int(round(foot_src * scale))
        # clip into the cell
        sx0, sy0 = max(0, i * cw - x0), max(0, -y0)
        sx1, sy1 = sw - max(0, x0 + sw - (i + 1) * cw), sh - max(0, y0 + sh - CH)
        out[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1] = s[sy0:sy1, sx0:sx1]
    return out


def width_needed(frames, scale):
    a = max((np.where((f[:, :, 3] > ALPHA).any(0))[0][[0, -1]] - f.shape[1] / 2).__abs__().max() for f in frames)
    return int(np.ceil(a * scale * 2)) + 4


def load(name, c=None):
    im = cv2.imread(name if os.path.isabs(name) else os.path.join(ART, name), cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2] != 4:
        raise SystemExit('cannot read ' + name)
    return cells(im, 0, c) if c else cells(im, grid_of(im))


def box(f):
    a = f[:, :, 3] > ALPHA
    ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    return xs[0], ys[0], xs[-1] + 1, ys[-1] + 1


def swim_rows(find, scale):
    """the swimming frames: each direction's middle (of all its frames' boxes together) put at
    the middle of a cell big enough for every frame, one row per direction"""
    sets, mids = {}, {}
    lime = os.path.exists(os.path.join(LIME, 'Kaitlyn-iso_custom_swim_down.png'))
    for fdir, d in (LIME_DIR if lime else FILE_DIR).items():
        n = os.path.join(LIME, 'Kaitlyn-iso_custom_swim_%s.png' % fdir) if lime else find(r'Kaitlyn - bikini - swimming \d %s\.png' % fdir)
        if not n or not os.path.exists(n if lime else os.path.join(ART, n)):
            return None
        fr = load(n, 256)
        cs = []                                            # (the middle of her body: each frame's
        for f in fr:                                       #  centroid, not its box, which a raised
            ys, xs = np.nonzero(f[:, :, 3] > ALPHA)        #  arm would pull up)
            cs.append((xs.mean(), ys.mean()))
        mids[d] = tuple(np.median(np.array(cs), 0))
        sets[d] = fr
    half_w = max(max(abs(box(f)[0] - mids[d][0]), abs(box(f)[2] - mids[d][0])) for d in DIRS for f in sets[d])
    half_h = max(max(abs(box(f)[1] - mids[d][1]), abs(box(f)[3] - mids[d][1])) for d in DIRS for f in sets[d])
    cw, ch = int(np.ceil(half_w * scale)) * 2 + 4, int(np.ceil(half_h * scale)) * 2 + 4
    n = max(len(sets[d]) for d in DIRS)
    sheet = np.zeros((ch * len(DIRS), cw * n, 4), np.uint8)
    for r, d in enumerate(DIRS):
        for i, f in enumerate(sets[d]):
            s = cv2.resize(f, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
            x0 = i * cw + cw // 2 - int(round(mids[d][0] * scale))
            y0 = r * ch + ch // 2 - int(round(mids[d][1] * scale))
            sh, sw = s.shape[:2]
            sx0, sy0 = max(0, i * cw - x0), max(0, r * ch - y0)
            sx1, sy1 = sw - max(0, x0 + sw - (i + 1) * cw), sh - max(0, y0 + sh - (r + 1) * ch)
            dst = sheet[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1]
            src = s[sy0:sy1, sx0:sx1]
            np.copyto(dst, src, where=src[:, :, 3:4] > dst[:, :, 3:4])
    outline.even_sheet(sheet, outline.cells(sheet, cw, ch), outline.MAP_T)          # (her thin black line)
    cv2.imwrite(os.path.join(OUT_SPR, 'kaitlyn_bikini_swim.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    return {'img': 'assets/sprites/kaitlyn_bikini_swim.webp', 'cw': cw, 'ch': ch, 'mid': ch // 2,
            'dirs': DIRS, 'rows': [{'dir': d, 'n': len(sets[d])} for d in DIRS]}


def towel_lies(sh, cw, ch, per, toss=18, dressed=33, fade=(41, 49)):
    """changing back (the lime sheet): the white towel she tosses down turned, the frame after it lands, into a dark blue heap
    (her skirt, which then took her skirt's dye too: the user, Dec 21, "her towel changes color as she tosses it down").
    The heap on the ground is made the towel's own white, keeping its folds and dark line, and lies there while she
    dresses, behind her, fading out before her pose's frames (35-boutique.js POSE.everyday). It can be run again on a sheet already done."""
    def cell(i): r, k = divmod(i, per); return sh[r * ch:(r + 1) * ch, k * cw:(k + 1) * cw]
    def loose(f):                 # (what's drawn apart from her: the heap)
        n, lb, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 40).astype(np.uint8), connectivity=8)
        if n < 3: return np.zeros(f.shape[:2], bool)
        her = 1 + int(np.argmax(st[1:, 4])); m = (lb > 0) & (lb != her)
        return cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    n = sh.shape[0] // ch * per; heap = None
    for i in range(toss + 1, min(dressed, n)):
        f = cell(i); m = loose(f) & (f[..., 3] > 0)
        if not m.any(): continue
        lab = cv2.cvtColor(np.ascontiguousarray(f[..., :3]), cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0]
        if np.median(np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)[m & (L > 60)]) > 8:      # (still the blue heap: not done before)
            lo, hi = np.percentile(L[m & (L > 60)], [5, 95]); k = np.clip((L - lo) / max(1, hi - lo), 0, 1)
            w = np.clip((L - 35) / 30, 0, 1)                   # (its dark line stays)
            lab[..., 0] = np.where(m, L * (1 - w) + (188 + 62 * k) * w, L)
            lab[..., 1] = np.where(m, 128 + (lab[..., 1] - 128) * (1 - w) - 1 * w, lab[..., 1]); lab[..., 2] = np.where(m, 128 + (lab[..., 2] - 128) * (1 - w) - 5 * w, lab[..., 2])
            f[..., :3] = np.where(m[..., None], cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), f[..., :3])
        heap = np.where(m[..., None], f, 0)
    if heap is None: return
    for i in range(dressed, min(fade[1], n)):                  # (and on, while she pulls on her skirt and boots, then gone)
        f = cell(i); old = loose(f); f[old] = 0
        a = 1.0 if i < fade[0] else 1 - (i - fade[0] + 1) / (fade[1] - fade[0] + 1)
        free = (f[..., 3] == 0) & (heap[..., 3] > 0) & ~(cv2.dilate((f[..., 3] > 0).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
        f[free] = heap[free]; f[..., 3][free] = np.round(heap[..., 3][free] * a).astype(np.uint8)


def main():
    names = os.listdir(ART)
    find = lambda pat: next((n for n in sorted(names) if re.fullmatch(pat, n, re.I)), None)
    sets = {}
    lime = os.path.exists(os.path.join(LIME, 'Kaitlyn-iso_idle_down.png'))
    for kind in ('idle', 'walk', 'run'):
        for fdir, d in (LIME_DIR if lime else FILE_DIR).items():
            n = os.path.join(LIME, 'Kaitlyn-iso_%s_%s.png' % (kind, fdir)) if lime else find(r'Kaitlyn - bikini - %s \d %s\.png' % (kind, fdir))
            if kind == 'run' and not (lime and os.path.exists(n)): continue
            if not n or (lime and not os.path.exists(n)):
                raise SystemExit('missing bikini %s %s' % (kind, fdir))
            sets[(d, kind)] = load(n, 256) if lime else load(n)
    # her size from the idle facing down, like her walking sheet's
    f0 = sets[('down', 'idle')][0]
    ys = np.where((f0[:, :, 3] > ALPHA).any(1))[0]
    scale = FIG_H / (ys[-1] - ys[0] + 1)
    rows, strips = [], []
    cw = max(width_needed(fr, scale) for (d, k), fr in sets.items() if k != 'run')
    for d in DIRS:
        for kind in ('idle', 'walk'):
            fr = sets[(d, kind)]
            strips.append(pack(fr, scale, ground(fr), cw))
            rows.append({'dir': d, 'anim': kind, 'n': len(fr)})
    W = max(s.shape[1] for s in strips)
    sheet = np.zeros((CH * len(strips), W, 4), np.uint8)
    for i, s in enumerate(strips):
        sheet[i * CH:(i + 1) * CH, :s.shape[1]] = s
    outline.even_sheet(sheet, outline.cells(sheet, cw, CH), outline.MAP_T)
    cv2.imwrite(os.path.join(OUT_SPR, 'kaitlyn_bikini.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    meta = {'BIKINI_META': {'cw': cw, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': rows, 'lime': lime}}
    # running (its own sheet: its strides are wider than her walk), a row per direction, two strides each
    if ('down', 'run') in sets:
        rw = max(width_needed(sets[(d, 'run')], scale) for d in DIRS)
        rs = [pack(sets[(d, 'run')], scale, ground(sets[(d, 'run')]), rw) for d in DIRS]
        sh = np.zeros((CH * len(rs), max(x.shape[1] for x in rs), 4), np.uint8)
        for i, x in enumerate(rs): sh[i * CH:(i + 1) * CH, :x.shape[1]] = x
        outline.even_sheet(sh, outline.cells(sh, rw, CH), outline.MAP_T)
        cv2.imwrite(os.path.join(OUT_SPR, 'kaitlyn_bikini_run.webp'), sh, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
        meta['BIKINI_RUN_META'] = {'img': 'assets/sprites/kaitlyn_bikini_run.webp', 'cw': rw, 'ch': CH, 'foot': FOOT,
                                   'dirs': DIRS, 'rows': [{'dir': d, 'n': len(sets[(d, 'run')])} for d in DIRS]}
    else: meta['BIKINI_RUN_META'] = None
    meta['BIKINI_SWIM_META'] = swim_rows(find, scale)
    # the changing animations (one row each; wide enough for the shirt flung out)
    for key, pat, out in (('SWIM_IN_META', r'Kaitlyn - ready[ _]to[ _]swim.*\.png', 'kaitlyn_swim_in.webp'),
                          ('SWIM_OUT_META', r'Kaitlyn - done[ _]swimming.*\.png', 'kaitlyn_swim_out.webp')):
        lime_n = os.path.join(LIME, 'Kaitlyn-' + ('ready_to_swim' if key == 'SWIM_IN_META' else 'done_swimming') + '.png')
        n = lime_n if os.path.exists(lime_n) else find(pat)          # (the lime ones, Dec 14, when there)
        if not n:
            meta[key] = None
            continue
        fr = load(n)
        if n == lime_n and key == 'SWIM_OUT_META': fr[2] = fr[1]           # (one smeared frame, the towel half there: the one before it instead)
        f0 = fr[0]; ys = np.where((f0[:, :, 3] > ALPHA).any(1))[0]
        s2 = FIG_H / (ys[-1] - ys[0] + 1)
        w2 = width_needed(fr, s2)
        strip = pack(fr, s2, ground(fr), w2)
        per = 10                                           # frames to a row, so the sheet isn't too wide
        rws = (len(fr) + per - 1) // per
        sh = np.zeros((CH * rws, w2 * per, 4), np.uint8)
        for i in range(len(fr)):
            r, k = divmod(i, per)
            sh[r * CH:(r + 1) * CH, k * w2:(k + 1) * w2] = strip[:, i * w2:(i + 1) * w2]
        outline.even_sheet(sh, outline.cells(sh, w2, CH), outline.MAP_T)
        if n == lime_n and key == 'SWIM_OUT_META': towel_lies(sh, w2, CH, per)
        cv2.imwrite(os.path.join(OUT_SPR, out), sh, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
        meta[key] = {'img': 'assets/sprites/' + out, 'cw': w2, 'ch': CH, 'foot': FOOT, 'n': len(fr), 'per': per}
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* made by tools/build_outfits.py: Kaitlyn in her bikini (layout like ANIM_META) and changing in and out */\n')
        for k, v in meta.items():
            f.write('const %s=%s;\n' % (k, json.dumps(v)))
    print('bikini', cw, 'x', CH, [(r['dir'], r['anim'], r['n']) for r in rows])
    print({k: v for k, v in meta.items() if k != 'BIKINI_META'})


if __name__ == '__main__':
    main()
