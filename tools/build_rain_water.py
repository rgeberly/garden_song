"""Where rain falls on the water in the fishing pictures (js/28-water.js, rainOnPond): python tools/build_rain_water.py [--check FILE]
   writes assets/scenes/rain_<picture>.webp, half its size: see-through but where there's open water. Traced here (WATER: outlines of
   water, less NOT: posts, rocks, the tackle box, the sailing boat), in each picture's own px. Trace again if one's repainted."""
import os, sys, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = os.path.join(ROOT, 'assets', 'scenes')
el = lambda x, y, a, b: cv2.ellipse2Poly((x, y), (a, b), 0, 0, 360, 10).tolist()
POND = [(327, 893), (370, 853), (441, 825), (560, 806), (683, 782), (868, 740), (1053, 720), (1294, 728), (1408, 740), (1494, 775), (1607, 804), (1593, 839), (1735, 860), (1750, 889), (1920, 903), (1920, 1081), (790, 1081), (654, 1018), (560, 945), (427, 962), (391, 910)]
PNOT = [el(1472, 832, 52, 20), el(1526, 968, 76, 30), el(1661, 996, 48, 17)]
WATER = {'fishing_gulf_wide': [(0, 434), (1920, 434), (1920, 1026), (0, 1026)], 'fishing_gulf': [(0, 722), (1080, 722), (1080, 1252), (1022, 1158), (0, 1158)],
         'fishing_bay_wide': [(0, 542), (244, 521), (350, 510), (664, 497), (750, 462), (1270, 466), (1270, 490), (1117, 494), (925, 508), (873, 541), (977, 580), (1222, 602), (1484, 612), (1710, 638), (1920, 676), (1920, 1046), (0, 1046)]}
NOT = {'fishing_gulf_wide': [[(1195, 376), (1250, 376), (1250, 474), (1195, 474)], [(1318, 1081), (1334, 1000), (1390, 985), (1470, 985), (1515, 1050), (1515, 1081)]],
       'fishing_gulf': [[(696, 676), (744, 676), (744, 742), (696, 742)]],
       'fishing_bay_wide': [[(551, 762), (595, 756), (640, 762), (646, 1051), (558, 1051)], [(1417, 742), (1470, 736), (1522, 742), (1512, 1051), (1420, 1051)]]}
WOOD = ('fishing_gulf_wide', 'fishing_gulf')                 # (the posts, rods and rack there: brown or black against blue)
TALL = {'fishing_bay': 'fishing_bay_wide', 'fishing_pond': 'fishing_pond_wide'}    # (tall pieces of the wide ones)
def mask(k, im=None):
    if k == 'fishing_pond_wide': P, N, shape = POND, PNOT, (1081, 1920)
    else: P, N, shape = WATER[k], NOT[k], im.shape[:2]
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.array(P, np.int32)], 255)
    for q in N: cv2.fillPoly(m, [np.array(q, np.int32)], 0)
    if k in WOOD:
        h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); w = ((h[..., 0] < 32) & (h[..., 1] > 45) | (h[..., 2] < 62)).astype(np.uint8)
        w = cv2.morphologyEx(w, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); m[cv2.dilate(w, np.ones((3, 3), np.uint8)) > 0] = 0
    return m
def crop_of(tall, wide):
    """where the tall picture sits in the wide one: (x0, scale)"""
    k = tall.shape[0] / wide.shape[0]; w = cv2.resize(wide, None, fx=k, fy=k); a = cv2.resize(w, None, fx=.25, fy=.25); t = cv2.resize(tall, None, fx=.25, fy=.25)
    r = cv2.matchTemplate(a, t, cv2.TM_CCOEFF_NORMED); _, v, _, at = cv2.minMaxLoc(r); return at[0] * 4, k, v
if __name__ == '__main__':
    rd = lambda n: cv2.imread(os.path.join(S, n + '.jpg')); out = {}
    for k in WATER: out[k] = mask(k, rd(k))
    out['fishing_pond_wide'] = mask('fishing_pond_wide')
    for t, w in TALL.items():
        A = rd('fishing_bay' if t == 'fishing_bay' else 'fishing_spring'); B = rd('fishing_bay_wide' if t == 'fishing_bay' else 'fishing_spring_wide')
        x, k, v = crop_of(A, B); print(t, 'is at', x, round(k, 3), 'match', round(v, 3)); m = cv2.resize(out[w], None, fx=k, fy=k); out[t] = m[:A.shape[0], x:x + A.shape[1]]
    for k, m in out.items():
        m = cv2.GaussianBlur(cv2.resize(m, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA), (0, 0), .8); q = np.dstack([m * 0 + 255] * 3 + [m]); p = os.path.join(S, 'rain_' + k + '.webp'); cv2.imwrite(p, q, [cv2.IMWRITE_WEBP_QUALITY, 80]); print(k, m.shape, os.path.getsize(p))
    if '--check' in sys.argv:
        R = []
        for n in ('fishing_gulf_wide', 'fishing_bay_wide', 'fishing_spring_wide', 'fishing_winter_wide', 'fishing_gulf', 'fishing_bay', 'fishing_spring', 'fishing_fall'):
            i = rd(n); m = out[n if n in out else 'fishing_pond' + ('_wide' if 'wide' in n else '')]; m = cv2.resize(m, (i.shape[1], i.shape[0])); i[m > 128] = (i[m > 128] * .55 + np.array([255, 0, 255]) * .45).astype(np.uint8); R.append(cv2.resize(i, (640, 360) if 'wide' in n else (320, 427)))
        cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([np.hstack(R[:2]), np.hstack(R[2:4]), np.hstack(R[4:])]))
