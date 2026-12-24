"""Panama's cart (js/79-panama.js): the art folder's people/Panama/cart/cart.png, on white, cut out and made smaller.
  python tools/build_cart.py [--check FILE]        writes assets/sprites/panama_cart.webp (its middle and foot are the picture's bottom middle)
and Panama Jr., who stands on the cart's little chest while his father isn't carving him: his fighting design (enemies/panama jr (design)/design A.png,
cut by make_panama_jr.py; the user, Dec 24: that one, not a close-up from the carving), assets/sprites/panama_jr.webp"""
import os
import sys
import cv2
import numpy as np

SRC = r'C:\kaitlyns-garden-song-art\people\Panama\cart\cart.png'
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sprites', 'panama_cart.webp')
WIDE = 460
JR_OUT, JR_TALL = os.path.join(os.path.dirname(OUT), 'panama_jr.webp'), 120


def junior():
    from make_panama_jr import cut; a = cut().astype(np.float32); ys, xs = np.where(a[..., 3] > 8); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; al = a[..., 3:] / 255
    k = JR_TALL / a.shape[0]; s = cv2.resize(np.dstack([a[..., :3] * al, al]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    s = cv2.copyMakeBorder(s, 5, 5, 5, 5, cv2.BORDER_CONSTANT)
    ring = cv2.GaussianBlur(cv2.dilate((s[..., 3] > .5).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))), (0, 0), .8)[..., None]; s = s + np.dstack([np.full(s.shape[:2] + (3,), (22., 26., 34.)), np.ones(s.shape[:2])]) * ring * (1 - s[..., 3:])          # (the cart's dark outline)
    s = np.dstack([s[..., :3] / np.maximum(s[..., 3:], 1e-3), s[..., 3] * 255]).clip(0, 255).round().astype(np.uint8); cv2.imwrite(JR_OUT, s, [cv2.IMWRITE_WEBP_QUALITY, 101]); print('Jr.', s.shape[1], 'x', s.shape[0], os.path.getsize(JR_OUT), 'bytes')


def main():
    junior()
    a = cv2.imread(SRC)[:, :, :3]
    w = (a.min(2) > 226).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(w, connectivity=4)
    keep = np.ones(w.shape, bool)
    for i in range(1, n):
        if st[i, 4] > 50:
            keep[lab == i] = False
    # the last of the white along its outline
    edge = cv2.dilate((~keep).astype(np.uint8), np.ones((3, 3))) > 0
    keep &= ~(edge & (a.min(2) > 150))
    n, lab, st, _ = cv2.connectedComponentsWithStats(keep.astype(np.uint8), connectivity=8)
    big = 1 + int(np.argmax(st[1:, 4]))
    keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 400 or i == big])
    ys, xs = np.where(keep)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    al = keep[y0:y1, x0:x1].astype(np.float32)
    c = a[y0:y1, x0:x1].astype(np.float32) * al[:, :, None]
    k = WIDE / (x1 - x0)
    size = (WIDE, round((y1 - y0) * k))
    al = cv2.resize(al, size, interpolation=cv2.INTER_AREA)
    c = cv2.resize(c, size, interpolation=cv2.INTER_AREA) / np.maximum(al, 1e-3)[:, :, None]
    out = np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)
    cv2.imwrite(OUT, out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(size, os.path.getsize(OUT) // 1024, 'KB')
    if '--check' in sys.argv:
        bg = [np.full((size[1], size[0], 3), v, np.float32) for v in ((180, 90, 255), (20, 20, 20))]
        A = out[:, :, 3:] / 255.
        cv2.imwrite(sys.argv[-1], np.hstack([out[:, :, :3] * A + b * (1 - A) for b in bg]).astype(np.uint8))


if __name__ == '__main__':
    main()
