"""Kaitlyn's battle sheet: assets/sprites/battle.png and BATL_META in js/assets.js.

Rows (BATL_META.rows, by name):
  - flute and victory: from party/Kaitlyn/battle.png in the art folder (14 frames of 190x196),
  - kick (Quick Kick), karate (Karate Kick) and moon (Harvest Moon): from NEW_ROWS, sheets of
    512 px cells (5 across, 20 frames, every frame placed alike, padded so nothing's cut off).
Every row is sized and placed by her battle stance (assets/sprites/pose.png's first frame, made
by build_art.py, which the game draws the same way): the new rows' first frame (her stance)
stands as tall as it, with its feet and middle on it, and the old rows, painted about 6% smaller,
are enlarged about her feet by the same measure (grow, in BATL_META: the garden draws the flute
row smaller by it, so a field song looks as it did).

Every frame is trimmed to what it draws and packed into the sheet (fixed cells big enough for
the high kicks and the flip would make it far too big). BATL_META keeps the old cell size
(cw, ch: the game anchors a frame at that cell's bottom centre) and, for each row, its frames
as [x, y, w, h, ox, oy]: where it is in the sheet, and its top left from the cell's bottom
centre.

The victory row was painted smaller than the rest of her (her shorts, the same in every
pose, cover about 680 px there and about 900 in her stance, ready and flute frames, so a
factor of about 1.15; from her feet to the top of her hair that's 162 against 188). It's
enlarged by VICTORY_SCALE about her feet, so she stays planted where she stood.

    python tools/build_battle.py
"""
import json, os, re
import sys
import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outline

ART = r'C:\kaitlyns-garden-song-art\party\Kaitlyn'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD_CW, OLD_CH, OLD_N = 190, 196, 14
OLD_ROWS = ['kick', 'kick2', 'flute', 'victory']     # (in the old battle.png)
KEEP_OLD = ['flute', 'victory']
NEW_ROWS = [('kick', 'kaitlyn - kick.png'), ('karate', 'kaitlyn - karate kick.png'), ('moon', 'kaitlyn - harvest moon.png'),
            ('low', 'kaitlyn - low kick.png', 3, 18), ('hurricane', 'kaitlyn - hurricane kick.png', 1, 20),
            ('kick2', 'kaitlyn - kick 2.png', 0, 23),
            ('focus', 'kaitlyn - focus.png', 0, 15), ('item', 'kaitlyn - item.png', 0, 18),
            ('vtoss', 'kaitlyn - victory toss.png', 3, 25), ('vbow', 'kaitlyn - victory bow.png', 1, 25), ('vthumb', 'kaitlyn - victory thumbs up.png', 1, 20),
            ('nod', 'kaitlyn - nods off.png', 1, 21)]          # (asleep on her feet: js/135-asleep.js)          # (Dec 29: three ways she can take a win, one at random: 12-battle.js's WINS)
#             # (Dec 22: her second plain attack, a turning back kick; new rows go last, so the others keep their places)      # (Dec 21: Big Bro's Backyard's low kick; Hurricane Kick. The frames kept, from and up to)
NEW_CELL, NEW_COLS = 512, 5
CW, CH = 234, 224                  # the old cells: frames are placed from their bottom centre
VICTORY_SCALE = 1.15
SHEET_W = 2048                     # the packed sheet's width

def bbox(a):
    m = a[..., 3] > 40
    ys, xs = np.nonzero(m.any(1))[0], np.nonzero(m.any(0))[0]
    return xs[0], ys[0], xs[-1], ys[-1]


def stance_box(pose):
    """her in her battle stance, less the thin black line round her (outline.py)"""
    x0, y0, x1, y1 = bbox(pose)
    return x0 + 1, y0 + 1, x1 - 1, y1 - 1


def line_frames(sheet, meta):
    """her thin black line, the same in every frame of a packed sheet (none round Karate Kick's flash)"""
    R = [(f[:4], r['name'] == 'karate') for r in meta['rows'] for f in r['f']]
    outline.even_sheet(sheet, [r for r, _ in R], outline.BATTLE_T, {i for i, (_, g) in enumerate(R) if g}, 1)


