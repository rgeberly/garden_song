"""Settings > Flute grip's picture (Dec 23, 2026): python tools/build_grip.py [--check FILE]
The art folder's menus/flute grip/: controller.png (nothing on its buttons), left hand.png and right hand.png (each a hand on a controller of
its own, the skin and its dark outline cut out of it). Written, lined up on one 1024 px square, as assets/menus/grip_controller.webp and
grip_hands.webp; drawGrip (js/11-rhythm.js) draws the lanes' colours and the buttons' own symbols between the two."""
import os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = 'C:/kaitlyns-garden-song-art/menus/flute grip/'; OUT = os.path.join(HERE, 'assets', 'menus')
ZONE = {'left hand': (0, 0, 470, 420), 'right hand': (580, 330, 1024, 1024)}     # (each picture has two hands: the one wanted)
MOVE = {'left hand': (2, -44), 'right hand': (-24, 22)}           # each hand to its buttons on controller.png, px


def big(m, least):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); return np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least])


def controller():
    a = cv2.imread(SRC + 'controller.png')[..., :3]; m = np.zeros((a.shape[0] + 2, a.shape[1] + 2), np.uint8); f = a.copy()
    for p in ((2, 2), (1021, 2), (2, 1021), (1021, 1021), (512, 1000), (512, 8)): cv2.floodFill(f, m, p, 0, (5,) * 3, (5,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    al = 255 - m[1:-1, 1:-1]; al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3), np.uint8)), (0, 0), 0.8); return np.dstack([a, al])


def hand(name):
    a = cv2.imread(SRC + name + '.png')[..., :3]; h, s, v = [c.astype(int) for c in cv2.split(cv2.cvtColor(a, cv2.COLOR_BGR2HSV))]
    skin = ((h < 24) | (h > 172)) & (s > 34) & (v > 90); skin = big(cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0, 900)
    skin = cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
    holes = big(~skin, 260); skin = ~holes                                                    # (lines and shines inside the hand)
    x0, y0, x1, y1 = ZONE[name]; z = np.zeros_like(skin); z[y0:y1, x0:x1] = True; skin &= z; skin = big(skin, 9000)
    near = cv2.dilate(skin.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0      # (room for its outline)
    pad = cv2.copyMakeBorder(cv2.dilate(skin.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))).astype(np.float32), 9, 9, 9, 9, cv2.BORDER_REPLICATE)
    al = np.clip((cv2.GaussianBlur(pad, (0, 0), 2.6)[9:-9, 9:-9] - 0.5) * 2.6 + 0.5, 0, 1); body = cv2.erode(skin.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; line = near & ~body & (v > 96)
    # (an even dark line round it: whatever pale of the controller's is in it takes a dark brown)
    out = a.copy(); out[line] = (38, 46, 74); soft = cv2.GaussianBlur(out, (0, 0), 0.7); ring = cv2.dilate((near & ~body).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; out[ring] = soft[ring]
    return np.dstack([out, (al * 255).astype(np.uint8)])


def over(b, t):
    ta, ba = t[..., 3:] / 255., b[..., 3:] / 255.; oa = ta + ba * (1 - ta); return np.dstack([(t[..., :3] * ta + b[..., :3] * ba * (1 - ta)) / np.maximum(oa, 1e-3), oa * 255]).clip(0, 255).astype(np.uint8)


if __name__ == '__main__':
    C = controller(); H = np.zeros_like(C)
    for n, (dx, dy) in MOVE.items(): H = over(H, cv2.warpAffine(hand(n), np.float32([[1, 0, dx], [0, 1, dy]]), (1024, 1024)))
    for a, f in ((C, 'controller'), (H, 'hands')): cv2.imwrite(os.path.join(OUT, 'grip_%s.webp' % f), a, [cv2.IMWRITE_WEBP_QUALITY, 90])
    if '--check' in sys.argv:
        o = over(C, H); al = o[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (o[..., :3] * al + np.array([150, 80, 50]) * (1 - al)).astype(np.uint8))
