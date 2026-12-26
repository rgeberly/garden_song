"""Bigfoot off duty (Dec 25, 2026; js/104-bigfoot.js): asleep in his nest, hiding with his hands over his eyes, and sitting down, waving. Three
AutoSprite poses on a pale grey, in the art folder's enemies/bigfoot/poses/, cut out and packed into assets/sprites/bigfoot_poses.webp and
js/data/bigfoot.js (BIGFOOT_ART: each [x, y, w, h, how tall it is against him standing up], measured by the size of his head); and his face for the
talk box, from the waving one: assets/sprites/portrait_bigfoot.png.

    python tools/build_bigfoot.py [--check FILE]"""
import json, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = 'C:/kaitlyns-garden-song-art/enemies/bigfoot/poses/'
TALL = {'asleep': 0.47, 'hiding': 0.71, 'friendly': 0.735}         # (asleep: how high he is lying down)
OUT_H = {'asleep': 190, 'hiding': 280, 'friendly': 290}
GAPS = {'hiding': [], 'asleep': [], 'friendly': []}


def cut(k):
    a = cv2.imread(SRC + k + '.png', cv2.IMREAD_UNCHANGED)[..., :3]; h, w = a.shape[:2]; bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3)]), 0)
    f = a.astype(np.int16); like = (np.abs(f - bg).max(2) < 26) & (f.max(2) - f.min(2) < 16)
    n, lab, st, _ = cv2.connectedComponentsWithStats(like.astype('uint8'), connectivity=4); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    back = np.isin(lab, list(edge))
    inner = [(int(st[i, 4]), int(st[i, 0] + st[i, 2] / 2), int(st[i, 1] + st[i, 3] / 2)) for i in range(1, n) if i not in edge and st[i, 4] > 40]
    if inner: print(k, 'pale patches inside him (left as they are):', sorted(inner, reverse=True)[:8])
    for x, y in GAPS[k]: back |= lab == lab[y, x]
    solid = (~back).astype('uint8'); n, lab, st, _ = cv2.connectedComponentsWithStats(solid, connectivity=8); solid = (lab == 1 + int(np.argmax(st[1:, 4]))).astype('uint8')
    ys, xs = np.nonzero(solid); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    al = solid * 255; im = np.dstack([a, al])[y0:y1, x0:x1].astype(np.float32); s = OUT_H[k] / im.shape[0]
    pm = im.copy(); pm[..., :3] *= pm[..., 3:] / 255; r = cv2.resize(pm, (round(im.shape[1] * s), OUT_H[k]), interpolation=cv2.INTER_AREA)
    r[..., :3] = np.where(r[..., 3:] > 0, r[..., :3] * 255 / np.maximum(r[..., 3:], 1), 0); return np.clip(r, 0, 255).astype('uint8')


def main():
    P = {k: cut(k) for k in TALL}; W = sum(p.shape[1] + 2 for p in P.values()); H = max(p.shape[0] for p in P.values()); S = np.zeros((H, W, 4), 'uint8'); A = {}; x = 0
    for k, p in P.items(): S[:p.shape[0], x:x + p.shape[1]] = p; A[k] = [x, 0, p.shape[1], p.shape[0], TALL[k]]; x += p.shape[1] + 2
    cv2.imwrite(HERE + '/assets/sprites/bigfoot_poses.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 92])
    open(HERE + '/js/data/bigfoot.js', 'w', encoding='utf8', newline='\n').write('/* made by tools/build_bigfoot.py */\nconst BIGFOOT_ART=' + json.dumps(A, separators=(',', ':')) + ';\n')
    # his face: head and shoulders of the waving one, hand and all
    a = cv2.imread(SRC + 'friendly.png')[..., :3]; q = 1024; f = cv2.resize(np.dstack([a]), (q, q)); full = OUT_H['friendly']; big = cut_big('friendly'); h, w = big.shape[:2]
    side = int(h * 0.62); face = big[0:side, max(0, w - side - int(w * 0.02)):][:, :side]; face = cv2.copyMakeBorder(face, 14, 0, 0, max(0, side - face.shape[1]), cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    cv2.imwrite(HERE + '/assets/sprites/portrait_bigfoot.png', cv2.resize(face, (300, round(300 * face.shape[0] / face.shape[1])), interpolation=cv2.INTER_AREA))
    if '--check' in sys.argv:
        R = []
        for c in ((255, 60, 255), (20, 20, 20)): m = S[..., 3:] / 255.; R.append((S[..., :3] * m + np.array(c) * (1 - m)).astype('uint8'))
        p = cv2.imread(HERE + '/assets/sprites/portrait_bigfoot.png', -1); m = p[..., 3:] / 255.; z = np.full((R[0].shape[0] * 2, 320, 3), 60, 'uint8'); z[10:10 + p.shape[0], 10:310] = (p[..., :3] * m + 60 * (1 - m)).astype('uint8')
        cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([np.vstack(R), z]))


def cut_big(k):
    o = OUT_H[k]; OUT_H[k] = 640
    try: return cut(k)
    finally: OUT_H[k] = o


if __name__ == '__main__': main()
