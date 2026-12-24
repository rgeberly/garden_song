"""Big Bro's Backyard (js/67-backyard.js; Dec 21, 2026): the yard behind the bistro by season and Chason with his kick pads.
    python tools/build_backyard.py [--yard] [--chason] [--rivals [--check FILE]]
From the art folder's backyard/: backyard_<season>.png -> assets/scenes/backyard_<season>.jpg, and `chason <pose>.png` (on plain
grey) -> assets/sprites/backyard_chason.webp and js/data/backyard.js: YARD_ART, one [x, y, w, h, ax, k] a pose: where it is in
the sheet, how far along it his middle is (between his feet), his size steady from pose to pose (SIZE: his head, cap to beard, measures it; his cap's width did until Dec 21, but its bill makes it wider from the side, so he shrank holding the pads).
The villagers she can challenge (Dec 21): backyard/rivals/`<id> <high|body|low>.png`, each one still of a kick facing right, on
AutoSprite's grey (and `doc ready.png`, `colette ready.png`: how those two stand; `doc gi.png` is only what his outfit was made
from), and two sheets of 512 px cells, `doc ready-spritesheet.png` (his stance, a loop) and `colette kick-spritesheet.png` (her
one kick) -> assets/sprites/backyard_rivals.webp and YARD_RIVAL_ART in js/data/backyard.js: by id, each pose [x, y, w, h, ox, oy,
tx, ty] (where it is in the sheet; where to draw it from their standing foot; where the kicking foot's tip is from there), and
`anim`: {name: [[x, y, w, h, ox, oy], ...]}. All in the px of their walking sheets (build_people.py: FOLK_ART's h), so the game
draws them at the same size, and with the same thin line round them (outline.even_line)."""
import json, os, re, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
SRC = 'C:/kaitlyns-garden-song-art/backyard/'
TALL = 470                 # (his resting picture's height in the sheet)
# how tall his head is in each picture, cap's top to beard's end, against the resting one's (they were drawn nearly alike)
SIZE = {'rest': 1, 'high': 1.03, 'body': 1.03, 'low': 1, 'shield': 1.06, 'knocked': 1.1}


def cut(p):
    """off its grey: in from the edges, the grey caught between his legs and arms, and the painted shadow under him"""
    im = cv2.imread(p); bg = np.median(np.concatenate([im[:8].reshape(-1, 3), im[:, :8].reshape(-1, 3), im[:, -8:].reshape(-1, 3)]), 0)
    c = im.astype(np.int16); d = np.abs(c - bg).max(2); grey = (np.ptp(c, axis=2) < 14)
    like = ((d < 13) | (grey & (c.mean(2) > bg.mean() - 62) & (c.mean(2) < bg.mean() + 14))).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(like, connectivity=4); H, W = like.shape; out = np.zeros((H, W), bool)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    for i in range(1, n):
        if i in edge or (st[i, 4] > 260 and np.median(d[lab == i]) < 9): out |= lab == i
    a = np.where(out, 0, 255).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0).astype(np.uint8), connectivity=8)
    big = 1 + np.argmax(st[1:, 4]); a[(lab != big)] = 0
    a = cv2.erode(a, np.ones((3, 3), np.uint8)); a = cv2.GaussianBlur(a, (3, 3), 0); return np.dstack([im, a])


