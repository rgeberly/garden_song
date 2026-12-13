"""Fish jump animations: every sheet in the art folder's fishing/jumps/ (<fish> jump.png,
<fish> jump 2.png, ...: AutoSprite grids of square frames, the fish facing left) becomes
assets/fish_jumps/<fish>_<n>.webp, listed in js/data/jumps.js (FISH_JUMPS, by the fish's name
in lower case). A fish with more than one plays one of them at random each time it leaps
(18-fishing.js). Its empty frames are dropped and the rest kept whole, so the fish moves within
them as drawn; ref is where the fish is in the first frame and how long it is there, so the game
draws it the size and place of its still picture; m is where its mouth is in each frame (the
line is tied there: mouths).
Sheets left out of the game go in fishing/jumps/unused/ (the tester, tools/fish-jump-test.html,
shows only what's in fishing/jumps/ itself).
    python tools/build_jumps.py"""
import os, re, json, glob
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art', 'fishing', 'jumps')
OUT = os.path.join(ROOT, 'assets', 'fish_jumps')
DATA = os.path.join(ROOT, 'js', 'data', 'jumps.js')
COLS = 4                      # frames across in the built sheet
ALPHA_MIN = 20                # a pixel this opaque counts as the fish's
TIP = 0.04                    # the mouth: the middle of the last this-much of the fish's length at its head end,
IN = 0.05                     # brought this much of its length back in from the very tip
MOUTH_MIDDLE = {'octopus'}    # (no snout to tie the line to: its middle)


def frames_of(a):
    """the sheet's square cells (256 px if they divide it, else 4 across), empty ones dropped"""
    H, W = a.shape[:2]
    cell = 256 if W % 256 == 0 and H % 256 == 0 else round(W / 4)
    out = []
    for r in range(H // cell):
        for c in range(W // cell):
            f = a[r * cell:(r + 1) * cell, c * cell:(c + 1) * cell]
            if (f[..., 3] > ALPHA_MIN).sum() > 30: out.append(f)
    return cell, out


def body(f):
    """the frame's fish: its biggest opaque piece (not the splashes drawn round it)"""
    m = (f[..., 3] > ALPHA_MIN).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n < 2: return None
    return lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))


HEAD_R = 0.18                 # how much of the fish round each end is looked at to tell head from tail


def end_look(f, P, tip, L):
    """the colours of the fish round one end (a hue, saturation and brightness histogram)"""
    hsv = cv2.cvtColor(np.ascontiguousarray(f[..., :3]), cv2.COLOR_BGR2HSV)
    pts = P[np.hypot(*(P - tip).T) <= HEAD_R * L].astype(int)
    h = cv2.calcHist([hsv[pts[:, 1], pts[:, 0]].reshape(-1, 1, 3)], [0, 1, 2], None, [12, 6, 6], [0, 180, 0, 256, 0, 256])
    return cv2.normalize(h, h)


def mouths(F, middle):
    """where the mouth is in each frame (cell px): an end of the fish's long axis. The head end is
    the left one in the first frame (it faces left); after that, the end that looks more like
    the head did, in the first frame and the one before (colours round it: end_look), so a fish
    that turns round in the air keeps its mouth where its mouth is."""
    out, first, prev = [], None, None
    for f in F:
        b = body(f)
        if b is None: out.append(out[-1] if out else [f.shape[1] / 2, f.shape[0] / 2]); continue
        ys, xs = np.nonzero(b); P = np.stack([xs, ys], 1).astype(float); c = P.mean(0)
        if middle: out.append([round(float(c[0]), 1), round(float(c[1]), 1)]); continue
        v = np.linalg.eigh(np.cov((P - c).T))[1][:, -1]                 # the long axis
        pr = (P - c) @ v; lo, hi = pr.min(), pr.max(); L = hi - lo
        ends = []
        for sgn, e in ((-1, lo), (1, hi)):
            tip = P[np.abs(pr - e) <= TIP * L].mean(0)
            ends.append((tip - sgn * v * IN * L, end_look(f, P, tip, L)))
        if first is None: k = min((0, 1), key=lambda i: ends[i][0][0]); first = ends[k][1]
        else:
            d = lambda i: cv2.compareHist(first, ends[i][1], cv2.HISTCMP_BHATTACHARYYA) + 0.5 * cv2.compareHist(prev, ends[i][1], cv2.HISTCMP_BHATTACHARYYA)
            k = min((0, 1), key=d)
        prev = ends[k][1]; m = ends[k][0]; out.append([round(float(m[0]), 1), round(float(m[1]), 1)])
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    for old in glob.glob(os.path.join(OUT, '*.webp')): os.remove(old)
    J = {}
    files = sorted(f for f in os.listdir(SRC) if f.lower().endswith(('.png', '.webp'))) if os.path.isdir(SRC) else []
    for name in files:
        m = re.match(r'(.+?)\s+jump(?:\s*(\d+))?\.(png|webp)$', name, re.I)
        if not m: print('  skipped (not "<fish> jump N"):', name); continue
        fish = re.sub(r'-fish$', '', m.group(1).strip().lower())        # (AutoSprite's own names: "Pompano-fish jump.png")
        a = cv2.imread(os.path.join(SRC, name), cv2.IMREAD_UNCHANGED)
        if a is None or a.ndim < 3 or a.shape[2] != 4: print('  skipped (no see-through background):', name); continue
        cell, F = frames_of(a)
        if not F: print('  skipped (empty):', name); continue
        ys, xs = np.where(F[0][..., 3] > ALPHA_MIN)
        ref = [round((xs.min() + xs.max() + 1) / 2, 1), round((ys.min() + ys.max() + 1) / 2, 1), int(max(xs.max() - xs.min(), ys.max() - ys.min()) + 1)]
        rows = (len(F) + COLS - 1) // COLS
        sheet = np.zeros((rows * cell, COLS * cell, 4), np.uint8)
        for i, f in enumerate(F): sheet[(i // COLS) * cell:(i // COLS + 1) * cell, (i % COLS) * cell:(i % COLS + 1) * cell] = f
        sheet[sheet[..., 3] == 0] = 0                      # (nothing hidden in the clear parts: a smaller file)
        L = J.setdefault(fish, [])
        key = re.sub(r'[^a-z0-9]+', '_', fish) + '_' + str(len(L) + 1)
        cv2.imwrite(os.path.join(OUT, key + '.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 90])
        L.append({'file': 'assets/fish_jumps/' + key + '.webp', 'from': name, 'cell': cell, 'cols': COLS, 'n': len(F), 'ref': ref,
                  'm': mouths(F, fish in MOUTH_MIDDLE)})
        print('  %-22s -> %s  %d frames' % (name, key, len(F)))
    with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* made by tools/build_jumps.py from the art folder\'s fishing/jumps/: each fish\'s leaping\n'
                '   animations (one at random each leap: 18-fishing.js) */\n')
        f.write('const FISH_JUMPS=' + json.dumps(J, separators=(',', ':')) + ';\n')
    print('%d fish, %d jumps -> %s' % (len(J), sum(len(v) for v in J.values()), os.path.relpath(DATA, ROOT)))


if __name__ == '__main__':
    main()
