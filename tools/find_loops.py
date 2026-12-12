"""Music loop points: for each track in ASSET_MUS (js/assets.js), find where the music can jump
back to from near its end so it carries on seamlessly, instead of starting over from the top
(and its intro). The game then plays the intro once and loops [start, end] (03-audio.js:
MUSIC_LOOPS). Written to js/data/loops.js; tools/loop-test.html plays each seam to check by ear,
nudges it and saves it back (serve.py's /api/loops-save), and hand-set ones are kept here
(KEEP_HAND: a track saved from the tester isn't re-found unless asked for by name).

How: the track's harmony and tone (chroma and MFCCs) are compared with itself at every lag; the
end chosen is the latest point before any fade-out whose last few seconds sound like the few
seconds before some earlier point (the loop start), over the longest stretch it can. Then the
start is nudged a few milliseconds so the waveforms line up.

    python tools/find_loops.py            (every track; hand-set ones kept)
    python tools/find_loops.py battle boss (just these, re-found)"""
import os, re, sys, json, subprocess
import numpy as np
import librosa, imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'js', 'data', 'loops.js')
SR = 22050
HOP = 1024                 # coarse frames (~46 ms)
WIN_S = 8.0                # seconds before the end that must match the seconds before the start
AFTER_S = 3.0              # and, where the track goes on past the end, the seconds after too
MIN_LOOP_S = 20.0          # the shortest stretch worth looping
MIN_START_S = 0.5          # a loop start this early is "from the top": nothing to gain
GOOD = 0.80                # a match below this isn't trusted (left looping from the top)
ALTS = 3                   # other candidates kept for the tester to try
END_SPAN = 25.0            # the whole-song loop's end: within this many seconds of where the music stops
START_MIN_S = 2.0          # and its start: after at least this much,
START_SPAN = 0.45          # and within this share of the track
SEAMLESS = 0.88            # a match this close is jumped with a blink of a crossfade (XF_CUT); below, a longer one (XF_BLEND)
XF_CUT, XF_BLEND = 0.06, 1.5
NO_LOOP = {'victory', 'title'}   # (plays once; the title screen's starts at 16 s and loops there: TRACK_START)


def tracks():
    s = open(os.path.join(ROOT, 'js', 'assets.js'), encoding='utf-8').read()
    body = re.search(r'const ASSET_MUS=\{(.*?)\};', s, re.S).group(1)
    return dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', body))


