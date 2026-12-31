"""The villagers' windows after dark (Dec 31, 2026): python tools/build_home_nights.py [--check FILE]
As build_cabin_night.py does for Gerald's: the bright glass in each room's windows (WIN: loosely round it, px of the painting shown 1400 across), with the
night painted on it. All of them go on one sheet, assets/sprites/home_night_panes.webp, and where each belongs in js/data/homenights.js (HOME_PANES, room px:
600 across), laid on as evening comes (js/146-homes.js). Run it again if a room's painting changes."""
import json, os, sys
import cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WIN = {
    'chasonup': [[(192, 600), (244, 528), (256, 620), (214, 762)], [(1164, 526), (1222, 610), (1186, 772), (1146, 690)]],
    'capnup': [[(262, 590), (260, 618), (255, 641), (247, 657), (238, 662), (229, 657), (221, 641), (216, 618), (214, 590), (216, 562), (221, 539), (229, 523), (238, 518), (247, 523), (255, 539), (260, 562)]],
    'philup': [[(1164, 526), (1222, 610), (1186, 772), (1146, 690)]],
    'shack': [[(168, 660), (212, 548), (250, 640), (204, 790)]],
    'gingerhome': [[(197, 478), (207, 560), (203, 640), (160, 720), (150, 690), (146, 600), (160, 545)], [(957, 270), (1001, 270), (1005, 308), (1011, 332), (1009, 374), (933, 374), (935, 346), (949, 306)], [(1236, 592), (1264, 645), (1258, 760), (1243, 806), (1208, 720), (1222, 650)]],
    'dochome': [[(1254, 589), (1298, 668), (1262, 821), (1230, 736), (1242, 654)]],
    'kenhome': [[(1213, 456), (1254, 553), (1222, 722), (1180, 622), (1194, 533)]],
    'kenup': [[(1160, 555), (1190, 602), (1167, 721), (1140, 667), (1149, 604)]],
    'lilhome': [[(244, 434), (273, 590), (243, 658), (231, 650), (219, 565), (209, 500), (222, 472)]],
    'philhome': [[(202, 472), (216, 604), (169, 702), (157, 645), (161, 554)], [(1260, 575), (1306, 664), (1267, 821), (1239, 743), (1246, 650)]],
    'oldpaper': [[(194, 501), (226, 631), (161, 714), (129, 631), (143, 566)], [(1254, 577), (1291, 645), (1265, 772), (1227, 697), (1235, 630)]],
    'rubyroom': [[(273, 416), (296, 539), (270, 600), (266, 555), (261, 447)], [(730.0, 171.0), (727.7, 182.3), (721.2, 191.9), (711.5, 198.3), (700.0, 200.5), (688.5, 198.3), (678.8, 191.9), (672.3, 182.3), (670.0, 171.0), (672.3, 159.7), (678.8, 150.1), (688.5, 143.7), (700.0, 141.5), (711.5, 143.7), (721.2, 150.1), (727.7, 159.7)]]}


def main():
    cuts, looks = [], []
    for k, wins in WIN.items():
        H = cv2.imread(os.path.join(ROOT, 'assets', 'places', k + '.jpg')); h, w = H.shape[:2]; K = w / 1400; L = cv2.cvtColor(H, cv2.COLOR_BGR2LAB).astype(int); y = np.mgrid[:h, :w][0]
        for P in wins:
            P = np.int32(np.array(P) * K); P = np.int32(P.mean(0) + (P - P.mean(0)) * (1.07 if k != 'gingerhome' else 1.03)); m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [P], 1)
            g = ((m > 0) & ((L[..., 0] > 203) & (L[..., 2] - 128 < 17) | (L[..., 0] > 224) & (L[..., 2] - 128 < 32) | (L[..., 0] > 190) & (L[..., 1] < 127) & (L[..., 2] - 128 < 46))).astype(np.uint8)
            g = cv2.morphologyEx(cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(g); g = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 60])
            g = cv2.GaussianBlur(cv2.dilate(g.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.1) * m; t = np.clip((y - P[:, 1].min()) / np.ptp(P[:, 1]), 0, 1)[..., None]
            col = np.clip(np.array([92, 62, 44], np.float32) * (1 - t) + np.array([52, 38, 26], np.float32) * t + (L[..., :1] - 225) * .5, 0, 255)
            x0, y0 = P.min(0); x1, y1 = P.max(0) + 1; o = np.dstack([col, g[..., None] * 243])[y0:y1, x0:x1]; cuts.append((k, x0, y0, o, w))
            a = o[..., 3:] / 255.; c = H[y0:y1, x0:x1]; q = np.hstack([c, c * (1 - a) + o[..., :3] * a]).astype(np.uint8); looks.append(cv2.resize(q, (int(q.shape[1] * 400 / q.shape[0]), 400), interpolation=cv2.INTER_CUBIC))
    W = sum(o.shape[1] + 2 for _, _, _, o, _ in cuts); S = np.zeros((max(o.shape[0] for _, _, _, o, _ in cuts), W, 4), np.uint8); D, x = {}, 0
    for k, x0, y0, o, w in cuts:
        S[:o.shape[0], x:x + o.shape[1]] = np.clip(o, 0, 255).astype(np.uint8); z = 600 / w; D.setdefault(k, []).append([x, 0, o.shape[1], o.shape[0], round(x0 * z, 2), round(y0 * z, 2), round(o.shape[1] * z, 2), round(o.shape[0] * z, 2)]); x += o.shape[1] + 2
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'home_night_panes.webp'), S, [cv2.IMWRITE_WEBP_QUALITY, 92])
    open(os.path.join(ROOT, 'js', 'data', 'homenights.js'), 'w', encoding='utf8', newline='\n').write("/* the villagers' windows after dark, from tools/build_home_nights.py: [x, y, w, h on the sheet, then x, y, w, h in the room (600 across)] */\nconst HOME_PANES=" + json.dumps(D, separators=(',', ':')) + ";\n")
    if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack(looks))
    print(S.shape, {k: len(v) for k, v in D.items()})


if __name__ == '__main__': main()
