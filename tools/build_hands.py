"""Where the item is held as somebody uses one in a fight (js/85-battle-poses.js): the hand, the cup of Ivy's tail, Tiny One's beak,
Tituba's paw or Tex's nose, in each frame of their 'item' row, found from the built sheets, and the frames it comes out and leaves on.

    python tools/build_hands.py [--check FILE]

Run it after rebuilding battle.png, battle_bikini.png, the Nightbloom battle sheet, specials.webp or dracula_poses.webp (their 'item' row).
Writes js/data/battle_hands.js: BATTLE_HANDS, by sheet, {out, up, h: a point a frame}, in the game's px at size 1 from their feet.
HOW: for each sheet, the frames it comes out and leaves on, and how its hand is found: 'top', the highest point right of the head
(from: how far right of the first frame's middle, in shares of its height); 'right', the furthest right; 'nose', the top of what's
furthest right. BY names frames found another way."""
import os, re, sys, json
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SPR = os.path.join(HERE, 'assets', 'sprites'); SC = 3
HOW = {'kaitlyn': (4, 12, 'top', 0.03), 'kaitlyn_bikini': (4, 12, 'top', 0.17), 'kaitlyn_nb': (4, 12, 'top', 0.08), 'kaitlyn_sundress': (4, 12, 'top', 0.08), 'kaitlyn_coat': (3, 12, 'top', 0.12), 'ivy': (4, 11, 'top', 0.2),
       'tiny': (5, 13, 'top', 0.1), 'tituba': (4, 10, 'top', 0.2), 'tex': (4, 9, 'nose', 0), 'dracula': (3, 8, 'top', 0.1)}
BY = {'tiny': {5: 'right', 6: 'right', 3: 'right', 4: 'right'}, 'tituba': {4: 'right', 3: 'right'}, 'dracula': {2: 'right'}}
# read by eye: her sundress's arm (and her coat's, low) goes back and over (frame: x, y, in the game's px from her feet)
PTS = {'kaitlyn_coat': {3: (-17, -65), 4: (-33, -61), 5: (-33, -61), 6: (-39, -66), 7: (-39, -66), 8: (-36, -64), 9: (-30, -61), 10: (4, -67), 11: (51, -127), 12: (47, -130), 13: (43, -127), 14: (41, -121)},
       'kaitlyn_sundress': {3: (-17, -61), 4: (-39, -62), 5: (-49, -73), 6: (-52, -86), 7: (-47, -104), 8: (-38, -114), 9: (-28, -119), 10: (-22, -128), 11: (26, -138), 12: (47, -125), 13: (47, -118), 14: (41, -117)}}
LIFT = {'ivy': -3, 'tex': 0}                                    # (px of the sheet: Ivy's ring holds it a little inside)


def js(p, n):
    return json.loads(re.search(r'const ' + n + r'\s*=\s*(\{.*?\});?\s*\n', open(os.path.join(HERE, p), encoding='utf8').read() + '\n').group(1))


def rows():
    """by sheet: [(the frame's picture, its left and top from the feet, in the sheet's px)], and the game's px a sheet px"""
    im = lambda f: cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED); D = {}
    for k, p, n, f in (('kaitlyn', 'js/assets.js', 'BATL_META', 'battle.png'), ('kaitlyn_bikini', 'js/data/battle_bikini.js', 'BATL_BIKINI_META', 'battle_bikini.png'), ('kaitlyn_nb', 'js/data/nightbloom.js', 'NB_BATL_META', 'battle_nb.png'), ('kaitlyn_sundress', 'js/data/sundress.js', 'SD_ART', 'battle_sundress.png'), ('kaitlyn_coat', 'js/data/coat_battle.js', 'CB_ART', 'battle_coat.png')):
        M = js(p, n); M = M.get('battle', M); r = next((r for r in M['rows'] if r['name'] == 'item'), None)
        if r: s, hd = im(f), M.get('hd', 1); D[k] = ([(s[y:y + h, x:x + w], ox, 3 * hd + oy) for x, y, w, h, ox, oy in r['f']], 2 / SC / hd)
    PS = js('js/data/specials.js', 'PARTY_SPECIAL'); s = im('specials.webp')
    for k in ('ivy', 'tiny', 'tituba', 'tex'): a = PS[k]['item']; D[k] = ([(s[f[1]:f[1] + f[3], f[0]:f[0] + f[2]], -a['ax'] + (f[5] if len(f) > 5 else 0), -a['ay'] + (f[6] if len(f) > 6 else 0)) for f in a['f']], 2 / SC)
    A = js('js/data/dracula.js', 'DRACULA_ART'); a = A['item']; s = im('dracula_poses.webp'); D['dracula'] = ([(s[f[1]:f[1] + f[3], f[0]:f[0] + f[2]], -a['ax'] + (f[5] if len(f) > 5 else 0), -a['ay'] + (f[6] if len(f) > 6 else 0)) for f in a['f']], 2 / SC / A['hd'])
    return D


