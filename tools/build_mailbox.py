"""The garden's mailbox (Dec 22, 2026): python tools/build_mailbox.py [--check DIR]

The art folder's maps/garden/mailbox.png and "mailbox flag up.png" (AutoSprite, painted to match the garden's bird feeder, its
door to the southeast, on plain grey) with AutoSprite's own cut of each beside them, "... (autosprite cut).png". Cut both ways
and combined: AutoSprite's alpha, plus anything solid joined to it that the grey cut finds. The post is made shorter (ROWS: the
rows of the plain post taken out), a snowy copy of each is made for winter, and all four go side by side into
assets/sprites/mailbox.webp (flag down, flag up, then the snowy two), K sprite px a garden px, with js/data/mailbox.js
(MAILBOX_ART: each frame's width and height, and its foot, the post's bottom middle).
"mailbox withered.png" (the same box years on, made from the flag-down picture: leaning, dented, its door hanging open on a
wasp nest) is the withered garden's, the opening's: cut the same way, its leaning post shortened along its lean (W_ROWS,
W_LEAN), and put after the four with a rectangle and foot of its own (MAILBOX_ART.withered: x, w, h, fx, fy).
"""
import os, sys, json, cv2, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ART = os.environ.get('KGS_ART', r'C:\kaitlyns-garden-song-art')
SRC = os.path.join(ART, 'maps', 'garden')
NAMES = ['mailbox', 'mailbox flag up']
POST_W = 70          # the post's width in the picture
GARDEN_POST = 6.1    # ... and in the garden (the feeder's is 6.75 garden px: this a little smaller, as the box is lower)
ROWS = (560, 750)    # rows of the post left out (it's the feeder's height as made: a mailbox is lower)
SEAM = 10            # rows blended over the join
K = 4                # sprite px a garden px (the painting has 3.56)
SNOW = (238, 240, 246)
W_ROWS = (610, 785)  # the withered one's post: rows left out ...
W_LEAN = -0.2        # ... and how far it leans (px across for each px down), so the piece below slides back under the one above


def read(p):
    a = cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_UNCHANGED)
    assert a is not None, p
    return a


def cut(name):
    g = read(os.path.join(SRC, name + '.png'))[..., :3].astype(np.float32)
    nb = read(os.path.join(SRC, name + ' (autosprite cut).png'))
    if nb.shape[:2] != g.shape[:2]: nb = cv2.resize(nb, (g.shape[1], g.shape[0]), interpolation=cv2.INTER_AREA)
    a_as = nb[..., 3].astype(np.float32) / 255
    # the grey, fitted as a plane well away from the thing
    far = cv2.erode((a_as == 0).astype(np.uint8), np.ones((41, 41), np.uint8)) > 0
    ys, xs = np.nonzero(far); A = np.c_[xs, ys, np.ones(len(xs))]
    Y, X = np.mgrid[0:g.shape[0], 0:g.shape[1]]; P = np.stack([X, Y, np.ones_like(X)], -1)
    bg = np.stack([(np.linalg.lstsq(A, g[..., c][far], rcond=None)[0] * P).sum(-1) for c in range(3)], -1)
    d = np.abs(g - bg).max(-1); sat = g.max(-1) - g.min(-1)
    ours = ((d > 18) | (sat > 26)).astype(np.uint8)
    ours = cv2.morphologyEx(ours, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    ff = (1 - ours).astype(np.uint8); cv2.floodFill(ff, np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8), (0, 0), 2)
    obj = (ff != 2).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(obj)
    body = lab == 1 + int(np.argmax(st[1:, 4]))
    # AutoSprite's alpha where it's joined to the body; our solid body added where it dropped something
    n2, lab2 = cv2.connectedComponents(((a_as > 0.02) | body).astype(np.uint8))
    keep = np.isin(lab2, np.unique(lab2[body]))
    al = np.where(keep, np.maximum(a_as, body.astype(np.float32)), 0)
    return np.dstack([g, al * 255]).astype(np.float32)


def shorter(im):
    a, b = ROWS
    top, bot = im[:a].copy(), im[b:].copy()
    # the post's own colour drifts a little down its length: ease the lower piece's first rows to the upper's last
    for i in range(SEAM):
        t = (i + 1) / (SEAM + 1)
        bot[i, :, :3] = im[a + i, :, :3] * (1 - t) + bot[i, :, :3] * t
    return np.vstack([top, bot])


