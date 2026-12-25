"""Dracula on Christmas morning with a glass (js/86-christmas.js, drawFriendMap's anim 'glass'): his sip from a fight (dracula_poses.webp,
its `focus` frames 4 to 14) with his sword and the arm that held it taken away, as if that arm hung at his side out of sight (the user,
Dec 24), into assets/sprites/dracula_glass.webp, GLASS_ART in js/data/glass.js: [x, y, w, h] by frame, and where the middle of his feet is
in each. Run it again if his poses are rebuilt; E and T are px of frame 4 there.   python tools/build_glass.py [--check FILE]"""
import cv2, json, re, sys, numpy as np
s = cv2.imread('assets/sprites/dracula_poses.webp', -1); A = json.loads(re.search(r'DRACULA_ART=(\{.*\});', open('js/data/dracula.js', encoding='utf8').read()).group(1))['focus']
E = [(56, 123.5), (60, 124.5), (70, 126.2), (80, 127), (90, 128), (100, 129.6), (110, 131.4), (115, 133), (120, 135.6), (125, 139.4), (130, 145), (150, 158), (170, 173)]      # his coat's side with no arm, by y
T = [(80, 117.5), (85, 117.4), (90, 118.6), (95, 120.4), (100, 122.6), (105, 125), (110, 127.6), (116, 131.5)]                                                                      # his coat's front edge: what's drawn of it stays
at = lambda L, y: np.interp(y, *zip(*L)); Z = 4; out = []
for i in range(4, 15):
    r = A['f'][i]; x, y, w, h = r[:4]; dx, dy = (r + [0, 0])[5:7] if len(r) > 6 else (0, 0); f = s[y:y + h, x:x + w].astype(np.float32); y0 = {4: 69, 5: 68, 6: 66, 14: 68, 13: 66}.get(i, 61)
    Y, X = np.mgrid[0:h * Z, 0:w * Z] / Z + 0.5 / Z; Y = Y + dy; ex, tx = at(E, Y), at(T, Y); shrink = lambda m: cv2.resize(m.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)[..., None]
    band = (Y >= y0) & (Y < 170); gone = shrink(band & (X > ex)); red = shrink((Y >= 80) & (Y < 116) & (X > tx) & (X <= ex)); line = shrink((Y >= max(y0, 68)) & (Y < 114) & (X > ex - 1.5) & (X <= ex))
    q = f[72 - dy:79 - dy, 119:125]; col = np.median(q[..., :3].reshape(-1, 3), 0); k = np.clip(at(E, np.arange(h) + dy)[:, None] - np.arange(w)[None], 0, 9); shade = (0.72 + 0.045 * k)[..., None]
    f[..., :3] = f[..., :3] * (1 - red) + col * shade * red; f[..., 3:] = np.maximum(f[..., 3:], 255 * red); f[..., :3] = f[..., :3] * (1 - line) + np.array((16, 14, 22)) * line; f[..., 3:] = np.maximum(f[..., 3:], 255 * line) * (1 - gone)
    m = (f[..., 3] > 40).astype('u1'); n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); f[(lab > 0) & (st[lab, 4] < 14)] = 0
    f = np.clip(f, 0, 255).astype('u1'); f = f[:, :np.where(f[..., 3].max(0) > 8)[0].max() + 1]; out.append((i, f, [round(A['ax'] - dx, 1), round(A['ay'] - dy, 1)]))
x = 2; at_ = {}; H = max(f.shape[0] for _, f, _ in out)
for i, f, o in out: at_[i] = [x, 2, f.shape[1], f.shape[0], *o]; x += f.shape[1] + 4
S = np.zeros((H + 4, x, 4), 'u1')
for i, f, _ in out: S[2:2 + f.shape[0], at_[i][0]:at_[i][0] + f.shape[1]] = f
cv2.imwrite('assets/sprites/dracula_glass.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 95]); open('js/data/glass.js', 'w', encoding='utf8', newline='\n').write("/* made by tools/build_glass.py: Dracula with a glass, by frame of his sip: [x, y, w, h, the middle of his feet] */\nconst GLASS_ART=" + json.dumps(at_, separators=(',', ':')) + ";\n"); print(S.shape)
if '--check' in sys.argv:
    a = S[..., 3:] / 255.; c = (S[..., :3] * a + np.array((200, 150, 200)) * (1 - a)).astype('u1'); cv2.imwrite(sys.argv[-1], np.hstack([cv2.resize(c[50:140, at_[i][0] + 90:at_[i][0] + 170], None, fx=6, fy=6, interpolation=cv2.INTER_CUBIC) for i in (4, 7, 10, 13)]))
