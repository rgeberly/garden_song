"""The graveyard by the Veil Lantern's light (Dec 24, 2026): what she walks behind in its spooky painting. The painting lines up with the winter one to the
pixel, so its props are winter's cut, group for group and foot for foot (scene_maps.py graveyard), in the spooky painting's own colours; of the willow, only
its branches and trunk (the wall and the hills show between them). Run it again if the graveyard's props or graveyard_spooky.png change:
    python tools/spooky_graveyard.py [--check FILE] [--write]
then map_edit.assets(only=['graveyard']) (--write does it)."""
import os, sys, shutil
import cv2, numpy as np
A = r'C:\kaitlyns-garden-song-art\maps\graveyard'
f = lambda s: os.path.join(A, s)


def cut():
    sp = cv2.imread(f('graveyard_spooky.png')); al = cv2.imread(f('graveyard_winter_props.png'), -1)[..., 3]
    g = cv2.cvtColor(sp, cv2.COLOR_BGR2GRAY).astype(np.float32); near = cv2.GaussianBlur(g, (0, 0), 14)
    # (the willow: dark lines against what's behind them, and its trunk whole)
    box = np.zeros(al.shape, bool); box[95:480, 275:700] = True
    trunk = np.zeros(al.shape, np.uint8); cv2.fillPoly(trunk, [np.array([(476, 330), (500, 330), (500, 385), (500, 400), (498, 470), (512, 520), (420, 520), (436, 460), (446, 410), (456, 385), (472, 375)])], 1)
    branch = cv2.morphologyEx(((g < near - 5) & (g < 58)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(branch, connectivity=8); branch = (branch > 0) & (st[lab, 4] > 14)
    keep = (al > 127) & (~box | branch | (trunk > 0))
    stone = np.zeros(al.shape, bool); stone[455:540, 500:568] = True          # (Sunshine's stone, in front of it)
    keep |= (al > 127) & stone
    return np.dstack([sp, np.where(keep, 255, 0).astype(np.uint8)])


if __name__ == '__main__':
    im = cut()
    if '--check' in sys.argv:
        o = np.where(im[..., 3:] > 0, im[..., :3], np.array([200, 60, 255], np.uint8)).astype(np.uint8); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], cv2.resize(o[80:560, 260:720], None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST))
    if '--write' in sys.argv:
        cv2.imwrite(f('graveyard_spooky_props.png'), im); gr = cv2.imread(f('graveyard_winter_props_groups.png'), -1); cv2.imwrite(f('graveyard_spooky_props_groups.png'), np.where(im[..., 3] > 0, gr, 0).astype(gr.dtype))
        for e in ('_props.json', '_props_skirts.png'): shutil.copyfile(f('graveyard_winter' + e), f('graveyard_spooky' + e))
        import map_edit as ME; ME.assets(only=['graveyard'])
