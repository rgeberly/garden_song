"""Tituba walking on the map (Dec 24, 2026): a stand-in until the user makes her own walking sheets. She has just one side view, standing (the
first frame of party/Tituba/special/zoom.png), so her legs are cut from it (LEGS, traced) and swung from her shoulders and hips, a leg at a
time as a cat's go, with her tail swaying. Facing left it's mirrored in the game (TITU_WALK, js/95-without-kaitlyn.js).
    python tools/build_tituba_walk.py [--check FILE]
writes assets/sprites/tituba_walk.webp: N frames across, a row walking and a row trotting."""
import sys, math
import cv2, numpy as np
ART = 'C:/kaitlyns-garden-song-art/party/Tituba/special/zoom.png'
OUT = 'assets/sprites/tituba_walk.webp'
X0, Y0 = 104, 163                      # where the traced points start in the sheet's first cell
N, K, CW, CH, AX, AY = 12, 0.78, 260, 210, 122, 196   # frames; the size (two of party.webp's px to one); a cell, and where her feet are in it
P = lambda *v: np.array(v, np.float32) / 4
# each leg: its outline, the joint it swings from, how far through the step it is, near or far
LEGS = {
    'hf': (P((396, 700), (420, 600), (575, 600), (552, 655), (486, 740), (486, 790), (530, 846), (578, 862), (576, 916), (476, 916), (452, 872), (396, 776)), P((470, 575))[0], 0.50, False),
    'ff': (P((800, 600), (802, 700), (803, 790), (812, 880), (848, 926), (926, 924), (924, 876), (884, 856), (886, 790), (892, 716), (915, 640), (940, 590)), P((860, 570))[0], 0.75, False),
    'hn': (P((258, 560), (252, 720), (256, 860), (266, 936), (370, 936), (368, 868), (334, 838), (332, 772), (408, 688), (430, 600), (420, 540)), P((335, 545))[0], 0.00, True),
    'fn': (P((676, 560), (690, 660), (716, 800), (726, 890), (742, 940), (800, 948), (842, 930), (842, 896), (803, 860), (800, 790), (802, 700), (808, 600), (806, 560)), P((745, 540))[0], 0.25, True),
}
TAIL = P((262, 400), (240, 390), (190, 520), (150, 640), (20, 740), (20, 800), (110, 806), (210, 740), (262, 610), (290, 545))
TAIL_AT = P((262, 440))[0]
FEET = {'hn': 930, 'hf': 910, 'fn': 940, 'ff': 921}


