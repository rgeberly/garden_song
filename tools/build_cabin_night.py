"""Gerald's windows after dark (Dec 31, 2026): python tools/build_cabin_night.py [--check FILE]
As build_night_panes.py does for the house: the bright glass in his three windows, with the night painted on it: assets/sprites/cabin_night_panes.webp, laid over
the room as evening comes (js/138-geralds-house.js, CABIN_PANES). Run it again if the room's painting changes."""
import os, sys
import cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = 2160 / 1400
WIN = [[(150, 535), (196, 476), (206, 545), (221, 605), (200, 662), (190, 702), (163, 702), (166, 620), (156, 550)], [(934, 268), (1005, 268), (1010, 371), (932, 371)], [(1248, 603), (1274, 645), (1267, 700), (1265, 802), (1255, 796), (1246, 780), (1226, 722), (1238, 660)]]
BOX = (140, 260, 1290, 810)          # (what's kept of it, px of the painting shown 1400 across)


def main():
    H = cv2.imread(os.path.join(ROOT, 'assets', 'places', 'cabin.jpg')); h, w = H.shape[:2]; L = cv2.cvtColor(H, cv2.COLOR_BGR2LAB).astype(int); out = np.zeros((h, w, 4), np.float32); y = np.mgrid[:h, :w][0]
    for P in WIN:
        P = np.int32(np.array(P) * K); m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [P], 1); g = ((m > 0) & (L[..., 0] > 188) & ((L[..., 2] - 128 < 19) | (L[..., 1] < 127) & (L[..., 2] - 128 < 46))).astype(np.uint8)
        g = cv2.morphologyEx(cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(g); g = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 60])
        g = cv2.GaussianBlur(cv2.dilate(g.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.1) * m; t = np.clip((y - P[:, 1].min()) / np.ptp(P[:, 1]), 0, 1)[..., None]
        col = np.array([92, 62, 44], np.float32) * (1 - t) + np.array([52, 38, 26], np.float32) * t + (L[..., :1] - 225) * .5
        out[..., :3] = np.where(g[..., None] > 0, np.clip(col, 0, 255), out[..., :3]); out[..., 3] = np.maximum(out[..., 3], g)
    out[..., 3] *= 243; o = np.clip(out, 0, 255).astype(np.uint8); x0, y0, x1, y1 = [round(v * K) for v in BOX]; cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'cabin_night_panes.webp'), o[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 92])
    if '--check' in sys.argv: a = o[..., 3:] / 255.; c = (H * (1 - a) + o[..., :3] * a).astype(np.uint8); z = lambda q: cv2.resize(c[int(q[1] * K):int(q[3] * K), int(q[0] * K):int(q[2] * K)], (int(700 * (q[2] - q[0]) / (q[3] - q[1])), 700), interpolation=cv2.INTER_CUBIC); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([z((120, 440, 260, 730)), z((900, 240, 1060, 420)), z((1190, 560, 1320, 840))]))


if __name__ == '__main__': main()
