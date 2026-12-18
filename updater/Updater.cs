// Blind Commander updater. Checks the GitHub releases of the installer repository, asks the
// user once, downloads the installer, verifies its SHA-256 and runs it silently.
// Design and project: Nemoguca vizija; Coding: Claude (Anthropic).
//
// Runs from a scheduled task every hour and once at logon (set up by the installer).
// Settings are in updater.ini beside the exe, texts in updater.<language>.ini (no text in code).
// Options: --dry-run (check and print only), --ask-again (ask even if this version was declined).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Net;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using Microsoft.Win32;

static class Updater
{
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern int MessageBoxW(IntPtr hWnd, string text, string caption, uint type);
    const uint MB_OK = 0, MB_YESNO = 4, MB_ICONINFORMATION = 0x40, MB_ICONQUESTION = 0x20, MB_ICONERROR = 0x10;
    const uint MB_SETFOREGROUND = 0x10000;
    const int IDYES = 6;

    static string dir = AppDomain.CurrentDomain.BaseDirectory;
    // BC_UPDATER_DATA is for tests only, so a test leaves nothing in the user's data
    static string dataDir = Environment.GetEnvironmentVariable("BC_UPDATER_DATA")
        ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Blind Commander");
    static Dictionary<string, string> config, texts;
    static bool dryRun, assumeYes;
    static string installedOverride;

    static int Main(string[] args)
    {
        dryRun = Array.IndexOf(args, "--dry-run") >= 0;
        // Tests only: answer the question with yes, show no message boxes, and take the
        // installed version from the command line instead of the uninstall entry.
        assumeYes = Array.IndexOf(args, "--assume-yes") >= 0;
        int at = Array.IndexOf(args, "--installed");
        if (at >= 0 && at + 1 < args.Length) installedOverride = args[at + 1];
        bool askAgain = Array.IndexOf(args, "--ask-again") >= 0;

        // Work from a copy in the temp folder, because the installer replaces the files in the
        // install folder (this exe too) while the update is running. The original exits at once.
        bool isCopy = Path.GetFileName(dir.TrimEnd('\\')).StartsWith("bc-run-");
        if (!isCopy && !dryRun)
        {
            try { return StartCopy(args); }
            catch (Exception e) { Directory.CreateDirectory(dataDir); Log("Cannot start from a copy: " + e.Message); return 1; }
        }
        if (isCopy) CleanOldCopies();

        bool createdNew;
        using (var mutex = new Mutex(true, "Local\\BlindCommanderUpdater", out createdNew))
        {
            if (!createdNew) return 0;
            try
            {
                Directory.CreateDirectory(dataDir);
                config = ReadIni(Path.Combine(dir, "updater.ini"), "Update");
                texts = LoadTexts();
                return Run(askAgain);
            }
            catch (Exception e)
            {
                Log("Error: " + e.Message);
                return 1;
            }
        }
    }

    static int StartCopy(string[] args)
    {
        string target = Path.Combine(Path.GetTempPath(), "bc-run-" + Guid.NewGuid().ToString("N").Substring(0, 8));
        Directory.CreateDirectory(target);
        foreach (string file in Directory.GetFiles(dir))
            File.Copy(file, Path.Combine(target, Path.GetFileName(file)));
        var quoted = new List<string>();
        foreach (string a in args) quoted.Add("\"" + a + "\"");
        Process.Start(new ProcessStartInfo(Path.Combine(target, Path.GetFileName(Process.GetCurrentProcess().MainModule.FileName)),
            string.Join(" ", quoted.ToArray())) { UseShellExecute = false });
        return 0;
    }

    // Copies of earlier runs are left behind (a program cannot delete itself); remove those older than a day.
    static void CleanOldCopies()
    {
        try
        {
            foreach (string d in Directory.GetDirectories(Path.GetTempPath(), "bc-run-*"))
                if (d != dir.TrimEnd('\\') && Directory.GetCreationTime(d) < DateTime.Now.AddDays(-1))
                    try { Directory.Delete(d, true); } catch { }
        }
        catch { }
    }

