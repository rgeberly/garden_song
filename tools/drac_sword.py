"""Dracula about town wears one sword, at the front of his right hip (the user, Dec 30: "his sword hilt is popping in and out").
AutoSprite drew him two when he faces right, down-right and up-right: the arm he swings hid one, then the other. Here the spare is taken
out of each frame the build uses, and the grip of the one he keeps is put back where his far cuff had been drawn over it. All of it is by
hand, in px of the 256 px cells. build_people.py runs it (one_sword) before anything's measured or shrunk.
A capsule is (x0, y0, x1, y1, r). 'red': what isn't coat in it becomes coat; 'gone': it's taken away; 'keep': his arm, left alone."""
import cv2
import numpy as np

EAST = {  # frame: (capsules, his arm's outline or None)
    0: ([(126, 107, 100, 158, 5.5), (126, 107, 126, 107, 8.5), (131, 91, 127, 106, 4)], [(90, 85), (121.5, 85), (121.5, 101), (119, 112), (115, 118), (111, 125), (90, 128)]),
    2: ([(126, 107, 100, 158, 5.5), (126, 107, 126, 107, 8.5), (131, 91, 127, 106, 4), (125.5, 93, 124.5, 101, 2.2)], [(90, 85), (121.5, 85), (121.5, 101), (119, 112), (115, 118), (111, 125), (90, 128)]),
    4: ([(127, 107, 101, 157, 5.5), (127, 107, 127, 107, 8.5), (130, 93, 128, 106, 4)], [(90, 85), (120.5, 85), (120.5, 104), (118, 110), (90, 112)]),
    6: ([(125, 104, 101, 156, 5.5), (125, 104, 126, 105, 8)], [(134, 113), (160, 100), (165, 140), (142, 134)]),
    8: ([(122, 105, 101, 156, 5.5), (122, 105, 123, 106, 6)], [(124.5, 109), (150, 95), (155, 150), (130, 135)]),
    10: ([(119, 113, 100, 156, 5.5), (133, 86, 130, 104, 4.5), (131, 106, 131, 106, 5)], [(112, 109), (129.5, 109), (130, 150), (119, 148), (114, 132), (112, 126)]),
    12: ([(127, 108, 99, 158, 5.5), (127, 108, 128, 108, 8.5), (134, 90, 129, 106, 4.5)], [(105, 108), (121.5, 111), (121.5, 135), (119, 150), (111, 149), (106, 138), (104, 132)]),
    14: ([(126, 107, 99, 158, 5.5), (126, 107, 127, 107, 8.5), (133, 91, 128, 106, 4.5)], [(103, 108), (120.5, 111), (120, 135), (118, 150), (110, 148), (105, 138), (103, 132)]),
    16: ([(122, 113, 101, 157, 5.5), (133, 87, 129, 105, 4.5), (130, 106, 131, 107, 5.5), (127, 86, 125.5, 99, 2.5)], [(110, 108), (128, 109), (129, 150), (117, 148), (111, 136), (109, 130)]),
    18: ([(121, 110, 101, 155, 5.5), (133, 87, 131, 105, 4), (133, 106, 133, 106, 4)], [(117.5, 109), (134, 109), (140, 150), (125, 145), (120, 134)]),
    20: ([(123, 105, 101, 154, 5.5), (124, 105, 124, 105, 6)], [(126.5, 108), (150, 95), (155, 150), (133, 135)]),
    22: ([(126, 104, 100, 156, 5.5), (126, 104, 127, 105, 8.5), (129, 92, 127, 104, 4)], [(90, 85), (119, 85), (120, 101), (118, 109), (90, 112)]),
    24: ([(126, 107, 99, 158, 5.5), (126, 107, 126, 107, 8.5), (131, 90, 127, 106, 4)], [(90, 85), (121, 85), (121, 101), (118.5, 112), (114.5, 118), (110.5, 125), (90, 127)]),
}
GRIP = {10: (0, 0), 12: (0, 3), 14: (0, 3), 16: (0, 1), 18: (0, -1)}           # (frame 8's grip, laid over his far cuff: moved by)
SOUTHEAST = {
    0: ([(126, 104, 101, 139, 4.5), (129, 110, 130, 111, 3)], None), 2: ([(126, 104, 101, 139, 4.5), (129, 110, 130, 111, 3)], None), 4: ([(125, 104, 102, 139, 4.5)], None),
    6: ([(124, 105, 103, 139, 4.5)], [(122, 110), (145, 100), (145, 150), (127, 133)]),
    8: ([(118, 112, 103, 139, 4.5), (133, 84, 131, 90, 3.5)], [(118, 109), (140, 106), (140, 150), (122, 134)]),
    10: ([(116, 116, 101, 138, 4.5), (127, 103, 125, 108, 6.5), (133, 88, 127, 104, 5)], [(107, 104), (125, 108), (124.5, 135), (122, 146), (112, 137), (107, 130)]),
    12: ([(127, 104, 100, 139, 5), (127, 103, 128, 106, 7), (134, 88, 128, 104, 5)], [(103, 103), (117.5, 108), (118, 135), (114, 143), (107, 133), (102, 130)]),
    14: ([(127, 104, 100, 139, 5), (127, 103, 128, 106, 7), (134, 88, 128, 104, 5)], [(101, 103), (116.5, 108), (117, 135), (113, 143), (106, 133), (101, 130)]),
    16: ([(125, 104, 101, 138, 5), (126, 102, 126, 106, 6.5), (133, 86, 127, 102, 5)], [(105, 104), (123, 108), (123, 135), (118, 143), (111, 136), (105, 130)]),
    18: ([(116, 116, 102, 138, 4.5), (128, 102, 127, 107, 6), (133, 85, 128, 102, 4.5)], [(111, 105), (128, 108), (129, 135), (126, 145), (116, 137), (111, 131)]),
    20: ([(118, 111, 103, 138, 4.5), (133, 84, 131, 92, 3.5)], [(117, 109), (138, 104), (140, 150), (122, 134)]),
    22: ([(125, 104, 101, 139, 4.5)], None), 24: ([(126, 104, 101, 139, 4.5), (129, 110, 130, 111, 3)], None),
}
IDLE_E = ([(121, 108, 103, 161, 6), (122, 108, 122, 112, 4)], [(121.5, 115.5), (150, 105), (150, 155), (131, 142)])
IDLE_SE = ([(106, 137, 96, 159, 5), (118, 104, 118, 108, 8), (121, 92, 119, 104, 5)], [(98, 114), (117.5, 112), (121, 138), (121, 160), (107, 148), (103, 139)])
NORTHEAST = {0: [(168, 99.5, 181, 99, 3.6)], 2: [(168, 99, 181, 98.5, 3.6)], 4: [(176, 75, 173, 94, 3.5), (170, 95, 181, 95, 4)], 6: [(176, 72, 173, 92, 3.5), (170, 94, 181, 94, 4)],
             8: [(175, 74, 172, 91, 3.5), (171, 92, 181, 92, 3.5)], 18: [(173, 92, 181, 92, 3.5)], 20: [(176, 72, 173, 92, 3.5), (171, 93, 181, 92, 4)],
             22: [(176, 72, 173, 93, 3.5), (170, 95, 181, 94, 4)], 24: [(176, 74, 175, 79, 2.6), (168, 99.5, 181, 99, 3.6)]}
