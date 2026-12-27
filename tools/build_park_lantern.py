"""Cap'n's lantern on the bench at Bayside Park (js/108-park-dates.js): cut from the painting of the evening (the art folder's `scenes story/evening with capn (first).png`)
into assets/sprites/park_lantern.webp; and the paintings of his evening and Doc's, assets/scenes/evening_capn.jpg and evening_doc.jpg.
    python tools/build_park_lantern.py"""
import cv2, numpy as np
S = 'C:/kaitlyns-garden-song-art/scenes story/evening with '        # (the lantern was traced on the first painting; its dock had a corner missing, so another is shown: the user, Dec 26)
im = cv2.imread(S + 'capn (first).png'); K, AT = 3, (80, 960)        # traced on a piece of it 3 times as big
OUT = [(158, 335), (154, 300), (162, 200), (184, 163), (280, 120), (372, 149), (412, 190), (419, 250), (417, 350), (484, 405), (482, 427), (463, 433), (468, 640), (461, 800), (471, 868), (486, 905), (472, 934), (88, 934), (79, 905), (99, 850), (107, 800), (96, 645), (107, 435), (82, 423), (95, 401), (160, 349)]
HOLE = [(177, 326), (176, 210), (195, 181), (282, 144), (365, 169), (395, 201), (399, 331), (373, 320), (373, 280), (389, 258), (330, 224), (282, 206), (240, 224), (178, 262), (204, 286), (202, 320)]
c = im[AT[1]:AT[1] + 350, AT[0]:AT[0] + 190]; m = np.zeros((c.shape[0] * K, c.shape[1] * K), np.uint8)
cv2.fillPoly(m, [np.int32(OUT)], 255, cv2.LINE_AA); cv2.fillPoly(m, [np.int32(HOLE)], 0, cv2.LINE_AA); m = cv2.resize(m, (c.shape[1], c.shape[0]), interpolation=cv2.INTER_AREA)
ys, xs = np.nonzero(m > 8); b = np.dstack([c, m])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h = 120; a = b[..., 3:].astype(np.float32) / 255
p = cv2.resize(b[..., :3] * a, (round(b.shape[1] * h / b.shape[0]), h), interpolation=cv2.INTER_AREA); q = cv2.resize(a[..., 0], (p.shape[1], h), interpolation=cv2.INTER_AREA)
cv2.imwrite('assets/sprites/park_lantern.webp', np.dstack([np.clip(p / np.maximum(q, 1e-3)[..., None], 0, 255), q * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 101])
# Cap'n's is the user's own, painted over by hand (Dec 27): 'evening with capn manual.png'; never write over it
for k, f in (('capn', 'capn manual'), ('doc', 'doc')): cv2.imwrite('assets/scenes/evening_%s.jpg' % k, cv2.resize(cv2.imread(S + f + '.png'), (1600, 1600), interpolation=cv2.INTER_AREA), [1, 88])
print(p.shape)
