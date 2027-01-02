#!/usr/bin/env python3
"""Cuts the user's three recordings of quail (the art folder's sfx/quail calls 1.mp3, 2, 3: Jan 1, 2027) into single calls:
python tools/cut_quail.py [--check FILE.jpg]

Each goes to the art folder's sfx/quail/ as "<name> <take>.wav" (the recordings themselves are kept as they are, and tools/build_sfx.py leaves them out), cleaned:
below and above what a quail whistles is taken out, the hiss and the other birds behind it are turned down where the quail isn't singing (`gate`, by the noise
just round the call), faded at both ends, and every take of a call as loud as the others. Then python tools/build_sfx.py.

  quail bobwhite   its name: a level "bob" (about G#6) and a loud, rising "WHITE!" (A6 up to F7)      1 s, four takes (calls 1)
  quail covey      the gathering call, "koi-LEE": a low slide up to a level note (G#6), then a falling trill    .6 s, four takes (calls 2; one bird asking)
  quail answer     another bird's reply to it, one level note (C#7)                                     .3 s, three takes
  quail cluck      small, low and short: eating, or noticing her                                         .2 s, three takes (calls 3)
  quail purr       a rolling purr of about ten soft pulses: content                                       1.1 s
  quail chatter    a run of quick, glad calls: a good tune, a hatched chick                              1.7 to 2.3 s, three takes
  quail peep       one small falling note: a chick, or a quail waking up                                   .2 s, three takes"""
import os, subprocess, sys
import numpy as np, scipy.signal as S, soundfile as sf, imageio_ffmpeg
ART = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'kaitlyns-garden-song-art', 'sfx'); SR = 48000
# name: [(recording, from, to)], what's kept of its pitch (Hz), how far the rest's turned down (dB)
CUT = {'quail bobwhite': ([(1, 1.40, 2.52), (1, 4.66, 5.78), (1, 9.26, 10.36), (1, 12.40, 13.52)], (1050, 7800), 22),
       'quail covey': ([(2, 5.60, 6.20), (2, 7.43, 8.06), (2, 8.70, 9.33), (2, 11.70, 12.30)], (600, 7500), 14),
       'quail answer': ([(2, 2.90, 3.28), (2, 4.70, 5.03), (2, 6.56, 6.88)], (900, 7500), 16),
       'quail cluck': ([(3, .36, .48), (3, .71, .82), (3, 1.18, 1.31)], (350, 7000), 12),
       'quail purr': ([(3, 1.58, 2.70)], (350, 7500), 8),
       'quail chatter': ([(3, 2.70, 4.99), (3, 5.02, 6.68), (3, 6.68, 8.00)], (450, 9500), 8),
       'quail peep': ([(3, 8.00, 8.28), (3, 8.34, 8.58), (3, 8.87, 9.10)], (600, 9000), 14)}


def load(i):
    d = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-i', os.path.join(ART, 'quail calls %d.mp3' % i), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(d, np.float32).astype(float)


def gate(x, a, b, down):
    """the recording from a to b with what's no louder than the noise round it turned down, smoothly in time and pitch"""
    n, h = 1024, 256; i0, i1 = max(0, int((a - .5) * SR)), min(len(x), int((b + .5) * SR)); f, t, Z = S.stft(x[i0:i1], SR, nperseg=n, noverlap=n - h); M = np.abs(Z); t = t + i0 / SR
    noise = np.percentile(M, 30, axis=1, keepdims=True) * 2.6 + M.max() * .0025; g = np.clip((M / noise - 1) / 1.6, 0, 1); g = S.convolve2d(g, np.outer([.25, .5, .25], np.hanning(7)[1:-1] / np.hanning(7)[1:-1].sum()), 'same')
    lo = 10 ** (-down / 20); _, y = S.istft(Z * (lo + (1 - lo) * np.clip(g, 0, 1)), SR, nperseg=n, noverlap=n - h); return y[int(a * SR) - i0:int(b * SR) - i0]


def main():
    R = {i: load(i) for i in (1, 2, 3)}; out = os.path.join(ART, 'quail'); os.makedirs(out, exist_ok=True); P = []
    for name, (L, band, down) in CUT.items():
        for k, (i, a, b) in enumerate(L):
            x = S.sosfiltfilt(S.butter(4, band, 'band', fs=SR, output='sos'), R[i]); y = gate(x, a, b, down).copy(); m, e = int(.006 * SR), int(.05 * SR); y[:m] *= np.linspace(0, 1, m) ** 2; y[-e:] *= np.linspace(1, 0, e) ** 1.5
            fr = np.sqrt(np.convolve(y * y, np.ones(960) / 960, 'same')); y *= min(.13 / np.sqrt(np.mean(fr[fr > fr.max() * .25] ** 2)), .89 / np.abs(y).max()); sf.write(os.path.join(out, '%s%s.wav' % (name, ' %d' % (k + 1) if len(L) > 1 else '')), y.astype(np.float32), SR); P.append((name, k + 1, y))
            print('%-15s %d  %.2f s  peak %.2f  quiet part %.0f dB' % (name, k + 1, len(y) / SR, np.abs(y).max(), 20 * np.log10(np.percentile(fr, 5) / fr.max() + 1e-5)))
    if '--check' in sys.argv:
        import cv2; T = []
        for n, k, y in P:
            f, t, Z = S.stft(y, SR, nperseg=1024, noverlap=880); M = 20 * np.log10(np.abs(Z) + 1e-6); im = cv2.applyColorMap(np.clip((M[f < 8000][::-1] + 90) * 3.2, 0, 255).astype(np.uint8), cv2.COLORMAP_MAGMA); im = cv2.resize(im, (max(40, int(len(y) / SR * 260)), 190)); cv2.putText(im, n[6:] + str(k), (3, 12), 0, .4, (255, 255, 255), 1); T.append(im)
        rows, row, w = [], [], 0
        for q in T:
            if w + q.shape[1] > 1900: rows.append(row); row, w = [], 0
            row.append(q); w += q.shape[1] + 4
        rows.append(row); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([cv2.copyMakeBorder(np.hstack([cv2.copyMakeBorder(q, 2, 2, 2, 2, cv2.BORDER_CONSTANT, value=(90, 90, 90)) for q in r]), 0, 0, 0, max(0, 1940 - sum(q.shape[1] + 4 for q in r)), cv2.BORDER_CONSTANT) for r in rows]))


if __name__ == '__main__': main()
