#!/usr/bin/env python3
"""The Heartwood's gates (Dec 18; the plan: drafts/world-expansion-draft.md): the blight brambles across a way out and the
Veil Lantern in the graveyard, painted by the user on white (the art folder's maps/brambles.png, maps/veil lantern.png),
cut from their white (flooded in from the edges, so the white inside them stays) and trimmed, into
assets/sprites/brambles.webp and veil_lantern.webp. The lantern's lit look is drawn in the game (a violet glow).
python tools/build_gates.py"""
import os
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = 'C:/kaitlyns-garden-song-art/maps/'
OUT = os.path.join(ROOT, 'assets', 'sprites')
PICS = {'brambles': ('brambles.png', 420, True), 'veil_lantern': ('veil lantern.png', 260, False)}     # (name: file, longest side kept)


def cut_white(a, tol=24, pockets=False):
    """the picture with its white background see-through: near-white joined to the edges (pockets: and any white it rings
    round, for the brambles, which have none of their own)"""
    b = a[..., :3].astype(int); white = ((255 - b).max(2) < tol).astype(np.uint8)
    H, W = white.shape; m = np.zeros((H + 2, W + 2), np.uint8); bg = np.zeros((H, W), np.uint8)
    for x, y in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)] + [(x, 0) for x in range(0, W, 16)] + [(x, H - 1) for x in range(0, W, 16)]:
        if white[y, x] and not bg[y, x]:
            f = white.copy(); cv2.floodFill(f, m, (x, y), 2); bg |= (f == 2)
    if pockets: bg |= white
    al = np.where(bg > 0, 0, 255).astype(np.uint8)
    al = cv2.GaussianBlur(al, (3, 3), 0)                       # (a soft edge, not a white rim)
    o = np.dstack([a[..., :3], al])
    o[..., :3] = np.where((al < 250)[..., None], np.minimum(o[..., :3], 200), o[..., :3])     # (no pale fringe)
    return o


for name, (f, longest, pockets) in PICS.items():
    a = cv2.imread(ART + f, cv2.IMREAD_UNCHANGED)
    o = cut_white(a, pockets=pockets)
    ys, xs = np.nonzero(o[..., 3] > 8); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    s = longest / max(o.shape[:2]); o = cv2.resize(o, (round(o.shape[1] * s), round(o.shape[0] * s)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, name + '.webp'), o, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(name, o.shape[1], 'x', o.shape[0])
