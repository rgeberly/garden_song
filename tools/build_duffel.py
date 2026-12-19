#!/usr/bin/env python3
"""Kaitlyn with her duffel bag, arriving at Sunshine's farm in the opening: python tools/build_duffel.py

From the art folder's party/Kaitlyn/opening scene duffelbag/ (AutoSprite sheets, 256 px cells
five across, named like the townsfolk's: Kaitlyn-iso_idle_<dir>.png and
Kaitlyn-iso_walk_<dir>[-trimmed].png, all eight directions, none mirrored), into
  assets/sprites/kaitlyn_duffel.webp   idle and walk, a row per direction and kind
  js/data/duffel.js                    DUFFEL_META, laid out like ANIM_META
Sized and grounded the way tools/build_kaitlyn.py does her usual sheet (its measure and the
same cell height and foot row), so she's the same size with the bag as without it and doesn't
hop when she starts or stops. Every frame of each row is kept; a row's n can differ by direction
(a trimmed walk), and the game spreads a walk row over one stride whatever its n."""
import os, re, json, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_kaitlyn as K
import outline
import build_people as P

ART = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\opening scene duffelbag'
OUT_JS = os.path.join(K.ROOT, 'js', 'data', 'duffel.js')
FILE_DIR = ['up', 'northeast', 'right', 'southeast', 'down', 'southwest', 'left', 'northwest']    # (AutoSprite's names, in K.DIRS order)


def frames(kind, i):
    pat = re.compile(r'.*iso_%s_%s(-trimmed)?\.png$' % (kind, FILE_DIR[i]), re.I)
    n = next((n for n in sorted(os.listdir(ART)) if pat.match(n)), None)
    if not n:
        raise SystemExit('missing %s %s' % (kind, FILE_DIR[i]))
    im = cv2.imread(os.path.join(ART, n), cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2] != 4:
        raise SystemExit('needs a PNG with transparency: ' + n)
    cell = im.shape[1] // 5
    out = []
    for r in range(im.shape[0] // cell):
        for k in range(im.shape[1] // cell):
            c = im[r * cell:(r + 1) * cell, k * cell:(k + 1) * cell]
            if cell != K.CELL: c = cv2.resize(c, (K.CELL, K.CELL), interpolation=cv2.INTER_AREA)
            if (c[:, :, 3] > K.ALPHA).sum() > 200:
                out.append(c)
    return P.one_stride(out, P.STRIDE_AT.get(('duffel', FILE_DIR[i]))) if kind == 'walk' else out


def main():
    kinds = ('idle', 'walk')
    S = {(k, i): frames(k, i) for k in kinds for i in range(8)}
    M = {key: K.measure(fr) for key, fr in S.items()}
    ys = K.rows_of(S[('idle', 4)][0])
    scale = K.FIG_H / (ys[-1] - ys[0] + 1)
    ground = {('idle', i): M[('idle', i)]['bot'] for i in range(8)}
    tall = np.mean([(M[('walk', i)]['botmax'] - M[('walk', i)]['top']) / (M[('idle', i)]['bot'] - M[('idle', i)]['top']) for i in (2, 6)])
    for i in range(8):
        I = M[('idle', i)]
        ground[('walk', i)] = M[('walk', i)]['top'] + (I['bot'] - I['top']) * tall
    half = 0
    for k in kinds:
        for i in range(8):
            mid = M[(k, i)]['mid']
            for f in S[(k, i)]:
                xs = np.where((f[:, :, 3] > K.ALPHA).any(0))[0]
                half = max(half, mid - xs[0], xs[-1] + 1 - mid)
    cw = (int(np.ceil(half * scale)) + K.PAD) * 2
    CH, FOOT = K.CH, K.FOOT
    strips, rows = [], []
    for i, d in enumerate(K.DIRS):
        for k in kinds:
            fr, mid, g = S[(k, i)], M[(k, i)]['mid'], ground[(k, i)]
            out = np.zeros((CH, cw * len(fr), 4), np.uint8)
            for j, f in enumerate(fr):
                s = cv2.resize(f, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
                x0 = j * cw + cw // 2 - int(round(mid * scale)); y0 = FOOT - int(round(g * scale))
                sh, sw = s.shape[:2]
                sx0, sy0 = max(0, j * cw - x0), max(0, -y0)
                sx1, sy1 = sw - max(0, x0 + sw - (j + 1) * cw), sh - max(0, y0 + sh - CH)
                out[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1] = s[sy0:sy1, sx0:sx1]
            strips.append(out); rows.append({'dir': d, 'anim': k, 'n': len(fr)})
    W = max(s.shape[1] for s in strips)
    sheet = np.zeros((CH * len(strips), W, 4), np.uint8)
    for r, s in enumerate(strips):
        sheet[r * CH:(r + 1) * CH, :s.shape[1]] = s
    outline.even_sheet(sheet, outline.cells(sheet, cw, CH), outline.MAP_T)          # (her thin black line)
    cv2.imwrite(os.path.join(K.OUT_SPR, 'kaitlyn_duffel.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, K.WEBP_Q])
    meta = {'img': 'assets/sprites/kaitlyn_duffel.webp', 'cw': cw, 'ch': CH, 'foot': FOOT, 'dirs': K.DIRS, 'rows': rows}
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_duffel.py: Kaitlyn with her duffel bag (the opening), standing and walking, all eight directions */\n')
        fh.write('const DUFFEL_META=%s;\n' % json.dumps(meta, separators=(',', ':')))
    print('scale %.3f, walk/stand %.3f, cells %dx%d, sheet %dx%d, frames %s' % (scale, tall, cw, CH, W, CH * len(strips), [(r['dir'][:2], r['anim'][0], r['n']) for r in rows]))


if __name__ == '__main__':
    main()
