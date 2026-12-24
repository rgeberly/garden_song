"""A small looping picture of an animation, for the Good or bad page (Dec 23, 2026; the user: "for animations it would help me decide
good/bad if I could also see it in action"). Frames in, one looping file out, under about 1 MB.

    python tools/review_gif.py <frames> <out.webp or out.gif> [options]

<frames>: a sheet of square cells (AutoSprite's, or one from the art folder), a folder of pictures, or several pictures.
  --cell 512            a sheet's cell                      --frames 0,5,7-12   which, in order (default: all)
  --ms 1100             how long once through takes, as in the game (default: 70 a frame); --each 70,70,200 times them one by one (--each 40: all the same)
  --hold 500            how long the last frame stays before it goes round again
  --back summer         stands them on a fight's backdrop (assets/scenes/backdrop_<name>_wide.jpg, or a picture's path); 'none': plain
  --tall 300            how tall they stand, in the loop's px (default 300), measured on the first frame
  --size 480x400        the loop's size (default: 480 wide and as tall as they need; pictures that aren't see-through keep theirs)
  --flip                facing the other way                --max 950           the most KB: quality, then size, come down till it fits
Pictures that aren't see-through (taken from the game, effects and all) are shown as they are: --back and --tall don't touch them.
WebP is far smaller than GIF and plays on any phone the page does; .gif is there if one's wanted.

Then put the file in overnight/review/<set>/ with a line in its list.json (a new id), and say in "ask" what to look at."""
import argparse, glob, os, subprocess, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 50


def pick(s, n):
    if not s: return list(range(n))
    out = []
    for q in s.split(','): a, *b = q.split('-'); out += range(int(a), int(b[0] if b else a) + 1)
    return [i for i in out if i < n]


def load(P, cell):
    P = [q for p in P for q in (sorted(glob.glob(p + '/*.png') + glob.glob(p + '/*.jpg')) if os.path.isdir(p) else sorted(glob.glob(p)) or [p])]; F = [cv2.imread(p, cv2.IMREAD_UNCHANGED) for p in P]
    if any(f is None for f in F): sys.exit('not a picture: ' + str([p for p, f in zip(P, F) if f is None]))
    if len(F) > 1: return F
    a = F[0]; n = a.shape[1] // cell; F = [a[i // n * cell:i // n * cell + cell, i % n * cell:i % n * cell + cell] for i in range(a.shape[0] // cell * n)]
    while a.shape[2] == 4 and len(F) > 1 and not (F[-1][..., 3] > 40).any(): F.pop()       # (blank cells at the sheet's end)
    return F


def back(name, w, h):
    if name == 'none': return np.full((h, w, 3), (176, 190, 176), np.uint8)
    p = name if os.path.exists(name) else HERE + '/assets/scenes/backdrop_%s_wide.jpg' % name; a = cv2.imread(p)
    if a is None: sys.exit('no backdrop ' + p)
    k = max(w / a.shape[1], h / a.shape[0]) * 1.25; a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); x = (a.shape[1] - w) // 2; return a[a.shape[0] - h:, x:x + w]      # (its ground)


def stage(F, o):
    """see-through frames stood on a backdrop, all at one size and place"""
    m = np.max([f[..., 3] for f in F], 0) > 40; ys, xs = np.nonzero(m); y, x = np.nonzero(F[0][..., 3] > 40); k = o.tall / (y.max() - y.min() + 1); top, bot = ys.min(), ys.max()
    w, h = map(int, o.size.split('x')) if o.size else (max(480, int((xs.max() - xs.min()) * k) + 40), int((bot - top) * k) + 70); w += w % 2; h += h % 2
    foot = h - 26 - (bot - y.max()) * k; mid = w / 2 - ((xs.min() + xs.max()) / 2 - (x.min() + x.max()) / 2) * k; B = back(o.back, w, h).astype(np.float32); sh = np.zeros((h, w), np.float32)
    cv2.ellipse(sh, (int(mid), int(foot)), (int((x.max() - x.min()) * k * 0.42), 11), 0, 0, 360, 0.42, -1); B *= 1 - cv2.GaussianBlur(sh, (0, 0), 6)[..., None]; out = []
    M = np.float32([[k, 0, mid - (x.min() + x.max()) / 2 * k], [0, k, foot - y.max() * k]])
    for f in F:
        a = f[..., 3:].astype(np.float32) / 255; p = np.dstack([f[..., :3] * a, a]); s = 1 if k >= 0.7 else 2; q = cv2.warpAffine(p, M * s, (w * s, h * s), flags=cv2.INTER_LINEAR); q = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA) if s > 1 else q
        out.append(np.clip(q[..., :3] + B * (1 - q[..., 3:]), 0, 255).astype(np.uint8))
    return out


def write(F, T, path, most=950):
    """F: BGR pictures; T: ms each. Quality, then size, come down till the file's under `most` KB"""
    import imageio_ffmpeg
    k = 1.0
    while True:
        G = F if k == 1 else [cv2.resize(f, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) for f in F]; h, w = G[0].shape[0] // 2 * 2, G[0].shape[1] // 2 * 2; raw, t, n = [], 0, 0
        for f, ms in zip(G, T):
            t += ms; c = max(1, round(t * FPS / 1000) - n); n += c; raw += [f[:h, :w, :3].tobytes()] * c
        for q in ((82, 70, 58) if path.endswith('.webp') else (0,)):
            enc = ['-c:v', 'libwebp_anim', '-quality', str(q), '-compression_level', '5'] if q else ['-filter_complex', 'split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4']
            r = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (w, h), '-r', str(FPS), '-i', '-', *enc, '-loop', '0', path], input=b''.join(raw), capture_output=True)
            if r.returncode: sys.exit(r.stderr.decode()[-800:])
            kb = os.path.getsize(path) // 1024
            if kb <= most: print(path, '%dx%d' % (w, h), len(F), 'frames', sum(T), 'ms', kb, 'KB', 'quality %d' % q if q else ''); return
        if k < 0.35: sys.exit('still %d KB' % kb)
        k *= 0.85


if __name__ == '__main__':
    P = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); P.add_argument('frames_in', nargs='+'); P.add_argument('out')
    for a, d, t in (('cell', 512, int), ('frames', '', str), ('ms', 0, int), ('each', '', str), ('hold', 500, int), ('back', 'summer', str), ('tall', 300, int), ('size', '', str), ('max', 950, int)): P.add_argument('--' + a, default=d, type=t)
    P.add_argument('--flip', action='store_true'); o = P.parse_args(); F = load(o.frames_in, o.cell); F = [F[i] for i in pick(o.frames, len(F))]
    if o.flip: F = [f[:, ::-1] for f in F]
    T = [int(q) for q in o.each.split(',')] if o.each else [o.ms / len(F) if o.ms else 70] * len(F)
    if len(T) == 1: T = T * len(F)                             # (one time given: every frame's)
    if len(T) != len(F): sys.exit('%d times for %d frames' % (len(T), len(F)))
    T[-1] += o.hold
    if F[0].shape[2] == 4 and (F[0][..., 3] < 250).mean() > 0.02: F = stage(F, o)
    write(F, [round(t) for t in T], o.out, o.max)
