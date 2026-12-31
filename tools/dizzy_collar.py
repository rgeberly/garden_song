"""Dizzy's red collar (Dec 29, 2026, the user's wish: gear that shows on her). Where it goes round her neck in every frame of her sheets:
KEYS has it traced on a frame or two of each (three points of the 256 px cell: one side, the middle of its bow, the other side; and after
them, where her ear and jaw hang over it, their edge, a polygon it's tucked under: Dec 29, traced again after the puppy's own collar,
which arches up seen from behind), and in the frames between it goes with her head and neck, found again in each (`points`). `layer` draws it, over her own shading and only on her.
tools/build_dizzy.py lays it out beside each of her sheets: assets/sprites/dizzy_map_collar.webp, dizzy_collar.webp."""
import cv2, numpy as np
KEYS = {
    'iso_idle_up': {0: ((110.5, 88), (130, 83.5), (149.5, 88))},
    'iso_idle_northeast': {0: ((149.5, 66), (171, 71.5), (187.5, 84))},
    'iso_idle_right': {0: ((163.1, 80.5), (168, 104), (184, 118), (166, 83), (168.5, 92), (173, 100.5), (176, 101.5), (179, 104), (183, 110), (190, 114.5), (215, 110), (215, 60), (170, 70))},
    'iso_idle_southeast': {0: ((139, 112), (140.5, 139.5), (170, 149), (135, 108), (133.5, 113), (138, 126), (143, 134.5), (147, 132), (150, 130), (156, 140), (165, 148), (175, 153), (200, 150), (200, 85), (150, 95))},
    'iso_idle_down': {0: ((106.5, 112), (130, 131), (153.5, 112), (108, 105), (113, 112), (119, 121), (124, 127), (130, 128.5), (136, 127), (141, 121), (147, 112), (152, 105), (150, 75), (110, 75))},
    'iso_idle_southwest': {0: ((118, 112), (116.5, 139.5), (87, 149), (122, 108), (123.5, 113), (119, 126), (114, 134.5), (110, 132), (107, 130), (101, 140), (92, 148), (82, 153), (57, 150), (57, 85), (107, 95))},
    'iso_idle_left': {0: ((90.5, 80.5), (85, 107), (68, 122), (88, 88), (85.5, 96), (79, 104), (78, 109), (75, 115), (66, 121), (55, 124), (30, 115), (40, 70), (80, 76))},
    'iso_idle_northwest': {0: ((109, 66), (88, 71.5), (71, 84))},
    'iso_custom_limp_up': {0: ((108.5, 80), (127.5, 75.5), (146.5, 80))},
    'iso_custom_limp_northeast': {0: ((148, 75), (167.5, 79.5), (184, 93))},
    'iso_custom_limp_right': {0: ((163.6, 74.5), (168, 101), (183, 117), (167, 82), (171, 93), (176, 101.5), (180, 103), (180, 107), (184, 112), (192, 116), (215, 118), (215, 64), (172, 72))},
    'iso_custom_limp_southeast': {0: ((138, 101), (139.5, 130.5), (168.5, 136.5), (136, 95), (132.5, 103), (137, 115), (142, 124), (146, 125), (151, 120), (153, 127), (160, 134), (168, 139), (195, 150), (195, 80), (150, 90))},
    'iso_custom_limp_down': {0: ((103, 101), (127.5, 90.5), (152, 101), (85, 106), (95, 102.5), (108, 100.5), (118, 96.5), (127.5, 95), (137, 96.5), (147, 100.5), (160, 102.5), (170, 106), (170, 130), (85, 130))},
    'iso_custom_limp_southwest': {0: ((114, 99), (112.5, 128.5), (83.5, 134.5), (116, 93), (119.5, 101), (115, 113), (110, 122), (106, 123), (101, 118), (99, 125), (92, 132), (84, 137), (57, 148), (57, 78), (102, 88))},
    'iso_custom_limp_left': {0: ((87.4, 69.5), (83, 96), (68, 112), (84, 77), (80, 88), (75, 96.5), (71, 98), (71, 102), (67, 107), (59, 111), (36, 113), (36, 59), (79, 67))},
    'iso_custom_limp_northwest': {0: ((110.5, 65), (91, 70), (74.5, 86.5))},
    'iso_custom_sad_run_up': {0: ((109, 79.5), (130, 74.5), (151, 79.5))},
    'iso_custom_sad_run_northeast': {0: ((154.5, 67), (176, 72), (197, 90))},
    'iso_custom_sad_run_right': {0: ((169.6, 83.5), (174, 109), (189, 125), (172.5, 91), (176, 101), (181, 109.5), (185, 109.5), (186, 114), (190, 120), (198, 124), (225, 125), (225, 72), (180, 80))},
    'iso_custom_sad_run_southeast': {0: ((144, 118), (144, 148), (171, 151.5), (142, 113), (138.5, 122), (142, 133), (146, 144), (149.5, 144.5), (155, 137), (158, 145), (164, 150.5), (171, 154), (200, 165), (200, 95), (155, 108))},
    'iso_custom_sad_run_down': {0: ((102, 113), (130, 102.5), (158, 113), (75, 116), (100, 113.5), (110, 113.5), (120, 109.5), (130, 107.5), (141, 109.5), (151, 113.5), (160, 113.5), (185, 116), (185, 140), (75, 140))},
    'iso_custom_sad_run_southwest': {0: ((112, 117), (112, 147), (85, 150.5), (114, 112), (117.5, 121), (114, 132), (110, 143), (106.5, 143.5), (101, 136), (98, 144), (92, 149.5), (85, 153), (56, 164), (56, 94), (101, 107))},
    'iso_custom_sad_run_left': {0: ((83.4, 81.5), (79, 107), (64, 123), (80.5, 89), (77, 99), (72, 107.5), (68, 107.5), (67, 112), (63, 118), (55, 122), (28, 123), (28, 70), (73, 78))},
    'iso_custom_sad_run_northwest': {0: ((107.5, 62), (86, 67), (64.5, 84.5))},
    'battle stance': {0: ((140.9, 78.5), (147, 113), (169, 132), (145, 82), (143, 90), (144.5, 99), (147, 107.5), (151, 107), (155, 99), (158, 104), (160, 113), (167, 121), (175, 128), (215, 145), (215, 70), (165, 70)), 3: ((149.4, 83), (150.5, 123), (174, 142), (150, 92), (148, 100), (149.5, 109), (152, 117.5), (156, 117), (160, 109), (163, 114), (165, 123), (172, 131), (180, 138), (220, 155), (220, 80), (170, 80)), 4: ((149.4, 83), (150.5, 124), (174, 143), (150, 93), (148, 101), (149.5, 110), (152, 118.5), (156, 118), (160, 110), (163, 115), (165, 124), (172, 132), (180, 139), (220, 156), (220, 81), (170, 81)), 6: ((144.7, 82), (148, 118), (171, 137), (147.5, 87), (145.5, 95), (147, 104), (149.5, 112.5), (153.5, 112), (157.5, 104), (160.5, 109), (162.5, 118), (169.5, 126), (177.5, 133), (217.5, 150), (217.5, 75), (167.5, 75))},
    'bite': {0: ((140.9, 78.5), (147, 113), (169, 132), (145, 82), (143, 90), (144.5, 99), (147, 107.5), (151, 107), (155, 99), (158, 104), (160, 113), (167, 121), (175, 128), (215, 145), (215, 70), (165, 70)), 3: ((141.1, 79), (146, 113), (168, 132), (146, 84), (143, 92), (142, 100), (145, 106), (149, 105.5), (155, 98), (159, 105), (160, 112), (165, 120), (173, 126), (215, 145), (215, 70), (165, 70)), 4: ((159.5, 81.5), (165, 116), (186, 132), (167, 88), (162, 98), (163, 104), (167, 110.5), (171, 110), (176, 101), (180, 106), (181, 113), (186, 121), (193, 127), (235, 150), (235, 65), (180, 75))},
    'iso_custom_dog_sleep_right': {0: ((162.2, 98.5), (149.5, 124.5), (154.5, 144.5), (160, 120), (151, 130), (154, 137), (158, 144), (162, 147.5), (167, 140), (172, 150), (180, 160), (200, 165), (215, 150), (215, 105), (190, 105), (170, 115))},
    'get up': {0: ((162.2, 118.5), (149.5, 144.5), (154.5, 164.5), (160, 140), (151, 150), (154, 157), (158, 164), (162, 167.5), (167, 160), (172, 170), (180, 180), (200, 185), (215, 170), (215, 125), (190, 125), (170, 135)), 5: ((163.7, 118.5), (151, 144.5), (156, 164.5), (161.5, 140), (152.5, 150), (155.5, 157), (159.5, 164), (163.5, 167.5), (168.5, 160), (173.5, 170), (181.5, 180), (201.5, 185), (216.5, 170), (216.5, 125), (191.5, 125), (171.5, 135)), 6: ((156.3, 114.5), (153, 147), (168, 167.5), (163, 127), (154, 138), (157, 145), (161, 151), (165, 155), (169, 150), (171, 157), (176, 164), (186, 169), (200, 178), (225, 170), (225, 110), (175, 118)), 8: ((153.8, 102.5), (156, 136), (179, 156), (160, 108), (152, 118), (156, 125), (160, 131), (164.5, 133.5), (168, 129), (168, 136), (173, 145), (181, 151), (195, 163), (225, 165), (225, 95), (172, 99)), 15: ((154.6, 75), (159, 106), (180, 120), (159, 74), (157.5, 82), (159, 90), (161, 95.5), (166, 93), (169, 88), (169.5, 98), (171, 106), (177, 112), (185, 117), (230, 135), (230, 60), (175, 66))},
    'soaked shiver': {0: ((149.2, 78), (153, 120), (171, 131), (158, 88), (152, 100), (154, 112), (157, 122), (160, 128), (163, 122), (167, 113), (168, 120), (172, 124), (177, 128), (215, 145), (215, 70), (170, 78))},
    'iso_custom_tumble_down_x_right': {0: ((140.9, 78.5), (147, 113), (169, 132), (145, 82), (143, 90), (144.5, 99), (147, 107.5), (151, 107), (155, 99), (158, 104), (160, 113), (167, 121), (175, 128), (215, 145), (215, 70), (165, 70)), 1: ((136.6, 81.5), (141, 107), (160, 121), (141, 84), (139, 91), (140, 98), (142, 103), (146, 102), (149, 96), (151, 103), (152, 109), (158, 114), (164, 118), (200, 135), (200, 72), (155, 77)), 2: ((141.7, 89), (145.5, 116), (165, 130), (146, 92), (144, 100), (143.5, 107), (146, 112), (150, 111), (154, 104), (156, 112), (157, 118), (163, 124), (169, 128), (205, 145), (205, 82), (160, 86)), 3: ((156.8, 111), (147.5, 139), (162, 162), (158, 123), (149, 134), (149, 137), (155, 137), (157, 143), (160, 146), (161, 155), (165, 162), (170, 168), (180, 182), (215, 180), (215, 118), (170, 122)), 9: ((164.8, 106.5), (156, 133), (167, 156), (168, 120), (162, 130), (163, 137), (168, 144), (173, 145), (176, 142), (177, 149), (181, 156), (188, 161), (200, 172), (235, 160), (235, 108), (185, 112)), 10: ((157.4, 97), (158.5, 126), (178, 144), (163, 106), (159, 113), (160, 121), (163, 125.5), (168, 123), (171, 117), (173, 126), (175, 133), (181, 138), (192, 146), (230, 160), (230, 92), (180, 98)), 11: ((164.8, 108), (156, 136), (164, 158), (175, 126), (157, 122), (156, 126), (163, 136), (169, 144), (175, 149), (178, 147), (178, 153), (183, 163), (195, 174), (235, 170), (235, 115), (190, 118)), 12: ((167, 111.5), (156, 136), (162, 158), (168, 130), (161, 140), (163, 148), (166, 155), (169, 158.5), (173, 153), (176, 145), (180, 160), (188, 170), (200, 178), (230, 165), (230, 118), (185, 120))},}
