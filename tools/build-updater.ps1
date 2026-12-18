# Builds the updater: updater\Updater.cs -> ulaz\updater\BlindCommanderUpdater.exe plus its ini files.
# Uses the C# compiler that ships with Windows (.NET Framework 4.x), no packages.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\build-updater.ps1
# Keep this file ASCII (PowerShell 5.1 reads it as ANSI).
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$src = Join-Path $root 'updater'
$out = Join-Path $root 'ulaz\updater'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path -LiteralPath $csc)) { throw "csc.exe not found: $csc" }
[void][IO.Directory]::CreateDirectory($out)
# winexe: no console window when the scheduled task runs it
& $csc /nologo /target:winexe /optimize+ /platform:x64 "/out:$(Join-Path $out 'BlindCommanderUpdater.exe')" `
    /r:System.Web.Extensions.dll (Join-Path $src 'Updater.cs')
if ($LASTEXITCODE -ne 0) { throw "csc failed, exit code $LASTEXITCODE" }
Copy-Item -LiteralPath (Join-Path $src 'updater.ini') -Destination $out -Force
Get-ChildItem -LiteralPath $src -Filter 'updater.*.ini' | Copy-Item -Destination $out -Force
"Built " + (Get-Item (Join-Path $out 'BlindCommanderUpdater.exe')).Length + " bytes"