    static int Run(bool askAgain)
    {
        string current = InstalledVersion();
        if (current == null) { Log("Not installed (no uninstall entry), nothing to do."); return 0; }

        string api = Get("api", "https://api.github.com/repos/" + Get("repo", "") + "/releases/latest");
        string json = Download(api);
        var release = new JavaScriptSerializer().Deserialize<Dictionary<string, object>>(json);
        string tag = Convert.ToString(release["tag_name"]).TrimStart('v', 'V');
        Version latest, installed;
        if (!Version.TryParse(Normalize(tag), out latest) || !Version.TryParse(Normalize(current), out installed))
        { Log("Cannot compare versions: latest '" + tag + "', installed '" + current + "'."); return 1; }
        if (latest <= installed) { Log("Up to date (" + current + ")."); return 0; }

        string setupName = Get("setup", "BlindCommander-Setup.exe");
        string url = null, hashUrl = null;
        foreach (object a in (System.Collections.IEnumerable)release["assets"])
        {
            var asset = (Dictionary<string, object>)a;
            string name = Convert.ToString(asset["name"]);
            if (name == setupName) url = Convert.ToString(asset["browser_download_url"]);
            if (name == setupName + ".sha256") hashUrl = Convert.ToString(asset["browser_download_url"]);
        }
        if (url == null || hashUrl == null) { Log("Release " + tag + " lacks " + setupName + " or its .sha256; ignored."); return 1; }
        string expected = Regex.Match(Download(hashUrl), "[0-9a-fA-F]{64}").Value.ToUpperInvariant();
        if (expected.Length != 64) { Log("No SHA-256 in " + hashUrl); return 1; }

        Log("New version " + tag + " (installed " + current + ")." + (dryRun ? " Dry run, stopping." : ""));
        if (dryRun) return 0;

        var state = Path.Combine(dataDir, "updater-state.ini");
        string declined = ReadIni(state, "State").ContainsKey("declined") ? ReadIni(state, "State")["declined"] : "";
        if (!askAgain && declined == tag) { Log("Version " + tag + " was declined earlier."); return 0; }

        string question = Format(T("Question"), tag, current);
        if (!assumeYes && MessageBoxW(IntPtr.Zero, question, T("Title"), MB_YESNO | MB_ICONQUESTION | MB_SETFOREGROUND) != IDYES)
        {
            File.WriteAllText(state, "[State]\r\ndeclined=" + tag + "\r\n");
            return 0;
        }

        string temp = Path.Combine(Path.GetTempPath(), "bc-update-" + Guid.NewGuid().ToString("N").Substring(0, 8));
        Directory.CreateDirectory(temp);
        string setup = Path.Combine(temp, setupName);
        try
        {
            using (var client = NewClient()) client.DownloadFile(url, setup);
            string actual = Sha256(setup);
            if (actual != expected)
            {
                Log("Hash mismatch: expected " + expected + ", got " + actual);
                if (!assumeYes) MessageBoxW(IntPtr.Zero, T("ErrHash"), T("Title"), MB_OK | MB_ICONERROR | MB_SETFOREGROUND);
                return 1;
            }
            var p = Process.Start(new ProcessStartInfo(setup, "/VERYSILENT /SUPPRESSMSGBOXES /NORESTART") { UseShellExecute = false });
            p.WaitForExit();
            Log("Installer exit code " + p.ExitCode + ".");
            if (p.ExitCode != 0)
            {
                if (!assumeYes) MessageBoxW(IntPtr.Zero, Format(T("ErrSetup"), p.ExitCode.ToString()), T("Title"), MB_OK | MB_ICONERROR | MB_SETFOREGROUND);
                return 1;
            }
            File.WriteAllText(state, "[State]\r\ndeclined=\r\n");
            if (!assumeYes) MessageBoxW(IntPtr.Zero, Format(T("Done"), tag), T("Title"), MB_OK | MB_ICONINFORMATION | MB_SETFOREGROUND);
            return 0;
        }
        catch (WebException e)
        {
            Log("Download failed: " + e.Message);
            if (!assumeYes) MessageBoxW(IntPtr.Zero, T("ErrDownload"), T("Title"), MB_OK | MB_ICONERROR | MB_SETFOREGROUND);
            return 1;
        }
        finally
        {
            try { Directory.Delete(temp, true); } catch { }
        }
    }

