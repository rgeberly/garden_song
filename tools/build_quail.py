#!/usr/bin/env python3
"""The bobwhite quail and their chicks (Jan 1, 2027; the user's yes to the design): python tools/build_quail.py [--check DIR]

From the art folder's creatures/quail/ (AutoSprite's "Bobwhite quail" and "Quail chick", every frame, eight across):
  walk_<up|northeast|right|southeast|down|southwest|left|northwest>.png   a walk, all eight ways (and chick/walk_<dir>.png)
  idle, peck, whistle, hop, settle.png    facing right: looking about, three pecks, "bob-WHITE!", two glad hops, sitting down and falling asleep
  chick/idle.png                          bobbing and peeping
-> assets/sprites/quail.webp and js/data/quail.js:

QUAIL_ART = {img, k, h, rows, ms, hit}
  k     how much of a picture px is one of Kaitlyn's sheet px (.5: drawn twice as fine as she is, so a quail close up is still sharp). On a map, one at
        (x, y) is drawn with z = placeKait(y) * (her world px a sheet px) * k; h is a standing quail's height in picture px, hc a chick's
  rows  a list of frames each, [x, y, w, h, left, top]: where it is in the picture, and where its top left goes from the middle of its feet
        walk_<dir>, chick_walk_<dir>: one whole stride (two steps), dir as the townsfolk's ('up', 'northeast', 'right'...)
        stand_<dir>, chick_stand_<dir>: one frame, both feet down
        idle, peck, whistle, hop, settle, sleep, chick_idle: facing right; mirror them for left. settle plays once into sleep, which goes round for good
  ms    how long a frame of each lasts (walk: at a quail's own pace; go faster or slower with how far it goes: QUAIL_ART.stride picture px a stride)
  hit   whistle: [the frame "bob" starts at, the frame "WHITE!" does]; peck: the frames its beak is down; hop: the frames it leaves the ground and lands
QUAIL_COLOURS = [{id, name, ramp, pale}]: bob (as drawn), hen, dark, grey, cinnamon, snow: `ramp` is the feathers from darkest to lightest ([r,g,b] at
        lightness RAMP_AT), `pale` what the white throat, eyebrow and spots become. Lines, eye, beak and legs are kept.
quailSheet(id): that colour's picture, a canvas made once from the loaded one (null till it has loaded); quailFree(ids): lets go of all but those."""
import json, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import outline
ROOT = os.path.dirname(HERE); SRC = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art', 'creatures', 'quail')
DIRS = ['up', 'northeast', 'right', 'southeast', 'down', 'southwest', 'left', 'northwest']
K = 0.5; TALL = 70; CHICK = 36; LINE = 1.3          # picture px: she's 165 tall at K 1, a bobwhite 25 cm to her 165 cm, drawn 1.4 times that so it reads; its line on top of its own dark one
RAMP_AT = [34, 84, 124, 168, 214]
COLOURS = [dict(id='bob', name='bobwhite', ramp=None, pale=None),
           dict(id='hen', name='buff', ramp=[[46, 30, 20], [118, 82, 52], [164, 122, 80], [206, 166, 116], [242, 216, 172]], pale=[236, 190, 130]),
           dict(id='dark', name='dark', ramp=[[22, 17, 18], [50, 38, 38], [78, 60, 58], [112, 88, 82], [166, 142, 130]], pale=[238, 230, 220]),
           dict(id='grey', name='grey', ramp=[[34, 35, 42], [82, 86, 98], [122, 127, 140], [170, 175, 186], [224, 227, 232]], pale=[252, 252, 255]),
           dict(id='cinnamon', name='cinnamon', ramp=[[76, 30, 16], [158, 72, 34], [204, 110, 58], [232, 158, 100], [252, 218, 172]], pale=[255, 238, 214]),
           dict(id='snow', name='snow', ramp=[[116, 98, 86], [190, 176, 162], [222, 212, 200], [240, 234, 226], [252, 250, 247]], pale=[255, 255, 255])]
# each clip's frames and how long one lasts
IDLE = [0] * 3 + list(range(8, 46, 2)); PECK = list(range(8, 48, 2)); SLEEP_FROM = 26
MS = {'walk': 46, 'chick_walk': 40, 'idle': 110, 'peck': 62, 'whistle': 62, 'hop': 52, 'settle': 80, 'sleep': 150, 'chick_idle': 80}


