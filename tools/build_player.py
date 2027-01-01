"""Sunshine Song for Windows, the download for friends (Dec 31, 2026; tools/player/SunshineSong.cs, whose head says how it works).
  python tools/build_player.py            compiles it, with the compiler Windows comes with, into download/Sunshine Song for Windows.zip (only when the .cs has changed)
  python tools/build_player.py --list     writes files.txt: every file of the game, its size and its git hash, as it will be on the site. DO THIS BEFORE EVERY PUSH, after
                                          everything else is staged (git add), then stage files.txt too: without it nobody's copy knows there's anything new
  python tools/build_player.py --check    says whether files.txt is right for what's staged
--tree DIR: as --list, but of the files as they are in DIR (for trying it out)."""
import hashlib, os, re, subprocess, sys, zipfile
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CSC = r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
NEEDS = 1                   # the oldest player (VERSION in the .cs) that can still run the game: raise both only if everybody has to fetch a new one
PARTS = ['index.html', 'manifest.json', 'sw.js', 'css', 'js', 'assets']
NAME = re.compile(r"^(index\.html|manifest\.json|sw\.js|(css|js|assets)/[A-Za-z0-9 _.,'()&+/-]+)$")          # (as the player's own NAME)
READ = """Sunshine Song for Windows

1. Take "Sunshine Song.exe" out of this zip (drag it anywhere, the desktop will do).
2. Double-click it. It's made by one person and isn't signed, so Windows may say
   "Windows protected your PC": choose More info, then Run anyway.
3. Choose Install. It fetches the game (about %d MB) and opens it, full screen.

F11 leaves full screen and comes back. Alt+F4 quits.
It looks for anything new each time it opens, and plays without the internet too.

Your saved games are in %%LOCALAPPDATA%%\\Sunshine Song\\saves (paste that into
a folder window's address). To remove the game, delete the Sunshine Song folder there
and the shortcut; copy the saves somewhere first if you want to keep them.
"""


def git(*a, inp=None): return subprocess.run(['git', *a], cwd=HERE, capture_output=True, check=True, input=inp).stdout.decode('utf-8')
def version(t): return re.search(r"kgs-v\d+", t).group(0)


def text(tree=None):
    if tree:
        L = []
        for p in PARTS:
            f = os.path.join(tree, p); fs = [f] if os.path.isfile(f) else [os.path.join(d, n) for d, _, ns in os.walk(f) for n in ns]
            for g in fs: b = open(g, 'rb').read(); L.append((os.path.relpath(g, tree).replace('\\', '/'), len(b), hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()))
        v = version(open(os.path.join(tree, 'sw.js'), encoding='utf-8').read())
    else:
        E = [(l.split('\t', 1)[1], l.split()[1]) for l in git('-c', 'core.quotepath=off', 'ls-files', '-s', '--', *PARTS).splitlines()]
        S = git('cat-file', '--batch-check', inp='\n'.join(h for _, h in E).encode()).splitlines(); L = [(p, int(s.split()[2]), h) for (p, h), s in zip(E, S)]; v = version(git('show', ':sw.js'))
    odd = [p for p, _, _ in L if not NAME.match(p) or '..' in p]
    if odd: sys.exit("The player wouldn't take these names: " + ', '.join(odd[:8]))
    return 'sunshine-song %s %d\n' % (v, NEEDS) + ''.join('%s %d %s\n' % (h, n, p) for p, n, h in sorted(L)), sum(n for _, n, _ in L)


def build(out):
    exe = os.path.join(out, 'Sunshine Song.exe')
    r = subprocess.run([CSC, '/nologo', '/target:winexe', '/optimize+', '/warn:3', '/out:' + exe, '/win32icon:' + os.path.join(HERE, 'assets', 'icons', 'sunshine-song.ico'), '/r:System.Web.Extensions.dll', '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll', '/r:Microsoft.CSharp.dll', '/r:System.Core.dll',
                        os.path.join(HERE, 'tools', 'player', 'SunshineSong.cs')], capture_output=True, text=True)
    if r.returncode or r.stdout.strip(): print(r.stdout)
    if r.returncode: sys.exit(1)
    return exe


if __name__ == '__main__':
    a = sys.argv[1:]; F = os.path.join(HERE, 'files.txt')
    if '--tree' in a: t = a[a.index('--tree') + 1]; s, n = text(t); open(os.path.join(t, 'files.txt'), 'w', encoding='utf-8', newline='\n').write(s); print('files.txt for', t, n // 1000000, 'MB')
    elif '--list' in a: s, n = text(); open(F, 'w', encoding='utf-8', newline='\n').write(s); print(s.split('\n')[0], s.count('\n') - 1, 'files', n // 1000000, 'MB')
    elif '--check' in a: ok = os.path.exists(F) and open(F, encoding='utf-8').read() == text()[0]; print('files.txt is right' if ok else 'files.txt is OUT OF DATE: python tools/build_player.py --list'); sys.exit(0 if ok else 1)
    else:
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            exe = build(d); z = os.path.join(HERE, 'download', 'Sunshine Song for Windows.zip'); os.makedirs(os.path.dirname(z), exist_ok=True)
            with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as Z: Z.write(exe, 'Sunshine Song.exe'); Z.writestr('READ ME.txt', (READ % round(text()[1] / 1e6, -1)).replace('\n', '\r\n'))
            print('wrote', os.path.relpath(z, HERE), os.path.getsize(z), 'bytes; the program', os.path.getsize(exe))