def cut(im, pts, soft=1.2):
    m = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(m, [np.round(pts * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4)
    o = im.copy(); o[..., 3] = o[..., 3] * m; return o


def over(a, b):                        # b over a, straight alpha floats
    ab, aa = b[..., 3:] / 255, a[..., 3:] / 255; o = ab + aa * (1 - ab)
    rgb = (b[..., :3] * ab + a[..., :3] * aa * (1 - ab)) / np.maximum(o, 1e-6)
    return np.dstack([rgb, o * 255])


def swung(im, at, deg, sy, dy=0):      # turned about a joint, and shortened below it
    t = math.radians(deg); c, s = math.cos(t), math.sin(t); x, y = at
    M = np.array([[c, s * sy, 0], [-s, c * sy, 0]], np.float32)       # (+ is forward: the foot goes toward her head)
    M[0, 2] = x - M[0, 0] * x - M[0, 1] * y; M[1, 2] = y - M[1, 0] * x - M[1, 1] * y + dy
    p = im.copy(); p[..., :3] *= p[..., 3:] / 255
    o = cv2.warpAffine(p, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0))
    o = np.clip(o, 0, 255); o[..., :3] = np.minimum(o[..., :3] / np.maximum(o[..., 3:] / 255, 1e-3), 255); return o


def frames(src, amp, duty, lift, bob):
    im = src.astype(np.float32); H, W = im.shape[:2]; yy = np.arange(H, dtype=np.float32)[:, None]
    legs = {}
    for k, (pts, at, ph, near) in LEGS.items():
        l = cut(im, pts)
        top = at[1] - 4                  # faded in at the top, so it melts into her side as it turns
        if near: l[..., 3] *= np.clip((yy - top) / 9, 0, 1)
        else: l[..., :3] *= 0.86
        legs[k] = l
    tail = cut(im, TAIL)
    body = im.copy()
    for k, (pts, at, ph, near) in LEGS.items():
        m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.round(pts * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4)
        m = cv2.dilate(m, np.ones((3, 3)))
        cutoff = np.clip((yy - (178 if k[0] == "h" else 177)) / 2.5, 0, 1)      # her belly's line: legs away below it
        body[..., 3] *= 1 - m * cutoff
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.round(TAIL * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4); body[..., 3] *= 1 - cv2.dilate(m, np.ones((3, 3)))
    out = []
    for i in range(N):
        u = i / N; pose = {}
        for k, (pts, at, ph, near) in LEGS.items():
            q = (u + ph) % 1
            if q < duty: a, up = amp * (1 - 2 * q / duty), 0.0
            else:
                r = (q - duty) / (1 - duty); a = -amp * math.cos(r * math.pi); up = math.sin(r * math.pi) * lift
            pose[k] = (a, (1 / math.cos(math.radians(a))) * (1 - up))
        dy = -bob * abs(math.sin(u * 2 * math.pi)); cv = np.zeros((H, W, 4), np.float32)
        t = swung(tail, TAIL_AT, 5 * math.sin(u * 2 * math.pi) + (-10 if amp > 25 else 0), 1, dy)
        cv = over(cv, t)
        for k in ('hf', 'ff'): cv = over(cv, swung(legs[k], LEGS[k][1], *pose[k], dy))
        b = im * 0; b[:] = body; b = swung(b, (W / 2, H / 2), 0, 1, dy); cv = over(cv, b)
        for k in ('hn', 'fn'): cv = over(cv, swung(legs[k], LEGS[k][1], *pose[k], dy))
        out.append(cv)
    return out


def main():
    cell = cv2.imread(ART, -1)[:512, :512]; pad = 60
    src = cell[Y0 - 20:Y0 + 262, X0 - pad:X0 + 320].copy()
    global LEGS, TAIL, TAIL_AT
    off = np.array([pad, 20], np.float32)
    LEGS = {k: (p + off, a + off, ph, n) for k, (p, a, ph, n) in LEGS.items()}; TAIL = TAIL + off; TAIL_AT = TAIL_AT + off
    # (her belly line above is in the traced points' px)
    global frames_off; rows = []
    for amp, duty, lift, bob in ((17, 0.62, 0.13, 1.2), (27, 0.5, 0.22, 4.0)):
        r = []
        for f in frames(src, amp, duty, lift, bob):
            h, w = f.shape[:2]; p = f.copy(); p[..., :3] *= p[..., 3:] / 255
            M = np.array([[K, 0, AX - (pad + 130) * K], [0, K, AY - (20 + 935 / 4) * K]], np.float32)
            o = cv2.warpAffine(cv2.GaussianBlur(p, (0, 0), 0.45), M, (CW, CH), flags=cv2.INTER_LINEAR)
            o[..., :3] /= np.maximum(o[..., 3:] / 255, 1e-3); r.append(np.clip(o, 0, 255))
        rows.append(np.hstack(r))
    sheet = np.vstack(rows).round().astype(np.uint8); sheet[sheet[..., 3] < 6] = 0
    if '--check' in sys.argv:
        a = sheet[..., 3:] / 255; g = (sheet[..., :3] * a + np.array([120, 170, 120]) * (1 - a)).astype(np.uint8)
        g = np.vstack([np.hstack([g[r * CH:(r + 1) * CH, i * CW:(i + 1) * CW] for i in range(s, s + 6)]) for r in (0, 1) for s in (0, 6)])
        cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], g)
    else:
        cv2.imwrite(OUT, sheet, [cv2.IMWRITE_WEBP_QUALITY, 92]); print(OUT, sheet.shape)


if __name__ == '__main__':
    main()
