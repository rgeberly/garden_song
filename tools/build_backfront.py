"""What stands at the very front of a battle backdrop, drawn over everyone (Dec 31, 2026, the user's: the mossy log and its twig at the bottom
right of the Deep Forest's and the Deeper Forest's). Only its shape is kept, assets/scenes/front_<picture>.webp, and where it is in the picture,
js/data/backfront.js (BACKFRONT: x, y, width, height as shares of it): the game cuts it out of the backdrop as it's drawn, so its light and blur
are the same (js/122-back-layers.js's blFront). Traced here on the wide pictures, 1920 across, and on spring's tall ones, 864 across; the other
seasons' tall ones are pieces of the wide (build_art.py's WIDE_CROP). Run it again after a backdrop's painting changes:
    python tools/build_backfront.py [--check FILE]"""
import json, sys
import cv2
import numpy as np
import livewire as LW

S = 'assets/scenes/'
at = lambda k, x0, y0, P: [(x0 + x / k, y0 + y / k) for x, y in P]
# (each on its own close-up: how much bigger, and its corner)
SPRING = at(3.2, 1230, 750, [(25, 1052), (35, 985), (8, 935), (60, 885), (35, 825), (100, 790), (250, 740), (372, 700), (375, 685), (425, 662), (440, 640), (500, 600), (600, 545), (700, 520), (780, 485), (830, 490), (880, 435), (905, 390), (908, 322), (928, 318), (945, 335), (990, 300), (1000, 250), (1006, 165), (1018, 235), (1050, 210), (1105, 165), (1128, 117), (1138, 122), (1130, 160), (1180, 155), (1240, 110), (1290, 55), (1318, 48),
    (1290, 85), (1215, 150), (1240, 155), (1280, 190), (1350, 190), (1385, 185), (1400, 145), (1440, 90), (1470, 75), (1445, 105), (1422, 140), (1400, 190), (1378, 212), (1350, 300), (1375, 322), (1420, 300), (1520, 260), (1570, 250), (1590, 280), (1605, 355), (1670, 345), (1700, 380), (1705, 430), (1640, 470), (1640, 500), (1700, 515), (1700, 560), (1600, 620), (1400, 700), (1220, 750), (1120, 795), (1000, 830), (890, 880), (770, 900), (735, 980), (690, 1052)])
S_GAP = at(3.2, 1230, 750, [(1345, 212), (1290, 206), (1230, 175), (1130, 195), (1070, 240), (1040, 300), (1000, 355), (965, 400), (950, 460), (1060, 410), (1140, 350), (1220, 315), (1238, 330), (1240, 375), (1290, 365), (1330, 330), (1350, 280)])
SNOW = at(3.2, 1230, 750, [(55, 1058), (70, 1010), (42, 975), (100, 940), (68, 885), (130, 850), (410, 760), (415, 740), (490, 695), (580, 655), (620, 615), (740, 590), (810, 550), (885, 540), (945, 460), (970, 410), (978, 355), (995, 355), (1015, 375), (1060, 345), (1072, 290), (1082, 200), (1098, 272), (1170, 220), (1205, 150), (1214, 152), (1208, 192), (1255, 188), (1310, 155), (1365, 95), (1400, 83), (1380, 110), (1315, 180), (1340, 195), (1380, 235), (1455, 228), (1485, 195),
    (1510, 145), (1575, 68), (1582, 75), (1535, 162), (1590, 155), (1660, 128), (1695, 128), (1600, 165), (1525, 178), (1495, 215), (1482, 248), (1540, 265), (1595, 248), (1640, 240), (1658, 256), (1600, 256), (1560, 270), (1470, 258), (1440, 350), (1470, 360), (1560, 320), (1640, 290), (1670, 300), (1695, 350), (1700, 400), (1772, 388), (1790, 400), (1800, 440), (1790, 475), (1745, 510), (1740, 545), (1800, 560), (1805, 590), (1775, 650), (1700, 690), (1560, 745), (1400, 810), (1290, 850),
    (1210, 870), (1180, 890), (1100, 940), (1040, 975), (940, 985), (860, 1020), (800, 1058)])
W_GAP = at(3.2, 1230, 750, [(1440, 258), (1380, 250), (1310, 215), (1210, 235), (1150, 275), (1115, 340), (1060, 405), (1030, 460), (1025, 505), (1130, 445), (1230, 395), (1310, 355), (1325, 370), (1330, 415), (1390, 400), (1430, 350)])
DEEP = at(3.4, 1190, 750, [(40, 1119), (20, 980), (75, 935), (50, 880), (90, 845), (250, 790), (400, 740), (415, 720), (460, 685), (560, 660), (660, 635), (740, 590), (790, 560), (850, 555), (900, 505), (945, 440), (958, 375), (960, 345), (985, 355), (1010, 355), (1045, 310), (1055, 270), (1052, 190), (1065, 185), (1075, 265), (1130, 220), (1170, 170), (1188, 138), (1197, 145), (1190, 180), (1245, 178), (1310, 125), (1370, 65), (1388, 68), (1340, 130), (1285, 178), (1320, 190), (1370, 212),
    (1450, 205), (1530, 190), (1572, 165), (1530, 212), (1420, 232), (1350, 228), (1300, 205), (1220, 205), (1150, 250), (1100, 310), (1060, 370), (1025, 420), (1010, 480), (1060, 470), (1130, 430), (1200, 385), (1270, 345), (1303, 340), (1305, 385), (1340, 400), (1380, 395), (1405, 420), (1410, 470), (1430, 485), (1480, 470), (1550, 430), (1600, 420), (1614, 440), (1595, 490), (1550, 540), (1555, 580), (1620, 590), (1620, 630), (1580, 690), (1450, 715), (1320, 750), (1205, 785), (1190, 838),
    (1090, 860), (1000, 905), (980, 930), (900, 935), (830, 965), (770, 1040), (740, 1119)])
