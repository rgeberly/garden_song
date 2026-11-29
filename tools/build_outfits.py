#!/usr/bin/env python3
"""Kaitlyn's other outfits: python tools/build_outfits.py

From the art folder's party/Kaitlyn/outfits/bikini/ (AutoSprite sheets, 5x5 cells of 256 px):
  Kaitlyn - bikini - idle <n> <dir>.png, Kaitlyn - bikini - walk <n> <dir>.png
    -> assets/sprites/kaitlyn_bikini.webp, laid out like anim.png (a row per direction and
       kind, up/northeast/east/southeast/down; the west ones are drawn flipped), BIKINI_META
  Kaitlyn - ready_to_swim*.png (8x8 cells of 256 px): changing into the bikini
    -> assets/sprites/kaitlyn_swim_in.webp, SWIM_IN_META
  Kaitlyn - done_swimming*.png, when there is one: changing back
    -> assets/sprites/kaitlyn_swim_out.webp, SWIM_OUT_META
Everything is scaled so her standing figure matches anim.png's (FIG_H px, feet on FOOT of a
CH-tall cell), and written to js/data/outfits.js."""
import os, re, glob, json
import cv2, numpy as np

ART = r'C:\kaitlyns-garden-song-art\party\Kaitlyn\outfits\bikini'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_SPR = os.path.join(ROOT, 'assets', 'sprites')
OUT_JS = os.path.join(ROOT, 'js', 'data', 'outfits.js')

FIG_H, CH, FOOT = 165, 192, 173          # anim.png: her figure's height, the cell's, where her feet are
DIRS = ['up', 'northeast', 'east', 'southeast', 'down']
FILE_DIR = {'north': 'up', 'northeast': 'northeast', 'east': 'east', 'southeast': 'southeast', 'south': 'down'}
ALPHA = 20                               # an alpha above this counts as drawn
WEBP_Q = 92                              # (its alpha is kept exactly)


def cells(img, n):
    """the n x n grid's cells that have anything in them, in reading order"""
    c = img.shape[0] // n
    out = []
    for i in range(n * n):
        r, k = divmod(i, n)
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
        s = cv2.resize(f, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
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


def load(name):
    im = cv2.imread(os.path.join(ART, name), cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2] != 4:
        raise SystemExit('cannot read ' + name)
    return cells(im, grid_of(im))


def main():
    names = os.listdir(ART)
    find = lambda pat: next((n for n in sorted(names) if re.fullmatch(pat, n, re.I)), None)
    sets = {}
    for kind in ('idle', 'walk'):
        for fdir, d in FILE_DIR.items():
            n = find(r'Kaitlyn - bikini - %s \d %s\.png' % (kind, fdir))
            if not n:
                raise SystemExit('missing bikini %s %s' % (kind, fdir))
            sets[(d, kind)] = load(n)
    # her size from the idle facing down, like anim.png's
    f0 = sets[('down', 'idle')][0]
    ys = np.where((f0[:, :, 3] > ALPHA).any(1))[0]
    scale = FIG_H / (ys[-1] - ys[0] + 1)
    rows, strips = [], []
    cw = max(width_needed(fr, scale) for fr in sets.values())
    for d in DIRS:
        for kind in ('idle', 'walk'):
            fr = sets[(d, kind)]
            strips.append(pack(fr, scale, ground(fr), cw))
            rows.append({'dir': d, 'anim': kind, 'n': len(fr)})
    W = max(s.shape[1] for s in strips)
    sheet = np.zeros((CH * len(strips), W, 4), np.uint8)
    for i, s in enumerate(strips):
        sheet[i * CH:(i + 1) * CH, :s.shape[1]] = s
    cv2.imwrite(os.path.join(OUT_SPR, 'kaitlyn_bikini.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    meta = {'BIKINI_META': {'cw': cw, 'ch': CH, 'foot': FOOT, 'dirs': DIRS, 'rows': rows}}
    # the changing animations (one row each; wide enough for the shirt flung out)
    for key, pat, out in (('SWIM_IN_META', r'Kaitlyn - ready[ _]to[ _]swim.*\.png', 'kaitlyn_swim_in.webp'),
                          ('SWIM_OUT_META', r'Kaitlyn - done[ _]swimming.*\.png', 'kaitlyn_swim_out.webp')):
        n = find(pat)
        if not n:
            meta[key] = None
            continue
        fr = load(n)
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
