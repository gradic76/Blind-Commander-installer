# Refreshes ulaz\ (the packages the installer carries) from the two source projects and
# writes ulaz\verzije.txt (git commit, dirty flag, SHA-256 of every file).
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\build.ps1 [-SkipNvdaBuild]
#
# ulaz\ is committed, so the installer can be built without the source projects.
# Keep this file ASCII (PowerShell 5.1 reads it as ANSI).
param(
    [string]$JawsProject = 'D:\Claude\Total Commander Jaws skripta',
    [string]$NvdaProject = 'D:\Claude\Total Commander NVDA dodatak',
    # Use the package already in the NVDA project's dist instead of building it again
    [switch]$SkipNvdaBuild
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$ulaz = Join-Path $root 'ulaz'
$jawsOut = Join-Path $ulaz 'jaws'
$nvdaOut = Join-Path $ulaz 'nvda'

# --- Sources ---------------------------------------------------------------------------
$jawsSrc = Join-Path $JawsProject 'src'
if (-not (Test-Path -LiteralPath $jawsSrc)) { throw "JAWS sources not found: $jawsSrc" }

if (-not $SkipNvdaBuild) {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $NvdaProject 'tools\build.ps1')
    if ($LASTEXITCODE -ne 0) { throw 'NVDA add-on build failed' }
}
$nvdaPackages = @(Get-ChildItem -LiteralPath (Join-Path $NvdaProject 'dist') -Filter '*.nvda-addon' |
    Sort-Object LastWriteTime -Descending)
if ($nvdaPackages.Count -eq 0) { throw 'No .nvda-addon package in the NVDA project dist folder' }
$nvdaPackage = $nvdaPackages[0]

# --- JAWS: what the installer carries --------------------------------------------------
# Whitelist by pattern, so a stray file in src never ships (.jsb is compiled on the user's machine).
$patterns = 'TOTALCMD64.jss', 'TOTALCMD64.jsh', 'TOTALCMD64.jsm', 'TOTALCMD64.jsd',
    'TOTALCMD64_*.jss', 'TOTALCMD64.*.ini', 'TOTALCMD64.*.html',
    'TOTALCMD64.qs', 'TOTALCMD64.qsm', 'TOTALCMD64.jkm', 'TOTALCMD64.jcf'
$files = foreach ($p in $patterns) { Get-ChildItem -LiteralPath $jawsSrc -File -Filter $p }
$files = @($files | Sort-Object Name -Unique)

# Tripwire: the script core and the author's own Croatian and Serbian versions must be there.
# (The wildcard above carries them, this makes the build stop if one is missing.)
$required = 'TOTALCMD64.jss', 'TOTALCMD64.jsh', 'TOTALCMD64.jsm', 'TOTALCMD64.jsd', 'TOTALCMD64.jkm',
    'TOTALCMD64.jcf', 'TOTALCMD64.qs', 'TOTALCMD64.qsm',
    'TOTALCMD64.hr.ini', 'TOTALCMD64.sr.ini', 'TOTALCMD64.en.ini',
    'TOTALCMD64.hr.html', 'TOTALCMD64.en.html'
foreach ($r in $required) {
    if (-not ($files | Where-Object { $_.Name -eq $r })) { throw "Required file is missing from the JAWS sources: $r" }
}

if (Test-Path -LiteralPath $ulaz) { [IO.Directory]::Delete($ulaz, $true) }
[void][IO.Directory]::CreateDirectory($jawsOut)
[void][IO.Directory]::CreateDirectory($nvdaOut)
foreach ($f in $files) { Copy-Item -LiteralPath $f.FullName -Destination $jawsOut }
Copy-Item -LiteralPath $nvdaPackage.FullName -Destination $nvdaOut

# --- Updater (built here, not copied from another project) -------------------------------
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'build-updater.ps1')
if ($LASTEXITCODE -ne 0) { throw 'Updater build failed' }

# --- License page text: both licenses, as the projects ship them ------------------------
$licenceParts = @(
    @{ Title = 'JAWS scripts for Total Commander - MIT License'; Path = (Join-Path $JawsProject 'LICENSE') },
    @{ Title = 'NVDA add-on for Total Commander - GNU General Public License, version 2'; Path = (Join-Path $NvdaProject 'LICENSE.txt') }
)
$licence = New-Object Collections.Generic.List[string]
foreach ($part in $licenceParts) {
    if (-not (Test-Path -LiteralPath $part.Path)) { throw "License file not found: $($part.Path)" }
    if ($licence.Count -gt 0) { $licence.Add(''); $licence.Add('') }
    $licence.Add('==================================================')
    $licence.Add($part.Title)
    $licence.Add('==================================================')
    $licence.Add('')
    foreach ($line in [IO.File]::ReadAllLines($part.Path)) { $licence.Add($line) }
}
# UTF-8 with BOM, so the author's name keeps its letter in Inno's license page
[IO.File]::WriteAllLines((Join-Path $ulaz 'licence.txt'), $licence, (New-Object Text.UTF8Encoding($true)))

# --- Record of what went in ------------------------------------------------------------
function Get-GitState([string]$dir) {
    $head = (& git -C $dir rev-parse --short HEAD) -join ''
    $dirty = if (((& git -C $dir status --porcelain) | Measure-Object).Count -gt 0) { 'yes' } else { 'no' }
    "commit $head, uncommitted changes: $dirty"
}
$log = New-Object Collections.Generic.List[string]
$log.Add("Built: " + (Get-Date -Format 'yyyy-MM-dd HH:mm'))
$log.Add("JAWS scripts: " + (Get-GitState $JawsProject))
$log.Add("NVDA add-on: " + (Get-GitState $NvdaProject))
$log.Add('')
foreach ($f in Get-ChildItem -LiteralPath $ulaz -Recurse -File | Sort-Object FullName) {
    $rel = $f.FullName.Substring($ulaz.Length + 1)
    $hash = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
    $log.Add("$hash  $rel")
}
[IO.File]::WriteAllLines((Join-Path $ulaz 'verzije.txt'), $log)

$langs = @($files | Where-Object { $_.Name -match '^TOTALCMD64\.([a-z]{2})\.ini$' }).Count
"ulaz refreshed: $($files.Count) JAWS files ($langs language files), NVDA package $($nvdaPackage.Name)"
if ($log[1] -match 'changes: yes' -or $log[2] -match 'changes: yes') {
    "WARNING: a source project has uncommitted changes; ulaz does not match a commit."
}
