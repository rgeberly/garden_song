"""The music stand painted into Kaitlyn's house, cut out for Ginger's shop (the user, Dec 20: the same stand, borders precise).

Its book holder and pole come from the house's props file (maps/house/house_props.png, already cut along its outline), kept to
their own outline where they overlap the shelf beside them (and any pale pixel left on the book's left edge is the shelf: peeled).
Its tripod, which the props left to the floor, is cut from the painting: a narrow band along each leg's line (LEGS), only its dark
wood; then a soft edge from how like the leg's wood or the floor beside it each edge pixel is, and the solid shape smoothed at 4x
so its rim has no wisps where floor seams cross it.

Writes assets/sprites/music_stand.webp (the painting's own px) and prints where its feet are in it (MUSIC_STAND_FOOT in
js/15-house.js).

  python tools/cut_music_stand.py
"""
import os
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art', 'maps', 'house')
BOOK = [(299.5, 586.5), (368, 561), (387.5, 609), (318, 638.5)]          # the book holder's outline, a hair outside it (painting px)
POLE = [(340, 626), (352, 626), (353, 706), (342, 706)]
LEGS = [((348, 676), (348, 700), 6.5), ((336.5, 698), (359.5, 698), 7), ((344, 701), (326, 723), 7.5),
        ((352, 701), (372, 722), 7.5), ((348, 700), (348, 706), 6)]       # (from, to, width): the pole's foot, the bar, three legs
LEG_BOX = (316, 670, 384, 748)
FOOT = (349, 722)                                                         # where it stands, between its feet


def legs(im):
    x0, y0, x1, y1 = LEG_BOX; S = 8
    c = im.astype(np.float32); L = c[..., 0] * 0.11 + c[..., 1] * 0.59 + c[..., 2] * 0.3
    cap = np.zeros(((y1 - y0) * S, (x1 - x0) * S), np.uint8)
    for a, b, w in LEGS: cv2.line(cap, (int((a[0] - x0) * S), int((a[1] - y0) * S)), (int((b[0] - x0) * S), int((b[1] - y0) * S)), 255, int(w * S))
    cap = cv2.resize(cap, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA) > 127
    m = (cap & (L[y0:y1, x0:x1] < 118)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    ff = m.copy(); mk = np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8); cv2.floodFill(ff, mk, (0, 0), 2); m[ff == 0] = 1
    # (a soft edge: each rim pixel as much leg as its colour says, between the leg's wood and the floor right beside it)
    img = c[y0:y1, x0:x1]
    core = cv2.erode(m, np.ones((3, 3), np.uint8)) > 0; outside = cv2.dilate(m, np.ones((3, 3), np.uint8)) == 0
    def local_mean(mask, r):
        k = np.ones((2 * r + 1, 2 * r + 1), np.float32); w = cv2.filter2D(mask.astype(np.float32), -1, k)
        return np.dstack([cv2.filter2D(img[..., i] * mask, -1, k) for i in range(3)]) / np.maximum(w, 1e-3)[..., None]
    F, Lc = local_mean(outside, 6), local_mean(core, 4)
    band = (cv2.dilate(m, np.ones((3, 3), np.uint8)) > 0) & ~core
    d = Lc - F; a = ((img - F) * d).sum(2) / np.maximum((d * d).sum(2), 1)
    alpha = np.zeros(m.shape, np.float32); alpha[core] = 1; alpha[band] = np.clip(a[band], 0, 1); alpha[alpha < 0.35] = 0
    col = img.copy(); col[band] = np.where((alpha[band] > 0)[..., None], Lc[band], img[band])
    # (no specks, no holes; then the solid shape smoothed at 4x, so the rim has no wisps)
    n, lab, st, _ = cv2.connectedComponentsWithStats((alpha > 0.3).astype(np.uint8), 8); big = 1 + np.argmax(st[1:, 4])
    alpha[(lab != big) & (cv2.dilate((lab == big).astype(np.uint8), np.ones((3, 3), np.uint8)) == 0)] = 0
    solid = (alpha > 0.5).astype(np.uint8); ff = solid.copy(); mk = np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8); cv2.floodFill(ff, mk, (0, 0), 2)
    hole = ff == 0; alpha[hole] = 1; col[hole] = img[hole]
    up = cv2.resize((alpha > 0.5).astype(np.float32), None, fx=4, fy=4, interpolation=cv2.INTER_LINEAR)
    up = (cv2.GaussianBlur(up, (0, 0), 1.6) > 0.5).astype(np.uint8)
    up = cv2.morphologyEx(up, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(np.float32)
    return cv2.resize(up, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA), col


def main():
    im = cv2.imread(os.path.join(ART, 'house interior.png'))
    pr = cv2.imread(os.path.join(ART, 'house_props.png'), cv2.IMREAD_UNCHANGED)
    H, W = im.shape[:2]
    keep = np.zeros((H, W), np.uint8)
    cv2.fillPoly(keep, [np.array(BOOK, np.int32)], 1); cv2.fillPoly(keep, [np.array(POLE, np.int32)], 1)
    top = (pr[..., 3].astype(np.float32) / 255) * keep
    Lm = im[..., 0] * 0.11 + im[..., 1] * 0.59 + im[..., 2] * 0.3
    for _ in range(2):                                                    # (the shelf's edge, left on the book's left corner)
        edge = (top > 0.02) & (cv2.dilate((top <= 0.02).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (np.arange(W)[None, :] < 306)
        top[edge & (Lm > 105)] = 0
    col = im.astype(np.float32).copy(); t = top > 0; col[t] = pr[..., :3].astype(np.float32)[t]
    a = top.copy()
    la, lc = legs(im); x0, y0, x1, y1 = LEG_BOX
    seg = a[y0:y1, x0:x1]; use = la > seg; seg[use] = la[use]; col[y0:y1, x0:x1][use] = lc[use]
    ys, xs = np.nonzero(a > 0.02); bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    out = np.dstack([np.clip(col, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8)[by0:by1, bx0:bx1]
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'music_stand.webp'), out, [cv2.IMWRITE_WEBP_QUALITY, 101])
    print('music_stand.webp', out.shape[1], 'x', out.shape[0], ' MUSIC_STAND_FOOT', [FOOT[0] - bx0, FOOT[1] - by0])


if __name__ == '__main__':
    main()
