"""The conductor's and the mailman's faces for the talk box (js/111-way-to-sweetbay.js), cut out of their stills (the art folder's cutscenes/the way to
sweetbay/big/). Each is traced loosely (what's certainly not him is outside the line, what surely is inside the second) and GrabCut does the rest.
python tools/build_way_faces.py [--check FILE]"""
import cv2, sys
import numpy as np
W = 'C:/kaitlyns-garden-song-art/cutscenes/the way to sweetbay/big/'
def cut(f, box, outer, inner, name):
    i = cv2.imread(W + f); x0, y0, x1, y1 = box; c = cv2.resize(i[y0:y1, x0:x1], (560, int(560 * (y1 - y0) / (x1 - x0))), interpolation=cv2.INTER_AREA); H, w = c.shape[:2]; m = np.full((H, w), cv2.GC_BGD, np.uint8)
    P = lambda p: np.int32(np.float32(p) * [w, H]); cv2.fillPoly(m, [P(outer)], cv2.GC_PR_FGD); cv2.fillPoly(m, [P(inner)], cv2.GC_FGD)
    cv2.grabCut(c, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK); a = ((m == 1) | (m == 3)).astype(np.uint8)
    n, l, s, _ = cv2.connectedComponentsWithStats(a); a = (l == 1 + np.argmax(s[1:, 4])).astype(np.uint8); a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5)))
    C, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); a[:] = 0; cv2.drawContours(a, C, -1, 1, -1)                     # (no holes: a gold button's)
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((2, 2))) * 255, (0, 0), 1.0); o = cv2.resize(np.dstack([c, a]), (int(468 * w / H), 468), interpolation=cv2.INTER_AREA); cv2.imwrite('assets/sprites/portrait_%s.webp' % name, o, [cv2.IMWRITE_WEBP_QUALITY, 92])
    k = o[..., 3:] / 255.; return (o[..., :3] * k + (1 - k) * (110, 70, 50)).astype('uint8')
L = [cut('4b with the conductor.png', (1420, 0, 2048, 700), [(.2, 0), (.88, 0), (.98, .08), (.98, .2), (.9, .32), (.92, .42), (.86, .5), (1, .56), (1, 1), (0, 1), (0, .68), (.33, .56), (.25, .5), (.23, .33), (.2, .2)], [(.3, .05), (.85, .05), (.8, .28), (.75, .35), (.72, .55), (.95, .62), (.95, .98), (.05, .98), (.08, .74), (.4, .62), (.4, .45), (.33, .3)], 'conductor'),
     cut('5a the mailman.png', (560, 20, 1360, 820), [(.36, .07), (.62, .07), (.77, .16), (.82, .27), (.82, .38), (.74, .48), (.72, .6), (.64, .67), (.74, .71), (.82, .84), (.88, 1), (0, 1), (0, .66), (.15, .6), (.24, .52), (.22, .4), (.22, .1)], [(.36, .13), (.6, .13), (.74, .25), (.7, .45), (.63, .6), (.52, .72), (.7, .78), (.8, .98), (.03, .98), (.04, .74), (.24, .66), (.3, .5), (.3, .3)], 'mailman')]
if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack(L))
