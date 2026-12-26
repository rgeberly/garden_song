"""The village's notice board, seen straight on (Dec 25, 2026; the user's pick from the Good or bad page): python tools/build_board.py [--check FILE]
from the art folder's "shop items (designs Dec 24)/notice board 2.png" into assets/sprites/notice_board.webp: three pictures side by side, W x H each: the
board with every paper up, the same with its three big ones down (one is drawn back for each request: BOARD_NOTES, js/23-requests.js), and winter's snow to lay over either."""
import os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = 'C:/kaitlyns-garden-song-art/shop items (designs Dec 24)/notice board 2.png'; S = 4; W = 1024 * 3 // (S * 2)
NOTES = [(405, 302, 632, 606), (232, 268, 396, 478), (622, 266, 792, 472)]                # (each with its shadow, px of the picture)


def cork(a):
    """the cork behind the three: patches of the board's own bare cork, the seams hidden by blending at random edges"""
    o = a.copy(); rng = np.random.default_rng(4); bare = [(222, 268, 240, 640), (390, 268, 412, 636), (612, 480, 650, 636), (366, 606, 640, 640), (782, 268, 802, 640), (396, 268, 624, 308)]
    tone = a[486:636, 390:410].reshape(-1, 3).mean(0)
    for x0, y0, x1, y1 in NOTES:
        y = y0
        while y < y1:
            x = x0 - 4
            while x < x1:
                bx0, by0, bx1, by1 = bare[rng.integers(len(bare))]; w, h = min(rng.integers(22, 60), bx1 - bx0), min(rng.integers(22, 50), by1 - by0); sx, sy = rng.integers(bx0, bx1 - w + 1), rng.integers(by0, by1 - h + 1)
                X1, Y1 = min(x + w, x1), min(y + h, y1); w, h = X1 - x, Y1 - y
                if w > 3 and h > 3:
                    m = np.zeros((h, w), np.float32); m[2:-2, 2:-2] = 1; m = cv2.GaussianBlur(m, (0, 0), 1.6)[..., None]; r = o[y:Y1, x:X1].astype(np.float32); p = a[sy:sy + h, sx:sx + w].astype(np.float32); p = np.clip(p - p.mean((0, 1)) + tone, 0, 255); full = (o[y:Y1, x:X1] == a[y:Y1, x:X1]).all(2)[..., None]; o[y:Y1, x:X1] = np.where(full, p, r * (1 - m) + p * m)
                x += max(12, w - 8)
            y += 18
    return o


def snow(a, al):
    h, w = al.shape; o = np.zeros((h, w, 4), np.float32); X = np.arange(w); wob = lambda s, p: 4 * np.sin(X / 23 + s) + 3 * np.sin(X / 9.7 + s * 2) + p
    # (along the ridge, lying thick on both rows of shingles but for their lower edges, on the board's foot rail, and at the posts' feet)
    for y0, dep, x0, x1, s, slant in [(40, 26, 104, 918, 1, 0), (74, 30, 78, 946, 3, 0.55), (122, 46, 34, 990, 5, 0.8), (640, 11, 214, 812, 2, 0)]:
        for x in range(x0, x1):
            e = min(x - x0, x1 - x); ed = min(1, e / 26); y = y0 + (0 if not slant else max(0, 34 - e * 1.3) * slant); d = max(0, wob(s, dep)[x] * (ed ** .5)); a0, b0 = int(y - 3 * ed), int(y + d)
            if b0 <= a0: continue
            o[a0:b0, x, :3] = (252, 247, 243); o[a0:b0, x, 3] = 255; t = max(a0, b0 - 9); o[t:b0, x, :3] = (232, 214, 198); o[b0:b0 + 2, x] = (120, 96, 80, 200)
    for cx in (180, 846):
        yy, xx = np.mgrid[0:h, 0:w]; q = ((xx - cx) / 122) ** 2 + ((yy - 966 - 3 * np.sin(xx / 15)) / 19) ** 2; m = np.clip((1 - q) * 6, 0, 1); lit = np.clip((yy - 940) / 40., 0, 1)[..., None]; c = np.array([252, 247, 243.]) * (1 - lit) + np.array([236, 220, 206.]) * lit; o[..., :3] = np.where(m[..., None] > o[..., 3:] / 255, c, o[..., :3]); o[..., 3] = np.maximum(o[..., 3], m * 255)
    o[..., 3] = cv2.GaussianBlur(o[..., 3], (0, 0), 1.2); return o


def small(p):
    f = p.astype(np.float32); f[..., :3] *= f[..., 3:] / 255; r = cv2.resize(f, (W, W), interpolation=cv2.INTER_AREA); r[..., :3] = np.where(r[..., 3:] > 1, r[..., :3] * 255 / np.maximum(r[..., 3:], 1), 0); return np.clip(r, 0, 255).astype(np.uint8)


def main():
    a = cv2.imread(SRC)[:, :, :3]; pale = (a.min(2) > 226).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(pale, connectivity=4); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    bg = np.isin(lab, list(edge)); bg[700:960, 240:790] |= pale[700:960, 240:790] > 0
    for i in range(1, n):
        x, y, w, h, s = st[i]
        if s > 60 and (y + h < 345 and (x > 875 or x + w < 150)): bg |= lab == i
    bg = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)); al = np.clip(cv2.GaussianBlur(1 - bg.astype(np.float32), (0, 0), .8) * 1.25 - .12, 0, 1); yy = np.mgrid[0:1024, 0:1024][0]
    # (the pale ground painted round its feet: faded out, the village has grass of its own there)
    lum = a.astype(np.float32).min(2); al = np.where(yy > 938, al * np.clip((205 - lum) / 45, 0, 1), al)
    full = np.dstack([a, al * 255]); bare = np.dstack([cork(a), al * 255]); sn = snow(a, al); out = np.hstack([small(full), small(bare), small(sn)]); cv2.imwrite(HERE + '/assets/sprites/notice_board.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(out.shape)
    if '--check' in sys.argv:
        on = lambda q, c=(255, 60, 255): q[..., :3] * (q[..., 3:] / 255.) + np.array(c) * (1 - q[..., 3:] / 255.); b = on(small(bare)); s = small(sn); wt = b * (1 - s[..., 3:] / 255.) + s[..., :3] * (s[..., 3:] / 255.); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([on(small(full)), b, wt, on(small(full), (90, 150, 120))]).astype(np.uint8))


if __name__ == '__main__': main()
