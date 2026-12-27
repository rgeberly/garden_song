"""What's behind the roof of Bayside Park's shelter (Dec 26, 2026; the user: the roof fades when she's under it). The painting has the roof in it as well as the
prop, so the prop fading alone showed the same roof underneath: this fills the roof's shape with the bay's own water, taken from just above it, for each season.

    python tools/build_park_roof.py [--check FILE]     (rerun if the park's painting changes, after season_tint.py)

Writes assets/sprites/park_open_<season>.webp (the roof's box, see-through but where the roof was); js/107-bayside.js draws it (PARK_ROOF.box)."""
import os, sys
import cv2, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = 4032                                                                                     # the painting's own px, as in bayside_map.py
ROOF = [(207, 948), (268, 878), (366, 762), (438, 740), (497, 720), (560, 735), (773, 785), (767, 815), (739, 847), (703, 895), (655, 978), (639, 978), (222, 971), (222, 954)]
POST = [(706, 890), (738, 850), (746, 862), (746, 1000), (706, 1000)]                        # the far post, which stays
BOX = (190, 700, 600, 296)                                                                   # x, y, w, h
FROM = (-203, -270)                                                                            # where the water's taken from: this far off

def patch(f):
    im = cv2.imread(f); k = im.shape[1] / W; x, y, w, h = [round(v * k) for v in BOX]; m = np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round(np.float32(ROOF) * k).astype(np.int32)], 255); m = cv2.dilate(m, np.ones((5, 5), np.uint8)); cv2.fillPoly(m, [np.round(np.float32(POST) * k).astype(np.int32)], 0)
    dx, dy = [round(v * k) for v in FROM]; src = np.roll(im, (-dy, -dx), (0, 1)); rim = cv2.dilate(m, np.ones((11, 11), np.uint8)) & ~cv2.dilate(m, np.ones((3, 3), np.uint8))
    # the water's own light carried over: as light there, on the whole, as the water round the roof is, going smoothly from one side to the other
    ys, xs = np.nonzero(rim[:round(960 * k)]); d = (im[ys, xs].astype(np.float32) - src[ys, xs]); ok = np.abs(d).max(1) < 60; A = np.c_[xs[ok], ys[ok], np.ones(ok.sum())]
    c = np.linalg.lstsq(A, d[ok], rcond=None)[0]; Y, X = np.mgrid[:im.shape[0], :im.shape[1]]; add = X[..., None] * c[0] + Y[..., None] * c[1] + c[2]
    out = np.clip(src + add, 0, 255).astype(np.uint8); a = cv2.GaussianBlur(m, (5, 5), 0)
    return np.dstack([out, a])[y:y + h, x:x + w], im[y:y + h, x:x + w]

if __name__ == '__main__':
    L = []
    for s in ('spring', 'summer', 'fall', 'winter'):
        p, was = patch(os.path.join(R, 'assets/places/bayside%s.jpg' % ('' if s == 'spring' else '_' + s))); cv2.imwrite(os.path.join(R, 'assets/sprites/park_open_%s.webp' % s), p, [cv2.IMWRITE_WEBP_QUALITY, 88])
        a = p[..., 3:] / 255.; L.append((was * (1 - a) + p[..., :3] * a).astype(np.uint8))
    if '--check' in sys.argv: cv2.imwrite(sys.argv[-1], np.vstack([np.hstack(L[:2]), np.hstack(L[2:])]))
