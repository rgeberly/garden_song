#!/usr/bin/env python3
"""Dizzy, Sunshine's old dog (Dec 20, 2026; the user's own AutoSprite sheets, in the art folder's party/Dizzy/, 256 px cells four across):
   python tools/build_dizzy.py [--check DIR]
On the map: standing (iso_idle_<dir>), walking (her limp: iso_custom_limp_<dir>) and running (iso_custom_sad_run_<dir>), the eight ways,
each row a whole loop (STRIDES in it); falling down the steps (iso_custom_tumble_down_x_right, turned round to face
left), asleep (iso_custom_dog_sleep_right), getting up from that (get up) and soaked and shivering (soaked shiver), both Dec 25: assets/sprites/dizzy_map.webp and js/data/dizzy.js's DIZZY_MAP, laid out as the townsfolk's
are ([x,y,w,h, its top left from her feet]). In a fight: her stance and her bite (assets/sprites/dizzy.webp, DIZZY_ART, laid out as
PARTY_ART's members, each frame with a fifth number, 2: it's in a sheet of her own, OWN_SHEET in js/12-battle.js). Her portrait is her
head and shoulders from her front view (Dizzy front.png), to match how she looks about the place.
As a puppy, for the ending (Dec 21, made in AutoSprite from her stance: 'Dizzy as a puppy.png', iso_puppy_run_<dir>): assets/sprites/dizzy_pup.webp
and DIZZY_PUP, laid out as DIZZY_MAP, as tall as she is there (the ending draws her smaller)."""
import json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_people as BP, outline, dizzy_collar as DC
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SPR = os.path.join(HERE, 'assets', 'sprites'); SRC = 'C:/kaitlyns-garden-song-art/party/Dizzy/'
MAP_H = 62           # how tall she stands on the map, sheet px (Kaitlyn's 165)
TALL = 73            # and in a fight (Tituba's 87, Kaitlyn's 197): as big beside Kaitlyn as on the map (it was 100, her head bigger than Kaitlyn's: the user, Dec 24)
CELL = 256
PUP_RUN, PUP_STRIDES = 1.9, 7      # as a puppy: how much smaller her running sheets are than her standing picture, and the strides in a row
# her fall: the video draws away from her as she slips, so she'd shrink by a quarter (the user, Dec 28): how much bigger each frame's made, the last for all the rest;
# and how far down the first ones are set (px of the sheet), her paws back on the step
TUMBLE_BIG, TUMBLE_DOWN = (1, 1.34, 1.31, 1.23, 1.2), {1: 36, 2: 32, 3: 10}
BED_K = 0.95         # asleep and getting up, drawn a little bigger than she stands facing left, as she does once she's up (the user, Dec 29)
STRIDES = {'walk': 3, 'run': 6}      # (how many strides a row holds: her poses come back every 5 and a third frames, and every 2 and two thirds)


