#!/usr/bin/env python3
"""What the townsfolk do with their hands: python tools/build_folk_acts.py [id ...] [--check DIR]

Work and little habits (Phil's shaker, Lil's box of junk, Cap'n's fry) and the gestures they talk with, from the art folder's
people/<Folder>/acts/<name>_<dir>.png: AutoSprite sheets five across (256 px cells, 25 frames), one direction each, made from the
person's own standing frame. Into
  assets/sprites/folk_<id>_acts.webp   a sheet of its own for each person, fetched only while they're about (folkActs, js/80-village-life.js)
  js/data/folkacts.js                  FOLK_ACTS: {id: {img, rows: {<name>_<up|...|southwest>: [[x,y,w,h,ox,oy], ...]}}}, laid out as FOLK_ART's
Name ids to build just those; the rest stay as they are. To add one: put its sheet in acts/, and a line in ACTS if it needs anything
said about it (a talk_<dir> or any other <name>_<dir> is found by itself), then say when it's played in LIFE_ACTS (80-village-life.js).
Each is made the size of the person's standing frame that way (js/data/folk.js), feet on the same ground; run it again after
build_people.py changes someone's size."""
import os, re, sys, json
import cv2, numpy as np
ARGV, sys.argv = sys.argv, sys.argv[:1]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_people as P
import outline

OUT_JS = os.path.join(P.ROOT, 'js', 'data', 'folkacts.js')
SIDE = {'left': 'west', 'right': 'east'}
# by (id, name): tall: the figure's height in the sheet's first frame when something held up reaches above their head (else measured);
# k: a size over that; lerp: (first frame, last frame, size by the last): Lil's drawn bigger as she crouches; loose: that grey taken
# out of narrow gaps too (grey: how light it is, where not 126); asis: cut clean already; step: 1 every frame, 2 every other
ACTS = {('lil', 'crouch'): {'lerp': (6, 13, 0.80)}, ('lil', 'pet'): {'tall': 201, 'k': 0.80},
        ('chason', 'cook'): {'loose': 1}, ('chason', 'cook_up'): {'asis': 1}, ('doc', 'film'): {'tall': 201, 'loose': 1}, ('panama', 'talk'): {'loose': 1}, ('ginger', 'violin'): {'loose': 1, 'grey': 114},
        ('colette', 'sew'): {'tall': 266},          # (sitting: as tall as she'd be standing)
        ('gerald', 'water'): {'water': 'water_down (grey)'}}
# white left between things, by frame: anything pale inside the outline goes (the cell's px): the video's white between Panama's collar
# and the doll's leaves (the user, Dec 24)
WHITE = {('panama', 'whittle_down'): (range(5), [(134.5, 28), (152, 28), (152, 44), (143, 44), (139, 40), (134.5, 34.5)])}
# the frames played, where not all of them (Ruby's flung-back hair came out going the wrong way: she raises her hand to it, and down again)
SEQ = {('ruby', 'talk_west'): [0, 2, 4, 6, 8, 10, 10, 8, 6, 4, 2, 0], ('ruby', 'talk_east'): [0, 2, 4, 6, 8, 10, 10, 8, 6, 4, 2, 0]}
GREY_OWN = ('play', 'sing')          # (a dobro is that grey itself)
CELL, SHEET_W, PAD, Q = 256, 1024, 2, 82


