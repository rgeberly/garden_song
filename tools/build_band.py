"""What the friends' band needs to play along with a song (js/96-rhythm-extras.js), heard in its recordings:
   python tools/build_band.py [songs] [--check]     writes js/data/band.js (SONG_BAND); run it after tools/build_songs.py
Per song: b, its beats (ms from the recording's start; the first, then how long till each next one); n, beats to a bar, and d, for each beat
its place in the bar (0 the downbeat); c, the chord at each beat (0-11 major from C, 12-23 minor); k, its key the same way; h, a harmony under
the flute, [ms, ms long, semitones from middle C]; x, Virtuoso's extra notes, [ms, semitones, lane]: where the flute rests and the music answers it.
A crop's song is a stretch of a longer recording, so its beats and chords are cut from that one's."""
import sys, os, json, subprocess
import numpy as np, librosa, imageio_ffmpeg
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from songs_data import load_data, ROOT
FF = imageio_ffmpeg.get_ffmpeg_exe(); SR = 22050; H = 256
OUT = os.path.join(ROOT, 'js', 'data', 'band.js')
NAMES = 'C C# D Eb E F F# G Ab A Bb B'.split()
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])

def load(f):
    p = subprocess.run([FF, '-v', 'error', '-i', os.path.join(ROOT, 'assets/audio/songs', f + '.m4a'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(p, np.float32).copy()

def beats_of(b, S):
    """steady beats near the song's own tempo, from the backing's onsets and the flute's notes together"""
    e = librosa.onset.onset_strength(y=b, sr=SR, hop_length=H, aggregate=np.median); e = e / (e.std() + 1e-9)
    for x in S['n']:
        i = int(x['t'] * SR / H)
        for j, w in ((-1, .6), (0, 1), (1, .6)):
            if 0 <= i + j < len(e): e[i + j] += 1.2 * w * (1 + min(1, x['d']))
    return librosa.beat.beat_track(onset_envelope=e, sr=SR, hop_length=H, start_bpm=S['bpm'], bpm=S['bpm'], tightness=300, units='time', trim=False)[1]

def chord_path(C, pos, bar, key):
    """the likeliest run of chords, one a beat: slow to change, quicker to on a downbeat, and mostly the key's own"""
    T = []
    for q in range(24):
        t = np.zeros(12); r = q % 12; t[r] = 1; t[(r + (4 if q < 12 else 3)) % 12] = .8; t[(r + 7) % 12] = .85; T.append(t / np.linalg.norm(t))
    T = np.array(T); scale = [(key % 12 + s) % 12 for s in ((0, 2, 4, 5, 7, 9, 11) if key < 12 else (0, 2, 3, 5, 7, 8, 10))]
    own = np.array([sum(p in scale for p in np.nonzero(t)[0]) == 3 for t in T])
    E = T @ C * 6 + np.where(own, .5, 0)[:, None]
    n = C.shape[1]; best = E[:, 0].copy(); back = np.zeros((24, n), int)
    for i in range(1, n):
        cost = .35 if pos[i] == 0 else .8 if pos[i] * 2 == bar else 1.5
        m = best.max() - cost; am = best.argmax(); stay = best >= m
        back[:, i] = np.where(stay, np.arange(24), am); best = np.where(stay, best, m) + E[:, i]
    q = [int(best.argmax())]
    for i in range(n - 1, 0, -1): q.append(int(back[q[-1], i]))
    return q[::-1]

def analyse(name, S):
    b, f = load(S['file'] + '_backing'), load(S['file'] + '_flute'); n = min(len(b), len(f)); b, f = b[:n], f[:n]
    bt = beats_of(b, S); mix = b + .5 * f
    CH = librosa.feature.chroma_cqt(y=mix, sr=SR, hop_length=512); at = np.clip((bt * SR / 512).astype(int), 0, CH.shape[1] - 1)
    C = librosa.util.sync(CH, at, aggregate=np.mean)[:, 1:len(bt) + 1]; C = C / (np.linalg.norm(C, axis=0) + 1e-9)
    if C.shape[1] < len(bt): C = np.pad(C, ((0, 0), (0, len(bt) - C.shape[1])), 'edge')
    tot = CH.sum(1); key = int(np.argmax([np.corrcoef(np.roll(MAJ, r), tot)[0, 1] for r in range(12)] + [np.corrcoef(np.roll(MIN, r), tot)[0, 1] for r in range(12)]))
    # how strong each beat is: a new chord, the bass coming in, a long flute note starting
    nov = np.array([0] + [1 - C[:, i] @ C[:, i - 1] for i in range(1, C.shape[1])])
    low = librosa.onset.onset_strength(y=librosa.effects.harmonic(b), sr=SR, hop_length=H, fmax=250, n_mels=20)
    lo = np.array([low[max(0, int(t * SR / H) - 2):int(t * SR / H) + 4].max(initial=0) for t in bt]); nd = np.zeros(len(bt))
    for x in S['n']:
        i = int(np.argmin(abs(bt - x['t'])))
        if abs(bt[i] - x['t']) < .12: nd[i] = max(nd[i], min(1.5, x['d']))
    z = lambda a: (a - a.mean()) / (a.std() + 1e-9); st = z(nov) + z(lo) + z(nd)
    fit = {p: [st[q::p].mean() for q in range(p)] for p in (3, 4)}; bar = 3 if max(fit[3]) > max(fit[4]) * 1.2 else 4
    # the bar's start, for each part of a song made of others on its own
    cuts = [p[1] for p in S.get('parts', [])] or [0]; pos = np.zeros(len(bt), int)
    for a, e in zip(cuts, cuts[1:] + [1e9]):
        I = np.nonzero((bt >= a - .05) & (bt < e - .05))[0]
        if not len(I): continue
        ph = int(np.argmax([st[I[q::bar]].mean() if len(I[q::bar]) else -9 for q in range(bar)])); pos[I] = (np.arange(len(I)) - ph) % bar
    cho = chord_path(C, pos, bar, key)
    # a harmony: under each longer flute note, the note of its chord nearest a third or sixth below that the music is really playing
    har = []
    for i, x in enumerate(S['n']):
        if x['d'] < .24: continue
        q = cho[max(0, int(np.searchsorted(bt, x['t'] + .06)) - 1)]; r = q % 12; tones = {r, (r + (4 if q < 12 else 3)) % 12, (r + 7) % 12}
        fr = slice(int(x['t'] * SR / 512), int((x['t'] + min(x['d'], 1.2)) * SR / 512) + 1); v = CH[:, fr].mean(1); v = v / (v.max() + 1e-9)
        T = [s for s in range(x['s'] - 9, x['s'] - 2) if s % 12 in tones and abs((x['s'] - s) % 12) not in (0, 1, 2, 11)]
        if not T: continue
        prev = har[-1][2] if har and x['t'] - har[-1][0] / 1000 < 1.6 else x['s'] - 5
        s = max(T, key=lambda s: v[s % 12] * 2 - abs(s - prev) * .07); nx = S['n'][i + 1]['t'] if i + 1 < len(S['n']) else 1e9
        har.append([round(x['t'] * 1000), round(min(x['d'], nx - x['t'] + .02, 3) * 1000), int(s)])
    # extra notes: where the flute rests, the backing's own accents, on the half beat, clear of the notes round them
    env = librosa.onset.onset_strength(y=b, sr=SR, hop_length=H); env = env / (np.percentile(env, 98) + 1e-9)
    CQ = np.abs(librosa.cqt(b, sr=SR, hop_length=512, fmin=librosa.midi_to_hz(55), n_bins=36)); beat = float(np.median(np.diff(bt))); ex = []
    grid = np.sort(np.concatenate([bt, (bt[1:] + bt[:-1]) / 2])); N = S['n']
    for i in range(len(N) - 1):
        a, e = N[i]['t'] + max(N[i]['d'], .2) + .22, N[i + 1]['t'] - .34
        if e - a < .3: continue
        for g in grid[(grid > a) & (grid < e)]:
            j = int(g * SR / H); w = env[max(0, j - 3):j + 5]
            if len(w) < 3 or w.max() < .28: continue
            t = (max(0, j - 3) + int(w.argmax())) * H / SR
            if ex and t - ex[-1][0] / 1000 < max(.2, beat * .45): continue
            fr = int(t * SR / 512) + 2; ex.append([round(t * 1000), int(CQ[:, fr:fr + 4].mean(1).argmax()) - 5 if fr < CQ.shape[1] else 7, i])
    # a lane for each, high or low among its own rest's
    for i in {x[2] for x in ex}:
        L = [x for x in ex if x[2] == i and len(x) == 3]; u = sorted({x[1] for x in L}); was = N[i]['l']
        for x in L:
            l = 1 + (was < 2) if len(u) == 1 else round(u.index(x[1]) / (len(u) - 1) * 3)
            if l == was: l = l + 1 if l < 3 else 2
            x.append(int(l)); was = l
    ex = [[x[0], x[1], x[3]] for x in ex]
    ms = [round(t * 1000) for t in bt]
    return dict(b=[ms[0]] + [q - p for p, q in zip(ms, ms[1:])], n=bar, d=''.join(map(str, pos)), c=cho, k=key, h=har, x=ex), CH

def cut(W, a, e):
    """a crop's stretch, a to e seconds, of the longer song W"""
    ms = np.cumsum(W['b']); I = [i for i, t in enumerate(ms) if a * 1000 - 40 <= t < e * 1000]; T = [int(ms[i] - a * 1000) for i in I]
    in_ = lambda L: [[int(x[0] - a * 1000)] + x[1:] for x in L if a * 1000 - 20 <= x[0] < e * 1000 - 40]
    return dict(b=[T[0]] + [q - p for p, q in zip(T, T[1:])], n=W['n'], d=''.join(W['d'][i] for i in I), c=[W['c'][i] for i in I], k=W['k'], h=in_(W['h']), x=in_(W['x']))

if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if not a.startswith('--')]; D = load_data(); R = {}
    if os.path.exists(OUT):
        s = open(OUT, encoding='utf-8').read(); R = json.loads(s[s.index('=') + 1:].strip().rstrip(';'))
    whole = [k for k in D if D[k]['len'] > 12 and D[k]['n'] and k != 'satsuma']
    for k in whole:
        if A and k not in A: continue
        R[k], CH = analyse(k, D[k]); W = R[k]
        # is the harmony in tune with it? how loud its notes are in the music, against any of the key's
        sc = [(W['k'] + s) % 12 for s in ((0, 2, 4, 5, 7, 9, 11) if W['k'] < 12 else (0, 2, 3, 5, 7, 8, 10))]; P = []
        for t, d, s in W['h']:
            v = CH[:, int(t / 1000 * SR / 512):int((t + min(d, 1200)) / 1000 * SR / 512) + 1].mean(1); v = v / (v.max() + 1e-9); P.append((v[s % 12], v[sc].mean()))
        P = np.array(P); print('%-34s %s%s bar of %d  %d beats  %d harmony notes: %.2f of the loudest (any of the key: %.2f)  %d extra' % (k, NAMES[W['k'] % 12], 'm' if W['k'] > 11 else '', W['n'], len(W['b']), len(W['h']), P[:, 0].mean(), P[:, 1].mean(), len(W['x'])))
        if '--check' in sys.argv: print('   ', ' '.join(('|' if p == '0' else '') + NAMES[c % 12] + ('m' if c > 11 else '') for c, p in zip(W['c'][:64], W['d'])))
        for p, (n, t) in enumerate(D[k].get('parts', [])):
            if n not in D or D[n]['len'] > 12 and n != 'satsuma': continue
            nx = D[k]['parts'][p + 1][1] if p + 1 < len(D[k]['parts']) else D[k]['len']; R[n] = cut(W, t, min(nx, t + D[n]['len']))
    with open(OUT, 'w', encoding='utf-8', newline='\n') as o:
        o.write("/* The songs' beats, chords, a harmony and Virtuoso's extra notes, heard in their recordings by tools/build_band.py (its head says what\n   each is), for js/96-rhythm-extras.js. */\nconst SONG_BAND=" + json.dumps(dict(sorted(R.items())), separators=(',', ':')) + ';\n')
