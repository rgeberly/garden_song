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
import build_people as BP, outline
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SPR = os.path.join(HERE, 'assets', 'sprites'); SRC = 'C:/kaitlyns-garden-song-art/party/Dizzy/'
MAP_H = 62           # how tall she stands on the map, sheet px (Kaitlyn's 165)
TALL = 73            # and in a fight (Tituba's 87, Kaitlyn's 197): as big beside Kaitlyn as on the map (it was 100, her head bigger than Kaitlyn's: the user, Dec 24)
CELL = 256
PUP_RUN, PUP_STRIDES = 1.9, 7      # as a puppy: how much smaller her running sheets are than her standing picture, and the strides in a row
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


def cut(f, k, mid, ground, line=outline.MAP_T):
    """a frame trimmed, sized and given her thin line; and its top left from her feet"""
    ys, xs = np.where(f[..., 3] > BP.ALPHA); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; p = f[y0:y1, x0:x1].astype(np.float32); a = p[..., 3:] / 255
    p = cv2.resize(np.dstack([p[..., :3] * a, p[..., 3]]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a = np.maximum(p[..., 3:], 1) / 255
    p = np.dstack([np.clip(p[..., :3] / a, 0, 255), p[..., 3]]).astype(np.uint8)
    return outline.even_line(cv2.copyMakeBorder(p, 2, 2, 2, 2, cv2.BORDER_CONSTANT), line, own_dark=True), round((x0 - mid) * k) - 2, round((y0 - ground) * k) - 2


def main():
    F, rows = [], {}
    st = cells('iso_idle_right'); m = BP.measure(st); k = MAP_H / (m['bot'] - m['top'])
    def row(key, fr, mid, ground):
        rows[key] = []
        for f in fr: p, ox, oy = cut(f, k, mid, ground); rows[key].append((len(F), ox, oy)); F.append(p)
    for i, d in enumerate(BP.FILE_DIR):
        for kind, name in (('idle', 'iso_idle_'), ('walk', 'iso_custom_limp_'), ('run', 'iso_custom_sad_run_')):
            fr = cells(name + d); M = BP.measure(fr); row(kind + '_' + BP.DIRS[i], fr, M['mid'], M['bot'] if kind == 'idle' else M['botmax'])
    flip = lambda L: [cv2.flip(f, 1) for f in L]
    T = flip(cells('iso_custom_tumble_down_x_right')); M = BP.measure(T[:1]); row('tumble', T, M['mid'], M['bot'])
    Z = flip(cells('iso_custom_dog_sleep_right')); M = BP.measure(Z); row('sleep', Z, M['mid'], M['bot'])
    U = flip(cells('get up')); M = BP.measure(U[-1:]); row('up', U, M['mid'], M['bot'])          # getting up from asleep, slowly (Dec 25)
    W = flip(cells('soaked shiver')); M = BP.measure(W[:1]); row('wet', W, M['mid'], M['bot'])     # soaked through, shivering, water dripping off her
    sheet, at = pack(F, 1024); cv2.imwrite(os.path.join(SPR, 'dizzy_map.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 84])
    MAP = {'img': 'assets/sprites/dizzy_map.webp', 'h': MAP_H, 'strides': STRIDES, 'rows': {q: [[*at[j], F[j].shape[1], F[j].shape[0], ox, oy] for j, ox, oy in L] for q, L in rows.items()}}
    # as a puppy
    F, pups, back = [], {}, rows; rows = pups; p = BP.plain_cut(cv2.imread(SRC + 'Dizzy as a puppy.png')); p = [cv2.resize(p, (CELL * 2, CELL * 2), interpolation=cv2.INTER_AREA)]
    M = BP.measure(p); k = MAP_H / (M['bot'] - M['top'])
    for i, d in enumerate(('east', 'west')): q = p if not i else [cv2.flip(p[0], 1)]; m = BP.measure(q); pups['idle_' + d] = []; c, ox, oy = cut(q[0], k, m['mid'], m['bot']); pups['idle_' + d].append((len(F), ox, oy)); F.append(c)
    k = k * PUP_RUN
    for i, d in enumerate(BP.FILE_DIR): fr = cells('iso_puppy_run_' + d); M = BP.measure(fr); pups['run_' + BP.DIRS[i]] = []; [(pups['run_' + BP.DIRS[i]].append((len(F), ox, oy)), F.append(c)) for c, ox, oy in (cut(f, k, M['mid'], M['botmax']) for f in fr)]
    ps, at = pack(F, 1024); cv2.imwrite(os.path.join(SPR, 'dizzy_pup.webp'), ps, [cv2.IMWRITE_WEBP_QUALITY, 86])
    PUP = {'img': 'assets/sprites/dizzy_pup.webp', 'h': MAP_H, 'strides': {'run': PUP_STRIDES}, 'rows': {q: [[*at[j], F[j].shape[1], F[j].shape[0], ox, oy] for j, ox, oy in L] for q, L in pups.items()}}; rows = back
    # in a fight, facing right
    S, A = cells('battle stance'), cells('bite'); m = BP.measure(S[:1]); kb = TALL / (m['bot'] - m['top']); P, art = [], {}
    for q, fr in (('ready', S), ('attack', A), ('rest', cells('iso_custom_dog_sleep_right'))):
        mm = BP.measure(fr) if q == 'rest' else m; art[q] = []
        for f in fr: p, ox, oy = cut(f, kb, mm['mid'], mm['bot'], outline.BATTLE_T); art[q].append((len(P), ox, oy)); P.append(p)
    # (a member's row has one place for its feet, so each frame is set in a box of the row's own size)
    D, out = {}, []
    for q, L in art.items():
        x0, y0 = min(o[1] for o in L), min(o[2] for o in L); x1, y1 = max(o[1] + P[o[0]].shape[1] for o in L), max(o[2] + P[o[0]].shape[0] for o in L); I = []
        for j, ox, oy in L: b = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); b[oy - y0:oy - y0 + P[j].shape[0], ox - x0:ox - x0 + P[j].shape[1]] = P[j]; I.append(len(out)); out.append(b)
        D[q] = {'ax': -x0, 'ay': -y0, 'i': I}
    bs, at = pack(out, 1536); cv2.imwrite(os.path.join(SPR, 'dizzy.webp'), bs, [cv2.IMWRITE_WEBP_QUALITY, 88])
    for q in D: D[q] = {'ax': D[q]['ax'], 'ay': D[q]['ay'], 'f': [[*at[i], out[i].shape[1], out[i].shape[0], 2] for i in D[q]['i']]}
    R = D['ready']; xs = np.nonzero((out[0][..., 3] > 0).any(0))[0]
    ART = {'ax': R['ax'], 'ay': R['ay'], 'stance': {'bw': int(xs[-1] - xs[0]), 'ax': R['ax'], 'ay': R['ay'], 'r': R['f'][0]}, 'attack': D['attack'], 'rest': D['rest'], 'victory': R, 'ready': R['f']}
    a = BP.plain_cut(cv2.imread(SRC + 'Dizzy front.png'), 5.5); ys, xs = np.where(a[..., 3] > BP.ALPHA); w = xs.max() - xs.min(); mid = (xs.min() + xs.max()) // 2; q = int(w * 1.12); y0 = ys.min() - int(q * 0.04)
    p = a[y0:y0 + q, mid - q // 2:mid - q // 2 + q]; cv2.imwrite(os.path.join(SPR, 'portrait_dizzy.png'), cv2.resize(p, (BP.PORTRAIT_H,) * 2, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_PNG_COMPRESSION, 9])
    with open(os.path.join(HERE, 'js', 'data', 'dizzy.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('/* made by tools/build_dizzy.py: Dizzy on the map, and in a fight */\nconst DIZZY_MAP=' + json.dumps(MAP, separators=(',', ':')) + ';\nconst DIZZY_PUP=' + json.dumps(PUP, separators=(',', ':')) + ';\nconst DIZZY_ART=' + json.dumps(ART, separators=(',', ':')) + ';\n')
    print(sheet.shape, bs.shape, {q: len(v) for q, v in rows.items() if q.startswith(('walk', 'run'))})
    if '--check' in sys.argv: d = sys.argv[sys.argv.index('--check') + 1]; bg = np.full(sheet.shape[:2] + (3,), 150, np.uint8); a = sheet[..., 3:] / 255.; cv2.imwrite(os.path.join(d, 'dizzy_map.png'), (sheet[..., :3] * a + bg * (1 - a)).astype(np.uint8))


if __name__ == '__main__': main()
