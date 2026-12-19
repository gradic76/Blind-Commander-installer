# Makes installer\BlindCommander.ico from the head of the pirate in the web graphic.
# The crop is kept as installer\ikona\glava.png so the icon can be rebuilt without the graphic.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File tools\make-icon.ps1 [-Source <png>]
# Keep this file ASCII (PowerShell 5.1 reads it as ANSI).
param(
    [string]$Source = ''
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$cropFile = Join-Path $root 'installer\ikona\glava.png'
$icoFile = Join-Path $root 'installer\BlindCommander.ico'
[void][IO.Directory]::CreateDirectory((Split-Path $cropFile -Parent))

if ($Source) {
    # The square around the head: left, top and side in pixels of the 1672 x 941 graphic
    $img = [Drawing.Bitmap]::FromFile($Source)
    $rect = New-Object Drawing.Rectangle 555, 0, 240, 240
    $crop = $img.Clone($rect, $img.PixelFormat)
    $crop.Save($cropFile, [Drawing.Imaging.ImageFormat]::Png)
    $crop.Dispose(); $img.Dispose()
}
if (-not (Test-Path -LiteralPath $cropFile)) { throw "No crop yet: run with -Source <graphic>." }

$src = [Drawing.Bitmap]::FromFile($cropFile)
$sizes = 16, 24, 32, 48, 64, 128, 256
$pngs = foreach ($s in $sizes) {
    $bmp = New-Object Drawing.Bitmap $s, $s, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($src, 0, 0, $s, $s)
    $g.Dispose()
    if ($s -ge 64) {
        # 64 px and up as PNG (smaller file; Windows reads PNG in icons)
        $ms = New-Object IO.MemoryStream
        $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png)
        $bmp.Dispose()
        , $ms.ToArray()
    } else {
        # Smaller sizes as classic DIB (32-bit BGRA, bottom-up, plus an empty AND mask): read by everything
        $ms = New-Object IO.MemoryStream
        $bw = New-Object IO.BinaryWriter $ms
        $bw.Write([uint32]40); $bw.Write([int32]$s); $bw.Write([int32]($s * 2))
        $bw.Write([uint16]1); $bw.Write([uint16]32); $bw.Write([uint32]0)
        $bw.Write([uint32]($s * $s * 4)); $bw.Write([int32]0); $bw.Write([int32]0); $bw.Write([uint32]0); $bw.Write([uint32]0)
        for ($y = $s - 1; $y -ge 0; $y--) {
            for ($x = 0; $x -lt $s; $x++) {
                $c = $bmp.GetPixel($x, $y)
                $bw.Write([byte]$c.B); $bw.Write([byte]$c.G); $bw.Write([byte]$c.R); $bw.Write([byte]$c.A)
            }
        }
        $maskRow = [int]([Math]::Ceiling($s / 32.0) * 4)
        $bw.Write((New-Object byte[] ($maskRow * $s)))
        $bw.Flush()
        $bmp.Dispose()
        , $ms.ToArray()
    }
}
$src.Dispose()

# ICO file: header, one directory entry per size, then the PNG images
$out = New-Object IO.MemoryStream
$w = New-Object IO.BinaryWriter $out
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $s = $sizes[$i]
    $w.Write([byte]($(if ($s -ge 64) { 0 } else { $s })))
    $w.Write([byte]($(if ($s -ge 64) { 0 } else { $s })))
    $w.Write([byte]0); $w.Write([byte]0)
    $w.Write([uint16]1); $w.Write([uint16]32)
    $w.Write([uint32]$pngs[$i].Length); $w.Write([uint32]$offset)
    $offset += $pngs[$i].Length
}
foreach ($p in $pngs) { $w.Write($p) }
$w.Flush()
[IO.File]::WriteAllBytes($icoFile, $out.ToArray())
"Built $icoFile (" + [int]((Get-Item $icoFile).Length / 1KB) + " KB, sizes: $($sizes -join ', '))"
