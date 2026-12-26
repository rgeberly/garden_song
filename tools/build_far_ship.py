"""The Fermata seen from the rowing boat (js/92-fermata.js, drawShipFar): the art folder's maps/ship/extras/fermata from the side.jpg (Gemini,
Dec 25, 2026: the whole ship on plain light gray) cut out along its lines, the ropes too. python tools/build_far_ship.py [--check FILE]
writes assets/sprites/fermata_far.webp and prints FAR_SHIP: its size, where the water comes, its middle, how long its hull is, its lanterns."""
import sys, cv2, numpy as np
im = cv2.imread('C:/kaitlyns-garden-song-art/maps/ship/extras/fermata from the side.jpg').astype(np.float32); H, W = im.shape[:2]
bg = np.median(im[5:60].reshape(-1, 3), 0)
lab = cv2.cvtColor((im / 255), cv2.COLOR_BGR2Lab); lb = cv2.cvtColor((bg / 255).reshape(1, 1, 3).astype(np.float32), cv2.COLOR_BGR2Lab)[0, 0]
d = lab - lb; far = np.sqrt(d[..., 0] ** 2 + (1.6 * d[..., 1]) ** 2 + (1.6 * d[..., 2]) ** 2)
# plain gray, in patches of some size: the sky, and what shows between the ropes; not a pale spot on a sail
byglass = cv2.dilate(cv2.morphologyEx(((d[..., 1] < -13) & (lab[..., 0] > 62)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)), np.ones((45, 45), np.uint8)) > 0
for x, y in ((596, 543), (863, 539)): cv2.circle(m := byglass.astype(np.uint8), (x, y), 27, 1, -1); byglass = m > 0      # (the two paler ones by the bell and the quarterdeck's steps)
glow = byglass & (d[..., 1] < -1.2) & (lab[..., 0] > 70) & (d[..., 2] < 9)                       # (the lanterns' light on the gray round them: the game draws its own)
dark = cv2.dilate((lab[..., 0] < 45).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; glass = cv2.morphologyEx(((d[..., 1] < -8) & (lab[..., 0] > 62) & dark).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
cream = cv2.medianBlur(np.clip(d[..., 2] * 8 + 100, 0, 255).astype(np.uint8), 9).astype(np.float32) / 8 - 12.5; body = cv2.dilate(cv2.morphologyEx(((cv2.GaussianBlur(far, (0, 0), 0.7) > 4.2) & (lab[..., 0] > 58) & ~byglass).astype(np.uint8), cv2.MORPH_OPEN, np.ones((13, 13), np.uint8)), np.ones((5, 5), np.uint8)) > 0; cream = (cream > 2.6) & body      # (a sail's own colour, looked at a few px round: pale, but never this gray)
pale = (cv2.GaussianBlur(far, (0, 0), 0.7) < 4.2) | (far < 9.5) & (lab[..., 0] > lb[0] - 9) & ~cream
empty = (pale | glow & ~glass).astype(np.uint8); n, L, st, _ = cv2.connectedComponentsWithStats(empty, connectivity=4)
sat = np.hypot(d[..., 1], d[..., 2]); keep = np.zeros(n, bool)
for i in range(1, n): keep[i] = st[i, 4] >= 3
sky = keep[L]
# how solid the rest is: near the sky, by how much darker than it (a thin rope half covers its pixel); the ink is about 60 darker
near = cv2.dilate(sky.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=2) > 0
a = np.where(sky, 0, np.where(near, np.clip((far - 5) / 26, 0, 1), 1)).astype(np.float32)
core = (lab[..., 0] > 60) & (d[..., 1] < -9)
row = [np.count_nonzero(far[y, 330:1000] > 30) for y in range(H - 90, H)]; foot = H - 90 + int(np.argmax(row)) - 1      # the line the hull stands on
a[foot:] = 0
n, L, st, _ = cv2.connectedComponentsWithStats((a > 0.1).astype(np.uint8), connectivity=8); big = [i for i in range(1, n) if st[i, 4] > 260]; a[~np.isin(L, big)] = 0
col = np.clip((im - bg * (1 - a[..., None])) / np.maximum(a[..., None], 0.12), 0, 255); col = np.where(a[..., None] > 0.02, col, 40)
ys, xs = np.nonzero(a > 0.1); x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, foot
n, L, st, C = cv2.connectedComponentsWithStats(cv2.dilate(core.astype(np.uint8), np.ones((5, 5), np.uint8)), connectivity=8)
lamps = sorted([round(float(C[i][0]) - x0), round(float(C[i][1]) - y0)] for i in range(1, n) if st[i, 4] > 60)
hull = np.nonzero(a[foot - 4] > 0.5)[0]
out = np.dstack([col, a * 255])[y0:y1, x0:x1].astype(np.uint8); cv2.imwrite('assets/sprites/fermata_far.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 92])
print('at', int(x0), int(y0), 'FAR_SHIP', {'w': int(x1 - x0), 'h': int(y1 - y0), 'hull': [int(hull[0] - x0), int(hull[-1] - x0)], 'lamps': lamps})
if '--check' in sys.argv:
    q = out.astype(np.float32); A = q[..., 3:] / 255; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([q[..., :3] * A + (1 - A) * np.float32(c) for c in ((180, 60, 230), (40, 30, 20))]))
