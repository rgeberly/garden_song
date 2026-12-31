"""The team attacks' own small picture (Dec 27, 2026; js/124-team-moves.js): Ivy popping out of a boot, from the art folder's
party/Ivy/in a boot.png (AutoSprite, on grey), cut out and made small: assets/sprites/team_boot.webp.
  python tools/build_team.py [--check FILE]"""
import sys, os, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ART = 'C:/kaitlyns-garden-song-art/party/Ivy/in a boot.png'
ARGV = sys.argv[1:]; sys.argv = sys.argv[:1]          # (build_people.py reads the arguments as it's imported)
import build_people as BP
TALL = 220                                            # px, the boot and the snake together: drawn at about 75 view px
a = cv2.imread(ART, -1); o = BP.plain_cut(a)
n, lab, st, _ = cv2.connectedComponentsWithStats((o[..., 3] > 40).astype(np.uint8), connectivity=8)
o[(lab != 1 + int(np.argmax(st[1:, 4])))] = 0
ys, xs = np.nonzero(o[..., 3] > 20); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
k = TALL / o.shape[0]; p = o.astype(np.float32); p[..., :3] *= p[..., 3:] / 255
p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); al = np.maximum(p[..., 3:], 1e-3) / 255
r = np.dstack([np.clip(p[..., :3] / al, 0, 255), p[..., 3]]).astype(np.uint8)
cv2.imwrite('assets/sprites/team_boot.webp', r, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(r.shape)
if '--check' in ARGV:
    f = ARGV[ARGV.index('--check') + 1]; T = []
    for c in ((255, 0, 255), (90, 150, 110)):
        A = r[..., 3:] / 255.; T.append((r[..., :3] * A + (1 - A) * np.array(c)).astype(np.uint8))
    cv2.imwrite(f, cv2.resize(np.hstack(T), None, fx=2.4, fy=2.4, interpolation=cv2.INTER_CUBIC))

# Dec 28, 2026: three more (the user's notes on the attacks), AutoSprite pictures on white in the art folder's team attacks/: the
# rocking chair (Front Porch), the glowing cracks (Eclipse; made up as if seen from above: the game flattens them onto the ground)
# and Tituba's chef's hat (Let Her Cook; its brim's middle at the bottom of the picture).
DIR = 'C:/kaitlyns-garden-song-art/team attacks/'; TURN = 13          # (the hat was drawn tilted, by so many degrees)
def on_white(name, tall, turn=0, close=0):
    """cut from white: every white patch that touches the edge or is ringed by the drawing (close: how small a patch is left as part of it), the edge un-mixed from the white"""
    i = cv2.imread(DIR + name + '.png'); f = i.astype(np.float32); white = (f.min(2) > 244).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(white, connectivity=4); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, [k for k in range(1, n) if k in edge or (close and st[k, 4] >= close)])
    near = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=2) > 0
    a = np.where(bg, 0, 1.0).astype(np.float32); m = near & ~bg; dark = 255 - f.min(2)
    a[m] = np.clip(dark[m] / 150., 0, 1); al = np.maximum(a, 1e-3)[..., None]
    c = np.where(m[..., None], np.clip((f - 255 * (1 - al)) / al, 0, 255), f); o = np.dstack([c, a * 255])
    if turn:
        h, w = o.shape[:2]; p = o.copy(); p[..., :3] *= p[..., 3:] / 255; p = cv2.warpAffine(p, cv2.getRotationMatrix2D((w / 2, h / 2), turn, 1), (w, h), flags=cv2.INTER_CUBIC); q = np.maximum(p[..., 3:], 1e-3) / 255; o = np.dstack([np.clip(p[..., :3] / q, 0, 255), np.clip(p[..., 3], 0, 255)])
    n, lab, st, _ = cv2.connectedComponentsWithStats((o[..., 3] > 40).astype(np.uint8), connectivity=8)
    for k in range(1, n):
        if st[k, 4] < 60: o[lab == k] = 0
    ys, xs = np.nonzero(o[..., 3] > 20); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; k = tall / o.shape[0]
    p = o.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); q = np.maximum(p[..., 3:], 1e-3) / 255
    return np.dstack([np.clip(p[..., :3] / q, 0, 255), p[..., 3]]).astype(np.uint8)
OUT = {'team_chair': on_white('rocking chair', 300, close=60), 'team_cracks': on_white('ground cracks', 420, close=200), 'team_hat': on_white('chefs hat', 150, turn=TURN)}
for k, im in OUT.items(): cv2.imwrite('assets/sprites/%s.webp' % k, im, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(k, im.shape)
if '--check' in ARGV:
    for k, im in OUT.items():
        T = []
        for c in ((255, 0, 255), (60, 90, 70)):
            A = im[..., 3:] / 255.; T.append((im[..., :3] * A + (1 - A) * np.array(c)).astype(np.uint8))
        cv2.imwrite(f.replace('.', '_' + k + '.', 1), np.hstack(T))
