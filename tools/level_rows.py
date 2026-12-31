"""Every row of Kaitlyn's walking about in an outfit AutoSprite made as a pack of its own (Sunday Dress, Winter Coat, Nightbloom) stands level
with her everyday one (Dec 23, 2026; the user: she jerked as she turned): the packs drew her up to 16 px off the middle of her frame when
walking on the diagonals, and up to 7% taller or shorter from one direction to the next.   python tools/level_rows.py
Standing, she's as tall as in her everyday clothes; walking and running, her HEAD is as big as it should be next to standing (the user: Nightbloom
walked larger than it stood: its stride is longer, so matching heights blew her up): each move's head is matched to the standing one's (ratio), and the size
used is halfway between that and matching heights (heads alone left her body small in a long stride). Facing north and south it's height alone: no stride to shorten her there, and a head seen from
behind matches badly (the winter hat: she shrank running north).
Writes js/data/level.js, KAIT_LEVEL: by sheet, a row's [dx, k]: how far to move it (sheet px), and how much bigger to draw it, so her body's
middle is on her feet's spot and her height goes as her everyday rows' do. drawKaitlyn and her shadow read it (kaitLevel, 00-core.js).
Run it after build_dress_coat.py or build_nightbloom.py rebuilds a map sheet."""
import json, os
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(js, var):
    t = open(HERE + '/js/data/' + js, encoding='utf8').read(); i = t.index(var + '=') + len(var) + 1; return json.JSONDecoder().raw_decode(t[i:])[0]
def rows(M, img):
    """by (idle/walk/run, direction's row): how tall she stands over her feet, and how far her body's middle is off the frame's"""
    im = cv2.imread(HERE + '/' + img, -1); out = {}; w, h = M['cw'], M['ch']
    for i, r in enumerate(M['rows']):
        T, X = [], []
        for k in range(r['n']):
            ys, xs = np.nonzero(im[i * h:(i + 1) * h, k * w:(k + 1) * w, 3] > 100); T.append(M['foot'] + 1 - ys.min()); X.append(xs.mean() + 0.5 - w / 2)
        out[i] = (r.get('anim') or 'run', r.get('dir') if isinstance(r.get('dir'), str) else M['dirs'][i], float(np.mean(T)), float(np.mean(X)))
    return out
BG = (112, 176, 143)
def comp(c): a = c[..., 3:].astype('f4') / 255; return (c[..., :3] * a + np.array(BG, 'f4') * (1 - a)).astype('f4')
def head(c, share):
    a = c[..., 3] > 100; ys = np.nonzero(a.any(1))[0]; t = ys[0]; H = int((ys[-1] - t) * share); xs = np.nonzero(a[t:t + H].any(0))[0]; return max(0, t - 1), t + H, max(0, xs[0] - 1), xs[-1] + 2
def ratio(T, c):
    """how many times as big the standing head T is in frame c, and how like it"""
    y0, y1, x0, x1 = head(c, .32); p = 20; big = cv2.copyMakeBorder(comp(c), p, p, p, p, cv2.BORDER_CONSTANT, value=BG); reg = big[y0:y1 + 2 * p + 8, max(0, x0 - 6):x1 + 2 * p + 6]; best = (-1, 1); h, w = T.shape[:2]
    for z in np.arange(.88, 1.33, .015):
        for rot in (-14, -7, 0, 7, 14):
            W, H = int(round(w * z)), int(round(h * z)); m = cv2.getRotationMatrix2D((w / 2, h / 2), rot, z); m[0, 2] += (W - w) / 2; m[1, 2] += (H - h) / 2
            t = cv2.warpAffine(T, m, (W, H), flags=cv2.INTER_LINEAR if z >= 1 else cv2.INTER_AREA, borderValue=BG)
            if t.shape[0] <= reg.shape[0] and t.shape[1] <= reg.shape[1]:
                v = float(cv2.matchTemplate(reg, t, cv2.TM_CCOEFF_NORMED).max())
                if v > best[0]: best = (v, float(z))
    return best
