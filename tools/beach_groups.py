"""The beach's big shop piece taken apart (Dec 16, 2026): python tools/beach_groups.py [--write]

The shop, the oak, pine and palm behind it, its potted plant and the back railings were one piece of the props,
standing by the front corner's foot, so on the porch she was hidden by the shop she stood in front of. Each is
a group now (map_edit.py's groups: beach_props_groups.png, and their feet in beach_props.json), as made in the
prop editor's Groups layer. The props' pixels, the Split lines and the walls, set by the user, aren't touched."""
import os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import map_edit as ME

# the roof's edge against the trees, left to right, and each group's foot
ROOF = [(477, 157), (544, 118), (663, 53), (732, 150)]
PLANT = [(585, 285), (590, 280), (596, 282), (601, 290), (601, 297), (598, 301), (598, 310), (587, 310), (587, 301), (584, 296)]
FEET = {'oak': 100, 'pine': 127, 'palm': 135, 'house': 245, 'left rail': 256, 'right rail': 255, 'plant': 308}


def main():
    path = ME.props_path('beach', None); al = cv2.imread(path, cv2.IMREAD_UNCHANGED)[..., 3] > 127; H, W = al.shape
    lab, src = ME.piece_labels(al, [], ME.load_splits('beach', None), None)
    big = np.zeros((H, W), bool)                         # (the pieces that were the shop's: those touching these spots)
    for x, y in ((600, 150), (486, 200), (482, 45), (752, 225)): 
        n = np.bincount(lab[y - 6:y + 7, x - 6:x + 7][al[y - 6:y + 7, x - 6:x + 7]], minlength=lab.max() + 1); n[0] = 0
        if n.any(): big |= lab == n.argmax()
    big &= al; Y, X = np.mgrid[:H, :W]
    roof = np.interp(np.arange(W), *zip(*ROOF))[None].repeat(H, 0) - 1.5
    tree = big & ((Y < roof) | (X < 478) & (Y < 120) | (X > 731) & (Y < 150))
    plant = big & cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array(PLANT, np.int32)], 1).astype(bool)
    left = big & ~tree & (X < 490) & (Y >= 200); right = big & ~tree & ((X >= 723) & (Y >= 200) | (X >= 712) & (Y >= 233))
    palm = tree & (X >= 697) & (X < 733) & (Y >= 66); pine = tree & (X >= 700) & ~palm; oak = tree & ~palm & ~pine
    house = big & ~tree & ~plant & ~left & ~right
    g = np.zeros((H, W), np.uint8); feet = {}
    for i, (k, m) in enumerate({'oak': oak, 'pine': pine, 'palm': palm, 'house': house, 'left rail': left, 'right rail': right, 'plant': plant}.items()):
        g[m] = i + 1; feet[str(i + 1)] = float(FEET[k]); print(k, int(m.sum()))
    if '--write' not in sys.argv: return g
    out = ME.groups_path('beach', None)
    if os.path.exists(out): raise SystemExit('the beach has groups already: change them in the prop editor')
    cv2.imwrite(out, g); ME.save_json('beach', None, groups=feet); print('wrote', os.path.basename(out))


if __name__ == '__main__': main()
