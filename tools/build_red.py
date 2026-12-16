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
alone, and in a portrait only its own greens, not a spell's glow). The light patches by the plaid
are judged whole, so no frame gets half of one: pale green ones are the rolled-up cuffs (a pale
red), white ones the shirt (black, with its grey shading and its pale edge against the skirt),
except those mostly ringed by denim with denim over them too: the holes in her skirt stay as
they are (a sliver of her top between the plaid and the skirt, as in a side view, is black; a
small patch is a cuff only if it's clearly green, and none that's a third plain white), and the
pale blends round the top are darkened so it has no light outline. A bright, pale
green patch (her flute's music notes) isn't plaid."""
import os, re, json, glob
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'assets', 'sprites')
ART = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art')
RED_HUE, WEBP_Q = 178, 92


def recolor(im, touch_px=3, tight=False, parts=False):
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
        # (not a pale bright glow, as her flute's music notes are: the plaid is darker and deeper)
        gi = lab[green]; gc = np.maximum(np.bincount(gi, minlength=n), 1)
        mv = np.bincount(gi, weights=V[green], minlength=n) / gc; ms = np.bincount(gi, weights=S[green], minlength=n) / gc
        keep &= ~((mv > 175) & (ms < 90))
        green &= keep[lab]
    out = hsv.copy()
    out[..., 0] = np.where(green, RED_HUE, H)
    out[..., 1] = np.where(green, np.clip(S * 1.1 + 25, 0, 255), S)
    near = cv2.dilate(green.astype(np.uint8), np.ones((touch_px * 2 + 1,) * 2, np.uint8)) > 0
    denim = (H >= 95) & (H <= 130) & (S >= 60) & (a > 0)
    # the light parts by the plaid, each patch as a whole (so a frame never has half of one):
    # pale green (S well above a white's) is the cuffs' inside, turned a pale red; white is the
    # shirt (black) unless it's mostly ringed by denim (the holes in her skirt) or by the cuffs
    light = ((V >= 100) & (S < 60) & (((H >= 33) & (H <= 95)) | (S < 18)) & ~green & (a > 0)).astype(np.uint8)
    if tight: light[:int(im.shape[0] * 0.6)] = 0     # (a portrait's shirt is below her face: not her eyes, nor a spell's glow)
    cuff = np.zeros(light.shape, bool); shirt = np.zeros(light.shape, bool)
    n, lab, st, _ = cv2.connectedComponentsWithStats(light, connectivity=8)
    if n > 1:
        idx = lab.ravel(); Sf = S.ravel().astype(np.float64)
        cnt = np.bincount(idx, minlength=n).astype(np.float64)
        meanS = np.bincount(idx, weights=Sf, minlength=n) / np.maximum(cnt, 1)
        touch = np.bincount(lab[near].ravel(), minlength=n)
        ring = (cv2.dilate(light, np.ones((3, 3), np.uint8)) > 0) & (light == 0) & (a > 0) & (V >= 55)   # (not counting the outlines)
        # each ring pixel belongs to the patch it borders (the largest label nearby)
        rl = cv2.dilate(lab.astype(np.float32), np.ones((3, 3), np.uint8)).astype(np.int32)
        ringN = np.bincount(rl[ring].ravel(), minlength=n).astype(np.float64)
        ringD = np.bincount(rl[ring & (H >= 90) & (H <= 135) & (S >= 20)].ravel(), minlength=n).astype(np.float64)   # (denim, its pale fraying too)
        # (and above it: a hole in the skirt has denim over it too; a sliver of her top shows
        # between the plaid over it and the skirt under it)
        ys = np.indices(lab.shape)[0]
        cy = np.bincount(idx, weights=ys.ravel().astype(np.float64), minlength=n) / np.maximum(cnt, 1)
        up = ring & (ys < cy[rl])
        upN = np.maximum(np.bincount(rl[up].ravel(), minlength=n), 1)
        upD = np.bincount(rl[up & (H >= 90) & (H <= 135) & (S >= 20)].ravel(), minlength=n) / upN
        upG = np.bincount(rl[up & green].ravel(), minlength=n) / upN
        hole = (ringD / np.maximum(ringN, 1) >= np.where(cnt >= 40, 0.5, 0.2)) & (cnt < 150) & (upD >= 0.1) & (upG < 0.55)
        by = touch / np.maximum(cnt, 1) > 0.02
        # (a cuff is a clear pale green; the sliver of white top at her chest in a side view is
        # tinged green by the plaid round it but paler, and small: a small patch must be greener)
        white = np.bincount(lab[S < 15].ravel(), minlength=n) / np.maximum(cnt, 1)   # (a third of it plain white: her top)
        isCuff = by & (meanS >= np.where(cnt >= 20, 23, 30)) & (cnt > 3) & (white < 0.3)
        isShirt = by & ~isCuff & (cnt > 4) & ~hole     # (a small one by much denim, with denim over it: a hole; a big one is her top, its hem on the skirt)
        isCuff[0] = isShirt[0] = False
        cuff = isCuff[lab]; shirt = isShirt[lab]
        # and the shirt's own small bits (its hem against the skirt, a highlight): white specks right by it
        by_shirt = np.bincount(lab[cv2.dilate(shirt.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0].ravel(), minlength=n)
        bits = (by_shirt > 0) & ~isCuff & ~isShirt & (cnt <= 60) & (meanS < 17); bits[0] = False
        shirt |= bits[lab]
    out[..., 0] = np.where(cuff, RED_HUE, out[..., 0])
    out[..., 1] = np.where(cuff, np.clip(S * 1.3 + 22, 30, 120), out[..., 1])
    grey = (S < 45) & (V > 70) & (a > 0) & ~green & ~cuff & ~denim     # (its shading, and its pale edge against the skirt)
    shirt |= grey & (cv2.dilate(shirt.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
    out[..., 2] = np.where(shirt, np.clip(18 + (V - 70) * 0.28, 10, 80), out[..., 2])
    out[..., 1] = np.where(shirt, np.clip(S * 0.4, 0, 40), out[..., 1])
    # and the pale pixels round it (white blended with the plaid or the skirt: they'd be a light
    # outline round a black top), darkened, keeping their hue; not her skin, nor the denim itself
    rim = (cv2.dilate(shirt.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & ~shirt & ~cuff & ~denim & (a > 0) \
          & (V > 130) & (S < 120) & ~((H <= 25) & (S >= 40))
    out[..., 2] = np.where(rim, V * 0.45, out[..., 2])
    res = cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_HSV2BGR)
    res = np.dstack([res, a]) if im.shape[2] == 4 else res
    if parts: return res, {'plaid': green, 'cuff': cuff, 'shirt': shirt, 'rim': rim}   # (for recolor_preview.py)
    return res


# portraits holding something green of its own (her frog mug in "coffee"): the thing stays as
# painted, and every bit of the plaid round it turns red, the collar above it too (keep_green)
GREEN_THINGS = {'kaitlyn-coffee'}
def keep_green(im, out):
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV).astype(np.int32); H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    green = (H >= 32) & (H <= 95) & (S >= 45) & (im[..., 3] > 0)
    # the thing: its light green body, filled and grown to take in its outline and handle; its
    # greens are yellower than the plaid's (H up to 50), its outline dark; its little feet under it
    light = (green & (V >= 150)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(light, connectivity=8)
    body = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 300 and st[i, 1] > im.shape[0] // 2]).astype(np.uint8)
    if not body.any(): return out
    cnts, _ = cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    fill = np.zeros_like(body); cv2.drawContours(fill, cnts, -1, 1, -1)
    zone = cv2.dilate(fill, np.ones((31, 31), np.uint8)) > 0
    yy, xx = np.indices(im.shape[:2]); bx = np.where(body.any(0))[0]; bot = np.where(body.any(1))[0].max()
    feet = (yy > bot - 8) & (yy < bot + 30) & (xx >= bx.min() - 4) & (xx <= bx.max() + 4)
    thing = zone & ((H <= 50) | (S < 45) | (V < 60)) | feet & ((H <= 50) & (S >= 45) | (V < 60))
    out = out.copy(); out[thing] = im[thing]
    fix = green & ~thing
    oh = cv2.cvtColor(out[..., :3], cv2.COLOR_BGR2HSV).astype(np.int32)
    oh[..., 0] = np.where(fix, RED_HUE, oh[..., 0]); oh[..., 1] = np.where(fix, np.clip(S * 1.1 + 25, 0, 255), oh[..., 1])
    out[..., :3] = cv2.cvtColor(oh.astype(np.uint8), cv2.COLOR_HSV2BGR)
    return out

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
        if p.endswith(('_red.png', '_parts.png')): continue
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        m = re.match(r'portrait_(kaitlyn-.+)\.png$', os.path.basename(p))
        out = recolor(im, tight=True)
        if m and m.group(1) in GREEN_THINGS: out = keep_green(im, out)
        cv2.imwrite(red_name(p), out, [cv2.IMWRITE_PNG_COMPRESSION, 9])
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
