"""Kaitlyn's freckles on her paintings, as her portrait has them (the user, Dec 28: many paintings had them too faint to see).
Her portrait's own flecks (doll_face.png less doll_face_nofreck.png) are kept in units of her face: her eyes at (-1,0) and (1,0), her mouth at (0,1.46); each
painting's face is three points, her eyes' middles and her mouth's (FACES, by meet_ name, shares of the painting), and they're laid on it only where there's skin.
Used by build_meet.py as it writes the game's pictures. python tools/freckles.py <picture> <out> lx ly rx ry mx my  for one by hand.
"""
import cv2, numpy as np, sys

FACES = {
    'ivy_hurt': ((0.4151, 0.2201), (0.4847, 0.2351), (0.4358, 0.2823)),
    'ivy_table': ((0.4138, 0.4121), (0.5112, 0.3838), (0.4811, 0.4663)),
    'ivy_hiss': ((0.1898, 0.1788), (0.2605, 0.1602), (0.2373, 0.2181)),
    'ivy_better': ((0.4217, 0.3495), (0.5289, 0.3066), (0.4994, 0.4047)),
    'ivy_free': ((0.5431, 0.2451), (0.6031, 0.2291), (0.5923, 0.2844)),
    'ivy_back': ((0.4103, 0.2873), (0.5077, 0.2340), (0.4938, 0.3290)),
    'ivy_steps': ((0.5870, 0.3009), (0.6423, 0.2737), (0.6302, 0.3266)),
    'tiny_egg': ((0.4000, 0.2920), (0.4980, 0.2630), (0.4680, 0.3420)),
    'tiny_egg_winter': ((0.3978, 0.2504), (0.4897, 0.2337), (0.4556, 0.3012)),
    'tiny_nest': ((0.4226, 0.2359), (0.5197, 0.2231), (0.4739, 0.2915)),
    'tiny_hello': ((0.3878, 0.3747), (0.5336, 0.3169), (0.4970, 0.4358)),
    'tiny_grown': ((0.3738, 0.2918), (0.4799, 0.2563), (0.4436, 0.3440)),
    'tiny_talks': ((0.3439, 0.4313), (0.4939, 0.3670), (0.4561, 0.5263)),
    'titu_hello': ((0.5144, 0.3237), (0.5883, 0.2953), (0.5757, 0.3596)),
    'titu_hmph': ((0.6095, 0.2304), (0.6907, 0.2402), (0.6462, 0.2887)),
    'titu_fish': ((0.6381, 0.2287), (0.7051, 0.2408), (0.6733, 0.2871)),
    'titu_walk': ((0.5116, 0.1464), (0.5603, 0.1404), (0.5441, 0.1759)),
    'titu_cat': ((0.6143, 0.2914), (0.7256, 0.2659), (0.6885, 0.3633)),
    'tex_ice': ((0.4652, 0.1227), (0.4971, 0.1227), (0.4808, 0.1449)),
    'tex_hup': ((0.3612, 0.3202), (0.4100, 0.3108), (0.3856, 0.3507)),
    'tex_cold': ((0.3790, 0.3170), (0.4330, 0.3290), (0.3970, 0.3770)),        # (side on: the cheek we see)
    'tex_fire': ((0.2260, 0.3555), (0.3038, 0.3157), (0.2913, 0.3827)),
    'tex_obliged': ((0.6249, 0.3503), (0.6960, 0.3239), (0.6822, 0.3900)),
    'ivy_hurt_winter': ((0.4217, 0.2179), (0.4947, 0.2367), (0.4434, 0.2795)),
    'ivy_free_winter': ((0.5238, 0.2660), (0.5880, 0.2502), (0.5711, 0.3065)),
    'ivy_back_winter': ((0.3901, 0.2758), (0.4920, 0.2200), (0.4746, 0.3106)),
    'ivy_steps_winter': ((0.5451, 0.2779), (0.5982, 0.2528), (0.5901, 0.2969)),
    'titu_hello_winter': ((0.5182, 0.3281), (0.5826, 0.3073), (0.5668, 0.3628)),
    'titu_hmph_winter': ((0.5918, 0.2422), (0.6672, 0.2546), (0.6233, 0.2979)),
    'titu_fish_winter': ((0.6054, 0.2259), (0.6690, 0.2360), (0.6362, 0.2789)),
    'titu_walk_winter': ((0.4893, 0.1542), (0.5362, 0.1444), (0.5186, 0.1815)),
    'titu_cat_winter': ((0.5888, 0.2929), (0.6995, 0.2679), (0.6584, 0.3625)),
    'st_capt': ((0.4053, 0.3154), (0.4590, 0.2988), (0.4424, 0.3486)),
    'st_doll': ((0.4766, 0.2754), (0.5537, 0.2959), (0.5127, 0.3398)),
}
HOW = {'tex_cold': 1.5}          # (how strong, where they'd be lost in her blush)
def face(n):
    """a seasonal picture has its spring one's face"""
    if n in FACES: return FACES[n]
    for s in ('_summer', '_fall', '_winter'): n = n.replace(s, '')
    return FACES.get(n)

