"""The desktop player (Dec 28, 2026, the user's): Sunshine Song in a window of its own, full screen, with no bars at all.
Double-click the "Sunshine Song" shortcut (python tools/make_shortcut.py puts one on the desktop). It starts a server of its own (serve.py
on port 8010, so it needs nothing else open, Claude least of all), opens
the game in Edge's app mode with a browser profile kept just for it, on the faster graphics chip, and stops the server again when the window's
closed. F11 leaves full screen and comes back; Alt+F4 quits.
The saves are on the disk (saves/ in the art folder: js/04-state.js), so the same games are there however it's opened.
PORT and PLAY_PAGE (what's after the address) are for trying things out."""
import os, sys, subprocess, time, urllib.request, ctypes
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = int(os.environ.get('PORT') or 8010); URL = 'http://localhost:%d/' % PORT
PROFILE = os.path.abspath(os.path.join(HERE, '..', 'kaitlyns-garden-song-art', 'player' if PORT == 8010 else 'player %d' % PORT))
def up():
    try: return urllib.request.urlopen('http://127.0.0.1:%d/manifest.json' % PORT, timeout=1).status == 200
    except OSError: return False
def browser():
    for r in ('ProgramFiles(x86)', 'ProgramFiles', 'LocalAppData'):
        for p in (r'Microsoft\Edge\Application\msedge.exe', r'Google\Chrome\Application\chrome.exe'):
            f = os.path.join(os.environ.get(r, ''), p)
            if os.path.exists(f): return f
def sorry(t): ctypes.windll.user32.MessageBoxW(0, t, 'Sunshine Song', 0x30); sys.exit(1)
# one at a time: clicked again while it's open, it brings that window forward; if there's no window yet it's still opening
K = ctypes.WinDLL('kernel32', use_last_error=True); mine = K.CreateMutexW(None, False, 'SunshineSongPlayer%d' % PORT); again = ctypes.get_last_error() == 183
if again:
    w = ctypes.windll.user32.FindWindowW(None, 'Sunshine Song')
    if w: ctypes.windll.user32.ShowWindow(w, 9) if ctypes.windll.user32.IsIconic(w) else None; ctypes.windll.user32.SetForegroundWindow(w)
    sys.exit()
server = None
if not up():
    exe = os.path.join(os.path.dirname(sys.executable), 'python.exe'); server = subprocess.Popen([exe, 'serve.py', '--no-browser'], cwd=HERE, env={**os.environ, 'PORT': str(PORT)}, creationflags=subprocess.CREATE_NO_WINDOW, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(40):
        if up(): break
        if server.poll() is not None: sorry("The game's server didn't start.")
        time.sleep(.25)
    else: server.terminate(); sorry("The game's server didn't start.")
b = browser()
if not b: sorry('This needs Microsoft Edge or Google Chrome.')
try:
    subprocess.run([b, '--app=' + URL + os.environ.get('PLAY_PAGE', '?player'), '--start-fullscreen', '--user-data-dir=' + PROFILE, '--disable-background-mode', '--no-first-run', '--no-default-browser-check', '--hide-crash-restore-bubble',
                    '--force_high_performance_gpu', '--autoplay-policy=no-user-gesture-required', '--disable-pinch', '--overscroll-history-navigation=0', '--disable-features=Translate,msEdgeSidebarV2,msHubApps'])
finally:
    if server: server.terminate()