def cells(f):
    a = cv2.imread(os.path.join(SRC, f), cv2.IMREAD_UNCHANGED); c = a.shape[1] // 8; out = []
    for i in range(a.shape[0] // c * 8):
        q = a[i // 8 * c:i // 8 * c + c, i % 8 * c:i % 8 * c + c]
        if (q[..., 3] > 90).sum() > 200: out.append(np.ascontiguousarray(q))
    return out


def box(q): m = q[..., 3] > 90; y = np.nonzero(m.any(1))[0]; x = np.nonzero(m.any(0))[0]; return x[0], y[0], x[-1] + 1, y[-1] + 1


def shrunk(q, k, cx, gy, line=LINE):
    """one frame at the game's size, its thin line round it: (picture, left and top from the middle of its feet)"""
    x0, y0, x1, y1 = box(q); P = 8; f = q.astype(np.float32); f[..., :3] *= f[..., 3:] / 255; W, H = int((x1 - x0) * k) + 2 * P + 2, int((y1 - y0) * k) + 2 * P + 2; L, T = int(np.floor((x0 - cx) * k)) - P, int(np.floor((y0 - gy) * k)) - P
    z = 4; M = np.float32([[k * z, 0, (-cx * k - L) * z], [0, k * z, (-gy * k - T) * z]]); f = cv2.warpAffine(cv2.GaussianBlur(f, (0, 0), max(.01, .3 / k / z)), M, (W * z, H * z), flags=cv2.INTER_LINEAR); f = cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA)
    f[..., :3] /= np.maximum(f[..., 3:], 1) / 255; f[..., 3] = np.clip((f[..., 3] - 40) * 1.35, 0, 255); g = outline.even_line(np.clip(f, 0, 255).astype(np.uint8), line, own_dark=True); m = np.nonzero(g[..., 3] > 6); s = np.s_[m[0].min():m[0].max() + 1, m[1].min():m[1].max() + 1]
    return g[s], L + int(m[1].min()), T + int(m[0].min())


def stride(F, want):
    """(where a whole stride starts, how long it is): the frame that comes back to itself best"""
    b = [box(f) for f in F]; g = max(q[3] for q in b); t = min(q[1] for q in b); x0, x1 = min(q[0] for q in b), max(q[2] for q in b); y = int(t + (g - t) * .66)
    L = [cv2.resize(np.where((f[..., 3:] > 90), f[..., :3], 128).astype(np.float32)[y:g, x0:x1], (60, 30), interpolation=cv2.INTER_AREA) for f in F]; d = lambda i, j: float(np.sqrt(((L[i] - L[j]) ** 2).mean()))
    return min(((i, n) for n in range(want - 1, want + 2) for i in range(len(F) - n)), key=lambda o: d(o[0], o[0] + o[1]) + .5 * d(o[0] + 1, min(len(F) - 1, o[0] + o[1] + 1)))


def planted(F, g, d):
    """the frame it stands stillest in: both feet down, seen from in front or behind as level as they get"""
    deep = 20 if d in ('up', 'down') else 9
    return max(range(len(F)), key=lambda i: int((F[i][g - deep:g + 3, :, 3] > 90).any(0).sum()) - (1 if deep > 9 else 3) * abs(box(F[i])[3] - g))


def main():
    chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; R = {}; hit = {}
    for who, tall, want, n in (('', TALL, 19, 10), ('chick/', CHICK, 19, 10)):
        pre = 'chick_' if who else ''; S = {d: cells(who + 'walk_%s.png' % d) for d in DIRS}; b = [box(f) for f in S['right']]; k = tall / np.median([q[3] - q[1] for q in b])
        for d in DIRS:
            F = S[d]; b = [box(f) for f in F]; g = int(np.percentile([q[3] for q in b], 70)); cx = float(np.median([(f[..., 3] > 90).sum(0) @ np.arange(f.shape[1]) / (f[..., 3] > 90).sum() for f in F])); i, p = stride(F, want); pick = [i + round(j * p / n) for j in range(n)]
            R[pre + 'walk_' + d] = [shrunk(F[j], k, cx, g) for j in pick]; R[pre + 'stand_' + d] = [shrunk(F[planted(F, g, d)], k, cx, g)]
        for name in ((('idle',) if os.path.exists(os.path.join(SRC, who + 'idle.png')) else ()) if who else ('idle', 'peck', 'whistle', 'hop', 'settle')):
            F = cells(who + name + '.png'); x0, y0, x1, y1 = box(F[0]); k2 = tall / (y1 - y0) * (1 if who else 1.0); cx = float((F[0][..., 3] > 90).sum(0) @ np.arange(F[0].shape[1]) / (F[0][..., 3] > 90).sum()); mk = lambda L: [shrunk(F[j], k2, cx, y1) for j in L]
            if who: R['chick_idle'] = mk(range(0, 48, 2)); q, l, t = R['chick_idle'][0]; R['chick_stand_right'] = [(q, l, t)]; R['chick_stand_left'] = [(np.ascontiguousarray(q[:, ::-1]), -l - q.shape[1], t)]; continue
            if name == 'idle': R['idle'] = mk(IDLE); q, l, t = R['idle'][0]; R['stand_right'] = [(q, l, t)]; R['stand_left'] = [(np.ascontiguousarray(q[:, ::-1]), -l - q.shape[1], t)]
            elif name == 'peck': R['peck'] = mk(PECK); hit['peck'] = [j for j in range(1, len(PECK) - 1) if (q := [box(F[PECK[j + e]])[3] + 0 for e in (-1, 0, 1)]) and (w := [low(F[PECK[j + e]]) for e in (-1, 0, 1)])[1] >= w[0] and w[1] > w[2]]
            elif name == 'settle': R['settle'] = mk(range(2, SLEEP_FROM, 2)); R['sleep'] = mk(range(SLEEP_FROM, len(F), 4)); R['sleep'] += R['sleep'][-2:0:-1]
            elif name == 'whistle': R['whistle'] = mk(WHISTLE); hit['whistle'] = WH
            else: R['hop'] = mk(HOP); up = [box(F[j])[3] < y1 - 9 for j in HOP]; hit['hop'] = [j for j in range(1, len(HOP)) if up[j] != up[j - 1]]
    # one picture, each frame once
    U, at = [], {}
    for fr in R.values():
        for q, *_ in fr:
            b = q.tobytes() + bytes(str(q.shape), 'ascii')
            if b not in at: at[b] = len(U); U.append(q)
    W = 1024; pos = {}; x = y = line = 0
    for j in sorted(range(len(U)), key=lambda j: -U[j].shape[0]):
        h, w = U[j].shape[:2]
        if x + w + 2 > W: x, y, line = 0, y + line + 2, 0
        pos[j] = (x, y); x += w + 2; line = max(line, h)
    im = np.zeros((y + line, W, 4), np.uint8)
    for j, (x, y) in pos.items(): im[y:y + U[j].shape[0], x:x + U[j].shape[1]] = U[j]
    rows = {n: [[*pos[at[q.tobytes() + bytes(str(q.shape), 'ascii')]], q.shape[1], q.shape[0], l, t] for q, l, t in fr] for n, fr in R.items()}
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'quail.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 101]); J = lambda o: json.dumps(o, separators=(',', ':'))
    with open(os.path.join(ROOT, 'js', 'data', 'quail.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write("/* made by tools/build_quail.py, whose head says what each thing is: the bobwhite quail and their chicks, and the colours they come in */\nconst QUAIL_ART=%s;\nconst QUAIL_COLOURS=%s;\n" % (J({'img': 'assets/sprites/quail.webp', 'k': K, 'h': TALL, 'hc': CHICK, 'stride': 44, 'strideChick': 27, 'ms': MS, 'hit': hit, 'rows': rows}), J(COLOURS)))
        fh.write(JS % J(RAMP_AT))
    print('quail.webp', im.shape[1], 'x', im.shape[0], len(U), 'pictures', round(os.path.getsize(os.path.join(ROOT, 'assets', 'sprites', 'quail.webp')) / 1e6, 2), 'MB', hit, {n: len(v) for n, v in rows.items() if '_' not in n})
    if chk: check(chk, im, rows)


def low(q):
    """how low its head end is (the right half)"""
    x0, y0, x1, y1 = box(q); m = q[:, x0 + int((x1 - x0) * .8):x1, 3] > 90; return int(np.nonzero(m.any(1))[0][-1])


# (picked so the two notes fall where they do in the recording quail_bobwhite: "bob" at once, "WHITE!" .7 s on)
WHISTLE = [2, 4, 6, 8, 10, 12, 14, 15, 16, 18, 20, 22, 23, 24, 26, 30, 34, 36, 38, 40, 42, 44, 45, 46, 48, 50]; WH = [5, 15]; HOP = list(range(3, 51, 2))

JS = """/* a colour's own picture, made once from the loaded one: feathers by their lightness along its ramp, whites to its pale; lines, eye, beak and legs kept */
const QUAIL_RAMP_AT=%s, QUAIL_IMG={im:null,by:{}};
function quailImage(){ if(!QUAIL_IMG.im&&typeof Image!=='undefined'){ if(typeof fetchImg==='function') QUAIL_IMG.im=fetchImg(QUAIL_ART.img); else { QUAIL_IMG.im=new Image(); QUAIL_IMG.im.src=QUAIL_ART.img; } } const im=QUAIL_IMG.im; return im&&im.complete&&im.naturalWidth?im:null; }
function quailSheet(id){ const im=quailImage(), C=QUAIL_COLOURS.find(c=>c.id===id)||QUAIL_COLOURS[0]; if(!im) return null; if(QUAIL_IMG.by[C.id]) return QUAIL_IMG.by[C.id];
  const c=document.createElement('canvas'), w=c.width=im.naturalWidth, h=c.height=im.naturalHeight, x=c.getContext('2d',{willReadFrequently:!!C.ramp}); x.drawImage(im,0,0);
  if(C.ramp){ const D=x.getImageData(0,0,w,h), d=D.data, A=QUAIL_RAMP_AT, T=[]; for(let l=0;l<256;l++){ let j=0; while(j<A.length-2&&l>A[j+1]) j++; const k=Math.max(0,Math.min(1.25,(l-A[j])/(A[j+1]-A[j]))), a=C.ramp[j], b=C.ramp[j+1]; T.push([0,1,2].map(i=>a[i]+(b[i]-a[i])*k)); }
    for(let i=0;i<d.length;i+=4){ if(d[i+3]<6) continue; const r=d[i], g=d[i+1], b=d[i+2], l=.3*r+.59*g+.11*b, s=Math.max(r,g,b)-Math.min(r,g,b); if(l<30) continue; const e=Math.min(1,(l-30)/16), t=T[Math.round(l)], f=Math.max(0,Math.min(1,(s-26)/22)), p=l>120?Math.min(1,(l-120)/50):0;
      for(let q=0;q<3;q++){ const feather=t[q], white=C.pale[q]*Math.min(1,l/235), own=d[i+q], plain=own+(white-own)*p; d[i+q]=own+((plain+(feather-plain)*f)-own)*e; } }
    x.putImageData(D,0,0); }
  return QUAIL_IMG.by[C.id]=c; }
function quailFree(keep){ for(const k in QUAIL_IMG.by) if(!keep||!keep.includes(k)){ QUAIL_IMG.by[k].width=0; delete QUAIL_IMG.by[k]; } }
"""


def tint(im, C):
    """quailSheet's sum, to look at"""
    if not C['ramp']: return im
    f = im[..., 2::-1].astype(np.float32); l = f @ np.float32([.3, .59, .11]); s = f.max(2) - f.min(2); A = RAMP_AT; R = np.float32(C['ramp']); j = np.clip(np.searchsorted(A, l, 'left') - 1, 0, 3); a = np.float32(A); k = np.clip((l - a[j]) / (a[j + 1] - a[j]), 0, 1.25)[..., None]
    t = R[j] + (R[j + 1] - R[j]) * k; w = np.clip((s - 26) / 22, 0, 1)[..., None]; p = np.clip((l - 120) / 50, 0, 1)[..., None]; e = np.clip((l - 30) / 16, 0, 1)[..., None]; white = np.float32(C['pale']) * np.minimum(1, l / 235)[..., None]; plain = f + (white - f) * p
    o = f + (plain + (t - plain) * w - f) * e; r = im.copy(); r[..., 2::-1] = np.clip(o, 0, 255); return r


def check(d, im, rows):
    os.makedirs(d, exist_ok=True); bg = np.array((200, 90, 255)); O = []
    def strip(im, fr, w=110, h=100, z=1):
        out = np.full((h, w * len(fr), 3), bg, np.uint8)
        for i, (x, y, ww, hh, l, t) in enumerate(fr):
            q = im[y:y + hh, x:x + ww]; X, Y = i * w + w // 2 + l, h - 10 + t; Y0 = max(0, -Y); X0 = max(0, -X); q = q[Y0:, X0:]; Y += Y0; X += X0; s = out[Y:Y + q.shape[0], X:X + q.shape[1]]; q = q[:s.shape[0], :s.shape[1]]; a = q[..., 3:] / 255.; s[:] = q[..., :3] * a + s * (1 - a)
        return out
    for n, fr in rows.items():
        if n.startswith('chick_') or n.startswith('stand'): continue
        O.append(strip(im, fr))
    O.append(np.hstack([strip(im, rows['stand_' + e]) for e in DIRS] + [strip(im, rows['chick_stand_' + e]) for e in DIRS])); O += [strip(im, rows['chick_idle'])] if 'chick_idle' in rows else []; O += [np.hstack([strip(im, rows['chick_walk_' + a]), strip(im, rows['chick_walk_' + b])]) for a, b in zip(DIRS[::2], DIRS[1::2])]; W = max(o.shape[1] for o in O)
    cv2.imwrite(os.path.join(d, 'frames.png'), np.vstack([cv2.copyMakeBorder(o, 0, 0, 0, W - o.shape[1], cv2.BORDER_CONSTANT) for o in O]))
    C = [np.hstack([strip(tint(im, c), rows['stand_right'] + [rows['stand_down'][0], rows['stand_up'][0], rows['whistle'][16], rows['sleep'][4], rows['chick_stand_right'][0]])]) for c in COLOURS]; cv2.imwrite(os.path.join(d, 'colours.png'), cv2.resize(np.vstack(C), None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST))


if __name__ == '__main__': main()