MIRROR = {'northeast': 'northwest', 'east': 'west', 'southeast': 'southwest'}; MIRROR.update({v: k for k, v in MIRROR.items()})
def heads(M, img, Q, img2, dirs):
    """{(walk/run, direction): her head's size against standing}: each direction's evened with its mirror's"""
    im, rm = cv2.imread(HERE + '/' + img, -1), cv2.imread(HERE + '/' + img2, -1); fr = lambda M, im, i, k: im[i * M['ch']:(i + 1) * M['ch'], k * M['cw']:(k + 1) * M['cw']]; out = {}
    for d in dirs:
        at = {r['anim']: i for i, r in enumerate(M['rows']) if r['dir'] == d}; c = fr(M, im, at['idle'], 0); y0, y1, x0, x1 = head(c, .2); T = comp(c)[y0:y1, x0:x1]
        for a, MM, I, i in (('walk', M, im, at['walk']), ('run', Q, rm, dirs.index(d))):
            n = MM['rows'][i]['n']; q = [ratio(T, fr(MM, I, i, k)) for k in range(0, n, max(1, n // 5))]; out[a, d] = (float(np.median([z for v, z in q])), float(np.mean([v for v, z in q])))
    even = {}
    for (a, d), (z, v) in out.items(): z2, v2 = out[a, MIRROR.get(d, d)]; even[a, d] = (z * v ** 4 + z2 * v2 ** 4) / (v ** 4 + v2 ** 4)          # (the surer match counts for more)
    return even
A, R, D = load('kaitlyn.js', 'ANIM_META'), load('kaitlyn.js', 'RUN_META'), load('dress_coat.js', 'DC_ART'); R.setdefault('dirs', A['dirs'])
P = 'assets/sprites/kaitlyn_%s.webp'
own = {(a, d): h for a, d, h, x in list(rows(A, P % 'walk').values()) + list(rows(R, P % 'run').values())}; own_hd = heads(A, P % 'walk', R, P % 'run', A['dirs'])
S = {'sunday': [D['sunday']['map'], D['sunday']['run']], 'coat': [D['coat']['map'], D['coat']['run']], 'nb': [load('nightbloom.js', 'NB_META'), load('nightbloom.js', 'NB_RUN_META')], 'sundress': [load('sundress.js', 'SD_ART')[k] for k in ('map', 'run')]}; out = {}
# Nightbloom, by which way she faces (Dec 30; the user: she felt bigger on the diagonals than going north or south, though as tall. She is: AutoSprite drew
# her head there 4 to 14% bigger against standing, and her stride broader): (size, how wide) on top of what's worked out here
HAND = {'nb': {('walk', 'up'): (1.01, 1), ('walk', 'down'): (1.01, 1), ('walk', 'northeast'): (.985, .955), ('walk', 'northwest'): (.985, .96), ('walk', 'east'): (.975, .95), ('walk', 'west'): (.98, .955),
    ('walk', 'southeast'): (.98, .955), ('walk', 'southwest'): (.985, .965), ('idle', 'northeast'): (.985, .97), ('idle', 'northwest'): (.99, .98), ('idle', 'southeast'): (.99, .975), ('idle', 'southwest'): (1, .98), ('idle', 'east'): (1, .98)},
# the sundress (Dec 31; the user: her size changed a lot as she went about): coming and going she was up to 11% smaller than standing, running on the diagonals 8% bigger
    'sundress': {('walk', 'up'): (1.035, 1), ('walk', 'down'): (1.04, 1), ('walk', 'southeast'): (.98, 1), ('walk', 'southwest'): (.985, 1), ('walk', 'northeast'): (.99, 1), ('walk', 'northwest'): (.99, 1), ('walk', 'east'): (1.01, 1),
    ('run', 'up'): (1.06, 1), ('run', 'down'): (1.075, 1), ('run', 'southeast'): (.955, 1), ('run', 'southwest'): (.965, 1), ('run', 'northeast'): (.97, 1), ('run', 'northwest'): (.97, 1), ('run', 'east'): (.985, 1), ('run', 'west'): (.98, 1)}}
for key, (M, Q) in S.items():
    Q.setdefault('dirs', A['dirs']); a = rows(M, P % key); b = rows(Q, P % (key + '_run')); base = [h for k, d, h, x in a.values() if (k, d) == ('idle', 'down')][0] / own['idle', 'down']; hd = heads(M, P % key, Q, P % (key + '_run'), A['dirs'])
    stand = {d: own['idle', d] * base / h for k, d, h, x in a.values() if k == 'idle'}
    for name, q in ((key, a), (key + 'run', b)):
        L = []
        for i in sorted(q):
            k, d, h, x = q[i]; tall = own[k, d] * base / h; z = stand[d] if k == 'idle' else tall if d in ('up', 'down') else (stand[d] * own_hd[k, d] / hd[k, d] * tall) ** 0.5; hz, hw = HAND.get(key, {}).get((k, d), (1, 1)); z *= hz; L.append([round(-x * z * hw, 1), round(z, 3)] + ([hw] if hw != 1 else []))
            if k != 'idle': print(name, k, d, 'head %.2f (everyday %.2f)' % (hd[k, d], own_hd[k, d]), 'size', L[-1][1], 'height against everyday %.2f' % (h * z / base / own[k, d]))
        out[name] = L
open(HERE + '/js/data/level.js', 'w', encoding='utf-8', newline='\n').write('/* made by tools/level_rows.py: by outfit sheet, each row\'s [px to move it, how much bigger to draw it], so she stands level however she turns */\nconst KAIT_LEVEL=' + json.dumps(out, separators=(',', ':')) + ';\n')
