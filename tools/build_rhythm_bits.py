"""The flowers that grow at the foot of a song (js/96-rhythm-extras.js), whole plants from the game's own item pictures (the user, Dec 28; the first
   ones were petals cut from a painting on stems drawn in code): python tools/build_rhythm_bits.py [--check FILE]
   writes assets/sprites/rhythm_flowers.webp: CELL px cells side by side, each plant's foot at the middle of its cell's bottom (PLANTS: the picture,
   how its petals are turned: hue and strength, and how tall it grows beside the tallest)."""
import os, sys, json, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CELL = 168
PLANTS = [('alpine lily', None, 1), ('wood violet', None, .66), ('sunset gentian', None, 1), ('alpine lily', (24, 1.15), .94), ('wood violet', (28, .9), .6), ('sunset gentian', (22, .8), .92), ('alpine lily', (-12, .28), .9)]
t = open(os.path.join(ROOT, 'js/data/art.js'), encoding='utf8').read(); i = t.index('SHOP_ART='); ART = json.loads(t[i + 9:t.index('};', i) + 1])
sheet = cv2.imread(os.path.join(ROOT, 'assets/sprites/shop_items.webp'), -1); out = np.zeros((CELL, CELL * len(PLANTS), 4), np.uint8)
for n, (name, dye, tall) in enumerate(PLANTS):
    x, y, w, h = ART[name][:4]; f = sheet[y:y + h, x:x + w].copy()
    if dye:
        q = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); petal = ~((q[..., 0] > 32) & (q[..., 0] < 90)) & (q[..., 1] > 40) & (q[..., 2] > 60)      # (not its green)
        q[..., 0] = np.where(petal, (q[..., 0] + dye[0]) % 180, q[..., 0]); q[..., 1] = np.where(petal, np.clip(q[..., 1] * dye[1], 0, 255), q[..., 1]); f[..., :3] = cv2.cvtColor(q.astype(np.uint8), cv2.COLOR_HSV2BGR)
    ys, xs = np.nonzero(f[..., 3] > 20); f = f[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; k = min((CELL - 2) / f.shape[0], (CELL - 4) / f.shape[1])
    p = f.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); p[..., :3] = np.where(p[..., 3:] > 0, p[..., :3] * 255 / np.maximum(p[..., 3:], 1), 0); p = np.clip(p, 0, 255).astype(np.uint8)
    foot = np.nonzero(p[-8:, :, 3].max(0) > 60)[0].mean(); x0 = int(round(CELL / 2 - foot)); x0 = max(0, min(CELL - p.shape[1], x0)); out[CELL - p.shape[0]:, n * CELL + x0:n * CELL + x0 + p.shape[1]] = p
cv2.imwrite(os.path.join(ROOT, 'assets/sprites/rhythm_flowers.webp'), out, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(out.shape, 'BLOOMS tall:', [q[2] for q in PLANTS])
if '--check' in sys.argv: a = out[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (out[..., :3] * a + (1 - a) * (50, 70, 40)).astype(np.uint8))
