"""Din's and Crystal's faces for the talk box in the ending (Dec 27, 2026): python tools/build_light_faces.py [--check FILE]
from the art folder's people/<Din|Crystal>/portrait.png and portrait sorry.png (AutoSprite, on plain grey), cut out into assets/sprites/portrait_<din|crystal>[-sorry].webp.
Sunshine's (portrait_sunshine, -sad, -scolding, -six) were cut on Dec 24. Which face goes with which line: ENDW in js/51-ending.js."""
import sys, os
import cv2, numpy as np
ART = 'C:/kaitlyns-garden-song-art/people/'; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TALL = 468
FACES = [('Din/portrait', 'din'), ('Din/portrait sorry', 'din-sorry'), ('Crystal/portrait', 'crystal'), ('Crystal/portrait sorry', 'crystal-sorry')]


def cut(a, low, tol=9):
    """the grey taken out: all of it that reaches the picture's edge, and what's caught among their curls; a pixel at the rim as see-through as it's grey"""
    c = a[..., :3].astype(np.float32); h, w = c.shape[:2]; Y, X = np.mgrid[:h, :w].astype(np.float32)
    rim = np.zeros((h, w), bool); rim[:6] = True; rim[:h // 3, :6] = rim[:h // 3, -6:] = True; med = np.median(c[rim], 0); ok = rim & (np.abs(c - med).max(2) < 14)
    M = np.stack([np.ones_like(X), X / w, Y / h], -1); bg = np.stack([M @ np.linalg.lstsq(M[ok], c[..., i][ok], rcond=None)[0] for i in range(3)], -1)      # (it's lighter toward one side)
    d = np.abs(c - bg).max(2); near = (d < tol).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    side = np.concatenate([lb[0], lb[:, 0], lb[:, -1]]); face = ((X / w - .5) / .2) ** 2 + ((Y / h - .42) / .2) ** 2 < 1
    out = np.isin(lb, [i for i in range(1, n) if (side == i).any() or (st[i, 4] >= 7 and not face[lb == i].any())])
    # (a fleck of it between two locks, too small or too mixed with their line to be all grey: gone too, among the hair only)
    hsv = c.max(2) - c.min(2); fleck = (d < 34) & (hsv < 26) & (c.mean(2) > 150) & ~face & (Y < h * low) & (cv2.dilate(out.astype(np.uint8), np.ones((25, 25), np.uint8)) > 0); out |= fleck
    ring = (cv2.dilate(out.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & ~out; L = c.sum(2); L[out] = 9e9
    k = 3; P = np.pad(L, k, constant_values=9e9); C = np.pad(c, ((k, k), (k, k), (0, 0))); best, fg = np.full((h, w), 9e9, np.float32), c.copy()      # (the dark line beside it is what it's mixed with)
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            q = P[k + dy:k + dy + h, k + dx:k + dx + w]; m = q < best; best[m] = q[m]; fg[m] = C[k + dy:k + dy + h, k + dx:k + dx + w][m]
    v = bg - fg; t = np.clip(((bg - c) * v).sum(2) / np.maximum((v * v).sum(2), 1), 0, 1); al = np.where(out, 0, np.where(ring, t, 1))
    col = np.where((ring & (al > .02))[..., None], np.clip((c - bg * (1 - al[..., None])) / np.maximum(al[..., None], .15), 0, 255), c)
    o = np.dstack([col, al * 255]).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats((o[..., 3] > 30).astype(np.uint8), connectivity=8)
    o[..., 3] = np.where((lb == 0) | (lb == 1 + np.argmax(st[1:, 4])), o[..., 3], 0); return o


def main():
    R = []
    for f, name in FACES:
        o = cut(cv2.imread(ART + f + '.png'), .6 if 'din' in name else 1); ys, xs = np.nonzero(o[..., 3] > 8); o = o[ys.min():, xs.min():xs.max() + 1]; a = o[..., 3:].astype(np.float32) / 255; W = round(o.shape[1] * TALL / o.shape[0])
        A = cv2.resize(a, (W, TALL), interpolation=cv2.INTER_AREA); C = cv2.resize(o[..., :3] * a, (W, TALL), interpolation=cv2.INTER_AREA) / np.maximum(A[..., None], .004)
        s = np.dstack([np.clip(C, 0, 255), A * 255]).astype(np.uint8); cv2.imwrite(os.path.join(HERE, 'assets', 'sprites', 'portrait_' + name + '.webp'), s, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(name, s.shape)
        for b in ((190, 40, 255), (20, 14, 12)): R.append(cv2.copyMakeBorder((s[..., :3] * A[..., None] + np.float32(b) * (1 - A[..., None])).astype(np.uint8), 0, 0, 0, max(0, 470 - W), cv2.BORDER_CONSTANT)[:, :470])
    if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([np.hstack(R[:4]), np.hstack(R[4:])]))


if __name__ == '__main__': main()