def flecks():
    a, n = (cv2.imread('assets/sprites/doll_face%s.png' % s, -1)[..., :3].astype(int) for s in ('', '_nofreck'))
    d = np.abs(a - n).max(2).astype(np.uint8); d[:138] = 0; d[172:] = 0; d[:, :104] = 0; d[:, 204:] = 0
    k, l, st, c = cv2.connectedComponentsWithStats((d > 6).astype(np.uint8), connectivity=4); out = []
    for i in range(1, k): out.append(((c[i][0] - 155) / 29, (c[i][1] - 130.7) / 29, min(1, d[l == i].max() / 46), st[i, 4] ** .5))
    return out

def paint(im, P, least=0.0, how=1.0):
    """im: BGR; P: ((lx,ly),(rx,ry),(mx,my)) in its px"""
    L, R, M = (np.array(p, float) for p in P); mid = (L + R) / 2; ax = (R - L) / 2; dn = (M - mid) / 1.46; half = np.hypot(*ax); S = 4
    x0, y0 = np.floor(np.minimum.reduce([L, R, M]) - half * 1.1).astype(int); x1, y1 = np.ceil(np.maximum.reduce([L, R, M]) + half * 1.1).astype(int)
    x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(im.shape[1], x1), min(im.shape[0], y1); c = im[y0:y1, x0:x1].astype(np.float32)
    lab = cv2.cvtColor((c / 255).astype(np.float32), cv2.COLOR_BGR2LAB); s = [mid + dn * v + ax * u for u, v in ((-.7, .75), (.7, .75), (-.35, .6), (.35, .6), (0, .95))]
    s = [lab[int(np.clip(q[1] - y0, 1, y1 - y0 - 2)), int(np.clip(q[0] - x0, 1, x1 - x0 - 2))] for q in s]; ref = np.median(np.array(s), 0)
    dl = lab - ref; skin = (np.abs(dl[..., 0]) < 11) & (np.hypot(dl[..., 1], dl[..., 2]) < 19); near = cv2.blur(skin.astype(np.float32), (max(3, int(half * .09)) | 1,) * 2)
    m = np.zeros((c.shape[0] * S, c.shape[1] * S), np.float32); rs = np.random.RandomState(4)
    for i, (u, v, a, z) in enumerate(flecks()):
        if a < .5 and i % 3 == 0: continue
        q = mid + ax * u + dn * v - (x0, y0); X, Y = int(q[0]), int(q[1]); r = max(least, half * (.013 + .008 * min(z, 2) / 2 + .008 * rs.rand())); al = .38 + .4 * a
        if 0 <= X < c.shape[1] and 0 <= Y < c.shape[0] and near[Y, X] > .8:
            t = np.zeros_like(m); an = rs.rand() * 180; cv2.ellipse(t, (int(q[0] * S), int(q[1] * S)), (max(1, int(r * S)), max(1, int(r * S * (.72 + .28 * rs.rand())))), an, 0, 360, float(al), -1, cv2.LINE_AA); m = np.maximum(m, t)
    m = cv2.resize(cv2.GaussianBlur(m, (0, 0), S * .45), (c.shape[1], c.shape[0]), interpolation=cv2.INTER_AREA)[..., None] * how
    im[y0:y1, x0:x1] = np.clip(c * (1 - m) + c * np.array((.42, .5, .66), np.float32) * m, 0, 255).astype(np.uint8)
    return im

if __name__ == '__main__' and len(sys.argv) > 8:
    v = [float(q) for q in sys.argv[3:9]]; cv2.imwrite(sys.argv[2], paint(cv2.imread(sys.argv[1]), (v[:2], v[2:4], v[4:])))
