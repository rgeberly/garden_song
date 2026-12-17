"""The Heartwood in the garden (Dec 17, 2026): python tools/build_heartwood.py
Its six stages, the art folder's maps/garden/heartwood <n> <name>.png (on white), cut out, trimmed and packed into
assets/sprites/heartwood.webp, with js/data/heartwood.js: HEARTWOOD_ART, one [x, y, w, h, fx, fy, k] a stage (its
place in the sheet; where its foot is in it, the trunk's base, which it's sorted by and stands on; k: garden px a
sheet px). STAGES: how tall each is drawn in the garden (garden px; the mounds by their width), and how far up
from its bottom its foot is (a share of its height: the root plate's middle)."""
import glob, json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_art as BA

STAGES = [('seed', 'w', 54, 0.48), ('sprout', 'w', 56, 0.3), ('sapling', 'h', 92, 0.07), ('young', 'h', 150, 0.08),
          ('great', 'h', 196, 0.1), ('ancient', 'h', 226, 0.1)]
DENSITY = 3.2           # (sheet px a garden px: as sharp as the garden's painting, 3.56)


def main():
    items, meta = [], {}
    for i, (name, by, size, foot) in enumerate(STAGES):
        f = glob.glob(os.path.join(BA.SRC, 'maps', 'garden', 'heartwood %d *' % (i + 1)))
        if not f: raise SystemExit('no heartwood %d' % (i + 1))
        a = BA.remove_white(BA.load(f[0]))
        if i >= 4:                       # (the great and ancient ones' pale aura, left white between the branches: see-through as it pales)
            hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32)
            pale = np.clip((a[..., :3].min(2).astype(np.float32) - 196) / 50, 0, 1) * np.clip((40 - hsv[..., 1]) / 25, 0, 1)
            a[..., 3] = (a[..., 3] * (1 - pale)).astype(np.uint8)
        a = BA.trim(a)
        h, w = a.shape[:2]; k = size / (w if by == 'w' else h)       # (garden px a picture px)
        s = min(1.0, k * DENSITY); a = BA.shrink(a, s) if s < 1 else a
        items.append((str(i), a)); meta[i] = (k / s, foot)
        print('heartwood', i + 1, name, a.shape[1], 'x', a.shape[0])
    sheet, pos = BA.pack(items, 2048)
    cv2.imwrite(os.path.join(BA.ROOT, 'assets', 'sprites', 'heartwood.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 90])
    art = []
    for i in range(len(STAGES)):
        x, y, w, h = pos[str(i)]; k, foot = meta[i]
        art.append([x, y, w, h, round(w / 2, 1), round(h * (1 - foot), 1), round(k, 5)])
    with open(os.path.join(BA.ROOT, 'js', 'data', 'heartwood.js'), 'w', encoding='utf-8') as fh:
        fh.write('/* written by tools/build_heartwood.py */\nconst HEARTWOOD_ART=' + json.dumps(art, separators=(',', ':')) + ';\n')
    print('heartwood.webp', sheet.shape[1], 'x', sheet.shape[0])


if __name__ == '__main__':
    main()
