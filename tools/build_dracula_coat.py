"""Dracula's Hellfire in the party (Dec 26, 2026; the user liked the boss's): python tools/build_dracula_coat.py [--check FILE]
The boss's own coat-flinging frames (enemy_dracboss.webp and js/data/dracboss.js, from tools/build_dracboss.py: run that first), turned
round to face the pests, which also puts his sword in his left hand as the party's has it, at the party's size.
  assets/sprites/dracula_coat.webp, js/data/draculacoat.js: DRACULA_COAT {ax, ay, f} (a frame's fifth number 11: OWN_SHEET, js/52-dracula.js)."""
import json, re, sys
import cv2
import numpy as np
D = json.loads(re.search(r'=(\{.*\});', open('js/data/dracboss.js', encoding='utf8').read(), re.S).group(1)); P = json.loads(re.search(r'DRACULA_ART=(\{.*?\});', open('js/data/dracula.js', encoding='utf8').read(), re.S).group(1))
S = cv2.imread('assets/sprites/enemy_dracboss.webp', cv2.IMREAD_UNCHANGED); s0 = D['stance']['f'][0]; k = P['stance']['r'][3] / s0[3]; W = 2048
x = y = line = 0; at = []; seen = {}; F = []
for sx, sy, w, h, ox, oy in D['spell']['f']:
    f = S[sy:sy + h, sx:sx + w].astype(np.float32); f[..., :3] *= f[..., 3:] / 255; nw, nh = round(w * k), round(h * k); f = cv2.resize(f, (nw, nh), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)[:, ::-1]
    a = np.clip(f[..., 3:], 0, 255); f = np.dstack([np.clip(f[..., :3] * 255 / np.maximum(a, 1), 0, 255), a]).round().astype(np.uint8); f[f[..., 3] == 0] = 0; key = f.tobytes()
    if key not in seen:
        if x + nw > W: x, y, line = 0, y + line + 2, 0
        seen[key] = (x, y); at.append((f, x, y)); x += nw + 2; line = max(line, nh)
    F.append([*seen[key], nw, nh, 11, round((D['ax'] - ox) * k - nw), round((oy - D['ay']) * k)])
o = np.zeros((y + line, W, 4), np.uint8)
for f, a, b in at: o[b:b + f.shape[0], a:a + f.shape[1]] = f
cv2.imwrite('assets/sprites/dracula_coat.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 90])
open('js/data/draculacoat.js', 'w', encoding='utf8', newline='\n').write('/* made by tools/build_dracula_coat.py: Dracula flinging his coat open, for the party */\nconst DRACULA_COAT=' + json.dumps(dict(ax=0, ay=0, f=F), separators=(',', ':')) + ';\n')
print(o.shape, len(F), 'k', round(k, 3), F[0], F[14])
if '--check' in sys.argv: a = o[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], cv2.resize((o[..., :3] * a + (1 - a) * np.array([200, 120, 220])).astype(np.uint8), None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
