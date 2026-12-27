"""The pelican on the post by Bayside Park's dock (Dec 26, 2026, the user's idea: always on his pole, now and then shifting about, shaking his head
or opening his wings):

    python tools/build_pelican.py [--check FILE]

From the art folder's creatures/park pelican/: "opens wings.png" and "shakes head.png", AutoSprite's sheets of 512 px cells, eight across, made from
him as he was painted (cut out of maps/bayside/bayside.png and enlarged: "pose.png"; his painting before he was taken out of it is in backup/ as
"bayside (with the pelican painted in, Dec 26)"). Each cell lies over the painting at AT, K cell px to a painting px. What's kept of his post is only
what's under his feet (POST): the painting has the rest. Writes assets/sprites/pelican_park.webp and js/data/pelican.js (PELICAN: the frames, each
[sheet x, y, w, h, x, y in world px], w and h world px `s` times smaller, and the rows `rest`, `wings`, `head`, `shift` by frame number), drawn by
js/107-bayside.js."""
import json, os, sys
import cv2
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art', 'creatures', 'park pelican')
AT, K, W = (819, 746), 1.64, 4032 / 1244          # (painting px; W: painting px a world px)
S = 3.0                                          # the sheet's px to a world px
POST = 402                                       # (cell px down: below this only the painting's post)
# his wings go up, and down the way they came: on the way the video took them they ran off the picture
WINGS = list(range(3, 20)) + [19, 20, 20, 19, 18, 17, 16, 15, 14] + list(range(36, 54))
HEAD = range(1, 35)                              # (he opens his bill and shakes himself out)
LOOP, FLY, MID = (3, 53), 1, 280                  # (flying: the loop's frames, every so many; how far down the middle of his body is, cell px)
SHIFT = [2, 3, 4, 5, 6, 6, 6, 5, 4, 3, 2]         # (and only the start of it: he shuffles his feet and settles)


def cells(name):
    im = cv2.imread(os.path.join(ART, name + '.png'), cv2.IMREAD_UNCHANGED); n = im.shape[1] // 512
    return [im[r * 512:r * 512 + 512, c * 512:c * 512 + 512] for r in range(im.shape[0] // 512) for c in range(n)]


def flying():
    """him flying, for the bay's fishing picture: "flying.png", a loop, every FLY-th frame, cut to the room his wings need. span: how wide he is gliding; cx, cy: the
    middle of him, in a cell of w x h"""
    if not os.path.exists(os.path.join(ART, 'flying.png')): return None
    L = cells('flying'); L = [f for f in L if (f[..., 3] > 128).sum() > 2000][LOOP[0]:LOOP[1]:FLY]; A = np.max([f[..., 3] for f in L], axis=0) > 20; ys, xs = np.nonzero(A); x0, x1, y0, y1 = max(xs.min() - 3, 0), min(xs.max() + 4, 512), max(ys.min() - 3, 0), min(ys.max() + 4, 512)
    k, cols, out = 0.82, 8, []
    for f in L:
        f = f[y0:y1, x0:x1]; a = f[..., 3:] / 255.0; p = cv2.resize(np.dstack([f[..., :3] * a, f[..., 3]]).astype(np.float32), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); al = p[..., 3:]; p[..., :3] = p[..., :3] / np.maximum(al / 255, 1e-3); out.append(np.clip(p, 0, 255).astype(np.uint8))
    h, w = out[0].shape[:2]; sh = np.zeros((-(-len(out) // cols) * h, cols * w, 4), np.uint8)
    for i, p in enumerate(out): sh[i // cols * h:i // cols * h + h, i % cols * w:i % cols * w + w] = p
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'pelican_fly.webp'), sh, [cv2.IMWRITE_WEBP_QUALITY, 92]); g = np.nonzero((L[0][..., 3] > 128).any(0))[0]; print('flying', sh.shape, len(out), 'frames')
    return dict(img='assets/sprites/pelican_fly.webp', n=len(out), cols=cols, w=w, h=h, span=round(float(g.max() - g.min()) * k, 1), cx=round((256 - x0) * k, 1), cy=round((MID - y0) * k, 1))


def main():
    A, D = cells('opens wings'), cells('shakes head'); use, rows = [], {}
    def add(f):
        for i, g in enumerate(use):
            if g is f: return i
        use.append(f); return len(use) - 1
    rows['rest'] = [add(A[0])]; rows['wings'] = [add(A[i]) for i in WINGS]; rows['head'] = [add(D[i]) for i in HEAD]; rows['shift'] = [add(D[i]) for i in SHIFT]
    k = S / (K * W); out = []
    for f in use:
        f = f.copy(); f[POST:, :, 3] = 0; a = f[..., 3:] / 255.0; p = cv2.resize(np.dstack([f[..., :3] * a, f[..., 3]]).astype(np.float32), None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        al = p[..., 3:]; p[..., :3] = p[..., :3] / np.maximum(al / 255, 1e-3); p = np.clip(p, 0, 255).astype(np.uint8); ys, xs = np.nonzero(p[..., 3] > 6); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        out.append((p[y0:y1, x0:x1], x0, y0))
    x = y = h = 0; F = []; WD = 1400
    for p, x0, y0 in out:
        if x + p.shape[1] > WD: x, y, h = 0, y + h + 2, 0
        F.append([x, y, p.shape[1], p.shape[0], round(AT[0] / W + x0 / S, 2), round(AT[1] / W + y0 / S, 2)]); x += p.shape[1] + 2; h = max(h, p.shape[0])
    sh = np.zeros((y + h, WD, 4), np.uint8)
    for (p, _, _), f in zip(out, F): sh[f[1]:f[1] + f[3], f[0]:f[0] + f[2]] = p
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'pelican_park.webp'), sh, [cv2.IMWRITE_WEBP_QUALITY, 92])
    fly = flying()
    with open(os.path.join(ROOT, 'js', 'data', 'pelican.js'), 'w', encoding='utf-8') as fh:
        fh.write('/* made by tools/build_pelican.py: Bayside Park\'s pelican, a frame [x, y, w, h in the sheet, x, y where it goes, world px], s sheet px to a world px; rows by frame number */\n')
        fh.write('const PELICAN=' + json.dumps(dict(img='assets/sprites/pelican_park.webp', s=S, f=F, **rows, **({'fly': fly} if fly else {})), separators=(',', ':')) + ';\n')
    print(sh.shape, len(F), 'frames', {k: len(v) for k, v in rows.items()})
    if '--check' in sys.argv:
        b = sh[..., 3:] / 255.0; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (sh[..., :3] * b + np.array([200, 150, 240]) * (1 - b)).astype(np.uint8))


if __name__ == '__main__': main()