def hand(pic, ox, oy, how, x0):
    m = pic[..., 3] > 120; xs = np.nonzero(m.any(0))[0]
    if how == 'right': x = xs[-1]; q = np.nonzero(m[:, max(0, x - 3):x + 1].any(1))[0]; return x - 2 + ox, float(q.mean()) + oy
    if how == 'nose': x = xs[-1] - 5; return x + ox, int(np.nonzero(m[:, x])[0][0]) + oy
    c = max(0, int(x0 - ox)); q = m[:, c:]
    if not q.any(): return None
    y = int(np.nonzero(q.any(1))[0][0]); w = np.nonzero(q[y:y + 5].any(0))[0]; return c + float(w.mean()) + ox, y + 1 + oy


if __name__ == '__main__':
    out, V = {}, []
    for k, (F, z) in rows().items():
        o, u, how, fr = HOW[k]; p, ox, oy = F[0]; mid = ox + p.shape[1] / 2 if k != 'dracula' else 0; x0 = mid + fr * p.shape[0]; H = []
        for i, (pic, a, b) in enumerate(F):
            h = hand(pic, a, b, BY.get(k, {}).get(i, how), x0); H.append([round(h[0] * z, 1), round((h[1] - LIFT.get(k, 0)) * z, 1)] if h else (H[-1] if H else [0, -40]))
            if i in PTS.get(k, {}): H[-1] = list(PTS[k][i])
            if '--check' in sys.argv:
                c = np.full((250, 200, 3), (150, 180, 150), np.uint8); t = cv2.resize(pic, None, fx=z * 1.35, fy=z * 1.35, interpolation=cv2.INTER_AREA); X, Y = round(80 + a * z * 1.35), round(235 + b * z * 1.35); y0, x1 = max(0, Y), max(0, X); t = t[y0 - Y:, x1 - X:][:250 - y0, :200 - x1]; al = t[..., 3:] / 255.
                c[y0:y0 + t.shape[0], x1:x1 + t.shape[1]] = t[..., :3] * al + c[y0:y0 + t.shape[0], x1:x1 + t.shape[1]] * (1 - al)
                if o <= i <= u: cv2.circle(c, (round(80 + H[-1][0] * 1.35), round(235 + H[-1][1] * 1.35)), 4, (0, 0, 255), -1)
                cv2.putText(c, k[:9] + str(i), (3, 14), 0, .45, (0, 0, 0), 1); V.append(c)
        while len(V) % 18: V.append(np.zeros((250, 200, 3), np.uint8))
        out[k] = {'out': o, 'up': u, 'h': H}
    with open(os.path.join(HERE, 'js/data/battle_hands.js'), 'w', encoding='utf8', newline='\n') as f: f.write("/* made by tools/build_hands.py: where an item's held, frame by frame (js/85-battle-poses.js) */\nconst BATTLE_HANDS=" + json.dumps(out, separators=(',', ':')) + ';\n')
    print({k: (v['out'], v['up'], len(v['h'])) for k, v in out.items()})
    if V: S = np.vstack([np.hstack(V[r:r + 18]) for r in range(0, len(V), 18)]); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], S)
