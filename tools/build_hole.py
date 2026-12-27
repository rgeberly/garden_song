"""The hole between the Heartwood's roots (Dec 26, 2026): python tools/build_hole.py [--check FILE]
Painted in Gemini into a close-up of the garden's own tree, so it belongs to it: the art folder's maps/roots/extras/ has the close-up as it was
(hole 0), the same with the hole (hole 1), and with Gerald's ladder (hole 2 with the ladder), all 1344 px wide and lined up. What's
different in them is the hole and the ladder, taken out as they are and made for each season (its grass turned, snow in winter).
  assets/sprites/root_hole.webp: a row a season (SEASONS), two across: no ladder, ladder; js/data/roothole.js: ROOT_HOLE {w, h, x, y, k}
  (a cell's size, its top left corner in the garden's px, and garden px a px: drawHole in js/94-roots.js). About 2 s."""
import json, sys
import cv2
import numpy as np
SRC = 'C:/kaitlyns-garden-song-art/maps/roots/extras/'; SEASONS = ('spring', 'summer', 'fall', 'winter')
BOX = (395, 335, 965, 655)                          # (what's cut out of the close-up: x0, y0, x1, y1)
K = 1344 / 960 * 3072 / 864; AT = (1056 / (3072 / 864), 490 / (3072 / 864))      # (its px a garden px, and where its corner is in the garden)
HOLE = (675, 548, 172, 66)                          # (the dark, for the snow: its middle, and half its size)


# ---- the deeper hole, in the Nest (Dec 26: the Onighee goes down it): the same hole, in the cave's own light, behind the scarf's root ----
NEST = dict(w=92, x=634, y=276, k=4032 / 960)       # (how wide, and its middle, in the place's px; the painting's px a place px)
NEST_ROOT = [[530, 236], [546, 234], [560, 231], [575, 240], [590, 249], [595, 258], [601, 271], [606, 280], [614, 286], [640, 291], [660, 287], [690, 290], [690, 150], [530, 150]]   # (only above that root's edge: PEEK.root in js/94-roots.js)


def nest(S):
    N = NEST; h = S[0:BOX[3] - BOX[1], 0:BOX[2] - BOX[0]].astype(np.float32); k = N['w'] * N['k'] / h.shape[1]; a = h[..., 3:] / 255; h[..., :3] *= a
    h = cv2.resize(h, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); al = h[..., 3:] / 255; c = np.where(al > .004, h[..., :3] / np.maximum(al, .004), 0)
    hsv = cv2.cvtColor(np.clip(c, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32); g = (np.clip((hsv[..., 0] - 27) / 8, 0, 1) * np.clip((hsv[..., 1] - 40) / 40, 0, 1))[..., None]
    lum = c.mean(2, keepdims=True); c = (lum + (c - lum) * (1 - .25 * g)) * (.66 - .1 * g); H, W = c.shape[:2]; x, y = N['x'] * N['k'] - W / 2, N['y'] * N['k'] - H * .66
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(np.round(np.array(NEST_ROOT) * N['k'] - [x, y]))], 255); al = al * cv2.GaussianBlur(m, (5, 5), 0)[..., None] / 255
    cv2.imwrite('assets/sprites/nest_hole.webp', np.dstack([np.clip(c, 0, 255), al * 255]).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
    print('NHOLE', dict(x=round(x / N['k'], 2), y=round(y / N['k'], 2), w=round(W / N['k'], 2), h=round(H / N['k'], 2)))


def main():
    x0, y0, x1, y1 = BOX; T, P, L = (cv2.imread(SRC + n + '.png')[y0:y1, x0:x1] for n in ('hole 0 the tree as it was', 'hole 1', 'hole 2 with the ladder'))
    soft = lambda i, s: cv2.GaussianBlur(i.astype(np.float32), (0, 0), s)
    def changed(a, b, lo, hi, least, fill):
        d = np.abs(soft(a, .8) - soft(b, .8)).max(2); m = (d > hi).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (fill, fill)))
        if fill > 5:      # (what's ringed by it is it: a root's tip hanging in)
            f = np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8); q = m.copy(); cv2.floodFill(q, f, (0, 0), 1); m |= (q == 0).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); m = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least])
        return np.maximum(np.clip((d - lo) / (hi - lo), 0, 1) * cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)), cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)))
    A = changed(P, T, 10, 26, 40, 9); A[:70] = 0; B = changed(L, P, 10, 24, 60, 3); yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); inside = np.hypot((xx - HOLE[0]) / HOLE[2], (yy - HOLE[1]) / HOLE[3])
    rows = []
    for sea in SEASONS:
        row = []
        for p, al in ((P, A), (L, np.maximum(A, B))):
            hsv = cv2.cvtColor(p, cv2.COLOR_BGR2HSV).astype(np.float32); o = p.astype(np.float32); grass = np.clip((hsv[..., 0] - 27) / 6, 0, 1) * np.clip((88 - hsv[..., 0]) / 8, 0, 1) * np.clip((hsv[..., 1] - 50) / 40, 0, 1); g3 = soft(grass, .8)[..., None]; lum = o.mean(2, keepdims=True)
            if sea == 'summer': o = o * (1 - g3) + o * np.array([.86, .95, .92]) * g3
            if sea == 'fall': o = o * (1 - g3) + np.clip(lum * np.array([.5, 1.0, 1.18]), 0, 255) * g3
            if sea == 'winter':
                snow = np.clip(lum * .8 + 104, 0, 255) * np.array([1.0, .97, .93]); rim = np.clip((inside - .98) / .22, 0, 1)[..., None] * np.clip((lum - 44) / 60, 0, 1) * .9; q = np.maximum(g3 * np.clip((lum - 40) / 40, 0, 1), rim); q = q * (1 - np.clip(B, 0, 1)[..., None]) if p is L else q; o = o * (1 - q) + snow * q
            row.append(np.dstack([np.clip(o, 0, 255), al * 255]).round().astype(np.uint8))
        rows.append(np.hstack(row))
    S = np.vstack(rows); S[S[..., 3] == 0] = 0; cv2.imwrite('assets/sprites/root_hole.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 92])
    open('js/data/roothole.js', 'w', encoding='utf8', newline='\n').write('/* made by tools/build_hole.py: the hole between the Heartwood\'s roots */\nconst ROOT_HOLE=' + json.dumps(dict(w=x1 - x0, h=y1 - y0, x=round(AT[0] + x0 / K, 2), y=round(AT[1] + y0 / K, 2), k=round(1 / K, 5)), separators=(',', ':')) + ';\n'); print('root_hole.webp', S.shape, open('js/data/roothole.js').read()[-80:])
    nest(S)
    if '--check' in sys.argv: z = S[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (S[..., :3] * z + (1 - z) * np.array([200, 90, 220])).astype(np.uint8))


main()
