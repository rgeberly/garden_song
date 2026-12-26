"""The Crawl with only its back wall turned round (Dec 25, 2026, the user's: the hole up to the garden on the east, and the brambles on the
east way out too, as first painted): python tools/turn_crawl.py <the painting as it came> <out.png> [--check FILE]
The painting's two ends are nearly mirror pictures of each other, so its wall, with the floor under it as far as the second puddle, is laid
in the other way round, joined along the line where the two differ least (a graph cut between the two outlines below, px of a 1700 wide copy)
and blended over a few px. Everything traced in well_map.py stands in the ends and at the front, which are as they were. About 15 s."""
import sys, cv2, numpy as np
MOST = [(235, 0), (1465, 0), (1465, 540), (1505, 560), (1505, 660), (1450, 690), (1450, 722), (1395, 775), (1335, 790), (1005, 790), (1000, 806), (700, 806), (695, 790), (365, 790), (305, 775), (250, 722), (250, 690), (195, 660), (195, 560), (235, 540)]
LEAST = [(345, 0), (1355, 0), (1355, 150), (1412, 170), (1412, 450), (1385, 560), (1452, 566), (1452, 648), (1390, 660), (1385, 722), (1330, 750), (370, 750), (315, 722), (310, 660), (248, 648), (248, 566), (315, 560), (290, 450), (290, 170), (345, 150)]
def main():
    a = cv2.imread(sys.argv[1]); H, W = a.shape[:2]; f = cv2.flip(a, 1); w = 1008; h = round(H * w / W); k = w / 1700
    s = [cv2.resize(i, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) for i in (f, a)]
    poly = lambda P: cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(np.round(np.float32(P) * k))], 255)
    most, least = poly(MOST), poly(LEAST); m = cv2.detail_GraphCutSeamFinder('COST_COLOR_GRAD').find([cv2.UMat(i) for i in s], [(0, 0), (0, 0)], [cv2.UMat(most), cv2.UMat(255 - least)])
    m = (m[0].get() if hasattr(m[0], 'get') else m[0]) > 0; m = m | (least > 0); print('wall', round(m.mean(), 3), 'of the picture; most', round((most > 0).mean(), 3), 'least', round((least > 0).mean(), 3))
    M = cv2.resize(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2), (W, H), interpolation=cv2.INTER_CUBIC); M = np.clip((M - 0.5) * 2.2 + 0.5, 0, 1)
    # in bands: broad light blended broadly, lines sharply
    F, A = f.astype(np.float32), a.astype(np.float32); out = np.zeros_like(F); g = M
    for sig in (3, 12, 40):
        lo = [cv2.GaussianBlur(i, (0, 0), sig) for i in (F, A)]; out += (F - lo[0]) * g[..., None] + (A - lo[1]) * (1 - g[..., None]); F, A = lo; g = cv2.GaussianBlur(M, (0, 0), sig)
    out += F * g[..., None] + A * (1 - g[..., None]); out = np.clip(out, 0, 255).astype(np.uint8); cv2.imwrite(sys.argv[2], out); cv2.imwrite(sys.argv[2].replace('.png', '_wall.png'), (M * 255).astype(np.uint8))
    if '--check' in sys.argv:
        c = cv2.resize(out, (1700, round(H * 1700 / W)), interpolation=cv2.INTER_AREA); c2 = c.copy(); e = cv2.morphologyEx((cv2.resize(M, (1700, c.shape[0])) > 0.5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0; c2[e] = (255, 0, 255); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([c, c2]))
main()
