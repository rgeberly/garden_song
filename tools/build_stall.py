"""The painted festival stall and the rhythm game's flowering post (Dec 24, 2026; the user's picks from the Good or bad page), from the art folder's
"shop items (designs Dec 24)/": python tools/build_stall.py [--check FILE]
assets/sprites/festival_stall.webp: two pictures side by side, W x H px each: what's behind whoever keeps it (its back wall, seen through the opening), and
all the rest, in front of them. js/97-festivals.js draws it (STALL_AT there: the picture's own px, 952 x 984, times K here), its pinks turned to each
season's colours. assets/sprites/rhythm_post.webp: one post, stacked end to end down each side (drawWoodRail, js/11-rhythm.js)."""
import os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = 'C:/kaitlyns-garden-song-art/shop items (designs Dec 24)/'; K = .68
# the opening he or she is seen through: under the awning's scallops, over the counter's back edge, between the two front posts
SCALLOPS = [(250, 338), (262, 348), (275, 352), (295, 345), (303, 330), (320, 345), (345, 352), (370, 343), (388, 318), (405, 335), (428, 341), (450, 335), (468, 308), (485, 325), (507, 330), (530, 322), (547, 300), (565, 314), (583, 319), (605, 313), (622, 288), (638, 302), (655, 307), (680, 300), (700, 280), (715, 290), (737, 293), (765, 285), (787, 250), (800, 263)]
OPEN = SCALLOPS + [(800, 514), (251, 609)]
BASE = [(0, 0), (952, 0), (952, 700), (872, 815), (864, 822), (258, 972), (214, 984), (198, 962), (44, 812), (0, 700)]                # (its own outline at the foot: the picture's soft shadow is outside it)


def cut(n, shade=None):
    a = cv2.imread(SRC + n)[:, :, :3]; m = (a.min(2) > 236).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); e = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, [i for i in range(1, k) if i in e or st[i, 4] > 900 and a[lab == i].min(1).mean() > 247]) & (m > 0); n2, l2, s2, _ = cv2.connectedComponentsWithStats((a.min(2) > 251).astype(np.uint8), connectivity=4); bg |= np.isin(l2, [i for i in range(1, n2) if s2[i, 4] > 46]); al = cv2.GaussianBlur((~bg).astype(np.float32), (0, 0), .9); al = np.clip((al - .45) / .5, 0, 1)
    ys, xs = np.where(al > .5); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return np.dstack([a[s], (al[s] * 255).astype(np.uint8)])


def fill(sh, pts):
    q = np.zeros((sh[0] * 4, sh[1] * 4), np.uint8); cv2.fillPoly(q, [np.int32(np.array(pts) * 4)], 255); return cv2.resize(q, (sh[1], sh[0]), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def small(p, w, h):
    f = p.astype(np.float32); f[..., :3] *= f[..., 3:] / 255; r = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA); r[..., :3] = np.where(r[..., 3:] > 1, r[..., :3] * 255 / np.maximum(r[..., 3:], 1), 0); return np.clip(r, 0, 255).astype(np.uint8)


def main():
    s = cut('festival stall.png'); h, w = s.shape[:2]; print('stall', s.shape); s[..., 3] = s[..., 3] * fill((h, w), BASE); hole = fill((h, w), OPEN)
    back, front = s.copy(), s.copy(); front[..., 3] = s[..., 3] * (1 - hole); back[..., 3] = s[..., 3] * cv2.dilate(hole, np.ones((9, 9), np.uint8))       # (a little of it under the front's edges)
    W, H = round(w * K), round(h * K); out = np.hstack([small(back, W, H), small(front, W, H)]); cv2.imwrite(HERE + '/assets/sprites/festival_stall.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 90]); print(out.shape)
    p = cut('rhythm post.png'); r = small(p, 168, round(p.shape[0] * 168 / p.shape[1])); cv2.imwrite(HERE + '/assets/sprites/rhythm_post.webp', r, [cv2.IMWRITE_WEBP_QUALITY, 90]); print('post', r.shape)
    if '--check' in sys.argv:
        on = lambda q: (q[..., :3] * (q[..., 3:] / 255.) + np.array([255, 60, 255]) * (1 - q[..., 3:] / 255.)).astype(np.uint8); a, b = on(out), on(r); b = cv2.copyMakeBorder(b, 0, max(0, a.shape[0] - b.shape[0]), 0, 0, cv2.BORDER_CONSTANT)[:a.shape[0]]; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([a, b]))


if __name__ == '__main__': main()
