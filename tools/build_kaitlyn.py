#!/usr/bin/env python3
"""Kaitlyn walking about: python tools/build_kaitlyn.py

From the art folder's party/Kaitlyn/new animations/ (AutoSprite sheets of 256 px cells, read
in order, empty cells skipped):
  Kaitlyn - idle <n> <dir>.png   standing, breathing (28 frames)
  Kaitlyn - walk <n> <dir>.png   one stride, both feet (23 frames)
  Kaitlyn - run <n> <dir>.png    two strides, four footfalls (28 frames)
for all eight directions (<dir> north, northeast, east ... northwest; none are mirrored), into
  assets/sprites/kaitlyn_walk.webp   idle and walk: a row per direction and kind, ANIM_META
  assets/sprites/kaitlyn_run.webp    run: a row per direction, RUN_META
  js/data/kaitlyn.js                 both metas
Rows are in the game's dir order (DIRS). Every frame is scaled alike, so her standing figure
(idle facing south, first frame) is FIG_H px tall like the bikini's, and is placed in a
cw x CH cell with the middle of her (the median of the direction's frames' centroids) in the
middle of the cell and the ground on row FOOT. Each frame keeps its own place relative to
the others, so her bob and bounce stay as drawn.

Where the ground is: standing, it's under her feet (the lowest drawn row, as most frames
have it). Walking and running it can't be read from her feet in every direction (the nearer
foot reaches lower in this top-down view), so it's found from her height instead: facing
east or west the ground is where her planted feet are, which gives how tall she stands in
that kind of move against standing; in each direction the ground is then that far below
the top of her head, as a share of how tall she stands there idle. So she doesn't hop up
or down when she starts or stops walking or running."""
import os, re, json
import cv2, numpy as np
import outline

ART = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\new animations'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_SPR = os.path.join(ROOT, 'assets', 'sprites')
OUT_JS = os.path.join(ROOT, 'js', 'data', 'kaitlyn.js')

FIG_H, CH, FOOT = 165, 192, 173          # her standing figure's height, the cell's, where her feet are
CELL = 256
DIRS = ['up', 'northeast', 'east', 'southeast', 'down', 'southwest', 'west', 'northwest']   # G.player.dir 0-7
FILE_DIR = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest']
ALPHA = 20
WEBP_Q = 92
PAD = 2