IDLE_NE = [(162, 76, 158, 96, 3.5), (156, 97, 166, 97, 3.5)]

yy, xx = np.mgrid[0:256, 0:256].astype(np.float32)


def capsule(x0, y0, x1, y1, r):
    dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy
    t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / L, 0, 1) if L else 0
    return (xx - x0 - t * dx) ** 2 + (yy - y0 - t * dy) ** 2 <= r * r


def coat(f, k=2.3):
    c = f[:, :, :3].astype(np.float32); return (c[:, :, 2] > k * np.maximum(c[:, :, 0], c[:, :, 1])) & (c[:, :, 2] > 40) & (f[:, :, 3] > 250)


def where(caps, keep):
    m = np.any([capsule(*c) for c in caps], axis=0)
    if keep is not None:
        k = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(k, [np.int32(np.array(keep) * 4 + 2)], 1); m &= cv2.resize(k, (256, 256), interpolation=cv2.INTER_NEAREST) == 0
    return m


def crumbs(f):
    """what's left apart from him, taken away"""
    n, lab, st, _ = cv2.connectedComponentsWithStats((f[:, :, 3] > 40).astype(np.uint8), connectivity=8); f[(lab != 1 + st[1:, 4].argmax())] = 0; return f


def redden(f, caps, keep=None):
    """what isn't coat there becomes coat, the color coming in from the coat on either side"""
    f = f.copy(); m = where(caps, keep); red = coat(f); bad = m & ~red & (f[:, :, 3] > 0); bad |= m & (cv2.dilate(bad.astype(np.uint8), np.ones((3, 3))) > 0) & (f[:, :, 3] > 0)
    src = (coat(f, 3.4) & ~bad).astype(np.float32); c = f[:, :, :3].astype(np.float32) * src[..., None]; out = np.zeros_like(c); w = np.zeros((256, 256), np.float32)
    for s, g in ((1.5, 1), (3, 0.05), (7, 0.002)):
        out += g * cv2.GaussianBlur(c, (0, 0), s); w += g * cv2.GaussianBlur(src, (0, 0), s)
    f[bad, :3] = (out[bad] / np.maximum(w[bad], 1e-9)[:, None]).clip(0, 255).astype(np.uint8); return f