def decode(path, sr):
    """the track as heard in the browser: decoded by ffmpeg (which honours the file's own start
    padding, as browsers do), mono"""
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    raw = subprocess.run([ff, '-v', 'quiet', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def features(y):
    ch = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=HOP)
    mf = librosa.feature.mfcc(y=y, sr=SR, hop_length=HOP, n_mfcc=13)[1:]
    F = np.vstack([ch * 2.0, (mf - mf.mean(1, keepdims=True)) / (mf.std(1, keepdims=True) + 1e-6) * 0.5])
    F = F - F.mean(0, keepdims=True)
    return F / (np.linalg.norm(F, axis=0, keepdims=True) + 1e-9)


def loud_until(y):
    """where the music last plays at full strength (before a fade-out or a ringing tail), seconds"""
    rms = librosa.feature.rms(y=y, hop_length=HOP)[0]
    ref = np.percentile(rms, 60)
    on = np.nonzero(rms > ref * 0.45)[0]
    return (on[-1] + 1) * HOP / SR if len(on) else len(y) / SR


def find(y):
    F = features(y); N = F.shape[1]; fps = SR / HOP
    w, wa = int(WIN_S * fps), int(AFTER_S * fps)
    lo, last = int(MIN_LOOP_S * fps), int(loud_until(y) * fps)
    cands = []                                                     # (score, end frame, lag): the best end for each lag
    for lag in range(lo, N - w):
        s = np.einsum('ij,ij->j', F[:, lag:], F[:, :-lag])        # s[t] = how like frame t+lag is to frame t
        c = np.concatenate([[0], np.cumsum(s)])
        for_end = np.arange(w + lag, min(N, last) + 1)              # candidate ends (frames)
        if not len(for_end): continue
        before = (c[for_end - lag] - c[for_end - lag - w]) / w       # the w frames before the end vs before the start
        aft_n = np.minimum(wa, N - for_end)
        after = np.where(aft_n >= wa // 2, (c[np.minimum(for_end - lag + aft_n, len(c) - 1)] - c[for_end - lag]) / np.maximum(aft_n, 1), before)
        score = 0.75 * before + 0.25 * after
        score = score + 0.02 * (for_end / N) + 0.02 * (lag / N)      # (later and longer, all else alike)
        i = int(np.argmax(score))
        cands.append((float(score[i]), int(for_end[i]), lag))
    cands.sort(reverse=True); picked = []
    for c in cands:                                                # the best few that aren't the same loop again
        if all(abs(c[2] - q[2]) > 3 * fps or abs(c[1] - q[1]) > 3 * fps for q in picked): picked.append(c)
        if len(picked) >= ALTS + 1: break
    return [(sc, e / fps, (e - lag) / fps) for sc, e, lag in picked]


def whole(y):
    """the loop that keeps the most of the song: from its end (the last END_SPAN s before any fade-out)
    back to just after its intro (START_SPAN of its length at most), where the few seconds either side
    sound most alike (score: before and after both). Gives (score, end, start) for the best few."""
    F = features(y); N = F.shape[1]; fps = SR / HOP
    w = int(4.0 * fps)
    ehi = int(loud_until(y) * fps); elo = max(ehi - int(END_SPAN * fps), 1)
    slo, shi = int(START_MIN_S * fps), int(START_SPAN * N)
    cands = []
    for lag in range(max(1, elo - shi), ehi - slo + 1):
        sv = np.einsum('ij,ij->j', F[:, lag:], F[:, :-lag]); c = np.concatenate([[0], np.cumsum(sv)])
        E = np.arange(max(elo, lag + slo), min(ehi, lag + shi) + 1)
        if not len(E): continue
        S = E - lag
        wb = np.minimum(w, S); wa = np.minimum(w, N - E)
        before = (c[S] - c[S - wb]) / np.maximum(wb, 1)
        after = np.where(wa > fps, (c[np.minimum(S + wa, len(c) - 1)] - c[S]) / np.maximum(wa, 1), before)
        score = 0.5 * before + 0.5 * after + 0.06 * (E - elo) / max(1, ehi - elo) - 0.06 * S / max(1, shi)
        i = int(np.argmax(score)); cands.append((float(score[i]), int(E[i]), int(S[i])))
    cands.sort(reverse=True); picked = []
    for c in cands:
        if all(abs(c[1] - q[1]) > 2 * fps or abs(c[2] - q[2]) > 2 * fps for q in picked): picked.append(c)
        if len(picked) >= ALTS + 1: break
    return [(sc, e / fps, st / fps) for sc, e, st in picked]


FINE = 128                 # onset frames for lining up the beat (~6 ms)


def refine(on, start, end):
    """nudge the start (+-120 ms) so the beats around it (3 s either side, as far as the track allows)
    line up with those around the end (on: the track's onset strength at FINE hops); gives the start
    and how well they line up"""
    fps = SR / FINE; d = int(0.12 * fps)
    e, s0 = int(end * fps), int(start * fps)
    nb = min(int(3 * fps), e, max(0, s0 - d)); na = min(int(3 * fps), len(on) - e, len(on) - s0 - d)
    if nb + na < fps: return start, 0.0
    ref = on[e - nb:e + na]; ref = ref - ref.mean()
    best, bd = -2, 0
    for k in range(-d, d + 1):
        a = s0 + k; seg = on[a - nb:a + na]
        if len(seg) != len(ref): continue
        seg = seg - seg.mean()
        cc = float(np.dot(ref, seg) / (np.linalg.norm(ref) * np.linalg.norm(seg) + 1e-9))
        if cc > best: best, bd = cc, k
    return (s0 + bd) / fps, best


def load_old():
    if not os.path.exists(DATA): return {}
    m = re.search(r'const MUSIC_LOOPS=(\{.*\});', open(DATA, encoding='utf-8').read(), re.S)
    return json.loads(m.group(1)) if m else {}


def main():
    want = set(sys.argv[1:])
    old, out = load_old(), {}
    for key, rel in tracks().items():
        if key in NO_LOOP: continue
        if not want and old.get(key, {}).get('hand'): out[key] = old[key]; print('  %-22s kept (set by hand)' % key); continue
        if want and key not in want:
            if key in old: out[key] = old[key]
            continue
        path = os.path.join(ROOT, rel)
        y = decode(path, SR); dur = round(len(y) / SR, 2)
        on = librosa.onset.onset_strength(y=y, sr=SR, hop_length=FINE)
        def opt(sc, end, start, kind):
            start, beat = refine(on, start, end)
            return {'start': round(start, 3), 'end': round(end, 3), 'score': round(sc, 3), 'beat': round(beat, 3),
                    'xf': XF_CUT if sc >= SEAMLESS else XF_BLEND, 'kind': kind}
        W = [opt(*c, 'whole') for c in whole(y)]                       # keeping the whole song but its intro
        P = [opt(*c, 'repeat') for c in find(y) if c[0] >= GOOD and c[2] >= MIN_START_S]   # a stretch that truly repeats
        if not W:
            out[key] = {'none': True, 'dur': dur, 'alts': P}; print('  %-22s nothing found' % key); continue
        top = W[0]
        out[key] = dict(top, dur=dur, alts=W[1:] + P)
        print('  %-22s %6.2f -> %6.2f  match %.2f beat %.2f xf %.2f  (of %.1f s; %d repeats found)' % (
            key, top['end'], top['start'], top['score'], top['beat'], top['xf'], dur, len(P)))
    with open(DATA, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* made by tools/find_loops.py (and the loop tester, tools/loop-test.html): where each track loops\n'
                '   back to (start) from (end), in seconds, so its intro plays only once (03-audio.js) */\n')
        f.write('const MUSIC_LOOPS=' + json.dumps(out, separators=(',', ':')) + ';\n')
    print('%d loops -> %s' % (len(out), os.path.relpath(DATA, ROOT)))


if __name__ == '__main__':
    main()
