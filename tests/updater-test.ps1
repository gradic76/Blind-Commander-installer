# Mechanical test of the updater against a local fake of the GitHub "latest release" call.
# Nothing is installed: the "installer" is a stub that only writes a marker file. No registry,
# no scheduled task, no user data (BC_UPDATER_DATA points at a temp folder).
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File tests\updater-test.ps1
# Keep this file ASCII (PowerShell 5.1 reads it as ANSI).
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
& (Join-Path $root 'tools\build-updater.ps1') | Out-Null

$work = Join-Path $env:TEMP ('updater-test-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
$app = Join-Path $work 'bc-run-test'; $data = Join-Path $work 'data'; $www = Join-Path $work 'www'
foreach ($d in $app, $data, $www) { [void][IO.Directory]::CreateDirectory($d) }
Copy-Item (Join-Path $root 'ulaz\updater\*') $app

# The stub installer: records its arguments and exits with 0 (or the code in the file "code")
$stubSrc = Join-Path $work 'stub.cs'
[IO.File]::WriteAllText($stubSrc, 'static class S { static int Main(string[] a) { System.IO.File.WriteAllText(System.IO.Path.Combine(System.IO.Path.GetDirectoryName(System.Reflection.Assembly.GetExecutingAssembly().Location), "ran.txt"), string.Join(" ", a)); return 0; } }')
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $csc /nologo /target:exe "/out:$www\BlindCommander-Setup.exe" $stubSrc | Out-Null
$goodHash = (Get-FileHash "$www\BlindCommander-Setup.exe" -Algorithm SHA256).Hash

$port = 18765
$listener = New-Object Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
$script:hashToServe = $goodHash
$script:tag = 'v1.2.0'
$serve = [powershell]::Create()
[void]$serve.AddScript({
    param($listener, $www, $port, $state)
    while ($listener.IsListening) {
        try { $ctx = $listener.GetContext() } catch { break }
        $path = $ctx.Request.Url.AbsolutePath
        if ($path -eq '/latest') {
            $json = '{"tag_name":"' + $state.tag + '","assets":[{"name":"BlindCommander-Setup.exe","browser_download_url":"http://localhost:' + $port + '/setup"},{"name":"BlindCommander-Setup.exe.sha256","browser_download_url":"http://localhost:' + $port + '/hash"}]}'
            $bytes = [Text.Encoding]::UTF8.GetBytes($json)
        } elseif ($path -eq '/hash') { $bytes = [Text.Encoding]::UTF8.GetBytes($state.hash + '  BlindCommander-Setup.exe') }
        elseif ($path -eq '/setup') { $bytes = [IO.File]::ReadAllBytes((Join-Path $www 'BlindCommander-Setup.exe')) }
        else { $ctx.Response.StatusCode = 404; $bytes = @() }
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        $ctx.Response.Close()
    }
}).AddArgument($listener).AddArgument($www).AddArgument($port)
$state = [hashtable]::Synchronized(@{ tag = 'v1.2.0'; hash = $goodHash })
[void]$serve.AddArgument($state)
$handle = $serve.BeginInvoke()

# updater.ini for the test: api points at the fake
$ini = Get-Content (Join-Path $app 'updater.ini') | ForEach-Object { if ($_ -match '^api=') { "api=http://localhost:$port/latest" } else { $_ } }
[IO.File]::WriteAllLines((Join-Path $app 'updater.ini'), $ini)

function Run-Updater([string]$installed, [string]$extra = '') {
    $env:BC_UPDATER_DATA = $data
    Remove-Item (Join-Path $data 'updater.log') -ErrorAction SilentlyContinue
    $args2 = @('--installed', $installed, '--assume-yes') + @($extra | Where-Object { $_ })
    $p = Start-Process (Join-Path $app 'BlindCommanderUpdater.exe') -ArgumentList $args2 -PassThru -Wait
    $log = if (Test-Path (Join-Path $data 'updater.log')) { (Get-Content (Join-Path $data 'updater.log') -Raw).Trim() } else { '(no log)' }
    "exit $($p.ExitCode): $log"
}
$ran = Join-Path $work 'ran.txt'
$results = New-Object Collections.Generic.List[string]
try {
    # The stub runs from a temp folder; ran.txt lands beside it, which the updater deletes. Watch the process instead.
    $results.Add('1 up to date (expect no download):      ' + (Run-Updater '1.2.0'))
    $results.Add('2 newer, correct hash (expect run):     ' + (Run-Updater '1.0.0'))
    $state.hash = ('0' * 64)
    $results.Add('3 newer, wrong hash (expect refusal):   ' + (Run-Updater '1.0.0'))
    $state.hash = $goodHash
    $results.Add('4 dry run (expect only "New version"):  ' + (Run-Updater '1.0.0' '--dry-run'))
    # 5: started from an install-like folder, so it must relaunch from a temp copy and exit at once
    $inst = Join-Path $work 'install'
    Copy-Item $app $inst -Recurse
    $env:BC_UPDATER_DATA = $data
    Remove-Item (Join-Path $data 'updater.log') -ErrorAction SilentlyContinue
    $first = Start-Process (Join-Path $inst 'BlindCommanderUpdater.exe') -ArgumentList '--installed', '1.0.0', '--assume-yes' -PassThru
    $first.WaitForExit()
    $parentExit = $first.ExitCode
    $logFile = Join-Path $data 'updater.log'
    for ($i = 0; $i -lt 30; $i++) { if ((Test-Path $logFile) -and ((Get-Content $logFile -Raw) -match 'Installer exit code')) { break }; Start-Sleep -Milliseconds 500 }
    $log5 = if (Test-Path $logFile) { (Get-Content $logFile -Raw).Trim() } else { '(no log)' }
    $results.Add("5 from install folder (parent exit $parentExit, expect 0 and a run): $log5")
} finally {
    $listener.Stop(); $serve.Dispose()
    Remove-Item -LiteralPath $work -Recurse -Force -Confirm:$false
    Remove-Item Env:\BC_UPDATER_DATA -ErrorAction SilentlyContinue
}
$results
