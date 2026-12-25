#!/usr/bin/env python3
"""Dizzy's bed by the hearth (Dec 24, 2026: the user's pick from the Good or bad page, made in AutoSprite; before that a stand-in drawn here):
   python tools/build_dog_bed.py [--check FILE]
From the art folder's "designs (Dec 24)/cut out/Dizzy's bed.png". Two pictures side by side in assets/sprites/dog_bed.webp: all of it (drawn behind
her) and just its front wall, below LIP (over her). P px a house px; the middle of its cushion is at OX, OY of each (dogBedEnts, js/50-dizzy.js: keep
its numbers in step). Also the notice board's frame (assets/sprites/board_frame.webp), from "Notice board.png" beside it: cut up and stretched to any
size in boardFrame, js/23-requests.js."""
import os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = r"C:\kaitlyns-garden-song-art\designs (Dec 24)\cut out"
P = 6; W, H, OX, OY = 72, 48, 36, 25; WIDE = 65.0; CUSH = (.5, .50)          # (how wide it is in the house; the cushion's middle, as shares of the picture)
# the front wall's top edge, left to right, as shares of the picture: everything below it is in front of her
LIP = [(0, .30), (.035, .30), (.10, .42), (.19, .53), (.245, .575), (.29, .66), (.36, .735), (.50, .762), (.64, .735), (.705, .66), (.755, .575), (.81, .53), (.90, .42), (.965, .30), (1, .30)]

def small(a, w, h):
    a = a.astype(np.float32); p = cv2.resize(np.dstack([a[..., :3] * a[..., 3:] / 255., a[..., 3]]).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
    return np.dstack([np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255., 1e-3), 0, 255), p[..., 3]])

def main():
    a = cv2.imread(os.path.join(SRC, "Dizzy's bed.png"), -1); h, w = a.shape[:2]; bw = int(WIDE * P); bh = int(round(bw * h / w)); s = small(a, bw, bh)
    xs = (np.arange(bw) + .5) / bw; lip = np.interp(xs, [p[0] for p in LIP], [p[1] for p in LIP]) * bh; ys = np.arange(bh)[:, None]
    f = s.copy(); f[..., 3] *= np.clip(ys - lip[None] + .5, 0, 1)
    out = []
    for q in (s, f):
        c = np.zeros((H * P, W * P, 4), np.float32); x0 = int(OX * P - CUSH[0] * bw); y0 = int(OY * P - CUSH[1] * bh); c[y0:y0 + bh, x0:x0 + bw] = q[:H * P - y0]; out.append(c)
    sheet = np.hstack(out).astype(np.uint8); cv2.imwrite(os.path.join(HERE, 'assets', 'sprites', 'dog_bed.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 94])
    b = cv2.imread(os.path.join(SRC, 'Notice board.png'), -1); cv2.imwrite(os.path.join(HERE, 'assets', 'sprites', 'board_frame.webp'), b, [cv2.IMWRITE_WEBP_QUALITY, 84])
    if '--check' in sys.argv:
        bg = np.zeros(sheet.shape[:2] + (3,), np.uint8); bg[:] = (180, 90, 255); al = sheet[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (sheet[..., :3] * al + bg * (1 - al)).astype(np.uint8))

if __name__ == '__main__': main()
