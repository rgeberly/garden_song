#!/usr/bin/env python3
"""Dizzy's stand-in pictures for a fight (Dec 20, 2026), until her own are drawn: Bella's (the Tricky Woo pest's own sheet) made
brown, brindled and bigger, as dizzyPic (js/50-dizzy.js) does on the map, and turned to face right, as the party does. Makes
assets/sprites/dizzy.webp, portrait_dizzy.png and js/data/dizzy.js (DIZZY_ART: laid out as PARTY_ART's members are, each frame with a
fifth number, 2: it's in a sheet of her own, OWN_SHEET in js/12-battle.js).
   python tools/build_dizzy.py
Once there's art of her own in the art folder's party/Dizzy/ (the list: tools/perchance-prompts.md), build_art.py can make her like the
others, and this file, the two pictures and dizzy.js can go."""
import json, os
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(HERE, 'assets', 'sprites')
TALL = 104          # (her stance's height, sheet px: Tituba's is 87, Kaitlyn's 197)


def brindle(im, stripes=True):
    out = im.astype(np.float32); h, w = im.shape[:2]
    out[..., :3] *= np.array([78, 124, 169], np.float32) / 255
    if stripes:
        s = np.zeros((h, w), np.uint8)
        for q in range(-6, 7):
            x = w / 2 + q * w * .085; t = np.linspace(0, 1, 24)[:, None]
            a, b, c = np.array([x + w * .03, h * .2]), np.array([x - w * .02, h * .5]), np.array([x + w * .02, h * .85])
            cv2.polylines(s, [((1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c).astype(np.int32)], False, 255, max(1, round(w * .022)), cv2.LINE_AA)
        k = (s / 255. * .5)[..., None]; out[..., :3] = out[..., :3] * (1 - k) + np.array([24, 42, 70]) * k
    out[..., 3] = im[..., 3]; return np.clip(out, 0, 255).astype(np.uint8)


def main():
    s = open(os.path.join(HERE, 'js', 'data', 'art.js'), encoding='utf8').read(); i = s.index('const ENEMY_ANIM=') + 17
    W0 = json.JSONDecoder().raw_decode(s[i:])[0]['woo']; sheet = cv2.imread(os.path.join(HERE, W0['img']), cv2.IMREAD_UNCHANGED)
    k = TALL / W0['stance']['ay']; cells, art, x, y, line, W = [], {}, 0, 0, 0, 1536
    for kind, src in (('ready', 'stance'), ('attack', 'attack')):
        A = W0[src]; F = []
        for fx, fy, w, h in A['f']:
            im = cv2.flip(brindle(sheet[fy:fy + h, fx:fx + w]), 1); tw, th = round(w * k), round(h * k)
            a = im[..., 3:] / 255.; im = np.dstack([im[..., :3] * a, im[..., 3]]).astype(np.float32); im = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA)
            a = np.maximum(im[..., 3:], 1) / 255.; im = np.dstack([np.clip(im[..., :3] / a, 0, 255), im[..., 3]]).astype(np.uint8)
            if x + tw > W: x, y, line = 0, y + line + 2, 0
            cells.append((im, x, y)); F.append([x, y, tw, th, 2]); x += tw + 2; line = max(line, th)
        art[kind] = {'ax': round((A['f'][0][2] - A['ax']) * k), 'ay': round(A['ay'] * k), 'f': F}
    out = np.zeros((y + line, W, 4), np.uint8)
    for im, cx, cy in cells: out[cy:cy + im.shape[0], cx:cx + im.shape[1]] = im
    R = art.pop('ready'); st = cells[0][0]; xs = np.nonzero((st[..., 3] > 0).any(0))[0]
    art = {'ax': R['ax'], 'ay': R['ay'], 'stance': {'bw': int(xs[-1] - xs[0]), 'ax': R['ax'], 'ay': R['ay'], 'r': R['f'][0]}, **art, 'victory': R, 'ready': R['f']}
    cv2.imwrite(os.path.join(SPR, 'dizzy.webp'), out, [cv2.IMWRITE_WEBP_QUALITY, 88])
    P = cv2.imread(os.path.join(SPR, 'portrait_bella.png'), cv2.IMREAD_UNCHANGED); cv2.imwrite(os.path.join(SPR, 'portrait_dizzy.png'), brindle(P, False))
    with open(os.path.join(HERE, 'js', 'data', 'dizzy.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('/* made by tools/build_dizzy.py: her stand-in frames (Bella\'s, made brown and brindled), till her own are drawn */\nconst DIZZY_ART=' + json.dumps(art, separators=(',', ':')) + ';\n')
    print(out.shape, {k: len(v['f']) for k, v in art.items() if isinstance(v, dict) and 'f' in v})


if __name__ == '__main__':
    main()