def frames(kind, i):
    pat = r'Kaitlyn - %s \d+ %s\.png' % (kind, FILE_DIR[i])
    n = next((n for n in sorted(os.listdir(ART)) if re.fullmatch(pat, n, re.I)), None)
    if not n:
        raise SystemExit('missing %s %s' % (kind, FILE_DIR[i]))
    im = cv2.imread(os.path.join(ART, n), cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2] != 4:
        raise SystemExit('needs a PNG with transparency: ' + n)
    out = []
    for r in range(im.shape[0] // CELL):
        for k in range(im.shape[1] // CELL):
            c = im[r * CELL:(r + 1) * CELL, k * CELL:(k + 1) * CELL]
            if (c[:, :, 3] > ALPHA).sum() > 200:
                out.append(c)
    return out


def rows_of(f):
    return np.where((f[:, :, 3] > ALPHA).any(1))[0]


def measure(fr):
    tops = [rows_of(f)[0] for f in fr]
    bots = [rows_of(f)[-1] for f in fr]
    cs = [np.nonzero(f[:, :, 3] > ALPHA)[1].mean() for f in fr]
    return dict(top=float(np.median(tops)), bot=float(np.median(bots)), botmax=float(max(bots)), mid=float(np.median(cs)))


def main():
    kinds = ('idle', 'walk', 'run')
    S = {(k, i): frames(k, i) for k in kinds for i in range(8)}
    M = {key: measure(fr) for key, fr in S.items()}
    for k in kinds:
        ns = {len(S[(k, i)]) for i in range(8)}
        if len(ns) != 1:
            raise SystemExit('%s: directions have different frame counts %s' % (k, ns))
    f0 = S[('idle', 4)][0]
    ys = rows_of(f0)
    scale = FIG_H / (ys[-1] - ys[0] + 1)
    # how tall she stands walking and running against standing, from the side views (2 east, 6 west)
    ground, tall = {}, {}
    for i in range(8):
        ground[('idle', i)] = M[('idle', i)]['bot']
    for k in ('walk', 'run'):
        tall[k] = np.mean([(M[(k, i)]['botmax'] - M[(k, i)]['top']) / (M[('idle', i)]['bot'] - M[('idle', i)]['top']) for i in (2, 6)])
        for i in range(8):
            I = M[('idle', i)]
            ground[(k, i)] = M[(k, i)]['top'] + (I['bot'] - I['top']) * tall[k]
    # cell widths: every frame of the kind fits either side of the middle
    def half(k):
        h = 0
        for i in range(8):
            mid = M[(k, i)]['mid']
            for f in S[(k, i)]:
                xs = np.where((f[:, :, 3] > ALPHA).any(0))[0]
                h = max(h, mid - xs[0], xs[-1] + 1 - mid)
        return int(np.ceil(h * scale)) + PAD

    def strip(k, i, cw):
        fr, mid, g = S[(k, i)], M[(k, i)]['mid'], ground[(k, i)]
        out = np.zeros((CH, cw * len(fr), 4), np.uint8)
        clipped = 0
        for j, f in enumerate(fr):
            s = outline.clear_grey(cv2.resize(f, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA))
            x0 = j * cw + cw // 2 - int(round(mid * scale))
            y0 = FOOT - int(round(g * scale))
            sh, sw = s.shape[:2]
            sx0, sy0 = max(0, j * cw - x0), max(0, -y0)
            sx1, sy1 = sw - max(0, x0 + sw - (j + 1) * cw), sh - max(0, y0 + sh - CH)
            clipped += int((s[:, :, 3] > ALPHA).sum() - (s[sy0:sy1, sx0:sx1, 3] > ALPHA).sum())
            out[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1] = s[sy0:sy1, sx0:sx1]
        if clipped:
            print('  (%s %s: %d px cut off at the cell edge)' % (k, DIRS[i], clipped))
        return out

    cw_w = max(half('idle'), half('walk')) * 2
    rows, strips = [], []
    for i, d in enumerate(DIRS):
        for k in ('idle', 'walk'):
            strips.append(strip(k, i, cw_w))
            rows.append({'dir': d, 'anim': k, 'n': len(S[(k, i)])})
    W = max(s.shape[1] for s in strips)
    sheet = np.zeros((CH * len(strips), W, 4), np.uint8)
    for r, s in enumerate(strips):
        sheet[r * CH:(r + 1) * CH, :s.shape[1]] = s
    outline.even_sheet(sheet, outline.cells(sheet, cw_w, CH), outline.MAP_T)          # (her thin black line)
    cv2.imwrite(os.path.join(OUT_SPR, 'kaitlyn_walk.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    anim = {'img': 'assets/sprites/kaitlyn_walk.webp', 'cw': cw_w, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': rows}

    cw_r = half('run') * 2
    strips = [strip('run', i, cw_r) for i in range(8)]
    sheet = np.zeros((CH * 8, max(s.shape[1] for s in strips), 4), np.uint8)
    for r, s in enumerate(strips):
        sheet[r * CH:(r + 1) * CH, :s.shape[1]] = s
    outline.even_sheet(sheet, outline.cells(sheet, cw_r, CH), outline.MAP_T)
    cv2.imwrite(os.path.join(OUT_SPR, 'kaitlyn_run.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    run = {'img': 'assets/sprites/kaitlyn_run.webp', 'cw': cw_r, 'ch': CH, 'foot': FOOT, 'dirs': DIRS,
           'rows': [{'dir': d, 'n': len(S[('run', i)])} for i, d in enumerate(DIRS)]}

    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_kaitlyn.py: Kaitlyn standing, walking and running, all eight directions */\n')
        fh.write('const ANIM_META=%s;\n' % json.dumps(anim, separators=(',', ':')))
        fh.write('const RUN_META=%s;\n' % json.dumps(run, separators=(',', ':')))
    print('scale %.3f, walk/run height vs standing %.3f %.3f' % (scale, tall['walk'], tall['run']))
    print('walk sheet: cells %dx%d, %s' % (cw_w, CH, [(r['dir'], r['anim'], r['n']) for r in rows[:2]]))
    print('run sheet: cells %dx%d, %d frames' % (cw_r, CH, run['rows'][0]['n']))


if __name__ == '__main__':
    main()