def reds(im):
    al = im[..., 3] > 128; bgr = im[..., :3]
    r = (al & (bgr[..., 2] > bgr[..., 1] * 1.5) & (bgr[..., 2] > 120)).astype(np.uint8)
    return cv2.morphologyEx(r, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0


def shorter_leaning(im):
    a, b = W_ROWS; top, bot = im[:a].copy(), im[b:].copy(); dx = int(round((b - a) * -W_LEAN))
    bot = np.roll(bot, dx, axis=1); bot[:, :dx] = 0
    return np.vstack([top, bot])


def small(c, s):
    c = c.copy(); c[..., :3] *= c[..., 3:4] / 255                         # (premultiplied while it's made smaller)
    c = cv2.resize(c, (int(round(c.shape[1] * s)), int(round(c.shape[0] * s))), interpolation=cv2.INTER_AREA)
    a = np.maximum(c[..., 3:4], 1e-3); c[..., :3] = c[..., :3] / a * 255
    return np.clip(c, 0, 255).astype(np.uint8)


def withered(s):
    w = shorter_leaning(cut('mailbox withered'))
    ys, xs = np.nonzero(w[..., 3] > 8); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    pa = w[y1 - 30:y1 - 12, :, 3] > 128; px = np.nonzero(pa.any(0))[0]; fx = (px.min() + px.max() + 1) / 2
    return small(w[y0:y1, x0:x1], s), float((fx - x0) * s)


def snowy(im, box):
    """snow lying on the box's round top (box: the red of the flag-down picture, so the flag doesn't change where it lies)"""
    h, w = box.shape
    bgr = im[..., :3]; red = reds(im) & box
    out = im.copy()
    # how far below the box's top edge each pixel is, column by column
    top = np.where(box.any(0), box.argmax(0), h)
    Y = np.mgrid[0:h, 0:w][0]; dep = Y - top[None, :]
    span = np.where(box.any(0), box.sum(0), 1)
    # thick on the crown, thinning out down the near side; none on the door (the right end)
    xs = np.nonzero(box.any(0))[0]; x0, x1 = xs.min(), xs.max()
    edge = np.clip((np.arange(w) - x0) / 30.0, 0, 1) * np.clip((x1 - 95 - np.arange(w)) / 40.0, 0, 1)
    thick = (0.34 * span * edge)[None, :]
    rng = np.random.RandomState(7); wob = cv2.GaussianBlur(rng.rand(h, w).astype(np.float32), (0, 0), 9); wob = (wob - wob.mean()) / (wob.std() + 1e-6)
    m = (red & (dep < thick * (1 + 0.10 * wob))).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), 1.6); m = np.clip((m - 0.35) / 0.3, 0, 1) * red
    shade = 1 - 0.10 * np.clip(dep / np.maximum(thick, 1), 0, 1)       # a little bluer and darker toward its lower edge
    col = np.array(SNOW[::-1], np.float32)[None, None, :] * shade[..., None]; col[..., 2] -= 10 * (1 - shade) * 10
    out[..., :3] = bgr * (1 - m[..., None]) + np.clip(col, 0, 255) * m[..., None]
    # a dark line under the snow's edge, like the painting's
    e = cv2.dilate(m, np.ones((5, 5), np.uint8)) - m; e = np.clip(e, 0, 1) * red * (dep > 6)
    out[..., :3] = out[..., :3] * (1 - 0.45 * e[..., None]) + np.array([60, 50, 70], np.float32) * 0.45 * e[..., None]
    return out


def build(check=None):
    cuts = [shorter(cut(n)) for n in NAMES]
    al = np.maximum(cuts[0][..., 3], cuts[1][..., 3]) > 8
    ys, xs = np.nonzero(al); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    # the foot: the post's bottom middle (flag down's)
    pa = cuts[0][y1 - 30:y1 - 12, :, 3] > 128; px = np.nonzero(pa.any(0))[0]; fx = (px.min() + px.max() + 1) / 2
    s = GARDEN_POST / POST_W * K
    box = reds(cuts[0]); frames = cuts + [snowy(c, box) for c in cuts]
    out = []
    for f in frames: out.append(small(f[y0:y1, x0:x1], s))
    h, w = out[0].shape[:2]; pad = 2
    wi, wfx = withered(s); wh, ww = wi.shape[:2]; wx = (w + 2 * pad) * len(out)
    sheet = np.zeros((max(h, wh) + 2 * pad, wx + ww + 2 * pad, 4), np.uint8)
    for i, c in enumerate(out): sheet[pad:pad + h, i * (w + 2 * pad) + pad:i * (w + 2 * pad) + pad + w] = c
    sheet[pad:pad + wh, wx + pad:wx + pad + ww] = wi
    meta = {'src': 'assets/sprites/mailbox.webp', 'w': w + 2 * pad, 'h': h + 2 * pad, 'k': K,
            'fx': round(float((fx - x0) * s + pad), 1), 'fy': h + pad - 1, 'frames': ['down', 'up', 'down_snow', 'up_snow'],
            'withered': {'x': wx, 'w': ww + 2 * pad, 'h': wh + 2 * pad, 'fx': round(wfx + pad, 1), 'fy': wh + pad - 1}}
    if check:
        os.makedirs(check, exist_ok=True)
        for bgc, nm in (((255, 0, 255), 'pink'), ((0, 0, 0), 'black'), ((255, 255, 255), 'white')):
            a = sheet[..., 3:4] / 255.0; v = (sheet[..., :3] * a + np.array(bgc, np.float32) * (1 - a)).astype(np.uint8)
            cv2.imwrite(os.path.join(check, 'mailbox_on_%s.png' % nm), cv2.resize(v, None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST))
        cv2.imwrite(os.path.join(check, 'mailbox_sheet.png'), sheet)
        print('check ->', check, meta); return meta
    ok, buf = cv2.imencode('.webp', sheet, [cv2.IMWRITE_WEBP_QUALITY, 101]); assert ok
    buf.tofile(os.path.join(ROOT, 'assets', 'sprites', 'mailbox.webp'))
    with open(os.path.join(ROOT, 'js', 'data', 'mailbox.js'), 'w', newline='\n') as f:
        f.write('/* the garden\'s mailbox (tools/build_mailbox.py) */\nconst MAILBOX_ART=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('wrote', meta, len(buf), 'bytes')
    return meta


if __name__ == '__main__':
    build(sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None)
