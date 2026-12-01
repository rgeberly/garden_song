#!/usr/bin/env python3
"""Kaitlyn's Red Flannel outfit: python tools/build_red.py

Her pictures recolored from the built ones in assets/sprites (so run it again after
build_kaitlyn.py, build_battle.py, build_outfits.py or build_art.py): the green plaid turns red
and the white shirt under it black (recolor). Written next to each, with _red before the
extension:
  kaitlyn_walk, kaitlyn_run, battle, pose, kaitlyn_swim_in, kaitlyn_swim_out  (.webp)
  portrait, portrait_kaitlyn-<expression>                                   (.png)
  kaitlyn_party_red.webp: her frames from party.webp (they're spread over that sheet), packed
    in a sheet of their own; js/data/red.js maps each frame's place in party.webp to its
    place here (RED_PARTY), and lists the expressions made (RED_FACES).
And the shop's picture: the art folder's shop items/Evergreen Flannel recolored into
shop items/Red Flannel.png (made once: a hand-made one there is never overwritten).

The plaid is the green in big stretches (merged by a closing, so her green eyes are left
alone, and in a portrait only its own greens, not a spell's glow); the shirt is white touching the plaid (not her eyes or teeth), with its grey shading."""
import os, re, json, glob
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'assets', 'sprites')
ART = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art')
RED_HUE, WEBP_Q = 178, 92


def recolor(im, touch_px=3, tight=False):
    bgr = im[..., :3].copy()
    a = im[..., 3] if im.shape[2] == 4 else np.full(im.shape[:2], 255, np.uint8)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.int32)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    green = (H >= 32) & (H <= 95) & (S >= 45) & (V >= 25) & (a > 0)
    if tight: green &= (H >= 44) & (H <= 68) & (S >= 80) & (V <= 205)    # (a portrait: just the plaid's greens, not a spell's glow)
    k = max(3, int(round(min(im.shape[:2]) / 60)) | 1) if min(im.shape[:2]) < 400 else 5
    merged = cv2.morphologyEx(green.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((k, k), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(merged, connectivity=8)
    if n > 1:
        keep = np.zeros(n, bool)
        keep[1:] = st[1:, 4] >= max(30, st[1:, 4].max() * 0.004 if n > 40 else st[1:, 4].max() * 0.08)
        green &= keep[lab]
    out = hsv.copy()
    out[..., 0] = np.where(green, RED_HUE, H)
    out[..., 1] = np.where(green, np.clip(S * 1.1 + 25, 0, 255), S)
    white = ((S < 40) & (V > 150) & (a > 0))
    if tight: white[:int(im.shape[0] * 0.6)] = False     # (a portrait's shirt is below her face: not her eyes, nor a spell's glow)
    white = white.astype(np.uint8)
    near = cv2.dilate(green.astype(np.uint8), np.ones((touch_px * 2 + 1,) * 2, np.uint8)) > 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(white, connectivity=8)
    if n > 1:
        touch = np.bincount(lab[near].ravel(), minlength=n)
        keep = (touch / np.maximum(st[:, 4], 1) > 0.02) & (st[:, 4] > 12); keep[0] = False
        shirt = keep[lab]
    else:
        shirt = np.zeros(white.shape, bool)
    grey = (S < 45) & (V > 70) & (V <= 150) & (a > 0)
    shirt |= grey & (cv2.dilate(shirt.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
    out[..., 2] = np.where(shirt, np.clip(18 + (V - 70) * 0.28, 10, 80), out[..., 2])
    out[..., 1] = np.where(shirt, np.clip(S * 0.4, 0, 40), out[..., 1])
    res = cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_HSV2BGR)
    return np.dstack([res, a]) if im.shape[2] == 4 else res


def red_name(f):
    b, e = os.path.splitext(f)
    return b + '_red' + e


def main():
    made = []
    for f in ['kaitlyn_walk.webp', 'kaitlyn_run.webp', 'kaitlyn_swim_in.webp', 'kaitlyn_swim_out.webp']:
        im = cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED)
        if im is None: continue
        cv2.imwrite(os.path.join(SPR, red_name(f)), recolor(im), [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q]); made.append(f)
    for f in ['battle.png', 'pose.png']:
        im = cv2.imread(os.path.join(SPR, f), cv2.IMREAD_UNCHANGED)
        cv2.imwrite(os.path.join(SPR, os.path.splitext(f)[0] + '_red.webp'), recolor(im), [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q]); made.append(f)
    faces = []
    for p in [os.path.join(SPR, 'portrait.png')] + sorted(glob.glob(os.path.join(SPR, 'portrait_kaitlyn-*.png'))):
        if p.endswith('_red.png'): continue
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        cv2.imwrite(red_name(p), recolor(im, tight=True), [cv2.IMWRITE_PNG_COMPRESSION, 9])
        m = re.match(r'portrait_(kaitlyn-.+)\.png$', os.path.basename(p))
        if m: faces.append(m.group(1))
    # her frames from the shared party sheet, packed in a row of their own
    src = open(os.path.join(ROOT, 'js', 'data', 'art.js'), encoding='utf-8').read()
    i = src.index('"kaitlyn":{', src.index('const PARTY_ART=')) + 10
    obj, _ = json.JSONDecoder().raw_decode(src[i:])
    rects = []
    def walk(o):
        if isinstance(o, list) and len(o) == 4 and all(isinstance(v, (int, float)) for v in o):
            if o not in rects: rects.append(o)
            return
        if isinstance(o, list): [walk(x) for x in o]
        elif isinstance(o, dict): [walk(v) for v in o.values()]
    walk(obj)
    party = cv2.imread(os.path.join(SPR, 'party.webp'), cv2.IMREAD_UNCHANGED)
    W = 2048; x = y = rowh = 0; place = {}
    for r in rects:
        sx, sy, w, h = r
        if x + w > W: x, y, rowh = 0, y + rowh + 2, 0
        place['%d,%d' % (sx, sy)] = [x, y, w, h]; x += w + 2; rowh = max(rowh, h)
    sheet = np.zeros((y + rowh, W, 4), np.uint8)
    for r in rects:
        sx, sy, w, h = r; nx, ny = place['%d,%d' % (sx, sy)][:2]
        sheet[ny:ny + h, nx:nx + w] = party[sy:sy + h, sx:sx + w]
    cv2.imwrite(os.path.join(SPR, 'kaitlyn_party_red.webp'), recolor(sheet), [cv2.IMWRITE_WEBP_QUALITY, WEBP_Q])
    with open(os.path.join(ROOT, 'js', 'data', 'red.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_red.py: Kaitlyn in her Red Flannel */\n')
        fh.write('const RED_PARTY=%s;\n' % json.dumps(place, separators=(',', ':')))
        fh.write('const RED_FACES=%s;\n' % json.dumps(faces))
    # the shop's picture, once
    dst = os.path.join(ART, 'shop items', 'Red Flannel.png')
    srcp = next((p for p in glob.glob(os.path.join(ART, 'shop items', 'Evergreen Flannel.*'))), None)
    if srcp and not os.path.exists(dst):
        im = cv2.imread(srcp, cv2.IMREAD_UNCHANGED)
        cv2.imwrite(dst, recolor(im))
        print('wrote', dst)
    print('red:', made, len(faces), 'faces,', len(rects), 'party frames, sheet', sheet.shape)


if __name__ == '__main__':
    main()