def shrink(a, k):
    """Scale an RGBA picture by k without dark fringes (colour weighted by alpha)."""
    f = a.astype(np.float32); al = f[..., 3:4] / 255
    pre = np.dstack([f[..., :3] * al, f[..., 3:4]])
    size = (max(1, round(a.shape[1] * k)), max(1, round(a.shape[0] * k)))
    s = cv2.resize(pre, size, interpolation=cv2.INTER_AREA)
    al2 = np.clip(s[..., 3:4] / 255, 1e-6, 1)
    out = np.dstack([s[..., :3] / al2, s[..., 3:4]])
    out[..., 3:4][s[..., 3:4] < 1] = 0
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def enlarge(a, k):
    """Scale an RGBA picture up by k smoothly, without dark fringes (colour weighted by alpha)."""
    f = a.astype(np.float32); al = f[..., 3:4] / 255
    pre = np.dstack([f[..., :3] * al, f[..., 3:4]])
    s = cv2.resize(pre, (round(a.shape[1] * k), round(a.shape[0] * k)), interpolation=cv2.INTER_CUBIC)
    s = np.clip(s, 0, None); al2 = np.clip(s[..., 3:4] / 255, 1e-6, 1)
    out = np.dstack([s[..., :3] / al2, s[..., 3:4]]); out[..., 3:4][s[..., 3:4] < 1] = 0
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def paste(dst, src, x, y):
    """Copy src onto dst at x,y, clipped to dst."""
    h, w = src.shape[:2]
    x0, y0, x1, y1 = max(0, x), max(0, y), min(dst.shape[1], x + w), min(dst.shape[0], y + h)
    if x1 > x0 and y1 > y0:
        dst[y0:y1, x0:x1] = src[y0 - y:y1 - y, x0 - x:x1 - x]


def trim(a, pad=1):
    """the part of a frame that draws: (picture, x, y of its top left)"""
    b = bbox(a)
    x0, y0 = max(0, b[0] - pad), max(0, b[1] - pad)
    x1, y1 = min(a.shape[1], b[2] + 1 + pad), min(a.shape[0], b[3] + 1 + pad)
    return a[y0:y1, x0:x1], x0, y0