SKIP = {'iso_custom_tumble_down_x_right': (4, 5, 6, 7, 8)}      # (head over heels: it can't be seen)
FRONT = ('iso_idle_down',)          # where its tag hangs in the middle
BACK = ('tumble', '_up', '_northeast', '_northwest', '_limp_down', '_run_down')          # where it's round the far side
R = 40                              # px round the collar that's matched from frame to frame


def _gray(f): a = f[..., 3:] / 255.; return cv2.cvtColor((f[..., :3] * a + 128 * (1 - a)).astype(np.uint8), cv2.COLOR_BGR2GRAY)


def _follow(g0, a0, c0, g1, guess):
    """how the patch round c0 in g0 has moved and turned in g1: (dx, dy, degrees), looked for round guess"""
    best = (-9, *guess); S = 2 * R + 1; big0 = cv2.copyMakeBorder(g0, 80, 80, 80, 80, cv2.BORDER_CONSTANT, value=128); m0 = cv2.copyMakeBorder(a0, 80, 80, 80, 80, cv2.BORDER_CONSTANT); big1 = cv2.copyMakeBorder(g1, 80, 80, 80, 80, cv2.BORDER_CONSTANT, value=128)
    yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; disk = (xx * xx + yy * yy <= R * R).astype(np.uint8) * 255
    for t in np.arange(guess[2] - 14, guess[2] + 14.1, 2):
        M = cv2.getRotationMatrix2D((c0[0] + 80, c0[1] + 80), -t, 1); M[0, 2] += R - c0[0] - 80; M[1, 2] += R - c0[1] - 80; T = cv2.warpAffine(big0, M, (S, S)); m = cv2.min(cv2.warpAffine(m0, M, (S, S)), disk)
        x0, y0 = int(c0[0] + 80 + guess[0] - R - 14), int(c0[1] + 80 + guess[1] - R - 14); x0, y0 = max(0, x0), max(0, y0); W = big1[y0:y0 + S + 28, x0:x0 + S + 28]
        if W.shape[0] < S or W.shape[1] < S: continue
        r = cv2.matchTemplate(W, T, cv2.TM_CCOEFF_NORMED, mask=m); r[~np.isfinite(r)] = -9; _, v, _, p = cv2.minMaxLoc(r); v -= abs(t - guess[2]) * .002
        if v > best[0]: best = (v, x0 + p[0] + R - 80 - c0[0], y0 + p[1] + R - 80 - c0[1], t)
    return best[1:]