def cells(im):
    c = im.shape[1] // 5
    return [im[r * c:(r + 1) * c, k * c:(k + 1) * c] for r in range(im.shape[0] // c) for k in range(5)]


def ungrey(f, loose=False, at=126):
    """the video's plain grey left between an arm and a head, or under a coat (flat patches of it), and the fringe it leaves"""
    c = f[..., :3].astype(int); v = c.mean(2).astype(np.float32); plain = (c.max(2) - c.min(2) < 13) & (f[..., 3] > 120); e = np.ones((3, 3), np.uint8)
    flat = plain & (cv2.dilate(v, e) - cv2.erode(v, e) < 11) & (np.abs(v - at) < 12); near = plain & (np.abs(v - at) < 20); gone = np.zeros(v.shape, bool)
    n, lab, st, _ = cv2.connectedComponentsWithStats(flat.astype(np.uint8), connectivity=8)
    for i in range(1, n):
        if st[i, 4] >= 12: gone |= lab == i
    if loose:
        n, lab, st, _ = cv2.connectedComponentsWithStats((plain & (np.abs(v - at) < 14)).astype(np.uint8), connectivity=4)
        for i in range(1, n):
            if st[i, 4] >= 18: gone |= lab == i
    if gone.any():
        for _ in range(3): gone |= (cv2.dilate(gone.astype(np.uint8), e) > 0) & near
        ring = (cv2.dilate(gone.astype(np.uint8), e) > 0) & ~gone & (np.abs(v - at) < 34) & (c.max(2) - c.min(2) < 24)
        f = f.copy(); f[gone | ring, 3] = 0
    return f, int(gone.sum())


def unwhite(f, line):
    m = np.zeros(f.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(np.array(line) * 16)], 1, 8, 4); c = f[..., :3].astype(int); pale = (m > 0) & (c.mean(2) > 80) & (c[..., 2] > c[..., 1] - 2) & ((c.min(2) > 95) & (c.max(2) - c.min(2) < 48) | (f[..., 3] < 235))
    f = f.copy(); f[pale, 3] = 0; return f, int(pale.sum())


def watering(f, g):
    """Gerald's can: the cut lost the rose of its spout and the water; both from the sheet left on its grey: (frame, water)"""
    c = g[..., :3].astype(np.float32); v = c.mean(2); body = f[..., 3] > 60; f = f.copy()
    left = np.zeros(v.shape, bool); xs = np.where(body[150:200])[1]; left[100:, :115] = True
    dark = ((v < 116) & left); dark[:120] = False; dark[160:] = False
    ys, xs = np.nonzero(dark & ~body); rose = np.zeros(v.shape, np.uint8)
    if len(xs): near = xs < xs.min() + 11; xs, ys = xs[near], ys[near]          # (the rose's own rim, not the spout's outline)
    if len(xs) > 8:
        hull = cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32)); cv2.fillConvexPoly(rose, hull, 1)
    rose = rose > 0; f[rose & (f[..., 3] < 250)] = np.dstack([g[..., :3], np.full(v.shape, 255, np.uint8)])[rose & (f[..., 3] < 250)]
    al = np.clip((v - 134) / 60, 0, 1); al[f[..., 3] > 60] = 0; al[:, 118:] = 0; al[:138] = 0
    w = np.zeros_like(f); w[..., :3] = (250, 240, 222); w[..., 3] = (al * 235).astype(np.uint8)
    return f, w