def chason():
    P = {}
    for k, big in SIZE.items():
        a = cut(SRC + f'chason {k}.png'); ys, xs = np.nonzero(a[..., 3] > 40); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        s = TALL / (P['rest'][1] if P else a.shape[0]) / big
        if not P: rest_h = a.shape[0]
        im = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); f = im[int(im.shape[0] * .93):, :, 3].any(0).nonzero()[0]
        P[k] = (im, rest_h, round((f.min() + f.max()) / 2))
    W = sum(p[0].shape[1] + 2 for p in P.values()); H = max(p[0].shape[0] for p in P.values()); S = np.zeros((H, W, 4), np.uint8); x = 0; M = {}
    for k, (im, _, ax) in P.items():
        h, w = im.shape[:2]; S[:h, x:x + w] = im; M[k] = [x, 0, w, h, int(ax)]; x += w + 2
    cv2.imwrite(os.path.join(ROOT, 'assets/sprites/backyard_chason.webp'), S, [cv2.IMWRITE_WEBP_QUALITY, 92])
    with open(os.path.join(ROOT, 'js/data/backyard.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* Chason with his kick pads (tools/build_backyard.py): [x, y, w, h, his middle] by pose; YARD_TALL: his resting height there */\nconst YARD_TALL=%d, YARD_ART=%s;\n' % (TALL, json.dumps(M, separators=(',', ':'))))
    print(S.shape, M)


def yard():
    for s in ('spring', 'summer', 'fall', 'winter'):
        im = cv2.imread(SRC + f'backyard_{s}.png')
        if im is not None: cv2.imwrite(os.path.join(ROOT, f'assets/scenes/backyard_{s}.jpg'), cv2.resize(im, (1800, 1800), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 85])


# ---------- the rivals ----------
RIVALS = ['gerald', 'ginger', "cap'n", 'scooter', 'lil', 'phil', 'doc', 'colette']
LEAN = {'high': 0.97, 'body': 0.97, 'low': 0.95, 'ready': 1.0}      # how tall they stand in a pose, against standing straight
LEAN_OF = {('doc', 'ready'): 0.96}
# where the top of her head is (a share of the picture's height): her umbrella is above it
TOP = {('colette', 'high'): 0.183, ('colette', 'body'): 0.183, ('colette', 'low'): 0.215, ('colette', 'ready'): 0.283}
ANIMS = {'doc': ('ready', 'doc ready-spritesheet.png', 2, (0, 25)), 'colette': ('kick', 'colette kick-spritesheet.png', 1, (4, 15))}     # (name, sheet, every nth frame, of which frames: hers stands still but for these)


def folk_h():
    s = open(os.path.join(ROOT, 'js/data/folk.js'), encoding='utf-8').read()
    return {k: v['h'] for k, v in json.loads(re.search(r'const FOLK_ART=(\{.*?\});', s, re.S).group(1)).items()}


def stands(a, who, pose):
    """in a cut-out picture: its standing foot (x, the lowest row), the top of the head, and the kicking foot's tip"""
    al = a[..., 3] > 60; H, W = al.shape; ys, xs = np.nonzero(al); bot = ys.max()
    f = np.nonzero(al[int(bot - H * 0.012):bot + 1].any(0))[0]; fx = (f.min() + f.max()) / 2
    if (who, pose) in TOP: top = TOP[who, pose] * H
    else:
        band = al[:, max(0, int(fx - 0.17 * W)):int(fx + 0.08 * W)]; top = np.nonzero(band.any(1))[0].min()      # (her head's over her standing foot, leaning back a little: not a foot kicked higher, nor a hand flung up)
    low = al.copy(); low[:int(top)] = False; cs = np.nonzero(low.any(0))[0]; r = cs.max()
    ty = np.nonzero(low[:, int(r - W * 0.03):r + 1].any(1))[0]
    return fx, bot, top, r, (ty.min() + ty.max()) / 2


def lined(im):
    import outline
    return outline.even_line(cv2.copyMakeBorder(im, 3, 3, 3, 3, cv2.BORDER_CONSTANT), outline.MAP_T, own_dark=True)


def trimmed(im, ax, ay):
    """a frame cut to what's in it, and where that is from its foot at ax, ay"""
    ys, xs = np.nonzero(im[..., 3] > 8); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return im[y0:y1, x0:x1], int(round(x0 - ax)), int(round(y0 - ay))


def rivals(check=None):
    FH = folk_h(); R = SRC + 'rivals/'; pics = []; M = {}; kept = {}
    for who in RIVALS:
        M[who] = {}
        for pose in ('high', 'body', 'low', 'ready'):
            p = R + f'{who} {pose}.png'
            if not os.path.exists(p): continue
            a = cut(p); fx, bot, top, tx, ty = stands(a, who, pose)
            s = FH[who] * LEAN_OF.get((who, pose), LEAN[pose]) / (bot - top)
            im = lined(cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)); ax, ay = fx * s + 3, bot * s + 3
            t, ox, oy = trimmed(im, ax, ay); pics.append((who, pose, t)); M[who][pose] = [ox, oy, int(round(tx * s + 3 - ax)), int(round(ty * s + 3 - ay))]
            kept[who, pose] = (bot - np.nonzero((a[..., 3] > 60).any(1))[0].min()) * s            # (how tall all of it is, umbrella and all)
        if who in ANIMS and os.path.exists(R + ANIMS[who][1]) and (who, 'ready') in kept:
            name, f, step, (f0_, f1_) = ANIMS[who]; sh = cv2.imread(R + f, cv2.IMREAD_UNCHANGED); C = 512; cells = [sh[y:y + C, x:x + C] for y in range(0, sh.shape[0], C) for x in range(0, sh.shape[1], C)]
            cells = [c for c in cells if (c[..., 3] > 60).sum() > 400]
            a0 = cells[0][..., 3] > 60; ys = np.nonzero(a0.any(1))[0]; s = kept[who, 'ready'] / (ys.max() - ys.min())      # (its first frame is the standing picture)
            f0 = np.nonzero(a0[int(ys.max() - C * 0.012):ys.max() + 1].any(0))[0]; ax, ay = (f0.min() + f0.max()) / 2 * s + 3, ys.max() * s + 3
            for i, c in enumerate(cells[f0_:f1_:step]):
                big = (c[..., 3] > 60).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(big, connectivity=8); c = c.copy(); c[lab != 1 + np.argmax(st[1:, 4])] = 0
                t, ox, oy = trimmed(lined(cv2.resize(c, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)), ax, ay); pics.append((who, (name, i), t))
                M[who].setdefault('anim', {}).setdefault(name, []).append([ox, oy])
    # packed in rows
    Wd = 2040; x = y = rowh = 0; at = []
    for who, pose, t in pics:
        h, w = t.shape[:2]
        if x + w > Wd: x = 0; y += rowh + 2; rowh = 0
        at.append((x, y)); x += w + 2; rowh = max(rowh, h)
    S = np.zeros((y + rowh, Wd, 4), np.uint8)
    for (who, pose, t), (x, y) in zip(pics, at):
        h, w = t.shape[:2]; S[y:y + h, x:x + w] = t
        if isinstance(pose, tuple): M[who]['anim'][pose[0]][pose[1]] = [x, y, w, h] + M[who]['anim'][pose[0]][pose[1]]
        else: M[who][pose] = [x, y, w, h] + M[who][pose]
    cv2.imwrite(os.path.join(ROOT, 'assets/sprites/backyard_rivals.webp'), S, [cv2.IMWRITE_WEBP_QUALITY, 90])
    p = os.path.join(ROOT, 'js/data/backyard.js'); js = open(p, encoding='utf-8').read().split('\n/* The villagers')[0].rstrip('\n') + '\n'
    js += '/* The villagers she can challenge (--rivals): by id, each kick [x, y, w, h, ox, oy, tx, ty] (drawn from their standing foot; the kicking foot\'s tip), and anim: frames [x, y, w, h, ox, oy]; in their walking sheets\' px */\nconst YARD_RIVAL_ART=%s;\n' % json.dumps(M, separators=(',', ':'))
    open(p, 'w', encoding='utf-8', newline='\n').write(js); print(S.shape, {k: list(v) for k, v in M.items()})
    if check:
        bg = np.full(S.shape[:2] + (3,), (200, 60, 255), np.uint8); al = S[..., 3:4] / 255.0; out = (S[..., :3] * al + bg * (1 - al)).astype(np.uint8)
        for who in M:
            for pose, v in M[who].items():
                if pose == 'anim': continue
                x, y, w, h, ox, oy, tx, ty = v; cv2.circle(out, (x - ox, y - oy), 3, (0, 255, 0), -1); cv2.circle(out, (x - ox + tx, y - oy + ty), 3, (0, 255, 255), -1)
        cv2.imwrite(check, out)


if __name__ == '__main__':
    A = sys.argv[1:]
    if not A or '--chason' in A: chason()
    if not A or '--yard' in A: yard()
    if '--rivals' in A: rivals(A[A.index('--check') + 1] if '--check' in A else None)
