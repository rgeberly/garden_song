"""Kaitlyn standing, facing us: frames where AutoSprite let her eyes wander or cross as she blinks (Jan 1, 2027, the user's: the sundress's).
Each such frame gets the eyes of a good one (open, or closed for a blink), laid where her face is in it; her picture and its colour maps alike.
    python tools/steady_eyes.py [sundress] [sunday] [coat]
Run it again after rebuilding one of those sheets (build_sundress.py and build_dress_coat.py run it). EYES: cell size, the row, the face's box
in the cell (rows from her head's top, columns from the cell's middle), the eyes' box in it, and {frame: whose eyes}."""
import os, sys
import cv2, numpy as np
SPR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sprites')
EYES = {'sundress': ('kaitlyn_sundress', 96, 204, 8, (12, 42, -14, 15), (17, 26), {10: 9, 11: 9, 12: 9, 13: 15, 14: 15, 16: 18, 17: 18}),
        'sunday': ('kaitlyn_sunday', 102, 204, 8, (14, 44, -14, 15), (18, 27), {9: 10, 11: 12}),
        'coat': ('kaitlyn_coat', 126, 204, 8, (22, 50, -14, 15), (25, 34), {**{j: 9 for j in range(9)}, 14: 13, 15: 13})}


def steady(k):
    name, cw, ch, row, (y0, y1, x0, x1), (e0, e1), todo = EYES[k]; F = [(f, cv2.imread(os.path.join(SPR, f), -1)) for f in (name + '.webp', name + '_parts.png')]; P = F[1][1]
    mx = cv2.imread(os.path.join(SPR, name + '_mix.png')); W = mx.shape[1]; B = np.zeros_like(P); q = P[..., 0] < 255; B[q] = mx.reshape(-1, 3)[:q.sum()]; F.append((name + '_mix.png', B))          # (the mixed pixels' second colours, in the sheet's order: laid out, and packed again after)
    im = F[0][1]; cell = lambda a, j: a[row * ch:(row + 1) * ch, j * cw:(j + 1) * cw]; top = lambda j: np.nonzero(cell(im, j)[..., 3].max(1) > 90)[0][0]; mid = cw // 2; orig = [a.copy() for _, a in F]; n = 0
    for j, s in todo.items():
        tj, ts = top(j), top(s); S = cell(orig[0], s)[..., :3].astype(np.float32); D = cell(orig[0], j)[..., :3].astype(np.float32)          # (the lower face lines the two up: nose, mouth and chin)
        a = S[ts + e1:ts + y1, mid + x0:mid + x1]; best = min(((np.abs(D[ts + e1 + dy:ts + y1 + dy, mid + x0 + dx:mid + x1 + dx] - a).mean() + .2 * (abs(dx) + abs(dy - (tj - ts))), dy, dx) for dy in range(-5, 6) for dx in range(-3, 4)))
        _, dy, dx = best; sp = cell(orig[1], s)[..., 2]; box = np.s_[ts + e0:ts + e1, mid + x0:mid + x1]; out = np.s_[ts + e0 + dy:ts + e1 + dy, mid + x0 + dx:mid + x1 + dx]
        dp = cell(orig[1], j)[..., 2]; ok = (sp[box] != 6) & (dp[out] != 6)          # (never a lock of her hair, in either)
        for (f, A), O in zip(F, orig):
            d = cell(A, j)[out]; d[ok] = cell(O, s)[box][ok]
        n += 1; print(k, 'frame', j, 'eyes of', s, 'moved', dy, dx)
    q = B[P[..., 0] < 255]; h = max(1, -(-len(q) // W)); M = np.zeros((h * W, 3), np.uint8); M[:len(q)] = q; F[2] = (F[2][0], M.reshape(h, W, 3))
    for f, A in F: cv2.imwrite(os.path.join(SPR, f), A, [cv2.IMWRITE_WEBP_QUALITY, 101] if f.endswith('.webp') else [])


if __name__ == '__main__':
    for k in sys.argv[1:] or EYES: steady(k)