    // The installer's uninstall entry holds the installed version (Inno writes {AppId}_is1).
    static string InstalledVersion()
    {
        if (installedOverride != null) return installedOverride;
        string key = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\{" + Get("appid", "") + "}_is1";
        foreach (RegistryHive hive in new[] { RegistryHive.CurrentUser, RegistryHive.LocalMachine })
            foreach (RegistryView view in new[] { RegistryView.Registry64, RegistryView.Registry32 })
                using (var b = RegistryKey.OpenBaseKey(hive, view))
                using (var k = b.OpenSubKey(key))
                    if (k != null && k.GetValue("DisplayVersion") != null) return Convert.ToString(k.GetValue("DisplayVersion"));
        return null;
    }

    static string Normalize(string v)
    {
        // "1.0.0" -> "1.0.0.0" so both sides compare as four parts
        string[] parts = v.Split('.');
        return parts.Length >= 4 ? v : v + string.Concat(Array.ConvertAll(new string[4 - parts.Length], x => ".0"));
    }

    static WebClient NewClient()
    {
        ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; // TLS 1.2
        var c = new WebClient { Encoding = Encoding.UTF8 };
        c.Headers[HttpRequestHeader.UserAgent] = "BlindCommanderUpdater";
        return c;
    }

    static string Download(string url)
    {
        using (var c = NewClient()) return c.DownloadString(url);
    }

    static string Sha256(string path)
    {
        using (var s = File.OpenRead(path))
        using (var h = SHA256.Create())
            return BitConverter.ToString(h.ComputeHash(s)).Replace("-", "");
    }

    static string Get(string key, string fallback)
    {
        return config != null && config.ContainsKey(key) && config[key].Length > 0 ? config[key] : fallback;
    }

    static string T(string key)
    {
        return texts.ContainsKey(key) ? texts[key].Replace("\\n", "\n") : key;
    }

    static string Format(string text, params string[] values)
    {
        for (int i = 0; i < values.Length; i++) text = text.Replace("%" + (i + 1), values[i]);
        return text;
    }

    // Language by the Windows display language; English when there is no file for it.
    static Dictionary<string, string> LoadTexts()
    {
        string lang = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName;
        string file = Path.Combine(dir, "updater." + lang + ".ini");
        if (!File.Exists(file)) file = Path.Combine(dir, "updater.en.ini");
        return ReadIni(file, "Messages");
    }

    static Dictionary<string, string> ReadIni(string path, string section)
    {
        var result = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        if (!File.Exists(path)) return result;
        bool inSection = false;
        foreach (string raw in File.ReadAllLines(path, Encoding.UTF8))
        {
            string line = raw.Trim();
            if (line.Length == 0 || line[0] == ';' || line[0] == '#') continue;
            if (line[0] == '[') { inSection = string.Equals(line, "[" + section + "]", StringComparison.OrdinalIgnoreCase); continue; }
            int eq = line.IndexOf('=');
            if (inSection && eq > 0) result[line.Substring(0, eq).Trim()] = line.Substring(eq + 1).Trim();
        }
        return result;
    }

    static void Log(string message)
    {
        string path = Path.Combine(dataDir, "updater.log");
        try
        {
            // Keep the log short: start again when it passes 100 KB
            if (File.Exists(path) && new FileInfo(path).Length > 100 * 1024) File.Delete(path);
            File.AppendAllText(path, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + message + "\r\n");
        }
        catch { }
        if (dryRun) Console.WriteLine(message);
    }
}
