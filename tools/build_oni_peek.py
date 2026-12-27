"""The Onighee's head, to lean out from behind a root in its nest (nestMeet, js/94-roots.js): python tools/build_oni_peek.py [--check FILE]
Cut from its stance's first frame (the art folder's enemies/onighee/), turned to face right, dimmed as it's in the roots' shadow.
Writes assets/sprites/oni_peek.webp; its eyes, for their light, are EYES in js/94-roots.js's PEEK (px of the picture)."""
import sys
import cv2
import numpy as np
s = cv2.imread('C:/kaitlyns-garden-song-art/enemies/onighee/onighee-stance-spritesheet.png', -1)[132:332, 200:292]
P = np.array([(200, 132), (258, 132), (268, 156), (272, 172), (269, 186), (267, 205), (270, 226), (262, 236), (258, 262), (256, 290), (246, 300), (244, 332), (200, 332)]) - (200, 132)
m = np.zeros(s.shape[:2], np.float32); cv2.fillPoly(m, [P.astype(np.int32)], 1, cv2.LINE_AA); m = cv2.GaussianBlur(m, (0, 0), 1.2)
o = s.astype(np.float32); o[..., :3] = o[..., :3] * np.array([1.12, 1.04, 1.06]) + np.array([8, 6, 7]); o[..., 3] *= m
# (a thread of light down its hair's edge, or it's lost in the dark behind it)
I = (o[..., 3] / 255.).astype(np.float32); rim = np.clip(I - cv2.GaussianBlur(I, (0, 0), 1.6), 0, 1)[..., None] * 1.1; o[..., :3] = o[..., :3] * (1 - rim) + np.array([142, 128, 132]) * rim
o = cv2.flip(np.clip(o, 0, 255).astype(np.uint8), 1); o[o[..., 3] == 0] = 0
cv2.imwrite('assets/sprites/oni_peek.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 101]); print(o.shape)
b = o[..., :3].max(2); n, lab, st, c = cv2.connectedComponentsWithStats(((b > 150) & (o[..., 3] > 200) & (np.arange(o.shape[0])[:, None] < 80)).astype(np.uint8)); print('eyes', [(c[i].round(1).tolist(), int(st[i, 4])) for i in range(1, n) if st[i, 4] > 6])
if '--check' in sys.argv: a = o[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], cv2.resize((o[..., :3] * a + (1 - a) * (120, 160, 120)).astype(np.uint8), None, fx=4, fy=4))
