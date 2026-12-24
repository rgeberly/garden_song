"""The cook's things (the art folder's cooking/*.png, on white) and the Bestiary's scarecrow (menus/scarecrow.png), cut out and packed:
assets/sprites/cook.webp and js/data/cook.js (COOK_ART: where each is, and its size in the game's px).

  python tools/build_cook.py [--check FILE]

Drawn by js/54-cooking.js (ckArt) and js/10-menu-pause.js (drawCrow)."""
import json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_ko import cut, small, read, ROOT, ART, SPR
# how wide each is drawn, in the game's px (three of the sheet's to one)
WIDE = {'board': 192, 'pan': 186, 'pot': 152, 'bowl': 146, 'knife': 96, 'spoon': 20, 'shaker': 58, 'scarecrow': 92, 'oven': 216, 'tart': 124, 'masher': 44}

GAPS = {'pot': ((0, .16), (.84, 1)), 'pan': ((.92, 1),), 'spoon': ((0, 1),), 'oven': ((0, 1),), 'masher': ((0, 1),)}      # (where a ringed white patch is a gap: between a handle and its pot)


def main():
    S, out = {}, {}
    for n, w in WIDE.items():
        f = os.path.join(ART, 'menus' if n == 'scarecrow' else 'cooking', n + '.png')
        if not os.path.exists(f): print('(no', n + ')'); continue
        c = cut(read(f), GAPS.get(n, ())); ys, xs = np.where(c[..., 3] > 0); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        S[n] = cv2.copyMakeBorder(small(c, w * 3 / c.shape[1]), 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    W = 1024; x = y = row = 0; P = []
    for n, s in sorted(S.items(), key=lambda q: -q[1].shape[0]):
        h, w = s.shape[:2]
        if x + w > W: x, y, row = 0, y + row, 0
        P.append((n, s, x, y)); out[n] = [x, y, w, h]; x += w; row = max(row, h)
    A = np.zeros((y + row, W, 4), np.uint8)
    for n, s, x, y in P: A[y:y + s.shape[0], x:x + s.shape[1]] = s
    cv2.imwrite(os.path.join(SPR, 'cook.webp'), A, [cv2.IMWRITE_WEBP_QUALITY, 90])
    with open(os.path.join(ROOT, 'js', 'data', 'cook.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_cook.py: the cook\'s things, and the Bestiary\'s scarecrow ([x, y, w, h] in cook.webp, three px to one of the game\'s) */\nconst COOK_ART=%s;\n' % json.dumps(out, separators=(',', ':')))
    print({k: v[2:] for k, v in out.items()})
    if '--check' in sys.argv: a = A[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (A[..., :3] * a + np.array([110, 70, 60]) * (1 - a)).astype(np.uint8))


if __name__ == '__main__': main()
