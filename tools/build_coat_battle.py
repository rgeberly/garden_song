#!/usr/bin/env python3
"""Kaitlyn's Winter Coat in a fight (Dec 31, 2026; the user's wish): python tools/build_coat_battle.py [battle] [ko] [faces] [kick] [--check DIR]

Her fight pictures in the coat, built the sundress's way (build_sundress.py: battle_row, build_battle and build_ko are its own, run on the coat's
art) with the coat's finder of parts (build_dress_coat.py's label: only her hair, eyes and skin take a dye). Its art, in the art folder's
party/Kaitlyn/outfits/winter coat/: battle/<move>.png (768 px cells, eight across), battle/frames.json (the frames kept), knocked out.png,
portrait battle.png -> assets/sprites/battle_coat.png, ko_kaitlyn_coat.png, portrait_coat_battle.png, and from map kick/<direction>.png her kick on the maps, kaitlyn_mapkick_coat.webp; their parts maps and mixed pixels, and
js/data/coat_battle.js (CB_ART). After it: tools/build_hands.py, tools/build_hats.py. What uses it: js/144-coat-fights.js."""
import json, os, re, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_sundress as S, build_dress_coat as DC, build_nightbloom as NB, nb_hires as X, outline

ROOT, SPR, N = S.ROOT, S.SPR, NB.N; ART = DC.ART['coat']; OUT_JS = os.path.join(ROOT, 'js', 'data', 'coat_battle.js')
FILES = {'battle_sundress.png': 'battle_coat.png', 'ko_kaitlyn_sundress.png': 'ko_kaitlyn_coat.png'}


def body(f, her, depth, *_):
    """build_dress_coat.py's coat_body, but for its look for thick black patches of line: in her kicks the soles of her boots are that black"""
    V = f.max(2).astype(np.int32); d = cv2.distanceTransform(X.u8(her), cv2.DIST_L2, 5); dark = her & (V < 27) & (d <= depth + 1.5); seed = her & (d <= 1.6)
    line = X.reach(seed & dark, dark | seed) | seed | (her & (V < 60) & (d <= 2.4))
    return cv2.GaussianBlur(X.big(her & ~line, 240).astype(np.float32), (0, 0), 1.3) > 0.5


def turned(f):
    """how far she's gone over in her flip: how many quarter turns stand her up again, by where her hat is (0: it's up where it should be)"""
    lab = cv2.cvtColor(f[..., :3].astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32); on = f[..., 3] > 90 if f.shape[2] > 3 else np.abs(f.astype(int) - f[2, 2]).max(2) > 14
    n, lb, st, ce = X.comps(X.big(X.opened(on & (lab[..., 2] - 128 < -3) & (lab[..., 0] > 165), 5), 700))
    if n < 2: return 0
    i = 1 + int(np.argmax(st[1:, 4])); ys, xs = np.nonzero(X.big(on, 2000)); hx, hy = ce[i]; dx, dy = hx - (xs.min() + xs.max()) / 2, hy - (ys.min() + ys.max()) / 2
    if (hy - ys.min()) / (np.ptp(ys) + 1) < 0.33: return 0
    return 2 if dy > 0 and abs(dx) < dy * 1.35 else 1 if dx > 0 else -1


def label(f, n, clear, fight=False):
    X.body_of = body; t = turned(f) if fight else 0
    if not t: return DC.label(f, N, fight=fight, clear=clear)
    r = lambda q, k: np.ascontiguousarray(np.rot90(q, k)); a, p = DC.label(r(f, t), N, fight=fight, clear=r(clear, t)); return r(a, -t), r(p, -t)


CELLS = S.cells_of
# (one frame's hand is in front of her hair, which the rule below keeps clear of: its outline, in that cell's px)
HAND = {17: [(378, 150), (388, 141), (412, 139), (428, 146), (432, 156), (420, 172), (396, 174), (380, 168)]}
FACE = {16: [(292, 128), (322, 128), (322, 172), (296, 172), (293, 160)]}          # (and one where her face is as far from her hat as a hand)
def zone(on, p): z = np.zeros(on.shape, np.uint8); cv2.fillPoly(z, [np.int32(p)], 1); return z > 0
def cells(path, nx=0):
    """a move's frames; spinning, AutoSprite let her fingers out of her mittens: skin away from her head is mitten again"""
    F = CELLS(path, nx)
    if 'hurricane' not in path: return F
    for j, q in enumerate(F):
        lab = cv2.cvtColor(q[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32); L, a, b = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128; C = np.hypot(a, b); on = q[..., 3] > 40
        hat = X.big(X.opened(on & (b < -3) & (L > 165), 5), 700); n, lb, st, ce = X.comps(hat)
        if n < 2: continue
        i = 1 + int(np.argmin(st[1:, 1])); hx, hy = ce[i]; hy += 34; Y, Xs = np.indices(on.shape); skin = on & (a > 3) & (b > 3) & (C < 52) & (L > 105) & ~zone(on, FACE.get(j, [(0, 0)])) & (np.hypot(Xs - hx, Y - hy) > 60) & (Y < hy + 90)
        hands = X.grow(on & (b < -3) & (L > 150) & (np.hypot(Xs - hx, Y - hy) > 74), 16); skin = X.reach(X.big(X.opened(skin & hands, 2), 30), skin & hands); hair = X.big(X.opened(on & (C > 50) & (a > 18), 2), 200); skin &= ~X.grow(hair, 3) | X.grow(X.opened(skin, 3), 3); skin |= X.reach(X.big(X.opened(on & (L > 138) & (C < 60) & zone(on, HAND.get(j)), 1), 12), on & (L > 96) & (C < 62) & zone(on, HAND.get(j))) if j in HAND else False; m = cv2.GaussianBlur(X.grow(skin, 1).astype(np.float32), (0, 0), .8) * on
        lab[..., 0] = np.clip(L + m * 10, 0, 255); lab[..., 1] = lab[..., 1] * (1 - m) + (128 - 4) * m; lab[..., 2] = lab[..., 2] * (1 - m) + (128 - 11) * m; q[..., :3] = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR) * (m > .01)[..., None] + q[..., :3] * (m <= .01)[..., None]
    return F


