"""The edges of her gloves in Nightbloom's fights (Dec 29, 2026). They were drawn hot pink over a yellow dress, so where a glove lies against
the dress the pixels between came out bright orange: a fringe of specks round her hands (and some of them took her hair's dye).
Here they're the glove's: its grey, and its part. Only thin patches right beside a glove, never by her face, nor a loose lock of hair.
    python tools/nb_fingers.py [--check FILE]      on the sheet as built (build_nightbloom.py's battle runs it by itself)
"""
import json, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = os.path.join(HERE, 'assets/sprites/')
SKIN, HAIR, EYES, DRESS, GLOVES = 1, 6, 7, 15, 18


def fix(S, P, frames):
    n = 0
    for x, y, w, h in frames:
        s, p = S[y:y + h, x:x + w], P[y:y + h, x:x + w]; g = (p[..., 2] == GLOVES) & (s[..., :3].max(2).astype(int) - s[..., :3].min(2) < 26)
        if g.sum() < 12: continue
        D, near = cv2.distanceTransformWithLabels((~g).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); gy, gx = np.nonzero(g); L = {near[a, b]: (a, b) for a, b in zip(gy, gx)}
        H = cv2.cvtColor(s[..., :3], cv2.COLOR_BGR2HSV); hot = (s[..., 3] > 60) & ((H[..., 0] < 17) | (H[..., 0] > 174)) & (H[..., 1] > 134) & (H[..., 2] > 80) & np.isin(p[..., 2], (0, SKIN, HAIR))
        e = (p[..., 2] == EYES).astype(np.uint8); face = cv2.dilate(e, np.ones((37, 37), np.uint8)) > 0 if e.any() else np.zeros((h, w), bool)
        k, lab, st, _ = cv2.connectedComponentsWithStats(hot.astype(np.uint8), connectivity=8)
        for i in range(1, k):
            q = lab == i
            if (D[q] <= 4.6).mean() < 0.82 or D[q].max() > 9 or face[q].mean() > 0.3: continue
            if (p[..., 2][q] == HAIR).mean() > 0.45 and D[q].mean() > 2.3 and cv2.distanceTransform(cv2.copyMakeBorder(q.astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5).max() > 1.9: continue      # (a lock of her hair: a fringe is never that thick)
            for a, b in zip(*np.nonzero(q)): c, d = L[near[a, b]]; s[a, b, :3] = s[c, d, :3]
            p[q] = (255, 0, GLOVES); n += int(q.sum())
    return n


def collar(S, P, frames):
    """asleep, a scrap of the yellow dress shows bright green between her lock and her cheek: it's the dress, in her hair's shade"""
    n = 0
    for x, y, w, h in frames:
        s, p = S[y:y + h, x:x + w], P[y:y + h, x:x + w]; H = cv2.cvtColor(s[..., :3], cv2.COLOR_BGR2HSV); m = (s[..., 3] > 128) & (H[..., 0] > 19) & (H[..., 0] < 88) & (H[..., 1] > 78) & (H[..., 2] > 60) & (np.arange(h)[:, None] < h * 0.42) & np.isin(p[..., 2], (0, SKIN, HAIR, EYES))
        k, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
        for i in range(1, k):
            if st[i, 4] >= 9: q = lab == i; s[..., :3][q] = 112; p[q] = (255, 0, DRESS); n += st[i, 4]
    return n


def rows():
    t = open(os.path.join(HERE, 'js/data/nightbloom.js'), encoding='utf8').read(); i = t.index('NB_BATL_META='); return json.JSONDecoder().raw_decode(t[i + 13:])[0]['rows']


def main():
    S, P = (cv2.imread(A + f, cv2.IMREAD_UNCHANGED) for f in ('battle_nb.png', 'battle_nb_parts.png')); R = rows(); was = S.copy()
    n = fix(S, P, [f[:4] for r in R for f in r['f']]); n += collar(S, P, [f[:4] for r in R if r['name'] == 'nod' for f in r['f']]); print('gloves and collar:', n, 'px')
    if '--check' in sys.argv:
        L = []
        for r in R:
            D = sorted(((int((was[f[1]:f[1] + f[3], f[0]:f[0] + f[2]] != S[f[1]:f[1] + f[3], f[0]:f[0] + f[2]]).any(2).sum()), f) for f in r['f']), key=lambda q: -q[0])
            for d, f in D[:2]:
                x, y, w, h = f[:4]; ch = (was[y:y + h, x:x + w] != S[y:y + h, x:x + w]).any(2)
                if not ch.any(): continue
                yy, xx = np.nonzero(ch); cy, cx = y + int(np.median(yy)), x + int(np.median(xx)); y0, x0 = max(0, cy - 32), max(0, cx - 32)
                def pic(I): c = I[y0:y0 + 64, x0:x0 + 64].astype(float); a = c[..., 3:] / 255; c = c[..., :3] * a + np.array([150, 185, 150]) * (1 - a); return cv2.resize(cv2.copyMakeBorder(c.astype(np.uint8), 0, 64 - c.shape[0], 0, 64 - c.shape[1], cv2.BORDER_CONSTANT), None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST)
                q = np.vstack([pic(was), pic(S)]); cv2.putText(q, '%s %d' % (r['name'], d), (4, 14), 0, .45, (0, 0, 0), 1); L.append(q)
        L += [np.zeros_like(L[0])] * (-len(L) % 10); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([np.hstack(L[i:i + 10]) for i in range(0, len(L), 10)])); return
    for f, I in (('battle_nb.png', S), ('battle_nb_parts.png', P)): cv2.imwrite(A + f, I, [cv2.IMWRITE_PNG_COMPRESSION, 9])


if __name__ == '__main__': main()
