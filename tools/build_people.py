#!/usr/bin/env python3
"""Townsfolk walking about town: python tools/build_people.py

From the art folder's people/<Folder>/ (FOLK below), each person's AutoSprite sheets (256 px
cells, 25 frames): <...>iso_idle_<dir>.png and <...>iso_walk_<dir>.png for all eight
directions (down, up, left, right, northeast, northwest, southeast, southwest; none mirrored),
into
  assets/sprites/folk_<id>.webp   every other frame of each, packed trimmed
  assets/sprites/portrait_<id>.png             their portrait (people/<Folder>/<x> portrait.png)
  assets/sprites/portrait_<id>-standing.png    head and shoulders from their standing picture
  js/data/folk.js                 FOLK_ART and FOLK_FACES
They're drawn like Kaitlyn (sheet px are device px): each one's standing figure (idle facing
down, first frame) is FIG_H x their height against hers (TALL) px tall. Each frame keeps its
place against the others, around the middle of the direction's frames (the median of their
centroids) and the ground, found like build_kaitlyn.py's: standing, under the feet; walking,
from how tall they stand walking against standing in the side views, so they don't hop when
they start or stop. A frame is [x,y,w,h,ox,oy]: its place in the sheet, and its top left from
the point on the ground under the middle of them."""
import os, re, glob, json
import sys
import cv2, numpy as np
import outline
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ARGV, sys.argv = sys.argv, sys.argv[:1]
import build_art as B

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = r'C:\kaitlyns-garden-song-art\people'
OUT_SPR = os.path.join(ROOT, 'assets', 'sprites')
OUT_JS = os.path.join(ROOT, 'js', 'data', 'folk.js')

# id: (folder, height against Kaitlyn's)
FOLK = {
    'lil': ('Lil Raisin', 0.98),
    'chason': ('Chason Huge', 1.08),
    "cap'n": ("Cap'n Dolph", 1.06),
    'doc': ('Doc McSleepy', 1.12),             # (Doctor Mick Sleepy; his folder keeps its old name; redrawn Dec 12)
    'phil': ('Phillip Stein', 1.10),           # (the bartender, after Gus)
    'scooter': ('Scooter Pluckett', 1.08),     # (Scooter Jangles Pluckett, the busker, after Milo)
    'colette': ('Sister Colette', 1.00),       # (the nun; crafting moved to her from Lil's)
}
# moves some have besides idle and walk: id: {kind in the game: the AutoSprite move's name}
# (Chason's high-stepping run, for his morning run: iso_custom_high_steps_<dir>)
EXTRA = {'chason': {'run': 'high_steps'}}
FIG_H = 165                  # Kaitlyn's standing figure in her sheet (build_kaitlyn.py)
PORTRAIT_H = 312             # as tall as Kaitlyn's portrait
CELL, ALPHA, PAD, STEP = 256, 20, 2, 2
DIRS = ['up', 'northeast', 'east', 'southeast', 'down', 'southwest', 'west', 'northwest']   # G.player.dir 0-7
FILE_DIR = ['up', 'northeast', 'right', 'southeast', 'down', 'southwest', 'left', 'northwest']
SHEET_W = 1024
WEBP_Q = 80


