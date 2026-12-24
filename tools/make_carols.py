"""Christmas carols for the game, stand-ins until the user records their own (Dec 23, 2026): old tunes in nobody's copyright, played by
instruments made here in code (a soft flute, a harp, a music box, strings, a little hall).

  python tools/make_carols.py            writes, into the art folder:
      rhythm/songs/practice_Silent Night_flute.wav and _backing.wav, and practice_Deck the Halls the same (for the rhythm game: then
          python tools/build_songs.py "practice_Silent Night" "practice_Deck the Halls")
      music/christmas.wav  a quiet medley for the house and the village (then --music converts it to assets/audio/music_christmas.m4a)
A recording of the user's under any of these names simply takes the stand-in's place (this script won't write over a file it didn't make:
it keeps their sizes in tools/carols_made.json)."""
import json, os, subprocess, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ART = os.path.join(os.path.dirname(HERE), 'kaitlyns-garden-song-art'); MADE = HERE + '/tools/carols_made.json'
SR = 44100; RNG = np.random.default_rng(25)
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s):                                  # 'G4', 'F#5'
    return N[s[0]] + (1 if '#' in s else -1 if 'b' in s else 0) + 12 * (int(s[-1]) + 1)
def tune(t):                                  # "G4:1.5 A4:.5 -:1 |" -> [(midi or None, beats)]
    return [(None if q.split(':')[0] == '-' else midi(q.split(':')[0]), float(q.split(':')[1])) for q in t.replace('|', ' ').split()]
SILENT = ("G4:1.5 A4:.5 G4:1 | E4:3 | G4:1.5 A4:.5 G4:1 | E4:3 | D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3 | "
          "A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 | A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3 | "
          "D5:2 D5:1 | F5:1.5 D5:.5 B4:1 | C5:3 | E5:3 | C5:1.5 G4:.5 E4:1 | G4:1.5 F4:.5 D4:1 | C4:3 | -:3")
SILENT_C = "C C C C G G C C F F C C F F C C G G C C C G C C".split()
_d1 = "G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5:1 B4:1 C5:2 | "
DECK = (_d1 + _d1 + "D5:1.5 E5:.5 F5:1 D5:1 | E5:1.5 F5:.5 G5:1 D5:1 | E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 | B5:1 A5:1 G5:2 | "
        "G5:1.5 F5:.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 | E5:1 D5:1 C5:2")
DECK_C = "C C G,C G,C C C G,C G,C G C G G C C F,C G,C".split()
NOEL = ("E4:.5 D4:.5 | C4:1.5 D4:.5 E4:.5 F4:.5 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:1 A4:1 B4:1 | C5:1 G4:1 F4:1 | E4:2 E4:.5 D4:.5 | "
        "C4:1.5 D4:.5 E4:.5 F4:.5 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:2 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | G4:1 A4:1 B4:1 | C5:1 G4:1 F4:1 | E4:2 E4:.5 D4:.5 | "
        "C4:1.5 D4:.5 E4:.5 F4:.5 | G4:2 C5:.5 B4:.5 | A4:2 A4:1 | G4:3 | C5:1 B4:1 A4:1 | G4:1 A4:1 B4:1 | C5:1 G4:1 F4:1 | E4:2")
NOEL_C = "C C F C F C C C C C F C F C C C C C F C F C C C".split()      # (after its pickup)
CH = {'C': [48, 55, 60, 64, 67], 'G': [43, 50, 59, 62, 67], 'F': [41, 48, 57, 60, 65], 'Am': [45, 52, 57, 60, 64]}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def put(buf, at, x, v=1.0):
    i = int(at * SR); buf[i:i + len(x)] += x[:max(0, len(buf) - i)] * v
def env(n, a, r, hold=1.0):
    e = np.ones(n); k = max(1, int(a * SR)); e[:k] = np.sin(np.linspace(0, np.pi / 2, k)) ** 1.5; q = min(n, max(1, int(r * SR))); e[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 1.5; return e * hold
def flute(m, d, slide=None):
    n = int((d + 0.09) * SR); t = np.arange(n) / SR; f = hz(m); vib = 0.0055 * np.clip((t - 0.22) / 0.4, 0, 1) * np.sin(2 * np.pi * 5.1 * t + RNG.uniform(0, 1)); ph = 2 * np.pi * f * np.cumsum(1 + vib - 0.004 * np.exp(-t / 0.03)) / SR
    x = sum(a * np.sin(k * ph + 0.3 * k) for k, a in ((1, 1), (2, .34), (3, .16), (4, .05), (5, .025))); trem = 1 + 0.08 * np.clip((t - 0.25) / 0.4, 0, 1) * np.sin(2 * np.pi * 5.1 * t)
    w = RNG.normal(size=n); w = np.convolve(w, np.ones(5) / 5, 'same') - np.convolve(w, np.ones(41) / 41, 'same'); return (x * trem + 0.10 * w * (0.4 + 1.2 * np.exp(-t / 0.05))) * env(n, 0.045, 0.10) * 0.30
def harp(m, d=2.4):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m); x = sum(a * np.sin(2 * np.pi * f * k * (1 + 0.0002 * k * k) * t) * np.exp(-t * (1.6 + 0.9 * k)) for k, a in enumerate((1, .5, .28, .16, .09, .05), 1)); return x * env(n, 0.003, 0.2) * 0.22
def box(m, d=2.6):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.1) + .32 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 5) + .16 * np.sin(2 * np.pi * f * 5.9 * t) * np.exp(-t * 11) + .08 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 26); return x * env(n, 0.0015, 0.25) * 0.24
def strings(ms, d):
    n = int((d + 0.5) * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-0.06, 0.05):
            ph = 2 * np.pi * hz(m + det) * t + RNG.uniform(0, 6); x += sum(np.sin(k * ph) / k ** 1.9 for k in range(1, 7))
    return x * env(n, 0.45, 0.6) * 0.020
