#!/usr/bin/env python3
"""Kaitlyn asleep in her own bed at home, seen from its foot (Dec 29, 2026; the first night, js/50-dizzy.js): python tools/build_in_bed.py [--check FILE]
Her head on the pillow is the art folder's party/Kaitlyn/kaitlyn asleep in bed.png (AutoSprite), cut from its grey, and beside it the same with her eyes open
(kaitlyn awake in bed.png: only her eyes and brows are taken from it): assets/sprites/kaitlyn_in_bed.png,
the style set 'inbed' (python tools/build_style.py inbed --exact after this), so her dye shows. The quilt over her is the house painting's own, raised
over where she lies: assets/sprites/bed_quilt.webp, drawn over her. Both are placed by js/data/inbed.js (IN_BED, house px). Run it again if the house's painting changes."""
import json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_people as BP, outline
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SPR = os.path.join(ROOT, 'assets', 'sprites')
SRC = 'C:/kaitlyns-garden-song-art/party/Kaitlyn/kaitlyn asleep in bed.png'
WIDE, CHIN, HD = 38, (173.5, 197.5), 5            # her hair's spread, where her chin is (house px), and px a house px
BOX, Q = (112, 184, 222, 272), 4                  # the quilt's patch (house px) and its px a house px
# the blanket's edge, all the way round (house px, read off the painting)
QUILT = [(133, 203.5), (138, 200.7), (150, 201.7), (168, 202.7), (186, 202.1), (200, 199.9), (208, 198.6), (212, 204), (216, 226), (213, 262), (196, 259), (176, 255.5), (157, 254.6), (138, 256), (121, 259.5), (118.5, 246), (124, 226), (128, 211)]


def raise_(x, y):
    """how far up the quilt's pushed there, house px: her body down the middle of the bed, highest at her chest, and her feet"""
    cx = 173 - (y - 203) * .13; w = 14 - (y - 203) * .04; top = np.clip((y - 194) / 5, 0, 1); end = np.clip((254 - y) / 9, 0, 1); top, end = (v * v * (3 - 2 * v) for v in (top, end))
    body = (6.4 - 2.6 * np.clip((y - 212) / 26, 0, 1)) * np.exp(-np.abs((x - cx) / w) ** 2.6); feet = 1.7 * np.exp(-((x - cx) / 10) ** 2 - ((y - 243) / 5) ** 2); return (body + feet) * top * end


def small(a, k):
    p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); q = np.maximum(p[..., 3:], 1) / 255
    return np.dstack([np.clip(p[..., :3] / q, 0, 255), p[..., 3]]).astype(np.uint8)


def main():
    a = BP.plain_cut(cv2.imread(SRC)); al = a[..., 3] > 40; xs = np.nonzero(al.any(0))[0]; k = WIDE * HD / (xs[-1] - xs[0]); ch = (522, 616)          # (her chin in it, px)
    o, e = cv2.imread(SRC), cv2.imread(SRC.replace('asleep', 'awake')); g = [cv2.cvtColor(i, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255 for i in (o, e)]
    W = cv2.findTransformECC(g[0], g[1], np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 120, 1e-6), None, 5)[1]; e = cv2.warpAffine(e, W, o.shape[1::-1], flags=cv2.INTER_CUBIC + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    m = np.zeros(o.shape[:2], np.uint8); m[280:440, 330:680] = (cv2.absdiff(o, e).max(2) > 40)[280:440, 330:680]; m = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 2)[..., None]
    w2 = a.copy(); w2[..., :3] = (a[..., :3] * (1 - m) + e * m).astype(np.uint8); S = []
    for a in (a, w2): S.append(small(a, k))
    p = S[0];
    y1 = int((ch[1] + 150) * k); p = p[:y1]; ys, xs = np.nonzero(p[..., 3] > 20); y0, x0, x1 = ys.min(), xs.min(), xs.max() + 1; p = p[y0:, x0:x1]; both = np.zeros((p.shape[0], p.shape[1] * 2 + 4, 4), np.uint8); both[:, :p.shape[1]] = p; both[:, -p.shape[1]:] = S[1][y0:y1, x0:x1]
    cv2.imwrite(os.path.join(SPR, 'kaitlyn_in_bed.png'), both, [cv2.IMWRITE_PNG_COMPRESSION, 9]); head = [round(CHIN[0] - (ch[0] * k - x0) / HD, 2), round(CHIN[1] - (ch[1] * k - y0) / HD, 2), round(p.shape[1] / HD, 2), round(p.shape[0] / HD, 2)]
    H = cv2.imread(os.path.join(SPR, 'map_house.jpg')); s = H.shape[1] / 512; X0, Y0, X1, Y1 = BOX; w, h = (X1 - X0) * Q, (Y1 - Y0) * Q
    x, y = np.meshgrid(X0 + (np.arange(w) + .5) / Q, Y0 + (np.arange(h) + .5) / Q); sy = y.copy()
    for _ in range(12): sy = y + raise_(x, sy)
    R = cv2.remap(H, (x * s - .5).astype(np.float32), (sy * s - .5).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32); L = raise_(x, sy); gx = np.gradient(L, 1 / Q, axis=1); gy = np.gradient(L, 1 / Q, axis=0)
    R *= np.clip(1 - .16 * gx - .05 * gy, .62, 1.12)[..., None]          # (lit a little from the window's side, the far side of her in shade)
    m = np.zeros((h * 4, w * 4), np.uint8); cv2.fillPoly(m, [np.int32([((a - X0) * Q * 4, (b - Y0) * Q * 4) for a, b in QUILT])], 255); m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)
    m = cv2.remap(m, x.astype(np.float32) * Q - X0 * Q - .5, sy.astype(np.float32) * Q - Y0 * Q - .5, cv2.INTER_LINEAR) * np.clip(L / .35, 0, 1)
    cv2.imwrite(os.path.join(SPR, 'bed_quilt.webp'), np.dstack([np.clip(R, 0, 255), m]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
    with open(os.path.join(ROOT, 'js', 'data', 'inbed.js'), 'w', encoding='utf8', newline='\n') as f: f.write('/* made by tools/build_in_bed.py: Kaitlyn asleep in her bed (house px: x, y, w, h) */\nconst IN_BED=' + json.dumps({'head': head, 'w': p.shape[1], 'h': p.shape[0], 'awake': p.shape[1] + 4, 'quilt': [X0, Y0, X1 - X0, Y1 - Y0]}, separators=(',', ':')) + ';\n')
    print(p.shape, head)
    if '--check' in BP.ARGV:
        z = 8; c = cv2.resize(H[int(160 * s):int(290 * s), int(105 * s):int(235 * s)], (130 * z, 130 * z), interpolation=cv2.INTER_CUBIC).astype(np.float32); plain = c.copy()
        for P, (bx, by, bw, bh) in ((p, head), (np.dstack([np.clip(R, 0, 255), m]).astype(np.uint8), (X0, Y0, X1 - X0, Y1 - Y0))):
            t = cv2.resize(P, (int(bw * z), int(bh * z)), interpolation=cv2.INTER_AREA).astype(np.float32); X, Y = int((bx - 105) * z), int((by - 160) * z); u = t[..., 3:] / 255; c[Y:Y + t.shape[0], X:X + t.shape[1]] = c[Y:Y + t.shape[0], X:X + t.shape[1]] * (1 - u) + t[..., :3] * u
        cv2.imwrite(BP.ARGV[BP.ARGV.index('--check') + 1], np.hstack([plain, c]).astype(np.uint8))


if __name__ == '__main__': main()
