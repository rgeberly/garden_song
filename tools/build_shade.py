"""The thing in the dark (Dec 24, 2026): python tools/build_shade.py [--check FILE]
What's glimpsed on the first two nights and in the well (drawShade, js/50-dizzy.js): the Onighee's own crawl, as the game has it
(assets/sprites/enemy_onighee.webp, ENEMY_ANIM in js/data/art.js), made small and all but black, so it's never clear.
  assets/sprites/shade.webp, js/data/shade.js: SHADE_ART {walk, still: [[x, y, w, h, foot x, foot y, [eye x, eye y]...]]}
Run it again if the Onighee's walk changes."""
import json, sys
import cv2
import numpy as np
TALL = 132                       # (px tall standing in its stance: about twice what it's drawn at)
PAD, SOFT = 18, 5.2              # (blurred, with room for it: the user, Dec 26, it was too clear what it is)

def main():
    t = open('js/data/art.js', encoding='utf8').read(); i = t.index('ENEMY_ANIM='); A = json.loads(t[i + 11:t.index(';', i)])['onighee']
    im = cv2.imread('assets/sprites/enemy_onighee.webp', -1); k = TALL / A['stance']['f'][0][3]; out = {}; cells = []
    for name, src, pick in (('walk', 'walk', range(len(A['walk']['f']))), ('still', 'stance', range(0, len(A['stance']['f']), 4))):
        S = A[src]; out[name] = []
        for j in pick:
            f = S['f'][j]; x, y, w, h = f[:4]; ox, oy = (f[4], f[5]) if len(f) > 5 else (0, 0)
            a = im[y:y + h, x:x + w].astype(np.float32); al = a[..., 3] / 255; L = a[..., :3] @ np.array([.11, .59, .3], np.float32)
            # its eyes: where they show through its hair, by the top of its head (they're hidden in some frames; two always show here)
            yy, xx = np.nonzero(al[:, :int(w * .62)] > .6); ty = yy.min(); tx = xx[yy <= ty + 3].mean(); E = [[round(float(tx * k - 9), 1), round(float(ty * k + 21), 1)], [round(float(tx * k - 3.6), 1), round(float(ty * k + 20.2), 1)]]
            d = np.zeros((h, w, 4), np.float32); v = np.clip(L / 255, 0, 1)[..., None]
            d[..., :3] = np.array([16, 7, 9], np.float32) + v * np.array([34, 18, 24], np.float32); d[..., 3] = al * 255   # (a hint of its shape inside, no more)
            d[..., :3] *= al[..., None]; s = cv2.resize(d, (max(1, round(w * k)), max(1, round(h * k))), interpolation=cv2.INTER_AREA)
            s = cv2.GaussianBlur(cv2.copyMakeBorder(s, PAD, PAD, PAD, PAD, cv2.BORDER_CONSTANT), (0, 0), SOFT); aa = s[..., 3:] / 255; s[..., :3] = np.where(aa > 0.01, s[..., :3] / np.maximum(aa, .01), 0)
            cells.append((name, np.clip(s, 0, 255).astype(np.uint8), (S['ax'] - ox) * k + PAD, (S['ay'] - oy) * k + PAD, [[a + PAD, b + PAD] for a, b in E]))
    W = 1024; x = y = rh = 0; put = []
    for c in cells:
        h, w = c[1].shape[:2]
        if x + w + 2 > W: x = 0; y += rh + 2; rh = 0
        put.append((x, y)); x += w + 2; rh = max(rh, h)
    sh = np.zeros((y + rh, W, 4), np.uint8)
    for c, (x, y) in zip(cells, put):
        h, w = c[1].shape[:2]; sh[y:y + h, x:x + w] = c[1]; out[c[0]].append([x, y, w, h, round(c[2], 1), round(c[3], 1), c[4]])
    cv2.imwrite('assets/sprites/shade.webp', sh, [cv2.IMWRITE_WEBP_QUALITY, 88])
    open('js/data/shade.js', 'w', encoding='utf8', newline='\n').write('/* written by tools/build_shade.py */\nconst SHADE_ART=' + json.dumps(dict(out, tall=TALL), separators=(',', ':')) + ';\n')
    print('shade', sh.shape, {n: len(v) for n, v in out.items()}, [len(q[6]) for v in out.values() for q in v])
    if '--check' in sys.argv:
        al = sh[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (sh[..., :3] * al + np.array([60, 80, 70]) * (1 - al)).astype(np.uint8))
main()
