"""The graves that open in the graveyard by the Veil Lantern's light (Dec 24, 2026, the user: "the stairway leading to the catacombs should not be immediately
open"): the ground over them, laid on the spooky painting till the pumpkin's beaten (js/93-catacombs.js, drawGraveCovers). Each is the fall painting's own closed
grave from the same spot (the paintings line up), in the spooky one's light: its Lab colours set to those of the ground just round the hole.
    python tools/build_grave_cover.py [--check FILE]
writes assets/sprites/gravecover.webp and prints the line for GRAVE_COVER (its place and size, painting px of 1024). Run it again if either painting changes."""
import sys
import cv2, numpy as np
P = 'assets/places/graveyard_%s.jpg'; K = 1024 / 720
# world px: a loose line round each hole, its crumbling edge taken in
HOLES = {'catstair': [(180, 418), (196, 414), (212, 418), (232, 426), (247, 436), (246, 446), (236, 453), (222, 456), (206, 450), (192, 440), (180, 430)],
         'heartsdoor': [(252, 493), (262, 487), (280, 487), (298, 493), (315, 501), (314, 511), (300, 518), (286, 518), (270, 509), (256, 502)]}
SRC = {'catstair': 'fall', 'heartsdoor': 'fall'}


def main():
    sp = cv2.imread(P % 'spooky'); L = lambda a: cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); ls = L(sp); out, meta, x = [], {}, 0
    for k, pts in HOLES.items():
        m = np.zeros(sp.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts) * K)], 255)
        ring = (cv2.dilate(m, np.ones((41, 41), np.uint8)) > 0) & (cv2.dilate(m, np.ones((9, 9), np.uint8)) == 0)
        src = L(cv2.imread(P % SRC[k])); y = np.arange(1024)[:, None] / K; ring &= y > min(p[1] for p in pts) + 6         # (the ground, not the stone above it)
        o = src.copy()
        for c in range(3):
            a, b = src[..., c][ring], ls[..., c][ring]; o[..., c] = (src[..., c] - np.median(a)) * min(1.15, b.std() / a.std()) + np.median(b)
        o[..., 0] -= 2.5
        im = np.clip(cv2.cvtColor(o, cv2.COLOR_LAB2BGR) * 255, 0, 255).astype(np.uint8)
        al = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)), (0, 0), 2.6)
        ys, xs = np.where(al > 2); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        out.append(np.dstack([im, al])[y0:y1, x0:x1]); meta[k] = [x, int(x1 - x0), int(y1 - y0), int(x0), int(y0)]; x += int(x1 - x0) + 2
    H = max(o.shape[0] for o in out); S = np.zeros((H, x, 4), np.uint8)
    for (k, q), o in zip(meta.items(), out): S[:o.shape[0], q[0]:q[0] + q[1]] = o
    cv2.imwrite('assets/sprites/gravecover.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 92]); print('GRAVE_COVER=', meta)
    if '--check' in sys.argv:
        v = sp.astype(np.float32)
        for (k, q), o in zip(meta.items(), out):
            a = o[..., 3:] / 255.; r = v[q[4]:q[4] + q[2], q[3]:q[3] + q[1]]; r[:] = r * (1 - a) + o[..., :3] * a
        A = np.hstack([z[int(395 * K):int(530 * K), int(150 * K):int(340 * K)] for z in (sp, v.astype(np.uint8), cv2.imread(P % 'fall'))]); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], cv2.resize(A, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC))


if __name__ == '__main__': main()
