"""The beach's sea, where Kaitlyn can wade and swim in her bikini (37-beach.js): from the painting's
own colours (its blue-green water), the dock kept out with a margin so she can't swim under it.

  python tools/build_beach_water.py   writes assets/sprites/beach_water.png (2 world px a pixel):
      0   not the sea
      1   the wet sand along it (open to her in her bikini, though the walls keep her off it)
      2+  the sea, the value less 2 being how far it is from the shore in world px (to 253)
  and overnight/beach_water_check.jpg to look at.
"""
import os
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAINT = r'C:\kaitlyns-garden-song-art\maps\beach\beach.png'
WORLD = (1244, 700)                       # PLACES.beach's w and h
GRID = 2                                  # world px a pixel of the map
SHORE = 110                               # painting px of sand along the water opened to her (her walls keep her well back from it)
DOCK_GAP = 16                             # painting px kept clear round the dock


def main():
    P = cv2.imread(PAINT)
    H, W = P.shape[:2]
    hsv = cv2.cvtColor(P, cv2.COLOR_BGR2HSV).astype(int)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    blue = (h >= 78) & (h <= 120) & (s >= 35) & (v >= 35)
    blue = cv2.morphologyEx(blue.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(blue, connectivity=4)
    sea = lb == (1 + int(np.argmax(st[1:, 4])))                     # (the sea: the biggest piece of water)
    # the dock: its wood, in and over the water (browns darker than the sand), with a margin
    ys, xs = np.nonzero(sea)
    box = np.zeros_like(sea); box[ys.min():, xs.min():] = True
    wood = (h >= 5) & (h <= 28) & (s >= 55) & (v >= 40) & (v <= 190) & box
    near_sea = cv2.dilate(sea.astype(np.uint8), np.ones((25, 25), np.uint8)) > 0
    n, lb, st, _ = cv2.connectedComponentsWithStats((wood & near_sea).astype(np.uint8), connectivity=8)
    dock = np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 400])
    dock = cv2.dilate(dock.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * DOCK_GAP + 1,) * 2)) > 0
    sea &= ~dock
    n, lb, st, _ = cv2.connectedComponentsWithStats(sea.astype(np.uint8), connectivity=4)
    sea = lb == (1 + int(np.argmax(st[1:, 4])))
    # how far out: from the shore (the edge of the sea that isn't the painting's edge, nor the dock's: the water's
    # as deep beside it, where she'd stopped swimming and walked, Dec 16)
    pad = cv2.copyMakeBorder((sea | dock).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_REPLICATE)
    depth = cv2.distanceTransform(pad, cv2.DIST_L2, 5)[1:-1, 1:-1] * (WORLD[0] / W)
    from_sea = cv2.distanceTransform((~sea).astype(np.uint8), cv2.DIST_L2, 5)
    plants = (h >= 33) & (h <= 90) & (s >= 50) & (from_sea > 30)    # (not into the grass and bushes by the water: not its pale green edge)
    plants |= (v < 150) & (s >= 40) & (h <= 30) & (from_sea > 30)   # (nor over driftwood: not the dark wet sand at the water's edge)
    n, lb, st, _ = cv2.connectedComponentsWithStats(plants.astype(np.uint8), connectivity=8)
    plants = np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 150])   # (shells and pebbles are nothing to stop her)
    plants = cv2.dilate(plants.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    shore = (cv2.dilate(sea.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * SHORE + 1,) * 2)) > 0) & ~sea & ~dock & ~plants
    out = np.zeros((H, W), np.uint8)
    out[shore] = 1
    out[sea] = 2 + np.clip(depth[sea], 0, 253).astype(np.uint8)
    gw, gh = WORLD[0] // GRID, WORLD[1] // GRID
    small = cv2.resize(out, (gw, gh), interpolation=cv2.INTER_NEAREST)
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'beach_water.png'), small)
    view = P.copy()
    view[shore] = (view[shore] * 0.4 + np.array([0, 200, 255]) * 0.6).astype(np.uint8)
    d = np.clip(depth / 160, 0, 1)
    tint = np.dstack([255 * (1 - d), 60 + 0 * d, 255 * d]).astype(np.uint8)
    view[sea] = (view[sea] * 0.5 + tint[sea] * 0.5).astype(np.uint8)
    view[dock] = (view[dock] * 0.5 + np.array([0, 0, 255]) * 0.5).astype(np.uint8)
    os.makedirs(os.path.join(ROOT, 'overnight'), exist_ok=True)
    cv2.imwrite(os.path.join(ROOT, 'overnight', 'beach_water_check.jpg'), cv2.resize(view, (W // 2, H // 2)))
    print('sea', int(sea.sum()), 'shore', int(shore.sum()), 'dock', int(dock.sum()), '->', (gw, gh))


if __name__ == '__main__':
    main()
