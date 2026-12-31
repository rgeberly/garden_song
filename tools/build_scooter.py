"""Scooter's songs (js/80-village-life.js's SCOOTER_SONGS), and the spring garden's theme: from the art folder's music/ to assets/audio/.

python tools/build_scooter.py [words in the names]      (all of them: about 20 s)
Each song is turned up or down as a whole to one loudness (LUFS), nothing squeezed: the recordings' own quiet and loud stay as they were made. A song's silence at
its start and end is cut. The songs are real ones by a friend of the user's, used with his permission."""
import sys, os, re, subprocess, numpy as np, soundfile as sf, imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); ART = 'C:/kaitlyns-garden-song-art/music/'; OUT = 'assets/audio/'
SONGS = {'Scooter Dreaming Awake': 'scooter_dreaming_awake', 'Scooter I Need My Heart': 'scooter_i_need_my_heart',
         'Scooter Leave Like The Money': 'scooter_leave_like_the_money', 'Scooter The Fall of the Cabal': 'scooter_the_fall_of_the_cabal'}      # (left out: "Bent Knees", six minutes; "Alone and Forsaken", till the user knows whether it's a cover)
def loud(f):
    t = subprocess.run([FF, '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, errors='replace').stderr; t = t[t.rindex('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', t)[1]), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', t)[1])
def ends(f, quiet=-52):
    x, r = sf.read(f); x = np.abs(x).max(1); n = r // 20; e = 20 * np.log10(x[:len(x) // n * n].reshape(-1, n).max(1) + 1e-7); on = np.where(e > quiet)[0]; return max(0, on[0] / 20 - .25), min(len(x) / r, on[-1] / 20 + .6)
def make(src, dst, want, rate, cut):
    f = ART + src + '.wav'; i, pk = loud(f); g = min(want - i, -1 - pk); a, z = ends(f) if cut else (0, None)
    af = 'volume=%.2fdB' % g + (',afade=t=in:d=0.03,afade=t=out:st=%.2f:d=0.5' % (z - a - .5) if cut else '')
    subprocess.run([FF, '-y', '-loglevel', 'error'] + (['-ss', '%.3f' % a, '-t', '%.3f' % (z - a)] if cut else []) + ['-i', f, '-vn', '-af', af, '-ar', '48000', '-c:a', 'aac', '-b:a', rate, '-movflags', '+faststart', OUT + dst + '.m4a'], check=True)
    print(dst, 'was %.1f LUFS, %+.1f dB' % (i, g), '%.1f to %s s' % (a, z and round(z, 1)), '%.1f MB' % (os.path.getsize(OUT + dst + '.m4a') / 1e6), 'now', loud(OUT + dst + '.m4a'))
if __name__ == '__main__':
    q = [w.lower() for w in sys.argv[1:]]
    for s, d in SONGS.items():
        if not q or any(w in s.lower() for w in q): make(s, d, -16, '128k', True)
    if not q or any(w in 'music_spring_garden2' for w in q): make('music_spring_garden2', 'music_spring_garden', -13.9, '160k', False)
