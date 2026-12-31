"""The picnic basket on its page (Dec 30, 2026; 136-picnic-basket.js): the art folder's menus/picnic basket.png (open and empty,
on white, AutoSprite) cut out and made small: assets/menus/picnic_basket.webp, the whole of it at the left, and beside it its front
again (everything from the near lip of the cloth down), drawn over the food in it. python tools/build_basket.py [--check FILE]"""
import sys, os, cv2, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = os.path.join(os.path.dirname(R), 'kaitlyns-garden-song-art', 'menus', 'picnic basket.png')
OUT = os.path.join(R, 'assets', 'menus', 'picnic_basket.webp'); W = 480
# the near lip's inner edge, px of the picture: what's below it is the front
LIP = [(0, 640), (48, 652), (75, 655), (118, 662), (180, 668), (300, 673), (512, 676), (720, 673), (850, 668), (905, 662), (950, 655), (975, 652), (1024, 640)]
a = cv2.imread(ART); h, w = a.shape[:2]; m = np.zeros((h + 2, w + 2), np.uint8)
for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)): cv2.floodFill(a.copy(), m, p, 0, (14,) * 3, (14,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8))
al = 255 - m[1:-1, 1:-1]; n, lab, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8)); al[lab != 1 + st[1:, 4].argmax()] = 0
al = cv2.erode(al, np.ones((3, 3)))
f = np.zeros((h, w), np.uint8); cv2.fillPoly(f, [np.int32(LIP + [(w, h), (0, h)])], 255); front = np.minimum(al, f)
def small(al):
    k = al.astype(np.float32)[..., None] / 255; s = (W / w); p = cv2.resize(a * k, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); q = cv2.resize(al.astype(np.float32), None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    return np.dstack([(p / np.maximum(q[..., None] / 255, 1e-3)).clip(0, 255), q]).astype(np.uint8)
s = np.hstack([small(al), small(front)]); cv2.imwrite(OUT, s, [cv2.IMWRITE_WEBP_QUALITY, 90]); print(s.shape, os.path.getsize(OUT) // 1024, 'KB')
if '--check' in sys.argv:
    k = s[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (s[..., :3] * k + np.array([200, 60, 255]) * (1 - k)).astype(np.uint8))
