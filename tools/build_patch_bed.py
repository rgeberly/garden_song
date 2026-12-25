"""Pick of the Patch's bed (js/97-festivals.js): the garden's own tilled bed, from its autumn painting, straightened to face the viewer, one
for a wide screen and one for a tall one, and a square of its soil for the nine mounds. Writes assets/sprites/patch_bed.webp and
js/data/patchbed.js (PATCH_BED: [x, y, w, h] each). Run it again if the garden's autumn painting changes.  python tools/build_patch_bed.py [--check FILE]"""
import cv2, json, sys, numpy as np
P = cv2.imread('assets/places/garden_fall.webp'); K = P.shape[0] / 1100.; C = np.float32([(153, 496), (438, 496), (436, 743), (92, 743)]) * K      # its corners, outside the wood
W = 800; out = {}; S = np.zeros((900, W + 270, 4), 'u1'); y = 0
for n, top, h in (('wide', 0.742, 420), ('tall', 0.815, 470)):
    a = W * (1 - top) / 2; q = np.float32([(a, 0), (W - a, 0), (W, h), (0, h)]); M = cv2.getPerspectiveTransform(C, q)
    big = cv2.warpPerspective(P, np.diag([2., 2., 1.]) @ M, (W * 2, h * 2), flags=cv2.INTER_CUBIC); im = cv2.resize(big, (W, h), interpolation=cv2.INTER_AREA)
    m = np.zeros((h * 4, W * 4), 'u1'); cv2.fillPoly(m, [np.int32(q * 4)], 255); m = cv2.resize(m, (W, h), interpolation=cv2.INTER_AREA)
    r = np.clip((np.arange(W) / W - 0.84) / 0.05, 0, 1)[None, :, None]; im = (im * (1 - r) + im[:, ::-1] * r).astype('u1')      # (its right side as its left: a path came in there)
    # what's grass beside the wood, by its colour near the edge, is no part of it
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); grass = ((hsv[..., 0] > 19) & (hsv[..., 0] < 50) & (hsv[..., 1] > 70) & (hsv[..., 2] > 120)).astype('u1'); d = cv2.distanceTransform((m > 127).astype('u1'), cv2.DIST_L2, 5); rim = d < 44
    g = cv2.morphologyEx(grass * rim.astype('u1'), cv2.MORPH_CLOSE, np.ones((5, 5), 'u1')); g = cv2.GaussianBlur(cv2.dilate(g, np.ones((3, 3), 'u1')) * 255, (3, 3), 0); m = np.minimum(m, 255 - g)
    gx = np.arange(W); e = 0.052 * h + 2.5 * np.sin(gx / 9.) + 1.5 * np.sin(gx / 4.1 + 1); gap = (gx > W * (0.385 if n == 'tall' else 0.397)) & (gx < W * (0.624 if n == 'tall' else 0.612)); m[(np.arange(h)[:, None] < e[None]) & gap[None]] = 0      # (and the path at the top)
    n2, lab, st, _ = cv2.connectedComponentsWithStats((m > 60).astype('u1')); m[lab != 1 + st[1:, 4].argmax()] = 0
    S[y:y + h, :W] = np.dstack([im, m]); out[n] = [0, y, W, h]; y += h + 6
t = cv2.resize(P[int(570 * K):int(660 * K), int(190 * K):int(280 * K)], (128, 128), interpolation=cv2.INTER_AREA); t = np.vstack([np.hstack([t, t[:, ::-1]]), np.hstack([t[::-1], t[::-1, ::-1]])])      # (mirrored, so it repeats without a seam)
S[0:256, W + 8:W + 264] = np.dstack([t, np.full((256, 256), 255, 'u1')]); out['soil'] = [W + 8, 0, 256, 256]; S = S[:y]
cv2.imwrite('assets/sprites/patch_bed.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 90]); open('js/data/patchbed.js', 'w', encoding='utf8', newline='\n').write("/* made by tools/build_patch_bed.py: Pick of the Patch's bed, from the garden's painting: [x, y, w, h] */\nconst PATCH_BED=" + json.dumps(out, separators=(',', ':')) + ";\n"); print(S.shape)
if '--check' in sys.argv: a = S[..., 3:] / 255.; cv2.imwrite(sys.argv[-1], (S[..., :3] * a + np.array((90, 200, 220)) * (1 - a)).astype('u1'))