def sheet_of(folder, kind, d):
    # (AutoSprite's names: iso_walk_down.png, iso_walk_down-v1.png, or a custom move such as
    # iso_custom_walk1_down-trimmed.png; a browser's copy, "... (1).png", only if it's all there is)
    pat = re.compile(r'.*iso_(custom_)?%s\d*_%s(-v\d+)?(-trimmed)?( \(\d+\))?\.png$' % (kind, d), re.I)
    # (the newest, when an older version sits beside it: Chason's sheets next to Jason's)
    L = sorted((f for f in os.listdir(folder) if pat.match(f)), key=lambda f: (' (' in f, -os.path.getmtime(os.path.join(folder, f))))
    if not L:
        raise SystemExit('missing %s %s in %s' % (kind, d, folder))
    im = cv2.imread(os.path.join(folder, L[0]), cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
    # five frames across: 256 px cells, or bigger ones (Chason's idle facing down: 512) made 256
    cell = im.shape[1] // 5
    out = []
    for r in range(im.shape[0] // cell):
        for k in range(im.shape[1] // cell):
            c = im[r * cell:(r + 1) * cell, k * cell:(k + 1) * cell]
            if cell != CELL: c = cv2.resize(c, (CELL, CELL), interpolation=cv2.INTER_AREA)
            c = grey_cut(c)
            if (c[:, :, 3] > ALPHA).sum() > 200:
                out.append(c)
    return out


def grey_cut(c, least=150):
    """a frame left on AutoSprite's plain grey (when its background removal didn't take: Chason
    walking down) cut out: the grey from the edge in, grey caught between legs and arms, and a
    fringe of it (patches of at least `least` px); a frame that's already see-through round its edge is left as it is"""
    e = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    if (e[:, 3] > 200).mean() < 0.9: return c
    col = e[:, :3].astype(np.float32); bgc = np.median(col, axis=0)
    if np.abs(col - bgc).max(axis=1).mean() > 12 or bgc.min() < 90: return c       # (not a plain background)
    out = B.remove_edge_colour(c.copy(), tol=18, flat=True)
    px = c[..., :3].astype(np.float32)
    near = ((np.abs(px - bgc).max(axis=2) < 12) & (out[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    for i in range(1, n):
        if st[i, 4] >= least: out[lab == i, 3] = 0           # (big: grey lettering on an apron stays)
    clear = (out[..., 3] == 0).astype(np.uint8)
    ring = cv2.dilate(clear, np.ones((3, 3), np.uint8)).astype(bool) & (out[..., 3] > 0)
    out[ring & (np.abs(px - bgc).max(axis=2) < 26), 3] = 0
    return out


def rows_of(f):
    return np.where((f[:, :, 3] > ALPHA).any(1))[0]


def measure(fr):
    tops = [rows_of(f)[0] for f in fr]
    bots = [rows_of(f)[-1] for f in fr]
    cs = [np.nonzero(f[:, :, 3] > ALPHA)[1].mean() for f in fr]
    return dict(top=float(np.median(tops)), bot=float(np.median(bots)), botmax=float(max(bots)), mid=float(np.median(cs)))


def white_cut(a, cut_low=True):
    """a picture on white, cut out: GrabCut, started from the white flood's guess (white that
    reaches the edge is probably background, the rest probably the picture; the very edge
    is background), so soft white clothes against the white aren't flooded away. cut_low
    False: a portrait cut off at the bottom, whose clothes run into the bottom edge (and the
    sides low down) - there the edge is the picture's"""
    if a.shape[2] == 4:
        al = a[..., 3:4] / 255.
        a = (a[..., :3] * al + 255 * (1 - al)).astype(np.uint8)
    h, w = a.shape[:2]
    flood = B.remove_white(cv2.cvtColor(a, cv2.COLOR_BGR2BGRA), 0, pixel=True)[..., 3] < 128
    mask = np.where(flood, cv2.GC_PR_BGD, cv2.GC_PR_FGD).astype(np.uint8)
    c = a.astype(np.int16); white = (c.min(2) > 240) & (c.max(2) - c.min(2) < 12)
    edge = np.zeros((h, w), bool); edge[:3] = True; edge[:, :3] = True; edge[:, -3:] = True; edge[-3:] = True
    if not cut_low:
        edge[int(h * 0.55):] = False; edge[:3] = True; edge[:int(h * 0.55), :3] = True; edge[:int(h * 0.55), -3:] = True
    mask[edge & white] = cv2.GC_BGD
    bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
    cv2.grabCut(a, mask, None, bgd, fgd, 5, cv2.GC_INIT_WITH_MASK)
    fg = np.isin(mask, [1, 3]).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1: fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    al = cv2.GaussianBlur(fg * 255, (3, 3), 0)
    return np.dstack([a, al]).astype(np.uint8)


def plain_cut(a):
    """a standing picture cut out: on white, white_cut; on a plain colour (grey, as Kaitlyn's
    was made), that colour from the edge in (build_art's remove_edge_colour), and patches of
    it caught between an arm and the body"""
    if a.shape[2] == 3: a = cv2.cvtColor(a, cv2.COLOR_BGR2BGRA)
    c = a[..., :3].astype(np.float32)
    bgc = np.median(np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]), axis=0)
    if bgc.min() > 225: return white_cut(a)
    out = B.remove_edge_colour(a, tol=16)
    # patches of it caught inside (between curls of hair: small ones too), then a fringe of it
    # left against what's been cleared; tight enough to keep a grey camo cap whole
    near = ((np.abs(c - bgc).max(axis=2) < 14) & (out[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near, connectivity=4)
    for i in range(1, n):
        if st[i, 4] >= 12: out[lab == i, 3] = 0
    clear = (out[..., 3] == 0).astype(np.uint8)
    ring = cv2.dilate(clear, np.ones((3, 3), np.uint8)).astype(bool) & (out[..., 3] > 0)
    out[ring & (np.abs(c - bgc).max(axis=2) < 24), 3] = 0
    return out


def portrait_cut(a):
    """a portrait cut off at the bottom: GrabCut in a box round the whole picture, padded
    with white at the top and sides and with its bottom rows run on below it, so the clothes
    running into the bottom edge stay"""
    if a.shape[2] == 4:
        al = a[..., 3:4] / 255.
        a = (a[..., :3] * al + 255 * (1 - al)).astype(np.uint8)
    h, w = a.shape[:2]; p = int(max(h, w) * 0.06)
    big = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_CONSTANT, value=(255, 255, 255))
    big[p + h:, p:p + w] = a[-1:]
    mask = np.zeros(big.shape[:2], np.uint8); bgd = np.zeros((1, 65)); fgd = np.zeros((1, 65))
    cv2.grabCut(big, mask, (p // 2, p // 2, w + p, h + p + p // 2), bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
    fg = np.isin(mask, [1, 3]).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1: fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    al = cv2.GaussianBlur(fg[p:p + h, p:p + w] * 255, (3, 3), 0)
    return np.dstack([a, al]).astype(np.uint8)


def trim(a):
    ys, xs = np.where(a[..., 3] > ALPHA)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def portrait(path, fn):
    a = trim(portrait_cut(cv2.imread(path, cv2.IMREAD_UNCHANGED)))
    a = cv2.resize(a, None, fx=PORTRAIT_H / a.shape[0], fy=PORTRAIT_H / a.shape[0], interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT_SPR, fn), a, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return 'assets/sprites/' + fn


def standing_face(path, fn):
    """head and shoulders from a full standing picture: a square from the top of the head down,
    centred on the head"""
    a = trim(plain_cut(cv2.imread(path, cv2.IMREAD_UNCHANGED)))
    H = a.shape[0]; side = int(H * 0.34)
    head = a[:int(H * 0.12)]
    cx = int(np.nonzero(head[..., 3] > ALPHA)[1].mean())
    x0 = max(0, min(a.shape[1] - side, cx - side // 2)) if a.shape[1] >= side else 0
    sq = np.zeros((side, side, 4), np.uint8)
    part = a[:side, x0:x0 + side]
    ox = (side - part.shape[1]) // 2
    sq[:part.shape[0], ox:ox + part.shape[1]] = part
    sq = cv2.resize(sq, (PORTRAIT_H, PORTRAIT_H), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT_SPR, fn), sq, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    return 'assets/sprites/' + fn


def build(pid, folder, tall_k):
    D = os.path.join(SRC, folder)
    extra = EXTRA.get(pid, {})
    kinds = ('idle', 'walk') + tuple(extra)
    S = {(k, i): sheet_of(D, extra.get(k, k), FILE_DIR[i]) for k in kinds for i in range(8)}
    M = {key: measure(fr) for key, fr in S.items()}
    ys = rows_of(S[('idle', 4)][0])
    scale = FIG_H * tall_k / (ys[-1] - ys[0] + 1)
    ground = {('idle', i): M[('idle', i)]['bot'] for i in range(8)}
    tall = np.mean([(M[('walk', i)]['botmax'] - M[('walk', i)]['top']) / (M[('idle', i)]['bot'] - M[('idle', i)]['top']) for i in (2, 6)])
    for k in kinds[1:]:              # (walking or running: from how tall they stand doing it, side on)
        tk = tall if k == 'walk' else np.mean([(M[(k, i)]['botmax'] - M[(k, i)]['top']) / (M[('idle', i)]['bot'] - M[('idle', i)]['top']) for i in (2, 6)])
        for i in range(8):
            I = M[('idle', i)]
            ground[(k, i)] = M[(k, i)]['top'] + (I['bot'] - I['top']) * tk
    frames, rows = [], {}
    for k in kinds:
        for i in range(8):
            key = k + '_' + DIRS[i]; rows[key] = []
            mid, g = M[(k, i)]['mid'], ground[(k, i)]
            for f in S[(k, i)][::STEP]:
                ys_, xs_ = np.where(f[:, :, 3] > ALPHA)
                y0, y1, x0, x1 = ys_.min(), ys_.max() + 1, xs_.min(), xs_.max() + 1
                s = cv2.resize(f[y0:y1, x0:x1], None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
                ox = int(round((x0 - mid) * scale)); oy = int(round((y0 - g) * scale))
                s = outline.even_line(cv2.copyMakeBorder(s, 2, 2, 2, 2, cv2.BORDER_CONSTANT), outline.MAP_T, own_dark=True)     # (their thin black line, as Kaitlyn's)
                rows[key].append(len(frames)); frames.append((s, ox - 2, oy - 2))
    # shelf packing, tallest first
    order = sorted(range(len(frames)), key=lambda j: -frames[j][0].shape[0])
    place, x, y, shelf = {}, 0, 0, 0
    for j in order:
        h, w = frames[j][0].shape[:2]
        if x + w + PAD > SHEET_W:
            x, y, shelf = 0, y + shelf + PAD, 0
        place[j] = (x, y); x += w + PAD; shelf = max(shelf, h)
    H = y + shelf
    sheet = np.zeros((H, SHEET_W, 4), np.uint8)
    for j, (s, ox, oy) in enumerate(frames):
        px, py = place[j]; sheet[py:py + s.shape[0], px:px + s.shape[1]] = s
    name = 'folk_' + re.sub(r'[^a-z]', '', pid) + '.webp'
    cv2.imwrite(os.path.join(OUT_SPR, name), sheet, [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    meta = {'img': 'assets/sprites/' + name, 'h': round(FIG_H * tall_k),
            'rows': {k: [[*place[j], frames[j][0].shape[1], frames[j][0].shape[0], frames[j][1], frames[j][2]] for j in v] for k, v in rows.items()}}
    # faces for the talk box
    pics = [f for f in os.listdir(D) if f.lower().endswith(('.png', '.jpg', '.jpeg')) and 'iso_' not in f.lower() and os.path.isfile(os.path.join(D, f))]
    por = next((f for f in pics if 'portrait' in f.lower()), None)
    stand = next((f for f in pics if os.path.splitext(f)[0].lower() in (folder.lower(), folder.split()[0].lower(), pid)), None) \
        or next((f for f in pics if 'portrait' not in f.lower() and os.path.splitext(f)[0].lower().split()[0] == folder.lower().split()[0]), None)
    rest = [f for f in pics if 'portrait' not in f.lower() and f.lower() != 'proxy.png']
    if not stand and len(rest) == 1: stand = rest[0]          # (Chason's is still jason.png)
    tag = re.sub(r'[^a-z]', '', pid)
    face = {}
    if por: face['portrait'] = portrait(os.path.join(D, por), 'portrait_%s.png' % tag)
    if stand: face['standing'] = standing_face(os.path.join(D, stand), 'portrait_%s-standing.png' % tag)
    print('%-6s %d frames, sheet %dx%d (%d KB), scale %.3f, walk/stand %.3f, portrait %s, standing %s' % (
        pid, len(frames), SHEET_W, H, os.path.getsize(os.path.join(OUT_SPR, name)) // 1024, scale, tall, por, stand))
    return meta, face


# Pets' faces, from a picture elsewhere in the art folder: id: (picture, the square to crop as
# shares of it: x, y, side). Bella, Lil's dog, is a small Tricky Woo (the pest's own art).
PET_FACES = {'bella': (os.path.join(os.path.dirname(SRC), 'enemies', 'tricky woo.png'), 0.21, 0.22, 0.36)}


def pet_face(pid, path, fx, fy, side):
    a = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if a.shape[2] == 3: a = cv2.cvtColor(a, cv2.COLOR_BGR2BGRA)
    a = B.remove_white(a, 0, pixel=True)
    H, W = a.shape[:2]; x0, y0, n = int(fx * W), int(fy * H), int(side * min(W, H))
    sq = cv2.resize(a[y0:y0 + n, x0:x0 + n], (PORTRAIT_H, PORTRAIT_H), interpolation=cv2.INTER_AREA)
    fn = 'portrait_%s.png' % pid
    cv2.imwrite(os.path.join(OUT_SPR, fn), sq, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print('%-6s face from %s' % (pid, os.path.basename(path)))
    return {'portrait': 'assets/sprites/' + fn}


def main():
    art, faces = {}, {}
    for pid, (folder, k) in FOLK.items():
        art[pid], faces[pid] = build(pid, folder, k)
    for pid, (path, fx, fy, side) in PET_FACES.items():
        faces[pid] = pet_face(pid, path, fx, fy, side)
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_people.py: townsfolk standing and walking, all eight directions, and their faces */\n')
        fh.write('const FOLK_ART=%s;\n' % json.dumps(art, separators=(',', ':')))
        fh.write('const FOLK_FACES=%s;\n' % json.dumps(faces, separators=(',', ':')))


if __name__ == '__main__':
    main()
