# Prepares a release: refreshes ulaz\ (building the NVDA add-on and the updater), compiles the
# installer, checks it in Windows Sandbox, writes its SHA-256 and release notes and prints the
# command that publishes it. It does NOT publish: that is the author's decision.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\release.ps1 [-SkipSandbox] [-AllowDirty]
#
# The Sandbox window appears on screen for about a minute.
# Keep this file ASCII (PowerShell 5.1 reads it as ANSI).
param(
    [switch]$SkipSandbox,
    # Continue although a source project has uncommitted changes (ulaz then matches no commit)
    [switch]$AllowDirty
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$iss = Join-Path $root 'installer\BlindCommander.iss'
$iscc = 'C:\Program Files (x86)\Inno Setup 6\ISCC.exe'
$sandboxTool = 'D:\Claude\Skladiste\alati\sandbox\proba.ps1'
$projects = 'D:\Claude\Total Commander Jaws skripta', 'D:\Claude\Total Commander NVDA dodatak'

function Step([string]$text) { Write-Output ''; Write-Output "== $text" }
function Stop-Release([string]$text) { Write-Output "STOPPED: $text"; exit 1 }

# 1. The sources must be committed, so the release can be traced to them
Step 'Source projects'
foreach ($p in $projects) {
    # Untracked files do not matter, changes to tracked files do
    $changes = @(& git -C $p status --porcelain --untracked-files=no)
    if ($changes.Count -gt 0 -and -not $AllowDirty) { Stop-Release "$p has uncommitted changes to tracked files (use -AllowDirty to go on anyway)." }
    "$p : " + (& git -C $p rev-parse --short HEAD) + $(if ($changes.Count -gt 0) { ' (uncommitted changes)' } else { '' })
}

# 2. Packages
Step 'Packages (ulaz)'
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'build.ps1')
if ($LASTEXITCODE -ne 0) { Stop-Release 'build.ps1 failed.' }

# 3. Version from the script, and the installer
$version = ([regex]::Match((Get-Content -LiteralPath $iss -Encoding UTF8 -Raw), '#define AppVersion\s+"([^"]+)"')).Groups[1].Value
if (-not $version) { Stop-Release 'AppVersion not found in the .iss file.' }
Step "Installer $version"
$output = & $iscc $iss 2>&1
if ($LASTEXITCODE -ne 0) { $output | Select-Object -Last 15; Stop-Release 'ISCC failed.' }
$setup = Join-Path $root 'installer\izlaz\BlindCommander-Setup.exe'
"Built $setup (" + [int]((Get-Item $setup).Length / 1KB) + ' KB)'

# 4. Sandbox check: install must succeed and leave the uninstall entry with this version
if (-not $SkipSandbox) {
    Step 'Sandbox check'
    $result = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $sandboxTool -Setup $setup -AppName 'Blind Commander' -SetupArgs '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART' 2>&1 | Out-String
    $okExit = $result -match 'setup exit: 0'
    $okEntry = $result -match ('uninstall entry: Blind Commander / ' + [regex]::Escape($version))
    "setup exit 0: $okExit; uninstall entry with version ${version}: $okEntry"
    # The tool ends with an error when the program has no window; that is expected for this installer.
    if (-not ($okExit -and $okEntry)) { $result; Stop-Release 'Sandbox check failed.' }
}

# 5. Release folder: installer, checksum, notes
Step 'Release folder'
$rel = Join-Path $root "izlaz\izdanje-$version"
if (Test-Path -LiteralPath $rel) { [IO.Directory]::Delete($rel, $true) }
[void][IO.Directory]::CreateDirectory($rel)
Copy-Item -LiteralPath $setup -Destination $rel
$hash = (Get-FileHash -LiteralPath $setup -Algorithm SHA256).Hash
[IO.File]::WriteAllText((Join-Path $rel 'BlindCommander-Setup.exe.sha256'), "$hash  BlindCommander-Setup.exe`r`n")
$notes = Join-Path $rel 'notes.md'
# The Croatian and English sections are what the web page reads; each needs at least one bullet.
[IO.File]::WriteAllText($notes, "## Hrvatski`r`n- TODO`r`n`r`n## English`r`n- TODO`r`n")
"SHA-256: $hash"
"Folder:  $rel"

Step 'To publish (author only)'
"1. Replace TODO in $notes with the bullets, in Croatian and English."
"2. gh release create v$version --repo gradic76/Blind-Commander-installer --title `"Blind Commander $version`" --notes-file `"$notes`" `"$rel\BlindCommander-Setup.exe`" `"$rel\BlindCommander-Setup.exe.sha256`""
