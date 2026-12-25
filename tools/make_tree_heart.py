#!/usr/bin/env python3
"""The Heartwood heard from under it (Dec 24, 2026): the music down there "is the tree itself, very low" (drafts/dungeons-draft.md). Nothing was recorded for
it: a deep note and its fifth (G and D, the key of the song somebody hums down there), each part swelling and going at its own pace, a little air, and now
and then old wood giving. python tools/make_tree_heart.py writes the art folder's sfx/ambience/tree heart.wav, 46.5 s round and 1.5 s over (what
build_ambience.py fades into its start), then: python tools/build_ambience.py --add "<that file>" "tree heart" loop"""
import os, wave
import numpy as np
from ambience_data import ART
SR, T, OVER = 48000, 46.5, 1.5
n = int(SR * T); t = np.arange(n) / SR; r = np.random.default_rng(8); turn = lambda k, p=0: 0.5 - 0.5 * np.cos(2 * np.pi * (k * t / T + p))       # (a swell, k times round)
hz = lambda f: round(f * T) / T                                                # (whole turns in the loop, so it meets itself)
out = np.zeros((2, n))
# (frequency, loudness, swells a loop, where they start; the least it falls to)
for f, a, k, p, low in [(49.0, .50, 3, .0, .55), (73.42, .30, 4, .3, .25), (98.0, .30, 5, .6, .3), (146.83, .13, 3, .15, .1), (196.0, .085, 4, .8, .08), (293.66, .03, 3, .5, 0), (392.0, .014, 5, .35, 0)]:
    v = low + (1 - low) * turn(k, p)
    for c in (0, 1):                                                           # (two a hair apart, a little different each side: it hangs in the air)
        for d in (-1, 1): out[c] += a / 2 * v * np.sin(2 * np.pi * (hz(f) + d * (2 + c) / T) * t + r.uniform(0, 6.28))
def band(x, lo, hi):                                                           # (round the loop, so no seam)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); g = np.clip((f - lo * .7) / (lo * .3), 0, 1) * np.clip((hi * 1.6 - f) / (hi * .6), 0, 1); return np.fft.irfft(X * g, n)
for c in (0, 1): a = band(r.standard_normal(n), 110, 420); out[c] += .035 * a / a.std() * (.25 + .75 * turn(4, .1 + .07 * c))
# the wood: a run of small knocks, slowing, through a hollow trunk
for at, pan, a in [(5.2, .3, .5), (17.9, .75, .34), (29.4, .15, .42), (38.6, .6, .28)]:
    x = np.zeros(n); q = at
    for i in range(int(r.integers(16, 26))): j = int(q * SR) % n; x[j] += (.4 + .6 * r.random()) * np.sin(np.pi * (i + 1) / 27); q += .035 + .0035 * i + r.random() * .012
    k = np.arange(int(.12 * SR)) / SR; h = sum(b * np.exp(-k / d) * np.sin(2 * np.pi * f * k) for f, d, b in [(172, .022, 1), (263, .016, .7), (418, .010, .45), (690, .006, .2)]); y = np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h, n), n); y *= a * .2 / max(1e-9, np.abs(y).max())
    out[0] += y * (1 - pan) ** .5; out[1] += y * pan ** .5
out *= .5 / np.abs(out).max(); out = np.concatenate([out, out[:, :int(OVER * SR)]], 1)
p = os.path.join(ART, 'sfx', 'ambience', 'tree heart.wav'); os.makedirs(os.path.dirname(p), exist_ok=True)
with wave.open(p, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
print(p, out.shape[1] / SR, 's')
