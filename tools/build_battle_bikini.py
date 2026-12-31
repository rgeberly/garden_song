"""Kaitlyn's battle sheet in her bikini (the user, Dec 15): assets/sprites/battle_bikini.png and
js/data/battle_bikini.js (BATL_BIKINI_META, laid out as build_battle.py's BATL_META: cw, ch, and rows of
frames [x, y, w, h, ox, oy] from the cell's bottom centre).

From the art folder's party/Kaitlyn/outfits/lime bikini/ (AutoSprite sheets, 5 across; two were left on
AutoSprite's grey, cut out here by build_people.grey_cut):
  stance  Kaitlyn-Ready battle stance.png  (her stance, frame 0, and her ready loop)
  flute   Kaitlyn-Play flute.png
  victory Kaitlyn-Victory.png
  kick    Kaitlyn-Kick.png                 (Quick Kick)
  karate  Kaitlyn-karate_kick-trimmed.png  (512 px cells; its impact flash left in, where the kick lands)
  moon    Kaitlyn-Harvest Moon.png
Every sheet's first frame is the same stance, so each is placed by it onto her battle stance (pose.png's
first frame, as build_battle.py's new rows are): as tall, its feet and middle on it. Her bikini's in its
lime key colour, painted in the game (36-style.js; build_style.py makes its parts map).

    python tools/build_battle_bikini.py
"""
import json, os, sys
import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_battle as BB
import build_people as BP

ART = os.path.join(BB.ART, 'outfits', 'lime bikini')
ROOT = BB.ROOT
ROWS = [('stance', 'Kaitlyn-Ready battle stance.png', 256), ('flute', 'Kaitlyn-Play flute.png', 256),
        ('victory', 'Kaitlyn-Victory.png', 256), ('kick', 'Kaitlyn-Kick.png', 256),
        ('karate', 'Kaitlyn-karate_kick-trimmed.png', 512), ('moon', 'Kaitlyn-Harvest Moon.png', 256),
        ('hurricane', 'Kaitlyn-Hurricane Kick.png', 512, 1, 21),
        ('kick2', 'Kaitlyn-Kick 2.png', 512, 0, 25),
        ('focus', 'Kaitlyn-Focus.png', 512, 0, 15), ('item', 'Kaitlyn-Item.png', 512, 0, 18), ('nod', 'Kaitlyn-Nods off.png', 512, 1, 21)]              # (Dec 22: her second plain attack, a turning back kick)
COLS = 5


def main():
    pm = BB.json.loads(BB.re.search(r'const POSE_META=(\{.*?\});', open(os.path.join(ROOT, 'js', 'assets.js'), encoding='utf-8').read()).group(1))
    pose = cv2.imread(os.path.join(ROOT, 'assets', 'sprites', 'pose.png'), cv2.IMREAD_UNCHANGED)[:pm['ch'], :pm['cw']]
    px0, py0, px1, py1 = BB.stance_box(pose)
    CW, CH = BB.CW, BB.CH
    feet_y = CH + (py1 - pm['ch']); mid_x = CW / 2 + ((px0 + px1) / 2 - pm['cw'] / 2)
    rows, k = [], None
    for name, file, cell, *keep in ROWS:
        path = os.path.join(ART, file)
        if not os.path.exists(path): print('(no', file + ')'); continue
        im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
        if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
        n = (im.shape[0] // cell) * COLS
        cells = [np.ascontiguousarray(im[(i // COLS) * cell:(i // COLS + 1) * cell, (i % COLS) * cell:(i % COLS + 1) * cell]) for i in range(n)]
        cells = [BP.grey_cut(c, 10) for c in cells]                       # (on grey: cut out; see-through already: as it is)
        cells = [c for c in cells if (c[..., 3] > 40).any()]
        fx0, fy0, fx1, fy1 = BB.bbox(cells[0])                         # (her stance, the same in every sheet)
        if k is None or keep: k = (py1 - py0) / (fy1 - fy0)
        ox0, oy0 = round(mid_x - (fx0 + fx1) / 2 * k), round(feet_y - fy1 * k)
        if keep: cells = cells[keep[0]:keep[1]]
        frames = []
        for c in cells:
            t, x, y = BB.trim(BB.shrink(c, k)); frames.append((t, ox0 + x - CW // 2, oy0 + y - CH))
        rows.append((name, frames))
    place, x, y, shelf = [], 0, 0, 0
    for name, frames in rows:
        for t, ox, oy in frames:
            h, w = t.shape[:2]
            if x + w > BB.SHEET_W: x, y, shelf = 0, y + shelf + 1, 0
            place.append((x, y)); x += w + 1; shelf = max(shelf, h)
    sheet = np.zeros((y + shelf, BB.SHEET_W, 4), np.uint8)
    meta = {'cw': CW, 'ch': CH, 'rows': []}; j = 0
    for name, frames in rows:
        F = []
        for t, ox, oy in frames:
            px, py = place[j]; j += 1
            sheet[py:py + t.shape[0], px:px + t.shape[1]] = t
            F.append([px, py, t.shape[1], t.shape[0], int(ox), int(oy)])
        meta['rows'].append({'name': name, 'n': len(F), 'f': F})
    BB.line_frames(sheet, meta)
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'battle_bikini.png'), sheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    with open(os.path.join(ROOT, 'js', 'data', 'battle_bikini.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* Kaitlyn\'s battle sheet in her bikini (tools/build_battle_bikini.py): laid out as BATL_META */\n')
        fh.write('const BATL_BIKINI_META=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('battle_bikini.png', sheet.shape[1], 'x', sheet.shape[0], '|', ', '.join('%s %d' % (n, len(f)) for n, f in rows), '| scale', round(k, 3))


if __name__ == '__main__':
    main()