def bell(m, d=1.2):                           # sleigh bells: a soft shake
    n = int(0.16 * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * t + f) for f in (5210, 6100, 7330, 8410)) * np.exp(-t * 34) * 0.018
def hall(x, wet=0.22, s=1.9):
    n = int(s * SR); t = np.arange(n) / SR; out = [];
    for ch in range(2):
        ir = np.random.default_rng(7 + ch).normal(size=n) * np.exp(-t * 6.9 / s); ir = np.convolve(ir, np.ones(9) / 9, 'same'); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); L = 1 << int(np.ceil(np.log2(len(x) + n)))
        w = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)]; out.append(x * (1 - wet * 0.4) + w * wet)
    return np.stack(out, 1)
def melody(buf, T, at, spb, play, up=0, v=1.0, gap=0.94):
    for m, d in T:
        if m is not None: put(buf, at, play(m + up, d * spb * gap), v)
        at += d * spb
    return at
def chords(buf, C, at, spb, bar, lead, up=0, v=1.0, pad=0.8, sleigh=False):
    for c in C:
        P = c.split(','); w = bar / len(P)
        for p in P:
            K = [m + up for m in CH[p]]; steps = int(round(w * 2)); put(buf, at, strings(K[1:4], w * spb), pad)
            for i in range(steps): put(buf, at + i * spb / 2, lead(K[(0, 2, 3, 4, 3, 2)[i % 6] if bar == 3 else (0, 2, 3, 4)[i % 4]]), v * (1 if i == 0 else 0.62))
            at += w * spb
        if sleigh:
            for i in range(bar): put(buf, at - (bar - i) * spb, bell(0), 1.0 if i % 2 == 0 else .6)
    return at
def save(path, x, peak=0.7):
    x = x / max(1e-9, np.abs(x).max()) * peak; x = (np.clip(x, -1, 1) * 32767).astype('<i2')
    M = json.load(open(MADE)) if os.path.exists(MADE) else {}; k = os.path.basename(path)
    if os.path.exists(path) and M.get(k) != os.path.getsize(path): print('not mine, left as it is:', path); return
    with wave.open(path, 'wb') as w: w.setnchannels(x.shape[1] if x.ndim > 1 else 1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
    M[k] = os.path.getsize(path); json.dump(M, open(MADE, 'w'), indent=1); print(k, round(len(x) / SR, 1), 's')

def song(name, T, C, bpm, bar, up, times=1, sleigh=False):
    spb = 60 / bpm; T = tune(T); beats = sum(d for _, d in T) * times; intro = 2 * bar * spb; n = int((intro + beats * spb + 3.5) * SR); fl, bk = np.zeros(n), np.zeros(n)
    chords(bk, C[:1] + C[-1:], 0.05, spb, bar, harp, 0, 0.9, 0.6, sleigh); at = intro + 0.05
    for i in range(times):
        chords(bk, C, at, spb, bar, harp if i % 2 == 0 else box, 0 if i % 2 == 0 else 12, 0.9 if i % 2 == 0 else 0.55, 0.8 + 0.25 * i, sleigh); at = melody(fl, T, at, spb, flute, up)
    put(bk, at, harp(60), .8); put(bk, at + .12, harp(64), .7); put(bk, at + .24, harp(67), .7); put(bk, at + .4, harp(72), .7)
    d = ART + '/rhythm/songs/practice_' + name; save(d + '_flute.wav', hall(fl, 0.16), 0.72); save(d + '_backing.wav', hall(bk, 0.25), 0.62)
def medley():
    n = int(200 * SR); x = np.zeros(n); at = 0.6; mark = {}
    def part(T, C, bpm, bar, lead, mel, up, pick=0, v=1.0, pad=1.0, sleigh=False, mv=0.85):
        nonlocal at; spb = 60 / bpm; T = tune(T); chords(x, C, at + pick * spb, spb, bar, lead, 0, 0.55 * v, pad, sleigh); at = melody(x, T, at, spb, (lambda m, d: mel(m)) if mel is not flute else flute, up, mv)
    part(SILENT, SILENT_C, 84, 3, harp, box, 24); mark['noel'] = at; part(NOEL, NOEL_C, 96, 3, harp, flute, 12, 1, 1, 1, False, .55); at += 60 / 96
    mark['deck'] = at; part(DECK, DECK_C, 104, 4, box, harp, 0, 0, .55, .7, True, 1.2); mark['silent'] = at; part(SILENT, SILENT_C, 80, 3, harp, flute, 12, 0, 1, 1.1, False, .5); mark['end'] = at
    x = x[:int((at + 2.5) * SR)]; os.makedirs(ART + '/music', exist_ok=True); save(ART + '/music/christmas.wav', hall(x, 0.3, 2.4), 0.75); print(mark)
if __name__ == '__main__':
    if '--music' in sys.argv:
        import imageio_ffmpeg; subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', ART + '/music/christmas.wav', '-af', 'loudnorm=I=-14.5:TP=-1.5:LRA=9', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', HERE + '/assets/audio/music_christmas.m4a'], check=True); print('music_christmas.m4a')
    else: song('Silent Night', SILENT, SILENT_C, 88, 3, 12, 2); song('Deck the Halls', DECK, DECK_C, 112, 4, 0, 2, True); medley()