def cells(name):
    a = cv2.imread(SRC + 'Dizzy-' + name + '.png', cv2.IMREAD_UNCHANGED); at = SRC + 'atlas/Dizzy-' + name + '.json'; c = a.shape[1] // CELL
    n = len(json.load(open(at, encoding='utf8'))['frames']) if os.path.exists(at) else c * (a.shape[0] // CELL)
    return [a[i // c * CELL:i // c * CELL + CELL, i % c * CELL:i % c * CELL + CELL] for i in range(n)]


def pack(frames, W):
    order = sorted(range(len(frames)), key=lambda j: -frames[j].shape[0]); at, x, y, line = {}, 0, 0, 0
    for j in order:
        h, w = frames[j].shape[:2]
        if x + w + 2 > W: x, y, line = 0, y + line + 2, 0
        at[j] = (x, y); x += w + 2; line = max(line, h)
    out = np.zeros((y + line, W, 4), np.uint8)
    for j, f in enumerate(frames): out[at[j][1]:at[j][1] + f.shape[0], at[j][0]:at[j][0] + f.shape[1]] = f
    return out, at


def around(frames, least=None):
    """the box round all of a row's frames: each is made smaller by the same one, or a frame a px taller sits a px off from the last (she jiggled: the user, Dec 29)"""
    B = [(np.where(m.any(1))[0], np.where(m.any(0))[0]) for m in (f[..., 3] > (BP.ALPHA if least is None else least) for f in frames)]; return min(b[0][0] for b in B), max(b[0][-1] for b in B) + 1, min(b[1][0] for b in B), max(b[1][-1] for b in B) + 1


def cut(f, k, mid, ground, line=outline.MAP_T, box=None):
    """a frame trimmed (to box, if there is one: around), sized and given her thin line; and its top left from her feet"""
    y0, y1, x0, x1 = box or around([f]); p = f[y0:y1, x0:x1].astype(np.float32); a = p[..., 3:] / 255
    p = cv2.resize(np.dstack([p[..., :3] * a, p[..., 3]]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a = np.maximum(p[..., 3:], 1) / 255
    p = np.dstack([np.clip(p[..., :3] / a, 0, 255), p[..., 3]]).astype(np.uint8)
    return outline.even_line(cv2.copyMakeBorder(p, 2, 2, 2, 2, cv2.BORDER_CONSTANT), line, own_dark=True), round((x0 - mid) * k) - 2, round((y0 - ground) * k) - 2


def cut_layer(f, l, k, box=None):
    """her collar's picture trimmed and sized just as her frame is, to lie over it"""
    y0, y1, x0, x1 = box or around([f]); p = l[y0:y1, x0:x1].astype(np.float32); a = p[..., 3:] / 255
    p = cv2.resize(np.dstack([p[..., :3] * a, p[..., 3]]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a = np.maximum(p[..., 3:], 1) / 255
    return cv2.copyMakeBorder(np.dstack([np.clip(p[..., :3] / a, 0, 255), p[..., 3]]).astype(np.uint8), 2, 2, 2, 2, cv2.BORDER_CONSTANT)


def collar(name, fr, flipped=False):
    """her red collar on each frame of a sheet (tools/dizzy_collar.py), turned round with it"""
    o = [cv2.flip(f, 1) for f in fr] if flipped else fr; L = [DC.layer(f, P, name) for f, P in zip(o, DC.points(name, o))]; return [cv2.flip(l, 1) for l in L] if flipped else L


def brindle(frames):
    """a puppy's coat (the user, Dec 27: she's grey only because she's old): warm brown with dark stripes across her, going with her body from frame to frame; her collar,
    tongue, eyes, nose and outline are left. frames: one row of hers, as they're drawn"""
    C = []
    for f in frames:
        ys, xs = np.nonzero(f[..., 3] > 128); P = np.stack([xs, ys]).astype(np.float32); c = P.mean(1); w, v = np.linalg.eigh(np.cov(P)); C.append((c, v[:, 1]))
    ax = C[0][1]; ax = sum((a if a @ ax > 0 else -a) for _, a in C); ax /= np.linalg.norm(ax); ax = ax if ax[0] > 0 or (abs(ax[0]) < .3 and ax[1] > 0) else -ax; n = np.array((-ax[1], ax[0]))
    out = []
    for f, (c, _) in zip(frames, C):
        h, w = f.shape[:2]; y, x = np.mgrid[:h, :w].astype(np.float32); u = (x - c[0]) * ax[0] + (y - c[1]) * ax[1]; v = (x - c[0]) * n[0] + (y - c[1]) * n[1]
        bgr = f[..., :3].astype(np.float32); hs = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV).astype(int); L = bgr @ np.array((.114, .587, .299), np.float32)
        red = ((hs[..., 1] > 105) & ((hs[..., 0] < 7) | (hs[..., 0] > 168)) & (hs[..., 2] > 60)).astype(np.float32); red = cv2.GaussianBlur(cv2.dilate(red, np.ones((2, 2))), (0, 0), .5)
        coat = np.clip((L - 22) / 22, 0, 1) * (1 - np.clip(red * 1.4, 0, 1))
        # by how light it was: dark chestnut, chestnut, caramel, tan (her old white mask no lighter than tan)
        X = (0, 45, 80, 115, 160, 255); col = np.dstack([np.interp(L, X, q) for q in ((10, 26, 44, 62, 82, 104), (16, 44, 80, 112, 140, 164), (24, 68, 124, 164, 190, 206))])
        wob = 1.7 * np.sin(v / 6.3 + 1.1 * np.sin(u / 11)) + 1.2 * np.sin(v / 3.4 + u / 17 + 2); s1 = np.sin((u + wob) * 2 * np.pi / 7.4 + .9 * np.sin(v / 4.1 + u / 19)); gate = np.clip(.55 + .6 * np.sin(u / 7.1 + v / 4.6 + .8) * np.sin(v / 5.9 - u / 13), .08, 1)
        st = np.clip((s1 - .12) * 2.2, 0, 1) * gate; col = col * (1 - 0.42 * st[..., None])
        o = bgr * (1 - coat[..., None]) + col * coat[..., None]; out.append(np.dstack([np.clip(o, 0, 255), f[..., 3]]).astype(np.uint8))
    return out


def puppy():
    """for the ending: her sheet, and what's where in it"""
    F, pups = [], {}; p = BP.plain_cut(cv2.imread(SRC + 'Dizzy as a puppy.png')); p = [cv2.resize(p, (CELL * 2, CELL * 2), interpolation=cv2.INTER_AREA)]
    M = BP.measure(p); k = MAP_H / (M['bot'] - M['top'])
    for i, d in enumerate(('east', 'west')): q = p if not i else [cv2.flip(p[0], 1)]; m = BP.measure(q); pups['idle_' + d] = []; c, ox, oy = cut(q[0], k, m['mid'], m['bot']); pups['idle_' + d].append((len(F), ox, oy)); F.append(c)
    k = k * PUP_RUN
    for i, d in enumerate(BP.FILE_DIR): fr = cells('iso_puppy_run_' + d); M = BP.measure(fr); pups['run_' + BP.DIRS[i]] = []; [(pups['run_' + BP.DIRS[i]].append((len(F), ox, oy)), F.append(c)) for c, ox, oy in (cut(f, k, M['mid'], M['botmax']) for f in fr)]
    for L in pups.values():
        for (j, _, _), f in zip(L, brindle([F[j] for j, _, _ in L])): F[j] = f
    ps, at = pack(F, 1024); cv2.imwrite(os.path.join(SPR, 'dizzy_pup.webp'), ps, [cv2.IMWRITE_WEBP_QUALITY, 86])
    return {'img': 'assets/sprites/dizzy_pup.webp', 'h': MAP_H, 'strides': {'run': PUP_STRIDES}, 'rows': {q: [[*at[j], F[j].shape[1], F[j].shape[0], ox, oy] for j, ox, oy in L] for q, L in pups.items()}}


def dull(f):
    """a drop or two that came out red, falling from her: water's grey (Dec 29)"""
    b, g, r = [f[..., k].astype(int) for k in range(3)]; m = cv2.dilate(((r > g + 40) & (r > b + 40)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; m[:145] = False; f = f.copy(); f[..., :3][m] = f[..., :3][m].min(1)[:, None] + 60; return f


def portrait():
    """her face for the menus and the talk box, without her collar and with it: two pictures of the same painting (Dec 29, 2026: repainted from the user's own mock-up, 'portrait mockup (the user's, Dec 29)', a slimmer neck and the collar right round it)"""
    a = BP.plain_cut(cv2.imread(SRC + 'Dizzy portrait.png'), 5.5); cv2.imwrite(os.path.join(SPR, 'portrait_dizzy.png'), cv2.resize(a, (BP.PORTRAIT_H,) * 2, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_PNG_COMPRESSION, 9])


def lay(frames, at, shape):
    """pictures put just where another set's were packed"""
    o = np.zeros(shape, np.uint8)
    for j, f in enumerate(frames): o[at[j][1]:at[j][1] + f.shape[0], at[j][0]:at[j][0] + f.shape[1]] = f
    return o


def extras():
    """her collar on her portrait, and on her knocked-out picture (run again after build_ko.py if hers changes: --collar)"""
    c = BP.plain_cut(cv2.imread(SRC + 'Dizzy portrait with collar.png'), 5.5); cv2.imwrite(os.path.join(SPR, 'portrait_dizzy_collar.png'), cv2.resize(c, (BP.PORTRAIT_H,) * 2, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    import re; r = json.loads(re.search(r'KO_ART=(\{.*?\});?\n', open(os.path.join(HERE, 'js', 'data', 'ko.js'), encoding='utf8').read()).group(1))['dizzy']['r']; f = cv2.imread(os.path.join(SPR, 'ko.webp'), -1)[r[1]:r[1] + r[3], r[0]:r[0] + r[2]]
    cv2.imwrite(os.path.join(SPR, 'ko_dizzy_collar.png'), DC.layer(f, DC.as_points(DC.KO), 'ko', 5.4), [cv2.IMWRITE_PNG_COMPRESSION, 9])


def main():
    if '--pup' in BP.ARGV: puppy(); return          # (just the puppy's sheet: its places don't change)
    F, rows, CO = [], {}, []
    st = cells('iso_idle_right'); m = BP.measure(st); k = MAP_H / (m['bot'] - m['top'])
    def row(key, fr, mid, ground, big=None, down={}, name=None, flipped=False):
        rows[key] = []; L = collar(name, fr, flipped); bx = None if key == 'tumble' else around(fr)
        for i, f in enumerate(fr): q = k * (big(i) if big else 1); p, ox, oy = cut(f, q, mid, ground, box=bx); c = cut_layer(f, L[i], q, bx); y0, y1, x0, x1 = around([p], 3); oy += round(down.get(i, 0) * k); rows[key].append((len(F), ox + int(x0), oy + int(y0))); F.append(p[y0:y1, x0:x1]); CO.append(c[y0:y1, x0:x1])
    for i, d in enumerate(BP.FILE_DIR):
        for kind, name in (('idle', 'iso_idle_'), ('walk', 'iso_custom_limp_'), ('run', 'iso_custom_sad_run_')):
            fr = cells(name + d); M = BP.measure(fr); row(kind + '_' + BP.DIRS[i], fr, M['mid'], M['bot'] if kind == 'idle' else M['botmax'], name=name + d)
    flip = lambda L: [cv2.flip(f, 1) for f in L]
    T = flip(cells('iso_custom_tumble_down_x_right')); M = BP.measure(T[:1]); row('tumble', T, M['mid'], M['bot'], lambda i: TUMBLE_BIG[min(i, len(TUMBLE_BIG) - 1)], TUMBLE_DOWN, 'iso_custom_tumble_down_x_right', True)
    Z = flip(cells('iso_custom_dog_sleep_right')); M = BP.measure(Z); row('sleep', Z, M['mid'], M['bot'], lambda i: BED_K, name='iso_custom_dog_sleep_right', flipped=True)
    U = flip(cells('get up')); M = BP.measure(U[-1:]); row('up', U, M['mid'], M['bot'], lambda i: BED_K, name='get up', flipped=True)          # getting up from asleep, slowly (Dec 25)
    W = flip([dull(f) for f in cells('soaked shiver')]); M = BP.measure(W[:1]); row('wet', W, M['mid'], M['bot'], name='soaked shiver', flipped=True)     # soaked through, shivering, water dripping off her
    sheet, at = pack(F, 1024); cv2.imwrite(os.path.join(SPR, 'dizzy_map.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 84]); over = lay(CO, at, sheet.shape); cv2.imwrite(os.path.join(SPR, 'dizzy_map_collar.webp'), over, [cv2.IMWRITE_WEBP_QUALITY, 88])
    MAP = {'img': 'assets/sprites/dizzy_map.webp', 'h': MAP_H, 'strides': STRIDES, 'rows': {q: [[*at[j], F[j].shape[1], F[j].shape[0], ox, oy] for j, ox, oy in L] for q, L in rows.items()}}
    PUP = puppy()
    # in a fight, facing right
    S, A = cells('battle stance'), cells('bite'); m = BP.measure(S[:1]); kb = TALL / (m['bot'] - m['top']); P, art = [], {}
    rest, down = cells('iso_custom_dog_sleep_right'), cells('get up')[::-1]          # (won: she lies down, getting up played backwards, and stays asleep: the user, Dec 27)
    # (walking up to a pest and back to her place: her limp, a stride of it, the way she stands in a fight; the user, Dec 29)
    go, back = cells('iso_custom_limp_right'), cells('iso_custom_limp_left'); PC = []; kw = k * TALL / MAP_H
    for q, fr, name in (('ready', S, 'battle stance'), ('attack', A, 'bite'), ('rest', rest, 'iso_custom_dog_sleep_right'), ('lie', down, 'get up'), ('walk', go, 'iso_custom_limp_right'), ('back', back, 'iso_custom_limp_left')):
        mm = BP.measure(fr) if q == 'rest' else BP.measure(fr[:1]) if q == 'lie' else BP.measure(fr) if q in ('walk', 'back') else m; art[q] = []; L = collar(name, fr[::-1])[::-1] if q == 'lie' else collar(name, fr); kk = kw if q in ('walk', 'back') else kb
        bx = around(fr)
        for f, l in zip(fr, L): p, ox, oy = cut(f, kk, mm['mid'], mm['botmax'] if q in ('walk', 'back') else mm['bot'], outline.BATTLE_T, bx); art[q].append((len(P), ox, oy)); P.append(p); PC.append(cut_layer(f, l, kk, bx))
    # (a member's row has one place for its feet, so each frame is set in a box of the row's own size)
    D, out, outc = {}, [], []
    for q, L in art.items():
        x0, y0 = min(o[1] for o in L), min(o[2] for o in L); x1, y1 = max(o[1] + P[o[0]].shape[1] for o in L), max(o[2] + P[o[0]].shape[0] for o in L); I = []
        for j, ox, oy in L: b = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); b[oy - y0:oy - y0 + P[j].shape[0], ox - x0:ox - x0 + P[j].shape[1]] = P[j]; I.append(len(out)); out.append(b); b = np.zeros_like(b); b[oy - y0:oy - y0 + P[j].shape[0], ox - x0:ox - x0 + P[j].shape[1]] = PC[j]; outc.append(b)
        D[q] = {'ax': -x0, 'ay': -y0, 'i': I}
    bs, at = pack(out, 1536); cv2.imwrite(os.path.join(SPR, 'dizzy.webp'), bs, [cv2.IMWRITE_WEBP_QUALITY, 88]); cv2.imwrite(os.path.join(SPR, 'dizzy_collar.webp'), lay(outc, at, bs.shape), [cv2.IMWRITE_WEBP_QUALITY, 90])
    for q in D: D[q] = {'ax': D[q]['ax'], 'ay': D[q]['ay'], 'f': [[*at[i], out[i].shape[1], out[i].shape[0], 2] for i in D[q]['i']]}
    R = D['ready']; xs = np.nonzero((out[0][..., 3] > 0).any(0))[0]
    ART = {'ax': R['ax'], 'ay': R['ay'], 'stance': {'bw': int(xs[-1] - xs[0]), 'ax': R['ax'], 'ay': R['ay'], 'r': R['f'][0]}, 'attack': D['attack'], 'rest': D['rest'], 'lie': D['lie'], 'walk': D['walk'], 'back': D['back'], 'ready': R['f']}
    portrait(); extras()
    with open(os.path.join(HERE, 'js', 'data', 'dizzy.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('/* made by tools/build_dizzy.py: Dizzy on the map, and in a fight */\nconst DIZZY_MAP=' + json.dumps(MAP, separators=(',', ':')) + ';\nconst DIZZY_PUP=' + json.dumps(PUP, separators=(',', ':')) + ';\nconst DIZZY_ART=' + json.dumps(ART, separators=(',', ':')) + ';\n')
    print(sheet.shape, bs.shape, {q: len(v) for q, v in rows.items() if q.startswith(('walk', 'run'))})
    if '--check' in BP.ARGV: d = BP.ARGV[BP.ARGV.index('--check') + 1]; bg = np.full(sheet.shape[:2] + (3,), 150, np.uint8); a = sheet[..., 3:] / 255.; cv2.imwrite(os.path.join(d, 'dizzy_map.png'), (sheet[..., :3] * a + bg * (1 - a)).astype(np.uint8))


if __name__ == '__main__': extras() if '--collar' in BP.ARGV else portrait() if '--portrait' in BP.ARGV else main()