def build(pid, D, art, check):
    A = os.path.join(D, 'acts'); rows, frames, seen = {}, [], []
    for fn in sorted(os.listdir(A)):
        q = re.match(r'(.+)_(down|up|left|right|northeast|northwest|southeast|southwest)\.png$', fn)
        if not q: continue
        name, d = q.group(1), SIDE.get(q.group(2), q.group(2)); o = ACTS.get((pid, fn[:-4])) or ACTS.get((pid, name), {}); L = cells(cv2.imread(os.path.join(A, fn), -1)); W = [None] * len(L); got = 0
        if 'water' in o: L, W = map(list, zip(*[watering(f, g) for f, g in zip(L, cells(cv2.imread(os.path.join(A, o['water'] + '.png'), -1)))]))
        else:
            for i, f in enumerate(L if name not in GREY_OWN and 'asis' not in o else ()): L[i], n = ungrey(f, o.get('loose'), o.get('grey', 126)); got += n
        for i in WHITE.get((pid, fn[:-4]), ((),))[0]: L[i], n = unwhite(L[i], WHITE[(pid, fn[:-4])][1]); got += n
        ys = np.where((L[0][..., 3] > P.ALPHA).any(1))[0]; foot = int(np.median([np.where((f[..., 3] > P.ALPHA).any(1))[0][-1] for f in L])); idle = art['rows']['idle_' + d][0]
        k = (idle[3] - 4) / o.get('tall', ys[-1] - ys[0] + 1) * o.get('k', 1); gy = idle[5] + idle[3] - 2          # (gy: how far below the ground's point their feet are drawn)
        s0 = L[0][int(foot - 60):foot + 1, :, 3] > P.ALPHA; mid = np.nonzero(s0)[1].mean()                           # (over their feet)
        im = art['sheet'][idle[1]:idle[1] + idle[3], idle[0]:idle[0] + idle[2], 3] > P.ALPHA; low = int(60 * k); mx = idle[4] + np.nonzero(im[-low - 2:-2])[1].mean()
        key = name + '_' + d; rows[key] = []; step = o.get('step', 2 if name.startswith(('talk', 'mad')) else 1)
        for i in o.get('seq') or SEQ.get((pid, key)) or range(0, len(L), step):
            f, sc = L[i], k
            if 'lerp' in o: a, b, e = o['lerp']; t = min(1, max(0, (i - a) / (b - a))); sc = k * (1 + (e - 1) * t * t * (3 - 2 * t))
            ft = np.where((f[..., 3] > P.ALPHA).any(1))[0][-1] if 'lerp' in o else foot
            m = f[..., 3] > P.ALPHA; m = m | (W[i][..., 3] > 8) if W[i] is not None else m; yy, xx = np.where(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
            f[f[..., 3] < 8] = 0; R = lambda s: cv2.copyMakeBorder(cv2.resize(s[y0:y1, x0:x1], None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA), 2, 2, 2, 2, cv2.BORDER_CONSTANT)
            s = outline.even_line(R(f), outline.MAP_T, own_dark=True)
            if W[i] is not None:
                w = R(W[i]).astype(float); aw, ab = w[..., 3] / 255, s[..., 3] / 255.; al = ab + aw * (1 - ab); c = (s[..., :3] * ab[..., None] + w[..., :3] * (aw * (1 - ab))[..., None]) / np.maximum(al, 1e-3)[..., None]
                s = np.dstack([c, al * 255]).round().astype(np.uint8)
            rows[key].append(len(frames)); frames.append((s, int(round((x0 - mid) * sc + mx)) - 2, int(round((y0 - ft) * sc + gy)) - 3))
        print('   %-8s %-12s size %.3f, %2d frames%s' % (pid, key, k, len(rows[key]), ', %d px of grey taken out' % got if got else ''))
    order = sorted(range(len(frames)), key=lambda j: -frames[j][0].shape[0]); place, x, y, shelf = {}, 0, 0, 0
    for j in order:
        h, w = frames[j][0].shape[:2]
        if x + w + PAD > SHEET_W: x, y, shelf = 0, y + shelf + PAD, 0
        place[j] = (x, y); x += w + PAD; shelf = max(shelf, h)
    sheet = np.zeros((y + shelf, SHEET_W, 4), np.uint8)
    for j, (s, ox, oy) in enumerate(frames): px, py = place[j]; sheet[py:py + s.shape[0], px:px + s.shape[1]] = s
    tag = re.sub(r'[^a-z]', '', pid); name = 'folk_%s_acts.webp' % tag; cv2.imwrite(os.path.join(P.OUT_SPR, name), sheet, [cv2.IMWRITE_WEBP_QUALITY, Q])
    print('%-8s %d frames, sheet %dx%d (%d KB)' % (pid, len(frames), SHEET_W, y + shelf, os.path.getsize(os.path.join(P.OUT_SPR, name)) // 1024))
    if check:
        out = []
        for key, v in rows.items():
            I = art['rows']['idle_' + key.rsplit('_', 1)[1]][0]; T = [(art['sheet'][I[1]:I[1] + I[3], I[0]:I[0] + I[2]], I[4], I[5])] + [frames[j] for j in v[::max(1, len(v) // 13)]][:13]
            line = np.zeros((240, 1960, 3), float); line[:] = (150, 175, 160); line[215] = (80, 80, 80)
            for i, (s, ox, oy) in enumerate(T):
                x, y = 70 + i * 140 + ox, 215 + oy; s = s[:240 - y]; hh, ww = s.shape[:2]; x = max(0, x); ww = min(ww, 1960 - x); a = s[:, :ww, 3:] / 255.; line[y:y + hh, x:x + ww] = line[y:y + hh, x:x + ww] * (1 - a) + s[:, :ww, :3] * a
            out.append(line)
        cv2.imwrite(os.path.join(check, 'acts %s.png' % tag), np.vstack(out).astype(np.uint8))
    return {'img': 'assets/sprites/' + name, 'rows': {k: [[*place[j], frames[j][0].shape[1], frames[j][0].shape[0], frames[j][1], frames[j][2]] for j in v] for k, v in rows.items()}}


def main():
    a = ARGV[1:]; check = a.pop(a.index('--check') + 1) if '--check' in a else None; only = [q for q in a if q in P.FOLK]
    art = json.loads(re.search(r'const FOLK_ART=(.*);', open(P.OUT_JS, encoding='utf-8').read()).group(1)); acts = {}
    if os.path.exists(OUT_JS): acts = json.loads(re.search(r'const FOLK_ACTS=(.*);', open(OUT_JS, encoding='utf-8').read()).group(1))
    for pid, (folder, _) in P.FOLK.items():
        D = os.path.join(P.SRC, folder)
        if only and pid not in only or not os.path.isdir(os.path.join(D, 'acts')): continue
        A = dict(art[pid], sheet=cv2.imread(os.path.join(P.ROOT, art[pid]['img']), -1)); acts[pid] = build(pid, D, A, check)
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_folk_acts.py: what the townsfolk do with their hands, and how they talk (80-village-life.js) */\nconst FOLK_ACTS=%s;\n' % json.dumps(acts, separators=(',', ':')))


if __name__ == '__main__':
    main()
    import build_feet; build_feet.build()          # (where their feet are: their shadows)
