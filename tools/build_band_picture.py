"""Sister Colette's framed picture, by her craft table in the church (js/80-village-life.js): her favourite death metal band's logo, made from
the cursed brambles' own art, as a logo of that kind is: the same both sides of the middle, white on black, and nobody can read it.
  python tools/build_band_picture.py          writes assets/sprites/band_picture.webp
Reads the art folder's maps/brambles/creeper.png and shoots.png."""
import os
import cv2
import numpy as np

ART = r'C:\kaitlyns-garden-song-art\maps\brambles'
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sprites', 'band_picture.webp')
W, H, K = 640, 470, 2          # drawn at twice the size


def ink(name):
    """how much of the picture is bramble, 0 to 1"""
    a = cv2.imread(os.path.join(ART, name), cv2.IMREAD_UNCHANGED).astype(np.float32)
    g = a[:, :, :3].min(2)
    d = np.clip((235 - g) / 90, 0, 1)
    inner = cv2.erode((d > .6).astype(np.uint8), np.ones((5, 5))) > 0
    hi = np.clip((g - cv2.GaussianBlur(g, (0, 0), 5)) / 16, 0, 1) * inner            # (the light along each stem: a dark cut in the logo)
    d = d * (1 - hi)
    return d * (a[:, :, 3] / 255 if a.shape[2] == 4 else 1)


def mirrored(d, mid, reach):
    """the left of it, and the left of it turned round"""
    L = d[:, mid - reach:mid]
    return np.hstack([L, L[:, ::-1]])


def main():
    w, h = W * K, H * K
    logo = np.zeros((h, w), np.float32)

    def lay(d, box, dy=0):
        ys, xs = np.where(d > .3)
        d = d[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        x0, y0, x1, y1 = [int(v * K) for v in box]
        d = cv2.resize(d, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
        # (a dark gap round each layer, so the stems beneath it can be told apart)
        rim = cv2.dilate(d, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4 * K + 1, 4 * K + 1)))
        part = logo[y0:y1, x0:x1]
        part *= 1 - rim
        np.maximum(part, d, out=part)
    c = ink('creeper.png')
    t = ink('tangle.png')
    lay(mirrored(t, t.shape[1] // 2, t.shape[1] // 2 - 20), (195, 72, 445, 300))
    lay(mirrored(c, 545, 540)[::-1], (95, 235, 545, 405))
    lay(mirrored(c, 545, 540), (55, 105, 585, 340))
    # the grain of a photocopied record sleeve
    rng = np.random.default_rng(7)
    speck = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), 1.6)
    speck = (speck - speck.mean()) / speck.std()
    logo = np.clip(logo * 1.25, 0, 1) * np.clip(1.02 - 0.07 * np.clip(speck, 0, 3), 0, 1)
    paper = np.zeros((h, w, 3), np.float32) + (22, 17, 19)
    paper += speck[:, :, None] * 1.3
    img = paper * (1 - logo[:, :, None]) + np.array((214, 222, 228), np.float32) * logo[:, :, None]
    # its frame: dark wood, a lighter edge on the upper left, a thin gold line inside, and a black outline
    F = 40 * K
    fr = np.zeros((h, w, 3), np.float32)
    grain = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), sigmaX=26, sigmaY=1.2)
    grain = (grain - grain.mean()) / grain.std()
    fr[:] = (38, 46, 66)
    fr += grain[:, :, None] * 5
    yy, xx = np.mgrid[0:h, 0:w]
    dl = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy])
    top = (yy == dl) | (xx == dl)
    fr[(dl < 13 * K) & top] *= 1.5
    fr[(dl < 13 * K) & ~top] *= .72
    fr[(dl > 27 * K) & top] *= .62
    fr[(dl > 27 * K) & ~top] *= 1.25
    inside = dl >= F
    img = np.where(inside[:, :, None], img, fr)
    img[(dl >= F - 4 * K) & (dl < F)] = (70, 128, 168)
    img[(dl >= F) & (dl < F + 2 * K)] = (8, 8, 10)
    img[(dl >= 13 * K) & (dl < 14.5 * K)] = (18, 20, 30)
    img[dl < 4 * K] = (14, 12, 16)
    img = cv2.resize(np.clip(img, 0, 255), (W, H), interpolation=cv2.INTER_AREA).astype(np.uint8)
    cv2.imwrite(OUT, img, [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(OUT, os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()
