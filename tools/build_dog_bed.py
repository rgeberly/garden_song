#!/usr/bin/env python3
"""Dizzy's bed by the hearth (Dec 24, 2026; a stand-in, made here, until there's a painted one):
   python tools/build_dog_bed.py [--check FILE]
An oval bolster round a cushion, mended with squares off the quilt, in the house painting's colours and its dark brown line. Two pictures side
by side in assets/sprites/dog_bed.webp: all of it (drawn behind her) and just the front of the bolster (over her). P px a house px; the bed's
middle on the floor is at OX, OY of each (dizzyBedEnts, js/50-dizzy.js: keep its numbers in step)."""
import os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P, S = 6, 2; W, H, OX, OY = 72, 48, 36, 28          # (px a house px, and drawn this many times bigger still; house px)
A, B, T, UP = 28, 12.5, 4.3, 2.2                     # the bolster's middle line (an oval lying on the floor), how thick it is, how high that is

def noise(h, w, s, seed):
    r = np.random.default_rng(seed).random((max(2, int(h / s)), max(2, int(w / s)))).astype(np.float32); return cv2.resize(r, (w, h), interpolation=cv2.INTER_CUBIC) - 0.5

def main():
    k = P * S; h, w = H * k, W * k; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X = (xx + .5) / k - OX; Y = (yy + .5) / k - OY
    th = np.linspace(-np.pi, np.pi, 721)[:-1]; cx, cy = A * np.cos(th), B * np.sin(th) - UP
    fat = T * (1 - 0.16 * np.exp(-((th - np.pi / 2) / 0.55) ** 2))                                          # (dipped in front, where she steps in)
    best = np.full((h, w), 9e9, np.float32); at = np.zeros((h, w), np.int32)
    for i in range(len(th)):
        d = ((X - cx[i]) ** 2 + (Y - cy[i]) ** 2) / fat[i] ** 2; m = d < best; best[m] = d[m]; at[m] = i
    r = np.sqrt(best); TH = th[at]; nx, ny = (X - cx[at]) / fat[at], (Y - cy[at]) / fat[at]; nz = np.sqrt(np.clip(1 - r ** 2, 0, 1)); ring = r < 1
    grain = noise(h, w, 9, 1) * .10 + noise(h, w, 28, 2) * .14 + noise(h, w, 90, 3) * .14
    lit = np.clip(-0.42 * nx - 0.62 * ny + 0.55 * nz, -0.2, 1)                                             # (light from the upper left, as in the painting)
    col = lambda *c: np.array(c[::-1], np.float32)                                                          # (rgb)
    # the bolster: a faded blue-green cloth, gathered at each seam, a few squares mended with the quilt's
    base = np.ones((h, w, 1), np.float32) * col(98, 126, 118); seam = np.abs(((TH / (2 * np.pi) * 22) % 1) - .5) * 2
    for a, c in ((2.55, (168, 78, 66)), (0.62, (196, 156, 84)), (-1.0, (88, 116, 78))):
        m = (np.abs(TH - a) < 0.17) & (np.abs(nx * np.sin(TH) * .3 + ny + .1) < 0.62); e = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
        base[m] = col(*c); st = e & (((xx + yy) // 7) % 2 == 0); base[st] = col(238, 224, 190)
    tube = base * (0.50 + 0.62 * lit + grain)[..., None] * (1 - 0.20 * np.clip((seam - .80) / .2, 0, 1) * (0.4 + 0.6 * r))[..., None]
    # the cushion, sunk in the middle
    q = np.sqrt((X / (A - 1)) ** 2 + ((Y + UP - 1.6) / (B - .6)) ** 2); inside = (q < 1.02) & ~ring
    fold = np.sin(X * .55 + np.sin(Y * .7) * 1.4 + noise(h, w, 60, 5) * 5) * .035
    cush = np.ones((h, w, 1), np.float32) * col(214, 190, 146) * (0.98 - 0.42 * np.clip(q, 0, 1) ** 4 - 0.10 * np.clip(-Y / B, 0, 1) + grain * .8 + fold)[..., None]
    out = np.zeros((h, w, 4), np.float32); out[inside, :3] = cush[inside]; out[inside, 3] = 255; out[ring, :3] = tube[ring]; out[ring, 3] = 255
    dark = col(52, 34, 24); sil = (ring | inside).astype(np.uint8); ln = int(round(.62 * k)); K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ln, ln))
    edge = (cv2.dilate(sil, K) > 0) & (sil == 0); rim = (cv2.dilate(ring.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ln * 2 // 3 | 1,) * 2)) > 0) & ~ring & inside
    out[rim, :3] = dark; out[edge, :3] = dark; out[edge, 3] = 255
    # the front of the bolster by itself: from its inner line down
    front = (ring | edge | rim) & (TH > 0.12) & (TH < np.pi - 0.12); f = out.copy(); f[~front] = 0
    fade = np.clip(np.minimum(TH - .12, np.pi - .12 - TH) / .22, 0, 1); f[..., 3] *= fade
    small = lambda a: (lambda p: np.dstack([np.clip(p[..., :3] / np.maximum(p[..., 3:] / 255, 1e-3), 0, 255), p[..., 3]]))(cv2.resize(np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]), (W * P, H * P), interpolation=cv2.INTER_AREA))
    sheet = np.hstack([small(out), small(f)]).astype(np.uint8); cv2.imwrite(os.path.join(HERE, 'assets', 'sprites', 'dog_bed.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 92])
    if '--check' in sys.argv:
        bg = np.zeros(sheet.shape[:2] + (3,), np.uint8); bg[:] = (70, 110, 150); a = sheet[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (sheet[..., :3] * a + bg * (1 - a)).astype(np.uint8))

if __name__ == '__main__': main()