def points(name, frames):
    """its three points in every frame (None where it can't be seen)"""
    K = KEYS[name]; G = [_gray(f) for f in frames]; out = [None] * len(frames); ks = sorted(K)
    for i in ks: out[i] = np.array(K[i], np.float32)
    for n, k in enumerate(ks):
        P = out[k]; c = P[:3].mean(0)
        for rng in (range(k + 1, ks[n + 1] if n + 1 < len(ks) else len(frames)), range(k - 1, -1, -1) if n == 0 else ()):
            g = (0, 0, 0)
            for i in rng:
                if i in SKIP.get(name, ()): continue
                g = _follow(G[k], frames[k][..., 3], c, G[i], g); a = np.deg2rad(g[2]); A = np.array(((np.cos(a), -np.sin(a)), (np.sin(a), np.cos(a)))); out[i] = ((P - c) @ A.T + c + g[:2]).astype(np.float32)
    # between two traced frames, eased from the one's to the other's
    for a, b in zip(ks, ks[1:]):
        if b - a < 2 or any(i in SKIP.get(name, ()) for i in range(a, b)): continue
        end = _reach(name, G, frames, a, b, out)
        for i in range(a + 1, b): out[i] = out[i] + (out[b] - end) * ((i - a) / (b - a))
    return out