def away(f, caps):
    f = f.copy(); m = where(caps, None) & ~coat(f, 3); f[m] = 0; return crumbs(f)


NOTCH = {('walk', 3): {12: (125.2, 98.5), 14: (125.2, 98.5), 16: (125, 98)}, ('idle', 3): (118.6, 97)}      # (the spare's hilt had cut a hook into his sleeve's gap)


def one_sword(S):
    """S: his frames by (kind, direction); changed in place (only every other frame is used: the ones between are left)"""
    E = list(S[('walk', 2)]); g = E[8].copy(); grip = (capsule(155, 100, 159.5, 82, 2.6) | capsule(155.5, 100, 156.5, 94, 3.2)) & (xx >= 153) & (g[:, :, 3] > 60)
    for i, (caps, keep) in EAST.items(): E[i] = redden(E[i], caps, keep)
    for i, (dx, dy) in GRIP.items():
        k = np.roll(grip, (dy, dx), (0, 1)); s = np.roll(g, (dy, dx), (0, 1)); a = s[k][:, 3:] / 255.0; b = E[i][k].astype(np.float32)
        E[i][k] = np.concatenate([s[k][:, :3] * a + b[:, :3] * (1 - a), np.maximum(s[k][:, 3:], b[:, 3:])], 1).astype(np.uint8)
    S[('walk', 2)] = E
    Q = list(S[('walk', 3)])
    for i, (caps, keep) in SOUTHEAST.items(): Q[i] = redden(Q[i], caps, keep)
    for i, (x, y) in NOTCH[('walk', 3)].items(): Q[i][capsule(x, y - 1.5, x, y + 1.5, 2.4)] = 0
    S[('walk', 3)] = Q
    N = list(S[('walk', 1)])
    for i, caps in NORTHEAST.items(): N[i] = away(N[i], caps)
    S[('walk', 1)] = N
    S[('idle', 2)] = [redden(f, *IDLE_E) for f in S[('idle', 2)]]; S[('idle', 3)] = [redden(f, *IDLE_SE) for f in S[('idle', 3)]]; S[('idle', 1)] = [away(f, IDLE_NE) for f in S[('idle', 1)]]
    x, y = NOTCH[('idle', 3)]; edge = capsule(x, y - 2, x, y + 2, 2.4) | ((yy > 137) & (yy < 162) & (xx < 103 - (yy - 140) * 0.3))      # (and the spare's tip had stuck out behind his coat)
    for f in S[('idle', 3)]: f[edge] = 0
    return S