TALL = at(5.2, 560, 835, [(75, 1165), (85, 1110), (75, 1060), (70, 1010), (58, 985), (75, 965), (118, 945), (88, 882), (130, 850), (350, 775), (470, 720), (530, 690), (620, 670), (740, 615), (810, 600), (870, 545), (890, 538), (905, 550), (945, 540), (1000, 480), (1040, 400), (1055, 370), (1056, 310), (1095, 325), (1150, 290), (1162, 240), (1160, 140), (1172, 140), (1185, 222), (1255, 165), (1290, 120), (1306, 88), (1318, 92), (1312, 135), (1375, 130), (1430, 75), (1490, 20), (1497, 30), (1440, 95),
    (1410, 132), (1445, 138), (1490, 165), (1586, 160), (1586, 205), (1480, 190), (1420, 160), (1350, 158), (1280, 190), (1215, 250), (1195, 310), (1140, 370), (1110, 430), (1115, 475), (1180, 440), (1300, 375), (1400, 318), (1416, 300), (1430, 365), (1490, 375), (1530, 380), (1538, 440), (1586, 460), (1586, 725), (1480, 750), (1400, 790), (1330, 825), (1290, 845), (1150, 920), (1100, 945), (1000, 990), (900, 1030), (850, 1080), (825, 1165), (800, 1180), (785, 1100), (700, 1125), (560, 1200), (420, 1290), (375, 1300), (300, 1310),
    (230, 1310), (195, 1290), (150, 1200)])
WIDE = {'forest_spring': (SPRING, [S_GAP]), 'forest_summer': (SNOW, [W_GAP]), 'forest_fall': (SNOW, [W_GAP]), 'forest_winter': (SNOW, [W_GAP]), **{'deepwoods_' + s: (DEEP, []) for s in ('spring', 'summer', 'fall', 'winter')}}


def cut(f, out, gaps, reach=3):
    a = cv2.imread(S + f); m = np.zeros(a.shape[:2], np.uint8); ok = lambda P: [(min(max(x, 0), a.shape[1] - 1), min(max(y, 0), a.shape[0] - 1)) for x, y in P]
    V = cv2.GaussianBlur(LW.grey(a), (0, 0), .8)
    def line(P):
        P = [LW.settle(V, p, 2) for p in ok(P)]; return np.int32(LW.trace(a, P, reach, V))
    cv2.fillPoly(m, [line(out)], 1); k = np.ones((3, 3), np.uint8); d = (LW.grey(a) < 60).astype(np.uint8); m |= cv2.dilate(m, k) & d
    for g in gaps: h = np.zeros_like(m); cv2.fillPoly(h, [line(g)], 1); m &= 1 - cv2.erode(h, k)
    return a, m


if __name__ == '__main__':
    D, T = {}, []
    def keep(n, a, m):
        y, x = np.nonzero(m)
        if len(y) < 200: return
        H, W = m.shape; x0, y0, x1, y1 = max(0, x.min() - 2), max(0, y.min() - 2), min(W, x.max() + 3), min(H, y.max() + 3); s = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .7)[y0:y1, x0:x1]
        cv2.imwrite(S + 'front_' + n + '.webp', np.dstack([np.zeros(s.shape + (3,), np.uint8), np.uint8(s * 255)]), [cv2.IMWRITE_WEBP_QUALITY, 101]); D[n] = [round(float(v), 5) for v in (x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H)]
        c = a[y0:y1, x0:x1] * s[..., None] + np.array((200, 60, 255)) * (1 - s[..., None]); T.append(cv2.resize(c.astype(np.uint8), (840, 560) if (x1 - x0) > 250 else (420, 280)))
    for k, (o, g) in WIDE.items():
        a, m = cut('backdrop_%s_wide.jpg' % k, o, g); keep('backdrop_%s_wide' % k, a, m)
        t = cv2.imread(S + 'backdrop_%s.jpg' % k)
        if k.endswith('spring'): t, m = cut('backdrop_%s.jpg' % k, TALL, [])
        else:
            z = t.shape[0] / m.shape[0]; w = t.shape[1]; M = cv2.resize(m, None, fx=z, fy=z, interpolation=cv2.INTER_NEAREST); A = cv2.resize(a, M.shape[::-1]).astype(int); g3 = lambda q: q[::8, ::8].astype(np.float32)      # (where in the wide one it's from: the best match)
            off = min(range(0, M.shape[1] - w + 1), key=lambda i: abs(A[::16, i:i + w:16] - t[::16, ::16][:A[::16].shape[0]]).mean()); m = np.pad(M, ((0, max(0, t.shape[0] - M.shape[0])), (0, 0)))[:t.shape[0], off:off + w]; print(k, 'tall from', off)
        keep('backdrop_' + k, t, m)
    open('js/data/backfront.js', 'w', encoding='utf8', newline='\n').write('/* what stands at the front of a battle backdrop, over everyone (made by tools/build_backfront.py): where it is in the picture */\nconst BACKFRONT=' + json.dumps(D) + ';\n')
    if '--check' in sys.argv:
        h = max(t.shape[0] for t in T); B = [t for t in T if t.shape[1] == 840]; C = [t for t in T if t.shape[1] < 840]
        rows = [np.hstack((B[i:i + 2] + [np.zeros_like(B[0])])[:2]) for i in range(0, len(B), 2)] + ([np.hstack((C + [np.zeros_like(C[0])] * 4)[:4])] if C else []); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack(rows))
