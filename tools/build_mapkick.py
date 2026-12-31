#!/usr/bin/env python3
"""Kaitlyn's kick on the map (Dec 31, 2026; one AutoSprite pack, all eight ways, from her everyday reference views): python tools/build_mapkick.py [--check FILE]
From the art folder's party/Kaitlyn/map kick/<direction>.png (256 px cells, 56 frames, each starting and ending on her standing frame): the frames in PICK, sized,
placed and lined as build_kaitlyn.py does her walk, so she doesn't jump: assets/sprites/kaitlyn_mapkick.webp, a row each in the game's dir order, and
js/data/mapkick.js's MAPKICK (hit: which of them the boot lands on). Then python tools/build_style.py mapkick --exact. What plays it: js/141-map-kick.js."""
import json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_kaitlyn as K, outline
SRC = 'C:/kaitlyns-garden-song-art/party/Kaitlyn/map kick/'; NAMES = ['up', 'northeast', 'right', 'southeast', 'down', 'southwest', 'left', 'northwest']
# (one picture of her boot at its furthest, held: the clip has twenty, bobbing up and down, and picking several of them made her stutter: the user)
PICK = [2, 3, 4, 5, 7, 9, 12, 12, 12, 35, 37, 39, 41, 44]; HIT = 6; SLIM = .95          # (this pack drew her a little wider than her walk is)


def cells(name):
    a = cv2.imread(SRC + name + '.png', cv2.IMREAD_UNCHANGED); c = K.CELL; return [a[y:y + c, x:x + c].copy() for y in range(0, a.shape[0], c) for x in range(0, a.shape[1], c)]


def no_boot(f, top):
    """facing away, the boot she kicks with came up over her head: what's above the hair, and brown, goes"""
    h = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(int); a = f[..., 3] > 20; hair = a & (h[..., 1] > 150) & (h[..., 2] > 150) & (h[..., 0] < 14); ys = np.where(hair[:90].sum(1) > 14)[0]
    if len(ys): cut = ys[0] - 2; f[:max(0, cut)] = 0
    return f


def main():
    f0 = K.frames('idle', 4)[0]; ys = K.rows_of(f0); H0 = ys[-1] - ys[0] + 1; d0 = K.rows_of(cells('down')[0]); k = H0 / (d0[-1] - d0[0] + 1); scale = K.FIG_H / H0 * k; S = []
    for d, name in enumerate(NAMES):
        F = cells(name); I = K.measure(K.frames('idle', d)[:1]); M = K.measure(K.frames('idle', d)); m0 = K.measure(F[:1])
        if d == 0: F = [no_boot(f, m0['top']) for f in F]
        # (her middle and her ground, as her standing row has them, in this pack's own px)
        S.append(([F[i] for i in PICK], m0['mid'] + (M['mid'] - I['mid']) / k, m0['bot'] + (M['bot'] - I['bot']) / k))
    half = max(max(mid - np.where((f[..., 3] > K.ALPHA).any(0))[0][0], np.where((f[..., 3] > K.ALPHA).any(0))[0][-1] + 1 - mid) for fr, mid, _ in S for f in fr)
    cw = (int(np.ceil(half * scale)) + K.PAD + 2) * 2; n = len(PICK); sheet = np.zeros((K.CH * 8, cw * n, 4), np.uint8)
    for r, (fr, mid, g) in enumerate(S):
        for j, f in enumerate(fr):
            s = outline.clear_grey(cv2.resize(f, None, fx=scale * SLIM, fy=scale, interpolation=cv2.INTER_AREA)); x0 = cw // 2 - int(round(mid * scale * SLIM)); y0 = K.FOOT - int(round(g * scale)); h, w = s.shape[:2]
            sx0, sy0, sx1, sy1 = max(0, -x0), max(0, -y0), min(w, cw - x0), min(h, K.CH - y0); lost = int((s[..., 3] > K.ALPHA).sum() - (s[sy0:sy1, sx0:sx1, 3] > K.ALPHA).sum())
            if lost: print('  cut off:', NAMES[r], PICK[j], lost)
            sheet[r * K.CH + y0 + sy0:r * K.CH + y0 + sy1, j * cw + x0 + sx0:j * cw + x0 + sx1] = s[sy0:sy1, sx0:sx1]
    outline.even_sheet(sheet, outline.cells(sheet, cw, K.CH), outline.MAP_T)
    cv2.imwrite(os.path.join(K.OUT_SPR, 'kaitlyn_mapkick.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, K.WEBP_Q])
    meta = {'img': 'assets/sprites/kaitlyn_mapkick.webp', 'cw': cw, 'ch': K.CH, 'foot': K.FOOT, 'rows': [{'dir': d, 'n': n, 'hit': HIT} for d in range(8)]}
    with open(os.path.join(K.ROOT, 'js', 'data', 'mapkick.js'), 'w', encoding='utf-8', newline='\n') as fh: fh.write('/* made by tools/build_mapkick.py: Kaitlyn kicking, all eight ways */\nconst MAPKICK=%s;\n' % json.dumps(meta, separators=(',', ':')))
    print(sheet.shape, 'scale', round(k, 3), meta['cw'])
    if '--check' in sys.argv:
        a = sheet[..., 3:] / 255.; c = (sheet[..., :3] * a + np.array([150, 190, 140]) * (1 - a)).astype(np.uint8); W = cv2.imread(os.path.join(K.OUT_SPR, 'kaitlyn_walk.webp'), -1); meta_w = json.loads(open(os.path.join(K.ROOT, 'js', 'data', 'kaitlyn.js'), encoding='utf8').read().split('ANIM_META=')[1].split(';')[0]); cwW = meta_w['cw']
        st = np.vstack([np.pad(W[2 * r * K.CH:(2 * r + 1) * K.CH, :cwW], ((0, 0), (0, max(0, cw - cwW)), (0, 0)))[:, :cw] for r in range(8)]); b = st[..., 3:] / 255.; st = (st[..., :3] * b + np.array([190, 170, 140]) * (1 - b)).astype(np.uint8)
        for r in range(8): cv2.line(c, (0, r * K.CH + K.FOOT), (c.shape[1], r * K.CH + K.FOOT), (255, 255, 255), 1); cv2.line(st, (0, r * K.CH + K.FOOT), (st.shape[1], r * K.CH + K.FOOT), (255, 255, 255), 1)
        cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], cv2.resize(np.hstack([st, c]), None, fx=.8, fy=.8, interpolation=cv2.INTER_AREA))


if __name__ == '__main__': main()
