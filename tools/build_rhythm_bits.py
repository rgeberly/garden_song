"""The flowers that open in the grass during a song (js/96-rhythm-extras.js), cut from the rhythm game's own painting so they match it:
   python tools/build_rhythm_bits.py      writes assets/sprites/rhythm_flowers.webp: CELL px cells, a column per flower, a row per colour
   (its own pink, cream, violet, gold). Run it again if the art folder's rhythm/background 3.jpg changes (AT: where each is, px of it)."""
import os, cv2, numpy as np
ART = 'C:/kaitlyns-garden-song-art/rhythm/background 3.jpg'; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELL = 96; AT = [(360, 2764), (2533, 4418), (84, 3520), (307, 3777)]
im = cv2.imread(ART); rows = [[], [], [], []]
for x, y in AT:
    r = 132; pad = cv2.copyMakeBorder(im, r, r, r, r, cv2.BORDER_CONSTANT); a = pad[y:y + 2 * r, x:x + 2 * r]
    a = cv2.resize(a, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); f = a.astype(np.float32); B, G, R = f[..., 0], f[..., 1], f[..., 2]
    # petals and middle: far redder than anything else there
    s = cv2.GaussianBlur(np.clip((R - .55 * G - 60) / 50, 0, 1), (0, 0), 1.2); m = (s > .5).astype(np.uint8)
    n, lab, st, ce = cv2.connectedComponentsWithStats(m); c = 2 * r
    best = min((i for i in range(1, n) if st[i, 4] > 2500), key=lambda i: np.hypot(*(ce[i] - c)))
    m = (lab == best).astype(np.uint8); cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = cv2.drawContours(np.zeros_like(m), cs, -1, 1, -1)
    inner = cv2.erode(m, np.ones((7, 7), np.uint8)); out = f.copy()      # the green bled into its edge: the nearest petal's own colour instead
    _, near = cv2.distanceTransformWithLabels(1 - inner, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); pts = np.zeros((near.max() + 1, 3), np.float32); pts[near[inner > 0]] = f[inner > 0]
    out[inner == 0] = pts[near[inner == 0]]; al = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6)
    # a thin darker line round it, as the game's own drawings have
    ring = np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 1.6), 0, 1)
    ys, xs = np.nonzero(ring > .02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; k = (CELL - 4) / max(x1 - x0, y1 - y0)
    lab_ = cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32); eye = np.clip((lab_[..., 2] - 165) / 18, 0, 1)
    for row, (L, A_, B_) in enumerate([(0, 0, 0), (34, -26, 8), (-6, 16, -46), (16, -14, 42)]):
        q = lab_.copy(); w = 1 - eye if row < 3 else 1 - eye * .9
        for ch, d in enumerate((L, A_, B_)): q[..., ch] += d * w
        q = cv2.cvtColor(np.clip(q, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32); dark = q * .38
        col = dark * (1 - al[..., None]) + q * al[..., None]; g = np.dstack([col * ring[..., None], ring * 255])[y0:y1, x0:x1]
        g = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); h, w2 = g.shape[:2]; cell = np.zeros((CELL, CELL, 4), np.float32)
        oy, ox = (CELL - h) // 2, (CELL - w2) // 2; cell[oy:oy + h, ox:ox + w2] = g; al2 = cell[..., 3:] / 255; cell[..., :3] = np.where(al2 > 0, cell[..., :3] / np.maximum(al2, 1e-4), 0)
        rows[row].append(np.clip(cell, 0, 255).astype(np.uint8))
sheet = np.vstack([np.hstack(r) for r in rows]); p = os.path.join(ROOT, 'assets', 'sprites', 'rhythm_flowers.webp')
cv2.imwrite(p, sheet, [cv2.IMWRITE_WEBP_QUALITY, 90]); print(p, sheet.shape, os.path.getsize(p))
