"""dull grey dots left in the ends of her hair by her arms (the user, Jan 1, 2027: "I think there is still some left"): each takes the hair pixel beside it,
in the sheet, its parts map and its mixed pixels alike, so a dye takes there too. Run by build_sundress.py.
python tools/hair_specks.py [--check FILE]"""
import os, sys
import cv2, numpy as np
SPR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sprites'); HAIR = 6


def clean(name='kaitlyn_sundress', cw=96, ch=204, top=.3, foot=.6):
    f = lambda e: os.path.join(SPR, name + e); im = cv2.imread(f('.webp'), -1); P = cv2.imread(f('_parts.png')); M = cv2.imread(f('_mix.png')); W = M.shape[1]
    B = np.zeros_like(P); mixed = P[..., 0] < 255; B[mixed] = M.reshape(-1, 3)[:mixed.sum()]; p = im[..., :3].astype(int); mx = p.max(2); y = np.arange(im.shape[0]) % ch
    grey = (im[..., 3] > 60) & (np.ptp(p, axis=2) < 26) & (mx > 62) & (mx < 200) & (y > ch * .30)[:, None] & (y < ch * .52)[:, None]
    hair = (P[..., 2] == HAIR) & (im[..., 3] > 200) & (p[..., 2] - p[..., 0] > 60); near = cv2.blur(hair.astype(np.float32), (5, 5)) * 25; todo = grey & (near >= 7); n = 0
    k, lb, st, _ = cv2.connectedComponentsWithStats(todo.astype(np.uint8), connectivity=8); todo &= np.isin(lb, np.nonzero(st[:, 4] <= 6)[0]); src = (im.copy(), P.copy(), B.copy())
    for j, i in zip(*np.nonzero(todo)):
        best = None
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                J, I = j + dy, i + dx
                if 0 <= J < im.shape[0] and 0 <= I < im.shape[1] and hair[J, I] and I // cw == i // cw and not grey[J, I]:
                    d = (dx * dx + dy * dy, abs(int(mx[J, I]) - 110))
                    if best is None or d < best[0]: best = (d, J, I)
        if best: im[j, i], P[j, i], B[j, i] = (s[best[1], best[2]] for s in src); n += 1
    mixed = P[..., 0] < 255; q = B[mixed]; h = -(-len(q) // W); M = np.zeros((h * W, 3), np.uint8); M[:len(q)] = q
    return n, im, P, M.reshape(h, W, 3), f


def run(name='kaitlyn_sundress', cw=96, ch=204, check=None):
    n, im, P, M, f = clean(name, cw, ch); print(name, 'grey dots in her hair:', n)
    if check: cv2.imwrite(check, im); return
    if n: cv2.imwrite(f('.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 101]); cv2.imwrite(f('_parts.png'), P, [cv2.IMWRITE_PNG_COMPRESSION, 9]); cv2.imwrite(f('_mix.png'), M, [cv2.IMWRITE_PNG_COMPRESSION, 9])


if __name__ == '__main__': run(check=sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None)