def as_coat():
    S.cells_of = cells
    S.ART = ART; S.label = label; S.N = N; S.BATTLE = json.load(open(os.path.join(ART, 'battle', 'frames.json')))


CUFFS = [(834, 640), (840, 634), (869, 640), (877, 650), (877, 677), (885, 685), (885, 712), (873, 743), (845, 742), (833, 730), (834, 726), (848, 728), (854, 690), (842, 686), (846, 650)]
OFF = S.off_grey
def ko_cut(im, lying=False):
    """(her boots' knitted cuffs are the grey of the ground: they're traced, and kept)"""
    o = OFF(im, lying)
    if lying: m = cv2.fillPoly(np.zeros(im.shape[:2], np.uint8), [np.int32(CUFFS)], 1) > 0; o[m] = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])[m]
    return o
def ko_label(f, n, clear, fight=False):
    """(she lies with her head to the left: looked at standing up)"""
    r = lambda q: np.ascontiguousarray(np.rot90(q, -1)); a, p = label(r(f), n, r(clear), True); b = lambda q: np.ascontiguousarray(np.rot90(q)); return b(a), b(p)


ROW, SAVE = S.battle_row, S.save
def row(*a): as_coat(); return ROW(*a)          # (in a worker)


def face(chk):
    import build_doll as D
    x, y, w, h = NB.PT_BOX; im = S.off_grey(cv2.imread(os.path.join(ART, 'portrait battle.png')))[y:y + h, x:x + w].astype(np.float32); im[..., :3] *= im[..., 3:] / 255
    im = cv2.resize(im, (D.PT_W, D.PT_H), interpolation=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:], 1) / 255; im = np.clip(im, 0, 255).round().astype(np.uint8)
    p, bl = DC.find_face(im); P = np.dstack([bl, np.zeros_like(p), p]); cv2.imwrite(os.path.join(SPR, 'portrait_coat_battle.png'), im); cv2.imwrite(os.path.join(SPR, 'portrait_coat_battle_parts.png'), P)
    if chk: NB.check('portrait_coat_battle', im, P, chk)
    return {'face': 'portrait_coat_battle.png'}


# her kick on the maps, all eight ways (one pack, map kick/<direction>.png, about 500 px cells, 56 frames: she kicks twice, the way up is the first's and the way down the second's)
KICK, KICK_HIT = [5, 8, 10, 12, 15, 18, 18, 18, 18, 33, 35, 37, 39, 45], 5           # (one picture of her boot at its furthest, held: several of them bobbed, and it stuttered)
KICK_OF = {'southeast': [4, 6, 8, 10, 12, 14, 17, 17, 17, 30, 32, 34, 36, 41], 'southwest': [6, 8, 10, 12, 15, 18, 20, 20, 20, 32, 34, 36, 38, 42]}          # (these two were made on their own: the pack's were the side view again)
def feet_of(m):
    ys = np.nonzero(m.any(1))[0]; b = np.nonzero(m[ys[-1] - max(3, round((ys[-1] - ys[0]) * .05)):ys[-1] + 1].any(0))[0]; return int(ys[0]), int(ys[-1]), (b[0] + b[-1] + 1) / 2
