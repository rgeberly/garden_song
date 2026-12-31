"""Bella on the map, standing and walking, all eight ways (Dec 25, 2026; the user: "I think Bella needs full walking animations like Tituba too").
AutoSprite's packs on the character "Tricky Woo" (56 frames of 512 px a way, in the art folder's people/Bella/iso walk/ and iso idle/; the four reference
views, free to set again, in people/Bella/references/):
    python tools/build_bella_walk.py [--check FILE]
writes assets/sprites/bella_map.webp and js/data/bella.js: BELLA_MAP, laid out as TITUBA_MAP ([x,y,w,h, its top left from her feet]), one stride a walking row.
Run tools/build_hats.py after it (her Santa hat goes by these frames).
    python tools/build_bella_walk.py --winter [--check FILE]
the same in her winter sweater (people/Bella/winter/idle_<dir>.png, walk_<dir>.png: 256 px cells, eight across): bella_winter.webp and js/data/bella_winter.js
(BELLA_WINTER: js/130-winter-clothes.js)."""
import json, os, sys
import cv2, numpy as np
CHECK = os.path.abspath(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None      # (before the others, which change folder)
WINTER = '--winter' in sys.argv
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_people as BP, build_dizzy as BD, build_tituba_walk as TW
ART = 'C:/kaitlyns-garden-song-art/people/Bella/'; HERE = TW.HERE
MAP_H = 62                      # how tall she stands side on, sheet px; the game draws that BELLA_H (33-folk.js) tall
LINE = {'idle': 1.6, 'walk': 0.8}      # (her thin line; her walking pictures have a black one of their own already: drawn at three quarters of its size, it's as thin as everyone's)
IDLE_EVERY = 3
IDLE_FROM = {'down': 7}         # (facing us she begins with a paw up, and comes back to this frame, all four down)
SIZE = {'northeast': 0.87, 'northwest': 0.87, 'southeast': 0.90, 'southwest': 0.90, 'up': 0.95}      # (by the user, Dec 25: she was larger on her diagonals: by her head's size against side on)
STRIDES = (18, 19, 20)          # (measured: her poses come back every 18 to 20 frames, by which way she goes)
TW.ART = ART
NAME, CONST, FILE = ('bella_winter', 'BELLA_WINTER', 'bella_winter.js') if WINTER else ('bella_map', 'BELLA_MAP', 'bella.js')
if WINTER:
    IDLE_FROM = {}; LINE = {'idle': 0.9, 'walk': 1.1}; WALK_K = {'southeast': 0.91, 'southwest': 0.91}      # (her sweater's packs: standing they have a heavy line of their own, and going down a diagonal she's drawn bigger)
    def _frames(kind, d):
        a = cv2.imread(ART + 'winter/%s_%s.png' % (kind, d), cv2.IMREAD_UNCHANGED); return [cv2.resize(a[i // 8 * 256:i // 8 * 256 + 256, i % 8 * 256:i % 8 * 256 + 256], (512, 512), interpolation=cv2.INTER_CUBIC) for i in range(56)]
    TW.frames = _frames


def stride(F):
    """where to cut one stride, its start and how long: where the end runs into the beginning best (as Tituba's)"""
    S = [cv2.resize(f, (128, 128), interpolation=cv2.INTER_AREA).astype(np.float32) for f in F]
    d = lambda i, j: float(np.abs(S[i][..., 3] - S[j][..., 3]).mean() + 0.5 * np.abs(S[i][..., :3] * S[i][..., 3:] - S[j][..., :3] * S[j][..., 3:]).mean() / 255)
    return min((d(s, s + n) + 0.5 * d(s + 1, (s + n + 1) % 56), s, n) for n in STRIDES for s in range(56 - n - 1))


def far_paws(f):
    """a far paw in her own shadow was taken for the background and cut away, its outline left as a loop (AutoSprite's cut): a small gap with nothing but
    that thin line between it and the open is such a paw, and gets her far legs' shade again. A gap between two legs has a whole leg on every side"""
    a = f[..., 3]; e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); solid = cv2.morphologyEx((a > 70).astype(np.uint8), cv2.MORPH_CLOSE, e(5)); n, l, st, _ = cv2.connectedComponentsWithStats(1 - solid, connectivity=4)
    if n < 3: return f, 0
    out = l == l[0, 0]; near = cv2.dilate(out.astype(np.uint8), e(19)) > 0; got = 0
    for i in range(1, n):
        h = l == i
        if h[0, 0] or not 20 < st[i, 4] < 1500 or (h & near).sum() < 0.25 * st[i, 4]: continue
        g = (cv2.dilate(h.astype(np.uint8), e(7)) > 0) & (a < 235); k = a[g][:, None] / 255.; f[g, :3] = np.clip(f[g, :3] * k + np.array([166., 169, 178]) * (1 - k), 0, 255); f[g, 3] = 255; got += 1
        # (the line round it, rubbed thin by the cut, whole again)
        ring = (cv2.dilate(h.astype(np.uint8), e(15)) > 0) & (a > 0) & (a < 255) & ~g; f[ring, 3] = np.minimum(255, f[ring, 3].astype(int) * 2)
    return f, got


def main():
    P, rows, info = [], {}, []
    F0 = TW.frames('idle', 'right'); m = BP.measure(F0[:1]); k = MAP_H / (m['bot'] - m['top'])
    for i, d in enumerate(BP.FILE_DIR):
        I, W = TW.frames('idle', d), TW.frames('walk', d); W = TW.recolour(W, TW.stats(I)); r, s = TW.head_scale(I[0], W, d); s *= WALK_K.get(d, 1) if WINTER else 1; big = SIZE.get(d, 1); err, a, n = stride(W); info.append((d, round(r, 2), round(float(s), 2), a, n, round(err, 2)))
        L = [(f, 0) if WINTER else far_paws(f) for f in I + W]; I, W = [q[0] for q in L[:len(I)]], [q[0] for q in L[len(I):]]; info[-1] += (sum(q[1] for q in L),)
        for kind, F, z in (('idle', I[IDLE_FROM.get(d, 0)::IDLE_EVERY], 1), ('walk', W[a:a + n], s)):
            M = BP.measure(F); key = kind + '_' + BP.DIRS[i]; rows[key] = []
            for f in F: p, ox, oy = BD.cut(f, k * z * big, M['mid'], M['bot'] if kind == 'idle' else M['botmax'], LINE[kind]); rows[key].append((len(P), ox, oy)); P.append(p)
    sheet, at = BD.pack(P, 1536); cv2.imwrite(os.path.join(HERE, 'assets', 'sprites', NAME + '.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 88])
    MAP = {'img': 'assets/sprites/' + NAME + '.webp', 'h': MAP_H, 'rows': {q: [[*at[j], P[j].shape[1], P[j].shape[0], ox, oy] for j, ox, oy in L] for q, L in rows.items()}}
    with open(os.path.join(HERE, 'js', 'data', FILE), 'w', encoding='utf8', newline='\n') as f: f.write('/* made by tools/build_bella_walk.py: Bella on the map, eight ways' + (', in her winter sweater' if WINTER else '') + ' */\nconst ' + CONST + '=' + json.dumps(MAP, separators=(',', ':')) + ';\n')
    print(sheet.shape); [print(*x) for x in info]
    if CHECK:
        out = []
        for key, L in rows.items():
            r = np.full((90, 90 * 8, 3), (110, 160, 130), np.uint8)
            for c in range(8):
                j, ox, oy = L[c * len(L) // 8]; p = P[j]; x, y = 45 + c * 90 + ox, 80 + oy; q = r[max(0, y):y + p.shape[0], max(0, x):x + p.shape[1]]; p = p[-q.shape[0]:, :q.shape[1]]; a = p[..., 3:] / 255.; q[:] = (p[..., :3] * a + q * (1 - a)).astype(np.uint8)
            out.append(r)
        cv2.imwrite(CHECK, cv2.resize(np.hstack([np.vstack(out[::2]), np.vstack(out[1::2])]), None, fx=1.25, fy=1.25, interpolation=cv2.INTER_CUBIC))


if __name__ == '__main__': main()