def _reach(name, G, frames, a, b, out):
    c = out[a][:3].mean(0); prev = out[b - 1][:3].mean(0) - c if b - 1 > a else np.zeros(2); g = _follow(G[a], frames[a][..., 3], c, G[b], (prev[0], prev[1], 0)); t = np.deg2rad(g[2]); A = np.array(((np.cos(t), -np.sin(t)), (np.sin(t), np.cos(t)))); return (out[a] - c) @ A.T + c + g[:2]


def layer(f, P, name, w=8.2):
    """the collar on one frame, as big as the frame, see-through but for it"""
    H, W = f.shape[:2]; o = np.zeros((H, W, 4), np.uint8)
    if P is None: return o
    K = 6; a, m, b = P[:3]; q = 2 * m - (a + b) / 2; t = np.linspace(0, 1, 40)[:, None]; C = ((1 - t) ** 2 * a + 2 * t * (1 - t) * q + t * t * b + .5) * K; C = np.int32(np.round(C))
    d = np.linalg.norm(b - a) / 34; w = w * min(1.12, max(.85, d ** .3)); line = lambda th: (lambda z: (cv2.polylines(z, [C], False, 255, max(1, int(round(th * K))), cv2.LINE_AA), z)[1])(np.zeros((H * K, W * K), np.uint8))
    dn = lambda z: cv2.resize(z, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; edge, band = dn(line(w)), dn(line(w - max(1.6, w * .2))); hi = np.zeros((H * K, W * K), np.uint8); nrm = np.array((0, -1.0)); cv2.polylines(hi, [C + np.int32(nrm * w * .16 * K)], False, 255, max(1, int(w * .2 * K)), cv2.LINE_AA); hi = dn(hi)
    # (old and ruddy: the user, Dec 29)
    col = np.zeros((H, W, 3), np.float32); col[:] = (16, 11, 48); red = np.array((31, 29, 128), np.float32); col = col * (1 - band[..., None]) + red * band[..., None]; col += hi[..., None] * band[..., None] * np.array((20, 22, 30)); al = edge
    # her own light and dark on it, softly
    g = cv2.GaussianBlur(_gray(f).astype(np.float32), (0, 0), 3); lo = np.average(g, weights=np.maximum(edge, 1e-4)); col *= np.clip(1 + (g / max(lo, 1) - 1) * .5, .7, 1.25)[..., None]
    inside = cv2.erode((f[..., 3] > 150).astype(np.uint8), np.ones((3, 3), np.uint8)); al = al * cv2.GaussianBlur(inside.astype(np.float32), (0, 0), .6)
    if not any(z in name for z in BACK):
        n = 20 if name in FRONT else 31
        while n > 20 and f[int(np.clip(C[n][1] // K, 0, H - 1)), int(np.clip(C[n][0] // K, 0, W - 1)), 3] < 150: n -= 1          # (the last of it that's on her)
        c = C[n] / K - .5 + np.array((0, w * .66), np.float32); z = np.zeros((H * K, W * K), np.uint8); cc = tuple(np.int32((c + .5) * K).tolist()); cv2.circle(z, cc, int(w * .48 * K), 255, -1, cv2.LINE_AA); y = np.zeros_like(z); cv2.circle(y, cc, int((w * .48 - 1) * K), 255, -1, cv2.LINE_AA); z, y = dn(z), dn(y)
        gold = np.zeros_like(col); gold[:] = (14, 44, 74); gold = gold * (1 - y[..., None]) + np.array((62, 158, 206), np.float32) * y[..., None]; col = col * (1 - z[..., None]) + gold * z[..., None]; al = np.maximum(al, z)          # (the tag hangs free, past her throat)
    if len(P) > 3: z = np.zeros((H * K, W * K), np.uint8); cv2.fillPoly(z, [np.int32(np.round((P[3:] + .5) * K))], 255, cv2.LINE_AA); al = al * (1 - cv2.GaussianBlur(dn(z), (0, 0), .5))          # (under her ear and jaw)
    o[..., :3] = np.clip(col, 0, 255); o[..., 3] = np.clip(al * 255, 0, 255); return o


# knocked out (her frame of ko.webp)
KO = ((97.5, 20), (94.5, 33), (100, 44))
as_points = lambda P: np.array(P, np.float32)


if __name__ == '__main__':          # to look at: every row, its frames with the collar on
    import sys
    D = 'C:/kaitlyns-garden-song-art/party/Dizzy/Dizzy-'; R_ = []
    def cells(n):
        a = cv2.imread(D + n + '.png', -1); c = a.shape[1] // 256; L = [a[i // c * 256:i // c * 256 + 256, i % c * 256:i % c * 256 + 256] for i in range(c * (a.shape[0] // 256))]; return [f for f in L if f[..., 3].max() > 128]
    for n in [k for k in KEYS if any(q in k for q in sys.argv[1].split(','))]:
        F = cells(n); Q = points(n, F); T = []
        for i in np.linspace(0, len(F) - 1, 9).round().astype(int):
            f, l = F[i], layer(F[i], Q[i], n); a = f[..., 3:] / 255.; o = f[..., :3] * a + (1 - a) * np.array((90, 170, 120)); a = l[..., 3:] / 255.; o = o * (1 - a) + l[..., :3] * a; T.append(o.astype(np.uint8))
        R_.append(np.hstack(T))
    o = np.vstack(R_); cv2.imwrite('overnight/lz.jpg', cv2.resize(o, None, fx=1980 / o.shape[1], fy=1980 / o.shape[1], interpolation=cv2.INTER_AREA))
