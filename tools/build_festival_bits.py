"""The festivals' painted things (the art folder's festivals/*.png, AutoSprite pixel art on white), cut out and packed:
assets/sprites/festival_bits.webp and js/data/festbits.js (FEST_BITS: [x, y, w, h] in it, three of its px to one of the game's;
the sheets of loose pieces as name0, name1..., biggest first).

  python tools/build_festival_bits.py [--check FILE]

Drawn by js/97-festivals.js (fbit, fzThrow)."""
import json, os, sys
import cv2
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = ROOT + '-art'
# how tall each is drawn at most, in the game's px (three of the sheet's to one)
TALL = {'bushel basket': 62, 'pumpkin splat': 56, 'cushion': 46, 'cloche': 74, 'hay bale': 74, 'tub fall': 72, 'tub spring': 72, 'flower cart': 120, 'corn stalks': 118,
        'beach umbrella': 150, 'cooler': 62, 'crab pot': 96, 'muscadine': 34, 'tankard': 54, 'bar panel': 110, 'stove': 44, 'beach pail': 56}
# the loose pieces, each on its own: how tall the biggest is
LOOSE = {'pumpkin chunks': 24, 'board pieces': 34, 'clods': 12}
# the background ringed all round (a handle's gap, between a wheel's spokes): cleared where it's at least this many px of the picture's
GAPS = {'tankard': 300, 'crab pot': 60, 'beach pail': 300, 'flower cart': (60, .66), 'corn stalks': 60, 'beach umbrella': 1e9, 'hay bale': 60, 'pumpkin splat': 1500, 'tub fall': 60, 'tub spring': 1e9, 'stove': 60}


def cut(im, gap):
    """The white it's on, from the edges in, and the ringed patches of it."""
    near = (np.abs(im.astype(int) - 254).max(2) <= 3).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    gap, low = gap if isinstance(gap, tuple) else (gap, 0)      # (only below that share of its height: the cart's daisies are as white)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    off = np.isin(lab, [i for i in range(1, n) if i in edge or st[i, 4] >= (gap if st[i, 1] >= low * len(im) else 400 if st[i, 1] < .36 * len(im) else 4000)]); keep = ~off
    # (the half-white rim the picture's own softening left, as far as its dark outline)
    for _ in range(5): keep &= ~(cv2.dilate((~keep).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (im.min(2) > 96) & (np.ptp(im, axis=2) < 44))
    return np.dstack([im, keep.astype(np.uint8) * 255])


def small(c, h):
    k = h / c.shape[0]; a = c[..., 3:].astype(np.float32) / 255; w = max(1, round(c.shape[1] * k)); h = max(1, round(h))
    p = cv2.resize(c[..., :3] * a, (w, h), interpolation=cv2.INTER_AREA); q = cv2.resize(a[..., 0], (w, h), interpolation=cv2.INTER_AREA)
    return np.dstack([np.clip(p / np.maximum(q, 1e-3)[..., None], 0, 255), q * 255]).round().astype(np.uint8)


def box(c):
    ys, xs = np.where(c[..., 3] > 0); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def main():
    S, out = {}, {}
    for n, h in {**TALL, **LOOSE}.items():
        im = cv2.imread(os.path.join(ART, 'festivals', n + '.png'))
        if im is None: print('(no', n + ')'); continue
        c = cut(im, GAPS.get(n, 1e9))
        if n not in LOOSE: S[n] = small(box(c), h * 3); continue
        k, lab, st, _ = cv2.connectedComponentsWithStats((c[..., 3] > 0).astype(np.uint8), connectivity=8); L = []
        for i in range(1, k):
            if st[i, 4] < 800: continue
            q = c.copy(); q[lab != i] = 0; L.append(box(q))
        L.sort(key=lambda q: -q.shape[0] * q.shape[1]); z = h * 3 / max(q.shape[0] for q in L)
        for i, q in enumerate(L): S[n.split()[0] + str(i)] = small(q, q.shape[0] * z)
    W = 1024; x = y = row = 0; P = []
    for n, s in sorted(S.items(), key=lambda q: -q[1].shape[0]):
        h, w = s.shape[:2]
        if x + w + 2 > W: x, y, row = 0, y + row, 0
        P.append((n, s, x + 1, y + 1)); out[n] = [x + 1, y + 1, w, h]; x += w + 2; row = max(row, h + 2)
    A = np.zeros((y + row, W, 4), np.uint8)
    for n, s, x, y in P: A[y:y + s.shape[0], x:x + s.shape[1]] = s
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'festival_bits.webp'), A, [cv2.IMWRITE_WEBP_QUALITY, 92])
    with open(os.path.join(ROOT, 'js', 'data', 'festbits.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write("/* made by tools/build_festival_bits.py: the festivals' painted things ([x, y, w, h] in festival_bits.webp, three px to one of the game's) */\nconst FEST_BITS=%s;\n" % json.dumps(out, separators=(',', ':')))
    print(A.shape, {k: v[2:] for k, v in out.items()})
    if '--check' in sys.argv:
        a = A[..., 3:] / 255.; R = [(A[..., :3] * a + np.array(c) * (1 - a)).astype(np.uint8) for c in ((8, 8, 8), (200, 60, 255))]; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack(R))


if __name__ == '__main__': main()
