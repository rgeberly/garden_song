#!/usr/bin/env python3
"""The house's windows after dark (Dec 29, 2026): python tools/build_night_panes.py [--check FILE]
The painting has daylight in them at any hour. This finds the glass of the three windows one sees out of (not the two in the near wall, lit from inside) and paints
the night on it, a little moonlight at the top: assets/sprites/house_night_panes.webp, laid over the painting as evening comes (drawNightPanes, js/15-house.js).
Run it again if the house's painting changes."""
import os, sys
import cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SPR = os.path.join(ROOT, 'assets', 'sprites')
# each window's opening, px of the painting (864 across), and whether the garden's seen through it (its greens are glass too)
WIN = [([(292, 168), (362, 168), (362, 254), (292, 254)], True), ([(165, 276), (182, 246), (185, 256), (186, 300), (184, 338), (180, 346), (174, 338)], False), ([(54, 577), (79, 529), (89, 566), (97, 590), (95, 616), (89, 664), (74, 676)], False)]


def main():
    H = cv2.imread(os.path.join(SPR, 'map_house.jpg')); h, w = H.shape[:2]; hs = cv2.cvtColor(H, cv2.COLOR_BGR2HSV).astype(int); L = cv2.cvtColor(H, cv2.COLOR_BGR2LAB).astype(int); out = np.zeros((h, w, 4), np.float32)
    y, x = np.mgrid[:h, :w]
    for P, green in WIN:
        m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(P)], 1); b = L[..., 2] - 128
        glass = (L[..., 0] > 186) & (b < 34) if not green else (L[..., 0] > 128) & ~((hs[..., 0] < 21) & (hs[..., 1] > 70))
        g = ((m > 0) & glass).astype(np.uint8)
        if green: g = cv2.morphologyEx(cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        n, lb, st, _ = cv2.connectedComponentsWithStats(g); g = np.isin(lb, [i for i in range(1, n) if st[i, 4] > (30 if green else 5)])
        g = cv2.GaussianBlur(cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .7) * m; ys = [p[1] for p in P]; t = np.clip((y - min(ys)) / (max(ys) - min(ys)), 0, 1)[..., None]
        col = np.array([92, 62, 44], np.float32) * (1 - t) + np.array([52, 38, 26], np.float32) * t + (L[..., :1] - 190) * .22          # (what was lighter in it is still a little lighter)
        out[..., :3] = np.where(g[..., None] > out[..., 3:], np.clip(col, 0, 255), out[..., :3]); out[..., 3] = np.maximum(out[..., 3], g)
    out[..., 3] *= 240; x0, y0, x1, y1 = 40, 160, 370, 720; o = np.clip(out, 0, 255).astype(np.uint8); cv2.imwrite(os.path.join(SPR, 'house_night_panes.webp'), o[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 92]); print('at', x0, y0, x1 - x0, y1 - y0)
    if '--check' in sys.argv:
        a = o[..., 3:] / 255.; c = (H * (1 - a) + o[..., :3] * a).astype(np.uint8); z = lambda i: np.hstack([cv2.resize(i[150:270, 280:375], (570, 720), interpolation=cv2.INTER_CUBIC), cv2.resize(i[215:385, 160:215], (233, 720), interpolation=cv2.INTER_CUBIC), cv2.resize(i[500:720, 40:140], (327, 720), interpolation=cv2.INTER_CUBIC)])
        cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([z(H), z(c)]))


if __name__ == '__main__': main()