def clean_notes(sheet, meta):
    """the flute's notes (Dec 23, 2026; the user: the loop was jerky): black, yellow and green bits left in them by the old art's cut flickered as she
    played, and one frame's had caught her outline. Bits of the staves' lines take the notes' pale green, that outline goes; she isn't touched"""
    for f in next(r for r in meta['rows'] if r['name'] == 'flute')['f']:
        x, y, w, h = f[:4]; c = sheet[y:y + h, x:x + w]; a = (c[..., 3] > 60).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), connectivity=8)
        her = cv2.dilate((lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        ys, xs = np.nonzero(her); reach = xs[ys < ys.min() + (ys.max() - ys.min()) * 0.16].max()          # (how far right her head comes: the notes are past it)
        note = (a > 0) & ~her & (np.arange(w)[None] > reach - 4); note[int(h * 0.6):] = False
        px = c[..., :3].astype(int); hi, lo = px.max(2), px.min(2); dark = note & (hi < 90)
        k, dl, ds, _ = cv2.connectedComponentsWithStats(dark.astype(np.uint8), connectivity=8)
        for i in range(1, k):
            if ds[i, 4] > 60: c[dl == i] = 0; dark[dl == i] = False                                        # (an outline round them)
        loud = note & (hi - lo > 70); c[dark | loud, :3] = (196, 232, 200)


def main():
    old = cv2.imread(os.path.join(ART, 'battle.png'), cv2.IMREAD_UNCHANGED)
    kx0, ky0, kx1, ky1 = bbox(old[0:OLD_CH, 0:OLD_CW])     # her in the old kick row's first frame
    # her battle stance (pose.png's first frame, a cell of POSE_META's size placed like ours)
    pm = json.loads(re.search(r'const POSE_META=(\{.*?\});', open(os.path.join(ROOT, 'js', 'assets.js'), encoding='utf-8').read()).group(1))
    pose = cv2.imread(os.path.join(ROOT, 'assets', 'sprites', 'pose.png'), cv2.IMREAD_UNCHANGED)[:pm['ch'], :pm['cw']]
    px0, py0, px1, py1 = stance_box(pose)
    feet_y = CH + (py1 - pm['ch'])                       # her feet and middle, in one of our cells
    mid_x = CW / 2 + ((px0 + px1) / 2 - pm['cw'] / 2)
    grow = (py1 - py0) / (ky1 - ky0)                     # the old rows, up to her stance's size

    rows = []                                            # (name, [(picture, ox, oy) from the cell's bottom centre])
    for name in KEEP_OLD:
        r = OLD_ROWS.index(name); frames = []
        for i in range(OLD_N):
            src = old[r * OLD_CH:(r + 1) * OLD_CH, i * OLD_CW:(i + 1) * OLD_CW]
            # enlarged about her feet (the old rows' foot point, the same in every frame) onto her stance's
            g = grow * (VICTORY_SCALE if name == 'victory' else 1)
            big = enlarge(src, g)
            t, x, y = trim(big)
            frames.append((t, round(mid_x - (kx0 + kx1) / 2 * g) + x - CW // 2, round(feet_y - ky1 * g) + y - CH))
        rows.append((name, frames))
    k = None
    for name, file, *keep in NEW_ROWS:
        im = cv2.imread(os.path.join(ART, file), cv2.IMREAD_UNCHANGED)
        n = (im.shape[0] // NEW_CELL) * NEW_COLS
        cells = [im[(i // NEW_COLS) * NEW_CELL:(i // NEW_COLS + 1) * NEW_CELL,
                    (i % NEW_COLS) * NEW_CELL:(i % NEW_COLS + 1) * NEW_CELL] for i in range(n)]
        cells = [c for c in cells if (c[..., 3] > 40).any()]
        fx0, fy0, fx1, fy1 = bbox(cells[0])               # her stance, the same in every sheet
        if k is None or keep: k = (py1 - py0) / (fy1 - fy0)
        if keep: cells = cells[keep[0]:keep[1]]
        # the whole cell shrunk, so every frame moves the same (no wobble from trimming first)
        ox0, oy0 = round(mid_x - (fx0 + fx1) / 2 * k), round(feet_y - fy1 * k)
        frames = []
        for c in cells:
            t, x, y = trim(shrink(c, k)); frames.append((t, ox0 + x - CW // 2, oy0 + y - CH))
        rows.append((name, frames))

    # shelf packing: each row's frames left to right, a new shelf when one's full
    place, x, y, shelf = [], 0, 0, 0
    for name, frames in rows:
        for t, ox, oy in frames:
            h, w = t.shape[:2]
            if x + w > SHEET_W: x, y, shelf = 0, y + shelf + 1, 0
            place.append((x, y)); x += w + 1; shelf = max(shelf, h)
    sheet = np.zeros((y + shelf, SHEET_W, 4), np.uint8)
    meta = {'cw': CW, 'ch': CH, 'grow': round(grow, 4), 'rows': []}; j = 0
    for name, frames in rows:
        F = []
        for t, ox, oy in frames:
            px, py = place[j]; j += 1
            sheet[py:py + t.shape[0], px:px + t.shape[1]] = t
            F.append([px, py, t.shape[1], t.shape[0], int(ox), int(oy)])
        meta['rows'].append({'name': name, 'n': len(F), 'f': F})

    line_frames(sheet, meta); clean_notes(sheet, meta)
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'battle.png'), sheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    path = os.path.join(ROOT, 'js', 'assets.js')
    src = open(path, encoding='utf-8').read()
    src, hits = re.subn(r'const BATL_META=\{.*?\};', lambda m: 'const BATL_META=' + json.dumps(meta, separators=(',', ':')) + ';', src, count=1)
    if not hits: raise SystemExit('BATL_META not found in js/assets.js')
    open(path, 'w', encoding='utf-8', newline='').write(src)
    print('battle.png', sheet.shape[1], 'x', sheet.shape[0], '|', ', '.join(f"{n} {len(f)}" for n, f in rows), '| scale', round(k, 3), '| old rows x', round(grow, 3))


if __name__ == '__main__':
    if '--notes' in sys.argv:          # (just the notes, in the sheet as it's built)
        p = os.path.join(ROOT, 'assets', 'sprites', 'battle.png'); s = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        clean_notes(s, json.loads(re.search(r'const BATL_META=(\{.*?\});', open(os.path.join(ROOT, 'js', 'assets.js'), encoding='utf-8').read()).group(1)))
        cv2.imwrite(p, s, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    else: main()
