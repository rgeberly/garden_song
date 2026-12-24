"""Dracula's picture on his menu card (Dec 22, 2026; the user picked his portrait), cut from party/Dracula/portrait.png:
    python tools/build_card.py [--check FILE]
-> the art folder's people/Dracula/card/from his portrait.png and assets/sprites/portrait_dracula-card.png.
His hair is black on white, so its edge is unmixed: how dark a pixel is there is how much of it is hair, and the white seen between his
curls goes with the rest of the background. EYE: his right eye (our left) comes to the middle of the card."""
import os, sys
import cv2, numpy as np
ART, HERE = 'C:/kaitlyns-garden-song-art/', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
EYE, WIDE, OUT = 522, 816, (594, 660)          # (the portrait's px: his eye's x, how much of it shows, the picture made)
KEEP = [(470, 80, 648, 440), (440, 440, 662, 610), (330, 610, 845, 1024)]          # (his face, and his cravat and coat: white there is his)

im = cv2.imread(ART + 'party/Dracula/portrait.png'); px = im.astype(np.float32); h, w = im.shape[:2]
lo, hi = px.min(2), px.max(2); white = (lo > 214) & (hi - lo < 16)
n, lab, st, _ = cv2.connectedComponentsWithStats(white.astype(np.uint8), connectivity=4)
bg = np.zeros((h, w), bool); dark = hi < 90; k = np.ones((7, 7), np.uint8)
for i in range(1, n):
    x, y, ww, hh, a = st[i]; m = lab == i
    if a > 20000: bg |= m; continue
    if a < 3 or any(x + ww / 2 > q[0] and x + ww / 2 < q[2] and y + hh / 2 > q[1] and y + hh / 2 < q[3] for q in KEEP): continue
    s = np.s_[max(0, y - 6):y + hh + 6, max(0, x - 6):x + ww + 6]; r = (cv2.dilate(m[s].astype(np.uint8), k) > 0) & ~(cv2.dilate(m[s].astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
    if dark[s][r].mean() > 0.35: bg |= m
near = cv2.dilate(bg.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
grey = near & (hi - lo < 34)
al = np.ones((h, w), np.float32); al[grey] = np.clip((246 - lo[grey]) / (246 - 34), 0, 1); al[bg] = 0
col = px.copy(); a3 = np.maximum(al, .05)[..., None]; un = (px - 255 * (1 - a3)) / a3; col[grey] = np.clip(un, 0, 60)[grey]          # (what's left is his hair's black)
red = near & ~grey & ~bg; ring = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; al[red & ring] = 0.6
pre = np.dstack([col * al[..., None], al * 255]); k_ = OUT[0] / WIDE; x0 = EYE - WIDE / 2
M = np.float32([[k_ * 4, 0, -x0 * k_ * 4], [0, k_ * 4, 0]]); big = cv2.warpAffine(pre, M, (OUT[0] * 4, OUT[1] * 4), flags=cv2.INTER_CUBIC); s = cv2.resize(big, OUT, interpolation=cv2.INTER_AREA)
a = np.clip(s[..., 3:], 0, 255); out = np.dstack([np.clip(s[..., :3] / np.maximum(a / 255, .01), 0, 255), a]).round().astype(np.uint8); out[a[..., 0] < 3] = 0
os.makedirs(ART + 'backup', exist_ok=True)
for f in (ART + 'people/Dracula/card/from his portrait.png', os.path.join(HERE, 'assets/sprites/portrait_dracula-card.png')): cv2.imwrite(f, out, [cv2.IMWRITE_PNG_COMPRESSION, 9])
if '--check' in sys.argv:
    f = lambda c: (out[..., :3] * (a / 255) + np.array(c) * (1 - a / 255)).astype(np.uint8); z = np.hstack([f((200, 60, 220)), f((180, 168, 200))]); cv2.line(z, (OUT[0] // 2, 0), (OUT[0] // 2, 40), (0, 255, 0), 1); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], cv2.resize(z, None, fx=1.6, fy=1.6))
