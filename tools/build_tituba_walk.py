"""Tituba on the map, standing and walking, all eight ways (Dec 24, 2026; the user: "real walking animations for Tituba with the isometric 8-direction style").
AutoSprite's own sheets on her character "Tituba" (56 frames of 512 px a way, in the art folder's party/Tituba/iso walk/ and iso idle/; her four reference views,
free to set again, in party/Tituba/references/):
    python tools/build_tituba_walk.py [--check FILE]
writes assets/sprites/tituba_map.webp and js/data/tituba.js: TITUBA_MAP, laid out as DIZZY_MAP ([x,y,w,h, its top left from her feet]), one stride a walking row
(the best place to cut it is found: its last frame runs into its first), and where her mouth is, MOUTHS, is tools/build_mouths.py's: run that after this. The walking sheets came out pinker, and
bigger where she faces away, than the standing ones: their colours are set to those (Lab means), and each way's size by matching her head."""
import json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_people as BP, outline, build_dizzy as BD
ART = 'C:/kaitlyns-garden-song-art/party/Tituba/'; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP_H = 70                      # how tall she stands side on, sheet px (Dizzy's 62, Kaitlyn's 165)
STRIDE = 22; IDLE_EVERY = 3                # (56 frames at 24 a second, played at 120 ms each: every third)


def frames(kind, d):
    a = cv2.imread(ART + 'iso ' + kind + '/' + d + '.png', cv2.IMREAD_UNCHANGED); return [a[i // 8 * 512:i // 8 * 512 + 512, i % 8 * 512:i % 8 * 512 + 512].copy() for i in range(56)]


def no_whiskers(f):
    """her whiskers taken off where they stick out past her face: at this size the line round them made black blobs by her nose"""
    a = (f[..., 3] > 60).astype(np.uint8); e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); keep = cv2.dilate(cv2.morphologyEx(a, cv2.MORPH_OPEN, e(11)), e(7))
    f[..., 3] = np.where(keep > 0, f[..., 3], 0); return f


def lab(f): return cv2.cvtColor(f[..., :3].astype(np.float32) / 255, cv2.COLOR_BGR2LAB)


def stats(F): L = np.concatenate([lab(f)[(f[..., 3] > 250)] for f in F[::14]]); m = L[:, 0] > 55; return L[m].mean(0), L[m].std(0)


def recolour(F, to):
    m, s = stats(F); out = []
    for f in F:
        L = lab(f); k = np.clip((L[..., :1] - 12) / 40, 0, 1); q = (L - m) * np.clip(to[1] / s, 0.85, 1.15) + to[0]
        f[..., :3] = np.clip(cv2.cvtColor((L * (1 - k) + q * k).astype(np.float32), cv2.COLOR_LAB2BGR) * 255, 0, 255); out.append(f)
    return out


def flat(f): a = f[..., 3:] / 255.; return cv2.cvtColor((f[..., :3] * a + 128 * (1 - a)).astype(np.uint8), cv2.COLOR_BGR2GRAY)


def head_scale(idle, walk, d):
    """how much smaller her walking frames must be for her head to be as big as it is standing"""
    g = flat(idle); ys, xs = np.where(idle[..., 3] > 60); y0 = ys.min(); band = xs[ys < y0 + 40]; cx = int((band.min() + band.max()) / 2); t = g[y0 - 4:y0 + 96, max(0, cx - 60):cx + 60]; best = (-1, 1)
    for f in walk[::9]:
        w = flat(f)
        for s in np.arange(0.78, 1.09, 0.02):
            q = cv2.resize(w, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); r = cv2.minMaxLoc(cv2.matchTemplate(q, t, cv2.TM_CCOEFF_NORMED))[1]; best = max(best, (r, s))
    return best


def stride(F):
    """where to cut one stride: its start, and how long, so that the end runs into the beginning"""
    S = [cv2.resize(f, (128, 128), interpolation=cv2.INTER_AREA).astype(np.float32) for f in F]
    d = lambda i, j: float(np.abs(S[i][..., 3] - S[j][..., 3]).mean() + 0.5 * np.abs(S[i][..., :3] * S[i][..., 3:] - S[j][..., :3] * S[j][..., 3:]).mean() / 255)
    return min((d(s, s + n) + 0.5 * d(s + 1, (s + n + 1) % 56), s, n) for n in (STRIDE, STRIDE + 1) for s in range(56 - n - 1))


def main():
    P, rows, M0 = [], {}, {}
    st = frames('idle', 'right'); m = BP.measure(st[:1]); k = MAP_H / (m['bot'] - m['top']); info = []
    for i, d in enumerate(BP.FILE_DIR):
        I, W = ([no_whiskers(f) for f in frames(q, d)] for q in ('idle', 'walk')); W = recolour(W, stats(I)); r, s = head_scale(I[0], W, d); err, a, n = stride(W); info.append((d, round(r, 2), round(float(s), 2), a, n, round(err, 2)))
        for kind, F, z in (('idle', I[::IDLE_EVERY], 1), ('walk', W[a:a + n], s)):
            M = BP.measure(F); key = kind + '_' + BP.DIRS[i]; rows[key] = []
            for f in F: p, ox, oy = BD.cut(f, k * z, M['mid'], M['bot'] if kind == 'idle' else M['botmax']); rows[key].append((len(P), ox, oy)); P.append(p)
    sheet, at = BD.pack(P, 1536); cv2.imwrite(os.path.join(HERE, 'assets', 'sprites', 'tituba_map.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 88])
    MAP = {'img': 'assets/sprites/tituba_map.webp', 'h': MAP_H, 'rows': {q: [[*at[j], P[j].shape[1], P[j].shape[0], ox, oy] for j, ox, oy in L] for q, L in rows.items()}}
    with open(os.path.join(HERE, 'js', 'data', 'tituba.js'), 'w', encoding='utf8', newline='\n') as f: f.write('/* made by tools/build_tituba_walk.py: Tituba on the map, eight ways */\nconst TITUBA_MAP=' + json.dumps(MAP, separators=(',', ':')) + ';\n')
    print(sheet.shape); [print(*x) for x in info]


if __name__ == '__main__': main()
