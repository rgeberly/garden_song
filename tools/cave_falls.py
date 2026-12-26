"""The Sea Cave's waterfall made solid (Dec 25, 2026; the user: "less transparent, so the door behind it isn't very visible"): what shows through its lower half (the
doorway, the ledge, the wall) is painted over with the falls' own water from further up, stretched down it. python tools/cave_falls.py <painting.png> <out.png>
writes assets/sprites/cave_behind.webp too: how it was, seen through, shown only while she's behind it (98-sea-cave.js)
(once, on the painting as it came from Gemini: the art folder's new paintings/Dec 25 evening/cave aligned.png)"""
import sys
import cv2, numpy as np
EDGE = [(88, 1796, 2368), (500, 1778, 2374), (1140, 1742, 2392)]          # (98-sea-cave.js's CFALL.edge)


# (the battle view's falls: --fight. Edge; the rows painted over; where their water comes from; how far down it is laid)
FIGHT = [(100, 1796, 2356), (500, 1772, 2356), (1084, 1744, 2362)]


def main(src, out, fight=False):
    EDGE, FROM, TO, DOWN = (FIGHT, [330, 1100], [130, 470], [330, 520, 985, 1070]) if fight else (globals()['EDGE'], [430, 1140], [130, 560], [440, 640, 1035, 1110])
    im = cv2.imread(src).astype(np.float32); h, w = im.shape[:2]; Y = np.arange(h); L = np.interp(Y, [e[0] for e in EDGE], [e[1] for e in EDGE]); R = np.interp(Y, [e[0] for e in EDGE], [e[2] for e in EDGE])
    X, YY = np.meshgrid(np.arange(w, dtype=np.float32), Y.astype(np.float32)); u = (X - L[:, None]) / (R - L)[:, None]
    sy = np.interp(Y, FROM, TO).astype(np.float32); sl, sr = np.interp(sy, Y, L), np.interp(sy, Y, R)            # (where each row's water comes from)
    q = cv2.remap(im, (sl[:, None] + u * (sr - sl)[:, None]).astype(np.float32), np.repeat(sy[:, None], w, 1), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    # (a second lot of it from beside, so the streaks aren't the ones above again)
    q2 = cv2.remap(im, (sl[:, None] + (1 - u) * (sr - sl)[:, None]).astype(np.float32), np.repeat((sy * 0.8 + 60)[:, None].astype(np.float32), w, 1), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    q = np.maximum(q * 0.94, q2 * 0.90); lift = np.interp(Y, [560, 1100], [0, 0.16])[:, None, None]; q = q + (np.array([252, 250, 240.]) - q) * lift
    down = np.interp(Y, DOWN, [0, 0.93, 0.93, 0])[:, None]; side = np.clip(np.minimum(u, 1 - u) / 0.035, 0, 1); a = (down * side * side * (3 - 2 * side))[..., None]
    cv2.imwrite(out, np.clip(im + (q - im) * a, 0, 255).astype(np.uint8))
    if fight: return
    x0, y0, x1, y1 = 1690, 440, 2450, 1120; m = np.clip(a * 1.1, 0, 1); keep = np.dstack([im * 0.9, m * 255])[y0:y1, x0:x1]; cv2.imwrite('assets/sprites/cave_behind.webp', np.clip(cv2.resize(keep, None, fx=0.75, fy=0.75, interpolation=cv2.INTER_AREA), 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])


if __name__ == '__main__': main(sys.argv[1], sys.argv[2], '--fight' in sys.argv)
