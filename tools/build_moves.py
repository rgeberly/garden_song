#!/usr/bin/env python3
"""Kaitlyn's moves for the story (Dec 21, 2026; made in AutoSprite from her own standing pictures): python tools/build_moves.py
From the art folder's party/Kaitlyn/opening/: 'Kaitlyn-kneel right' (down on one knee, stroking something low, up again), 'Kaitlyn-kneel up' (planting the
seed, her back to us) and 'Kaitlyn-wind nw' (a gust in her hair), 256 px cells, 25 frames, each starting and ending on her standing frame. Sized, placed and
lined as build_kaitlyn.py does her walk, so she doesn't jump: assets/sprites/kaitlyn_moves.webp, a row each, and js/data/moves.js's KAIT_MOVES. Then
python tools/build_style.py moves --exact. What plays them: js/66-kait-moves.js."""
import json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_kaitlyn as K, outline
SRC = 'C:/kaitlyns-garden-song-art/party/Kaitlyn/opening/'
ROWS = [('kneel', 'Kaitlyn-kneel right.png', 2), ('plant', 'Kaitlyn-kneel up.png', 0), ('wind', 'Kaitlyn-wind nw.png', 7)]


HOLD = (8, 16)           # (KACT_HOLD in js/66-kait-moves.js: the frames she goes to and fro over while she's down)


def hold_still(sheet, cw):
    """while she's down only her arms move: everything else is her first frame's, or her thin line came out a little different each frame and
    pulsed at her soles and the back of her hair (the user, Dec 29)"""
    for r in (0, 1):
        c = lambda j: sheet[r * K.CH:(r + 1) * K.CH, j * cw:(j + 1) * cw]; a = c(HOLD[0]).copy(); pa = a.astype(np.float32); pa[..., :3] *= pa[..., 3:] / 255
        for j in range(HOLD[0] + 1, HOLD[1] + 1):
            b = c(j); pb = b.astype(np.float32); pb[..., :3] *= pb[..., 3:] / 255; d = (np.abs(pa - pb).max(2) > 26).astype(np.uint8); d = cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
            n, lb, st, _ = cv2.connectedComponentsWithStats(d, connectivity=8); m = np.zeros_like(d)
            for q in range(1, n):
                if st[q, 4] > 60: m |= (lb == q).astype(np.uint8)          # (an arm: anything smaller is only the line)
            m = cv2.dilate(m, np.ones((5, 5), np.uint8)) > 0; b[~m] = a[~m]


def main():
    f0 = K.frames('idle', 4)[0]; ys = K.rows_of(f0); scale = K.FIG_H / (ys[-1] - ys[0] + 1); S = []
    for key, name, d in ROWS:
        a = cv2.imread(SRC + name, cv2.IMREAD_UNCHANGED); c = K.CELL; fr = [a[y:y + c, x:x + c] for y in range(0, a.shape[0], c) for x in range(0, a.shape[1], c)]; fr = [f for f in fr if (f[..., 3] > K.ALPHA).sum() > 200]
        M = K.measure(K.frames('idle', d)); m0 = K.measure(fr[:1]); I = K.measure(K.frames('idle', d)[:1]); S.append((key, fr, M['mid'] + m0['mid'] - I['mid'], M['bot'] + m0['bot'] - I['bot'], d))
    half = max(max(mid - np.where((f[..., 3] > K.ALPHA).any(0))[0][0], np.where((f[..., 3] > K.ALPHA).any(0))[0][-1] + 1 - mid) for _, fr, mid, _, _ in S for f in fr)
    cw = (int(np.ceil(half * scale)) + K.PAD + 2) * 2; n = max(len(s[1]) for s in S); sheet = np.zeros((K.CH * len(S), cw * n, 4), np.uint8)
    for r, (key, fr, mid, g, d) in enumerate(S):
        for j, f in enumerate(fr):
            s = outline.clear_grey(cv2.resize(f, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)); x0 = cw // 2 - int(round(mid * scale)); y0 = K.FOOT - int(round(g * scale)); h, w = s.shape[:2]
            sx0, sy0, sx1, sy1 = max(0, -x0), max(0, -y0), min(w, cw - x0), min(h, K.CH - y0); lost = int((s[..., 3] > K.ALPHA).sum() - (s[sy0:sy1, sx0:sx1, 3] > K.ALPHA).sum())
            if lost: print('  cut off:', key, j, lost)
            sheet[r * K.CH + y0 + sy0:r * K.CH + y0 + sy1, j * cw + x0 + sx0:j * cw + x0 + sx1] = s[sy0:sy1, sx0:sx1]
    outline.even_sheet(sheet, outline.cells(sheet, cw, K.CH), outline.MAP_T); hold_still(sheet, cw)
    cv2.imwrite(os.path.join(K.OUT_SPR, 'kaitlyn_moves.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, K.WEBP_Q])
    meta = {'img': 'assets/sprites/kaitlyn_moves.webp', 'cw': cw, 'ch': K.CH, 'foot': K.FOOT, 'rows': [{'k': s[0], 'dir': s[4], 'n': len(s[1])} for s in S]}
    with open(os.path.join(K.ROOT, 'js', 'data', 'moves.js'), 'w', encoding='utf-8', newline='\n') as fh: fh.write('/* made by tools/build_moves.py: Kaitlyn kneeling, planting, and the wind in her hair */\nconst KAIT_MOVES=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print(sheet.shape, meta)


if __name__ == '__main__': main()
