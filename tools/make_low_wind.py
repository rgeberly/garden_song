#!/usr/bin/env python3
"""A far, low wind for the places under the ground (Dec 24, 2026; the catacombs: drips and this, no music). Nothing was recorded for it: soft noise in three
low bands, each swelling and falling at its own pace, with a faint hollow note now and then as if it crossed the mouth of a stair. python tools/make_low_wind.py
writes the art folder's sfx/ambience/low wind.wav, 46.5 s round and 1.5 s over (what build_ambience.py fades into its start), then:
python tools/build_ambience.py --add "<that file>" "low wind" loop"""
import os, wave
import numpy as np
from ambience_data import ART
SR, T, OVER = 48000, 46.5, 1.5
n = int(SR * T); t = np.arange(n) / SR; r = np.random.default_rng(31)
turn = lambda k, p=0: 0.5 - 0.5 * np.cos(2 * np.pi * (k * t / T + p))          # (a swell, k times round the loop)


def band(lo, hi, side):                                                         # (round the loop, so no seam; `side`: how much of it is each ear's own)
    f = np.fft.rfftfreq(n, 1 / SR); g = np.exp(-0.5 * ((np.log(np.maximum(f, 1)) - np.log((lo * hi) ** .5)) / (np.log(hi / lo) / 2)) ** 2)
    a = [np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * g, n) for _ in range(3)]; a = [x / x.std() for x in a]
    return np.stack([a[0] * (1 - side) + a[1] * side, a[0] * (1 - side) + a[2] * side])


gust = (.35 + .65 * turn(3, .1)) * (.5 + .5 * turn(7, .42)); out = band(70, 170, .35) * .5 * (.5 + .5 * gust) + band(190, 420, .5) * .26 * gust ** 1.4 + band(560, 1100, .6) * .05 * gust ** 2.4
out += band(311, 330, .3) * .10 * turn(2, .3) ** 5 + band(233, 247, .3) * .10 * turn(3, .75) ** 6                                     # (the hollow note)
out *= .5 / np.abs(out).max(); out = np.concatenate([out, out[:, :int(OVER * SR)]], 1)
p = os.path.join(ART, 'sfx', 'ambience', 'low wind.wav'); os.makedirs(os.path.dirname(p), exist_ok=True)
with wave.open(p, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
print(p, out.shape[1] / SR, 's')