def kick_row(d, w):
    """(for a worker) one way's frames, as tall as she stands in the coat's own sheet and on the same spot"""
    as_coat(); cv2.setNumThreads(1); X.ready = S.as_drawn; M = json.loads(re.search(r'^const DC_ART=(.*);$', open(DC.OUT_JS, encoding='utf-8').read(), re.M).group(1))['coat']['map']; way = NB.DIRS[d]
    i = next(j for j, r in enumerate(M['rows']) if r['dir'] == way and r['anim'] == 'idle'); st = cv2.imread(os.path.join(SPR, 'kaitlyn_coat.webp'), -1)[i * M['ch']:(i + 1) * M['ch'], :M['cw'], 3] > 90; t0, b0, x0 = feet_of(st)
    F = CELLS(os.path.join(ART, 'map kick', NB.FILE_DIR[way] + '.png'), 8); a0 = F[0][..., 3] > 90; t1, b1, x1 = feet_of(a0); k = (b0 - t0 + 1 - 2 * outline.MAP_T) / (b1 - t1 + 1); cx = x1 - (x0 - M['cw'] / 2) / k
    F = [F[j].copy() for j in KICK_OF.get(NB.FILE_DIR[way], KICK)]; hat0 = None
    if way == 'up':                    # (seen from behind, the boot came up over her hat)
        for q in F:
            b, r, v = q[..., 0].astype(int), q[..., 2].astype(int), q[..., :3].max(2); hat = (q[..., 3] > 90) & (b - r > 12) & (v > 150); y = np.nonzero(hat.sum(1) > 6)[0][0]; q[:max(0, y - 2)] = 0
    G = [S.on_grey(q) for q in F]; DC.FRAMES = lambda p: [g for g, _ in G]; P = DC.coat_frames('idle_' + NB.FILE_DIR[way]); out = []
    for f, (_, cl) in zip(P, G): a, p = label(f, N, cl, True); out.append(X.shrink(f, k, cx, b1 + 1 + outline.MAP_T / k - (b0 - DC.FOOT) / k, w, DC.CH, DC.FOOT + 1, outline.MAP_T, N, known=(a, p)))
    return out
def build_kick(chk):
    from concurrent.futures import ProcessPoolExecutor
    w, n = 224, len(KICK); im = np.zeros((DC.CH * 8, w * n, 4), np.uint8); P = np.zeros(im.shape[:2] + (3,), np.uint8); P[..., 0] = 255; B = np.zeros_like(P)
    with ProcessPoolExecutor(int(os.environ.get('NB_WORKERS', 3))) as pool:
        for r, job in enumerate([pool.submit(kick_row, d, w) for d in range(8)]):
            for j, (o, pa, bc, pb, m) in enumerate(job.result()): s = np.s_[r * DC.CH:(r + 1) * DC.CH, j * w:(j + 1) * w]; im[s] = o; P[s] = np.dstack([m, pb, pa]); B[s] = bc; e = o[..., 3] > 90; (e[:, 0].any() or e[:, -1].any()) and print('  cut off', r, j)
    SAVE('kaitlyn_mapkick_coat.webp', im, P, B); return {'kick': {'img': 'assets/sprites/kaitlyn_mapkick_coat.webp', 'cw': w, 'ch': DC.CH, 'foot': DC.FOOT, 'rows': [{'dir': d, 'n': n, 'hit': KICK_HIT} for d in range(8)]}}


def main():
    argv = sys.argv[1:]; chk = argv[argv.index('--check') + 1] if '--check' in argv else None; want = [a for a in argv if not a.startswith('-') and a != chk] or ['battle', 'ko', 'faces', 'kick']; data = {}
    if os.path.exists(OUT_JS): data = json.loads(re.search(r'^const CB_ART=(.*);$', open(OUT_JS, encoding='utf-8').read(), re.M).group(1))
    as_coat(); S.battle_row = row; S.save = lambda f, *a: SAVE(FILES[f], *a)
    def ko(chk): S.off_grey, S.label = ko_cut, ko_label; r = S.build_ko(chk); as_coat(); return r
    for k, fn in (('battle', S.build_battle), ('ko', ko), ('faces', face), ('kick', build_kick)):
        if k in want: data.update(fn(chk))
    if 'battle' in want:          # (Hurricane Kick: the clip leaps high by itself; the game gives the leap (KICK_WAY.cb), so here her hat stays about level)
        r = next(r for r in data['battle']['rows'] if r['name'] == 'hurricane')['f']; top = r[4][5]
        for f in r[5:17]: f[5] = top
        r = next(r for r in data['battle']['rows'] if r['name'] == 'moon')['f']; low = max(f[5] + f[3] for f in r)          # (Harvest Moon: the clip's flip was nearly her own height off the ground; two thirds of it is plenty (the user, Dec 31))
        for f in r: f[5] += round((low - f[5] - f[3]) * 0.38)
    F = {'batlcoat': 'battle_coat', 'kocoat': 'ko_kaitlyn_coat', 'ptcoatbattle': 'portrait_coat_battle', 'mapkickcoat': 'kaitlyn_mapkick_coat'}
    has = lambda e: {k: f + e for k, f in F.items() if os.path.exists(os.path.join(SPR, f + e))}; J = lambda o: json.dumps(o, default=int, separators=(',', ':'))
    with open(OUT_JS, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write("/* made by tools/build_coat_battle.py: Kaitlyn fighting in her Winter Coat (js/144-coat-fights.js): her battle rows, knocked out and fighting face,\n   their parts maps (STYLE_SETS) and mixed pixels (NB_MIX) */\n")
        fh.write("const CB_ART=%s;\nif(typeof STYLE_PARTS!=='undefined'&&typeof NB_MIX!=='undefined'){ Object.assign(STYLE_SETS,%s); Object.assign(NB_MIX,%s); }\n" % (J(data), J(has('_parts.png')), J(has('_mix.png'))))
    print('wrote', OUT_JS)


if __name__ == '__main__': main()
