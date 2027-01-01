/* Sunshine Song for Windows: the download for friends (Dec 31, 2026, the user's wish). Built by tools/build_player.py with the C# compiler Windows comes with.
   One small program. The first time, it fetches the whole game from the site (files.txt there: every file, its size and its git hash); each time after, it
   looks whether anything's new there and fetches just that, then opens the game in a window of its own, full screen, like tools/play.pyw does here. With no
   internet it plays what it has.
   Everything's kept in one folder: %LOCALAPPDATA%\Sunshine Song, or beside the program if there's a "game" folder next to it (a whole copy on a USB stick):
     game\      the game        new\  what's being fetched: only once all of it is here and right does it go into game\ ("ready" marks that), so an update that's
     files.txt  what's in it          interrupted never leaves half a game, and carries on where it was the next time
     saves\     the saved games, as serve.py keeps them (js/04-state.js's diskCopy); an update never touches them
     browser\   the window's own browser profile
   For trying it out: SUNSHINE_SITE, SUNSHINE_HOME, SUNSHINE_DESKTOP, SUNSHINE_PAGE (what's after the address), SUNSHINE_YES=1 (starts the first download by itself). */
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly: AssemblyTitle("Sunshine Song")]
[assembly: AssemblyProduct("Sunshine Song")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Player {
  const int VERSION = 1;                      /* (raised in build_player.py's files.txt when everyone needs a newer program than this) */
  static readonly string SITE = (Env("SUNSHINE_SITE") ?? "https://rgeberly.github.io/garden_song/").TrimEnd('/') + "/";
  static string HOME, GAME, FRESH, SAVES, LIST;
  static string Env(string n) { var v = Environment.GetEnvironmentVariable(n); return string.IsNullOrEmpty(v) ? null : v; }

  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindowW(string c, string t);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr w, int n);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr w);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr w);

  static void Say(string t) { MessageBox.Show(t, "Sunshine Song", MessageBoxButtons.OK, MessageBoxIcon.Information); }

  [STAThread] static int Main() {
    SetProcessDPIAware(); Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
    string me = Path.GetDirectoryName(Application.ExecutablePath);
    HOME = Env("SUNSHINE_HOME") ?? (Directory.Exists(Path.Combine(me, "game")) ? me : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Sunshine Song"));
    GAME = Path.Combine(HOME, "game"); FRESH = Path.Combine(HOME, "new"); SAVES = Path.Combine(HOME, "saves"); LIST = Path.Combine(HOME, "files.txt");
    bool first; var one = new Mutex(true, "SunshineSongForFriends" + (HOME.ToLowerInvariant().GetHashCode() & 0xffffff), out first);
    if (!first) {                             /* open already: bring it forward */
      var w = FindWindowW(null, "Sunshine Song"); if (w != IntPtr.Zero) { if (IsIconic(w)) ShowWindow(w, 9); SetForegroundWindow(w); } return 0; }
    try {
      ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12; ServicePointManager.DefaultConnectionLimit = 8; ServicePointManager.Expect100Continue = false;
      if (!Ready()) return 1;
      return Play();
    } catch (Exception e) { Say("Something went wrong:\n\n" + e.Message + "\n\nYour saved games are safe."); return 1; }
    finally { GC.KeepAlive(one); }
  }

  /* ---- the game's files ---- */
  class Item { public string Path, Hash; public long Size; }
  class Files { public string Version = ""; public int Needs = 1; public Dictionary<string, Item> All = new Dictionary<string, Item>(); }
  static readonly Regex NAME = new Regex(@"^(index\.html|manifest\.json|sw\.js|(css|js|assets)/[A-Za-z0-9 _.,'()&+/-]+)$");
  static Files Parse(string t) {
    var F = new Files(); var L = t.Replace("\r", "").Split('\n'); var h = L[0].Split(' ');
    if (h.Length < 3 || h[0] != "sunshine-song") throw new InvalidDataException("That isn't the game's list of files.");
    F.Version = h[1]; F.Needs = int.Parse(h[2], CultureInfo.InvariantCulture);
    foreach (var l in L.Skip(1)) { if (l == "") continue; var p = l.Split(new[] { ' ' }, 3);
      if (p.Length < 3 || !Regex.IsMatch(p[0], "^[0-9a-f]{40}$") || !NAME.IsMatch(p[2]) || p[2].Contains("..")) throw new InvalidDataException("The game's list of files has something odd in it.");
      F.All[p[2]] = new Item { Hash = p[0], Size = long.Parse(p[1], CultureInfo.InvariantCulture), Path = p[2] }; }
    if (!F.All.ContainsKey("index.html")) throw new InvalidDataException("The game's list of files is cut short.");
    return F; }
  static Files Have() { try { return File.Exists(LIST) && File.Exists(Path.Combine(GAME, "index.html")) ? Parse(File.ReadAllText(LIST)) : null; } catch (Exception) { return null; } }
  static string At(string dir, string p) { return Path.Combine(dir, p.Replace('/', '\\')); }
  static string HashOf(string f) {            /* as git does: "blob <size>\0", then the file */
    using (var s = File.OpenRead(f)) using (var h = SHA1.Create()) { var b = Encoding.ASCII.GetBytes("blob " + s.Length + "\0"); h.TransformBlock(b, 0, b.Length, null, 0);
      var q = new byte[1 << 16]; int n; while ((n = s.Read(q, 0, q.Length)) > 0) h.TransformBlock(q, 0, n, null, 0); h.TransformFinalBlock(q, 0, 0);
      return string.Concat(h.Hash.Select(x => x.ToString("x2"))); } }
  static bool Right(string f, Item i) { var n = new FileInfo(f); return n.Exists && n.Length == i.Size && HashOf(f) == i.Hash; }
  static HttpWebRequest Ask(string p, int ms) { var r = (HttpWebRequest)WebRequest.Create(SITE + p); r.Timeout = r.ReadWriteTimeout = ms; r.UserAgent = "SunshineSong/" + VERSION; return r; }

  /* everything that's been fetched goes in at once; what the game no longer has goes */
  static void Settle() {
    string mark = Path.Combine(FRESH, "ready"); if (!File.Exists(mark)) return;
    var F = Parse(File.ReadAllText(mark)); var was = Have();
    foreach (var i in F.All.Values) { var a = At(FRESH, i.Path); if (!File.Exists(a)) continue; var b = At(GAME, i.Path); Directory.CreateDirectory(Path.GetDirectoryName(b));
      for (int k = 0; ; k++) try { if (File.Exists(b)) File.Delete(b); File.Move(a, b); break; } catch (Exception) { if (k > 40) throw; Thread.Sleep(75); } }      /* (a virus check can have one open for a moment) */
    if (was != null) foreach (var p in was.All.Keys) if (!F.All.ContainsKey(p)) try { File.Delete(At(GAME, p)); } catch (IOException) { }
    File.Copy(mark, LIST, true); Directory.Delete(FRESH, true); }

  static bool Ready() {
    Settle(); var have = Have(); Files now = null; string why = null, text = null;
    try { using (var r = Ask("files.txt?t=" + DateTime.UtcNow.Ticks, have == null ? 20000 : 5000).GetResponse()) using (var s = new StreamReader(r.GetResponseStream())) { text = s.ReadToEnd(); now = Parse(text); } }
    catch (Exception e) { why = e.Message; }
    if (now == null) { if (have != null) return true; Say("The first time, the game has to be fetched from the internet, and that didn't work:\n\n" + why + "\n\nCheck the connection, then open it again."); return false; }
    if (now.Needs > VERSION) { if (MessageBox.Show("There's a newer version of this player. Your saved games will still be there.\n\nOpen the page to get it?", "Sunshine Song", MessageBoxButtons.YesNo) == DialogResult.Yes) Process.Start(SITE + "download/");
      if (have != null) return true; return false; }
    var want = new List<Item>();
    foreach (var i in now.All.Values) { Item h; if (have != null && have.All.TryGetValue(i.Path, out h) && h.Hash == i.Hash && File.Exists(At(GAME, i.Path))) continue; want.Add(i); }
    if (want.Count == 0) { if (have == null || have.Version != now.Version || have.All.Count != now.All.Count) { Directory.CreateDirectory(FRESH); File.WriteAllText(Path.Combine(FRESH, "ready"), text); Settle(); } return true; }
    using (var W = new Fetch(want, text, have == null)) { Application.Run(W); return W.Done || have != null; } }

  /* ---- the window while it fetches ---- */
  class Fetch : Form {
    readonly List<Item> L; readonly string text; readonly bool firstTime; readonly Label words; readonly Panel bar; readonly Button go, no; readonly CheckBox icon; readonly System.Windows.Forms.Timer tick;
    long got, all; volatile bool stop; volatile string bad; volatile bool finished; public bool Done; Thread work;
    static readonly Color NIGHT = Color.FromArgb(38, 58, 120), PALE = Color.FromArgb(244, 240, 224), GOLD = Color.FromArgb(255, 224, 138);
    public Fetch(List<Item> l, string t, bool f) {
      L = l; text = t; firstTime = f; all = l.Sum(i => i.Size); Text = "Sunshine Song"; Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
      AutoScaleMode = AutoScaleMode.Dpi; AutoScaleDimensions = new SizeF(96, 96); ClientSize = new Size(460, 214); FormBorderStyle = FormBorderStyle.FixedSingle; MaximizeBox = false; StartPosition = FormStartPosition.CenterScreen; BackColor = NIGHT; ForeColor = PALE; Font = new Font("Segoe UI", 10f);
      Controls.Add(new Label { Text = "Sunshine Song", Font = new Font("Segoe UI", 20f, FontStyle.Bold), ForeColor = GOLD, AutoSize = false, Bounds = new Rectangle(20, 14, 420, 44), TextAlign = ContentAlignment.MiddleCenter });
      words = new Label { AutoSize = false, Bounds = new Rectangle(24, 62, 412, 48), TextAlign = ContentAlignment.MiddleCenter }; Controls.Add(words);
      bar = new Panel { Bounds = new Rectangle(40, 116, 380, 14), BackColor = Color.FromArgb(20, 30, 70), Visible = false }; Controls.Add(bar);
      bar.Paint += (s, e) => { using (var b = new SolidBrush(GOLD)) e.Graphics.FillRectangle(b, 0, 0, (int)(bar.Width * Math.Min(1.0, (double)Interlocked.Read(ref got) / Math.Max(1, all))), bar.Height); };
      icon = new CheckBox { Text = "Put a shortcut on the desktop", Checked = true, AutoSize = true, Location = new Point(124, 118), Visible = f }; Controls.Add(icon);
      go = Knob(f ? "Install" : "", f ? 124 : 0); no = Knob(f ? "Cancel" : "Play without it", f ? 238 : 160); no.Width = f ? 98 : 140; go.Visible = f; go.Click += (s, e) => Begin(); no.Click += (s, e) => Close();
      words.Text = f ? "The first time, the whole game has to be fetched (about " + Mb(all) + " MB). After that it opens right away, and only what's new is fetched." : "";
      tick = new System.Windows.Forms.Timer { Interval = 120 }; tick.Tick += (s, e) => Tick();
      FormClosing += (s, e) => { stop = true; if (work != null) work.Join(3000); };
      Shown += (s, e) => { Activate(); if (!firstTime || Env("SUNSHINE_YES") != null) Begin(); }; }
    Button Knob(string t, int x) { var b = new Button { Text = t, Bounds = new Rectangle(x, 158, 98, 34), FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(70, 98, 178), ForeColor = Color.White }; b.FlatAppearance.BorderColor = PALE; Controls.Add(b); return b; }
    static string Mb(long n) { return n < 950000 ? "1" : Math.Round(n / 1e6).ToString(CultureInfo.InvariantCulture); }
    void Begin() { bad = null; finished = false; stop = false; got = 0; go.Visible = false; icon.Visible = false; bar.Visible = true; if (firstTime) no.Left = (ClientSize.Width - no.Width) / 2; no.Text = firstTime ? "Cancel" : "Play without it"; tick.Start(); work = new Thread(Work) { IsBackground = true }; work.Start(); }
    void Tick() {
      long g = Interlocked.Read(ref got); words.Text = (firstTime ? "Getting the game" : "Bringing the game up to date") + "\n" + Mb(Math.Min(g, all)) + " of " + Mb(all) + " MB"; bar.Invalidate();
      if (bad != null) { tick.Stop(); work.Join(); words.Text = "It stopped: " + bad + "\nWhat's been fetched is kept."; go.Text = "Try again"; go.Left = (ClientSize.Width - go.Width - no.Width - 16) / 2; no.Left = go.Right + 16; go.Visible = true; return; }
      if (finished) { tick.Stop(); if (firstTime && icon.Checked) Shortcut(); Done = true; Close(); } }
    void Work() {
      try {
        Directory.CreateDirectory(FRESH); int next = -1; var T = new List<Thread>();
        for (int n = 0; n < 6; n++) { var t = new Thread(() => { int k; while (!stop && bad == null && (k = Interlocked.Increment(ref next)) < L.Count) One(L[k]); }) { IsBackground = true }; t.Start(); T.Add(t); }
        foreach (var t in T) t.Join(); if (stop || bad != null) return;
        File.WriteAllText(Path.Combine(FRESH, "ready.part"), text); File.Delete(Path.Combine(FRESH, "ready")); File.Move(Path.Combine(FRESH, "ready.part"), Path.Combine(FRESH, "ready")); Settle(); finished = true;
      } catch (Exception e) { bad = e.Message; } }
    void One(Item i) {
      string f = At(FRESH, i.Path), part = f + ".part"; string err = null;
      for (int go = 0; go < 4 && !stop && bad == null; go++) { long mine = 0;
        try {
          if (Right(f, i)) { Interlocked.Add(ref got, i.Size); return; }         /* (from last time) */
          Directory.CreateDirectory(Path.GetDirectoryName(f));
          using (var r = Ask(string.Join("/", i.Path.Split('/').Select(Uri.EscapeDataString)) + "?v=" + i.Hash.Substring(0, 10), 30000).GetResponse()) using (var s = r.GetResponseStream()) using (var o = File.Create(part)) {
            var q = new byte[1 << 16]; int n; while ((n = s.Read(q, 0, q.Length)) > 0) { if (stop) return; o.Write(q, 0, n); mine += n; Interlocked.Add(ref got, n); } }
          if (!Right(part, i)) throw new InvalidDataException("a file didn't come through right. If the game was just updated, try again in a few minutes.");
          File.Delete(f); File.Move(part, f); return;
        } catch (Exception e) { err = e.Message; Interlocked.Add(ref got, -mine); for (int k = 0; k < 10 * (go + 1) && !stop; k++) Thread.Sleep(100); } }
      if (!stop) bad = err; }
    /* the program goes in with the game, so it doesn't matter what becomes of the downloaded one */
    static void Shortcut() { try {
        string exe = Path.Combine(HOME, "Sunshine Song.exe"); if (!string.Equals(exe, Application.ExecutablePath, StringComparison.OrdinalIgnoreCase)) File.Copy(Application.ExecutablePath, exe, true);
        string d = Env("SUNSHINE_DESKTOP") ?? Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory); dynamic sh = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
        foreach (var n in new[] { "Sunshine Song.lnk", "Sunshine Song (download).lnk" }) { string p = Path.Combine(d, n); dynamic l = sh.CreateShortcut(p);
          if (File.Exists(p) && !string.Equals((string)l.TargetPath, exe, StringComparison.OrdinalIgnoreCase)) continue;           /* (somebody else's: leave it) */
          l.TargetPath = exe; l.WorkingDirectory = HOME; l.Save(); return; }
      } catch (Exception) { } }
  }

  /* ---- playing ---- */
  static string Browser() {
    foreach (var n in new[] { "msedge.exe", "chrome.exe" }) { foreach (var root in new[] { Microsoft.Win32.Registry.CurrentUser, Microsoft.Win32.Registry.LocalMachine }) try { using (var k = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + n)) { var v = k == null ? null : k.GetValue(null) as string; if (v != null && File.Exists(v.Trim('"'))) return v.Trim('"'); } } catch (Exception) { }
      foreach (var b in new[] { "ProgramFiles(x86)", "ProgramFiles", "LocalAppData" }) { var f = Path.Combine(Env(b) ?? "", n == "msedge.exe" ? @"Microsoft\Edge\Application\msedge.exe" : @"Google\Chrome\Application\chrome.exe"); if (File.Exists(f)) return f; } }
    return null; }
  static int Play() {
    string b = Browser(); if (b == null) { Say("This needs Microsoft Edge or Google Chrome."); return 1; }
    HttpListener S = null; int port = 8017;
    for (; port < 8037; port++) { S = new HttpListener(); S.Prefixes.Add("http://localhost:" + port + "/"); S.IgnoreWriteExceptions = true; try { S.Start(); break; } catch (HttpListenerException) { S = null; } }
    if (S == null) { Say("The game couldn't start: something else is in its way. Restart the computer, then try again."); return 1; }
    Directory.CreateDirectory(SAVES); int P = port; new Thread(() => { while (S.IsListening) try { var c = S.GetContext(); ThreadPool.QueueUserWorkItem(_ => { try { Serve(c, P); } catch (Exception) { try { c.Response.Abort(); } catch (Exception) { } } }); } catch (Exception) { } }) { IsBackground = true }.Start();
    var a = "--app=http://localhost:" + port + "/" + (Env("SUNSHINE_PAGE") ?? "?player") + " --start-fullscreen --user-data-dir=\"" + Path.Combine(HOME, "browser") + "\" --disable-background-mode --disable-sync --no-first-run --no-default-browser-check --hide-crash-restore-bubble --force_high_performance_gpu --autoplay-policy=no-user-gesture-required --disable-pinch --overscroll-history-navigation=0 --disable-features=Translate,msEdgeSidebarV2,msHubApps";
    using (var p = Process.Start(new ProcessStartInfo(b, a) { UseShellExecute = false })) p.WaitForExit();
    Thread.Sleep(300); S.Close(); return 0; }

  static readonly Dictionary<string, string> KIND = new Dictionary<string, string> { { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".css", "text/css; charset=utf-8" }, { ".json", "application/json" }, { ".webp", "image/webp" }, { ".png", "image/png" }, { ".jpg", "image/jpeg" }, { ".ico", "image/x-icon" }, { ".m4a", "audio/mp4" }, { ".mp3", "audio/mpeg" }, { ".wav", "audio/wav" }, { ".mp4", "video/mp4" }, { ".svg", "image/svg+xml" }, { ".woff2", "font/woff2" } };
  static void End(HttpListenerContext c, int code, string kind, byte[] b) { c.Response.StatusCode = code; if (kind != null) c.Response.ContentType = kind; c.Response.ContentLength64 = b.Length; if (b.Length > 0 && c.Request.HttpMethod != "HEAD") c.Response.OutputStream.Write(b, 0, b.Length); c.Response.Close(); }
  static void Serve(HttpListenerContext c, int port) {
    var q = c.Request; var r = c.Response; r.Headers["Cache-Control"] = "no-store"; string p = Uri.UnescapeDataString(q.Url.AbsolutePath);
    if (p == "/api/save-copy") { Saves(c, port); return; }
    if (q.HttpMethod != "GET" && q.HttpMethod != "HEAD") { End(c, 405, null, new byte[0]); return; }
    if (p == "/") p = "/index.html"; string root = Path.GetFullPath(GAME) + "\\", f = p.IndexOfAny(new[] { ':', '\\', '*', '?', '\0' }) >= 0 ? "" : Path.GetFullPath(Path.Combine(root, p.TrimStart('/').Replace('/', '\\')));
    if (!f.StartsWith(root, StringComparison.OrdinalIgnoreCase) || !File.Exists(f)) { End(c, 404, null, new byte[0]); return; }
    string kind; KIND.TryGetValue(Path.GetExtension(f).ToLowerInvariant(), out kind); r.ContentType = kind ?? "application/octet-stream"; r.Headers["Accept-Ranges"] = "bytes";
    using (var s = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete)) {
      long a = 0, z = s.Length - 1; var m = Regex.Match(q.Headers["Range"] ?? "", @"^bytes=(\d*)-(\d*)");           /* (audio can only start partway when part of a file can be had) */
      if (m.Success && (m.Groups[1].Value != "" || m.Groups[2].Value != "")) {
        if (m.Groups[1].Value != "") { a = long.Parse(m.Groups[1].Value); if (m.Groups[2].Value != "") z = Math.Min(z, long.Parse(m.Groups[2].Value)); } else a = Math.Max(0, s.Length - long.Parse(m.Groups[2].Value));
        if (a >= s.Length || z < a) { r.Headers["Content-Range"] = "bytes */" + s.Length; End(c, 416, null, new byte[0]); return; }
        r.StatusCode = 206; r.Headers["Content-Range"] = "bytes " + a + "-" + z + "/" + s.Length; }
      long left = z - a + 1; r.ContentLength64 = left; if (q.HttpMethod == "HEAD") { r.Close(); return; }
      s.Position = a; var b = new byte[1 << 16]; int n; while (left > 0 && (n = s.Read(b, 0, (int)Math.Min(b.Length, left))) > 0) { r.OutputStream.Write(b, 0, n); left -= n; } }
    r.Close(); }

  /* the saved games: the same as serve.py's save_copy (keep the two in step) */
  static readonly object LOCK = new object(); static readonly Regex KEY = new Regex(@"^kgs7(_[2-6]|_last|_safe[1-6])?$"); static readonly DateTime EPOCH = new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc);
  static void Saves(HttpListenerContext c, int port) {
    var q = c.Request;
    if (q.HttpMethod == "GET") { string k = q.QueryString["k"] ?? "", f = Path.Combine(SAVES, k + ".txt"); var b = new byte[0]; long t = 0; lock (LOCK) if (KEY.IsMatch(k) && File.Exists(f)) { b = File.ReadAllBytes(f); t = (long)(File.GetLastWriteTimeUtc(f) - EPOCH).TotalMilliseconds; }
      c.Response.Headers["X-Saved"] = (b.Length > 0 ? t : 0).ToString(CultureInfo.InvariantCulture); End(c, 200, "text/plain", b); return; }
    if (q.HttpMethod != "POST") { End(c, 405, null, new byte[0]); return; }
    if (q.Headers["Origin"] != null && q.Headers["Origin"] != "http://localhost:" + port) { End(c, 403, null, new byte[0]); return; }             /* (only the game's own page can write) */
    if (q.ContentLength64 > 6000000) { End(c, 413, null, new byte[0]); return; }
    bool ok; try { string body; using (var s = new StreamReader(q.InputStream, Encoding.UTF8)) body = s.ReadToEnd(); var d = new JavaScriptSerializer { MaxJsonLength = 6000000 }.Deserialize<Dictionary<string, object>>(body); object o;
      string k = d.TryGetValue("k", out o) ? o as string : null, v = d.TryGetValue("v", out o) ? o as string : null, win = d.TryGetValue("win", out o) ? Convert.ToString(o) : ""; bool first = d.TryGetValue("first", out o) && o is bool && (bool)o;
      if (k == null || v == null || !KEY.IsMatch(k) || v.Length > 5000000 || !Regex.IsMatch(v, "^[A-Za-z0-9+/=]+$")) { End(c, 400, "application/json", Encoding.ASCII.GetBytes("{\"ok\":false}")); return; }
      lock (LOCK) ok = Keep(k, v, win, first);
    } catch (Exception) { End(c, 500, "application/json", Encoding.ASCII.GetBytes("{\"ok\":false}")); return; }
    End(c, ok ? 200 : 409, "application/json", Encoding.ASCII.GetBytes(ok ? "{\"ok\":true}" : "{\"ok\":false}")); }
  static bool Keep(string k, string v, string win, bool first) {
    Directory.CreateDirectory(SAVES);
    if (k != "kgs7_last") { string w = Path.Combine(SAVES, k + ".win"), was = File.Exists(w) ? File.ReadAllText(w) : ""; if (!first && was != "" && was != win) return false; if (was != win) File.WriteAllText(w, win.Length > 40 ? win.Substring(0, 40) : win); }
    string f = Path.Combine(SAVES, k + ".txt"), d = Path.Combine(SAVES, k);
    if (k != "kgs7_last" && !k.Contains("_safe") && File.Exists(f)) {
      Directory.CreateDirectory(d); var L = Directory.GetFiles(d, "*.txt").OrderBy(x => x, StringComparer.Ordinal).ToList(); var t = File.GetLastWriteTime(f); var last = L.Count > 0 ? File.GetLastWriteTime(L[L.Count - 1]) : DateTime.MinValue;
      if ((t - last).TotalSeconds > 300 || v.Length < new FileInfo(f).Length * .8) { File.Copy(f, Path.Combine(d, t.ToString("yyyy-MM-dd HH.mm.ss", CultureInfo.InvariantCulture) + ".txt"), true); for (int i = 0; i < L.Count - 150; i++) File.Delete(L[i]); } }
    using (var h = new FileStream(f + ".new", FileMode.Create)) { var b = Encoding.ASCII.GetBytes(v); h.Write(b, 0, b.Length); h.Flush(true); }
    for (int i = 0; ; i++) try { if (File.Exists(f)) File.Replace(f + ".new", f, null); else File.Move(f + ".new", f); break; } catch (IOException) { if (i >= 19) throw; Thread.Sleep(50); } catch (UnauthorizedAccessException) { if (i >= 19) throw; Thread.Sleep(50); }
    return true; }
}
