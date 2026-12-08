# Extracts the LUUS logo from _ig-source/profile.jpg into two transparent PNGs:
#   logo-dark.png  — black artwork (for light/solid navbar)
#   logo-light.png — ivory artwork (for transparent navbar over dark headers)
Add-Type -AssemblyName System.Drawing

$src = [System.Drawing.Image]::FromFile((Resolve-Path '_ig-source\profile.jpg'))
$w = $src.Width; $h = $src.Height

# 1. find bounding box of dark artwork
$minX = $w; $maxX = -1; $minY = $h; $maxY = -1
for ($y = 0; $y -lt $h; $y++) {
  for ($x = 0; $x -lt $w; $x++) {
    $c = $src.GetPixel($x, $y)
    $lum = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
    if ($lum -lt 200) {
      if ($x -lt $minX) { $minX = $x }
      if ($x -gt $maxX) { $maxX = $x }
      if ($y -lt $minY) { $minY = $y }
      if ($y -gt $maxY) { $maxY = $y }
    }
  }
}
$pad = 4
$minX = [Math]::Max(0, $minX - $pad); $minY = [Math]::Max(0, $minY - $pad)
$maxX = [Math]::Min($w - 1, $maxX + $pad); $maxY = [Math]::Min($h - 1, $maxY + $pad)
$cw = $maxX - $minX + 1; $ch = $maxY - $minY + 1
Write-Output "bbox: ${cw}x${ch} at ($minX,$minY)"

function New-Logo([string]$hex, [string]$outPath) {
  $bmp = New-Object System.Drawing.Bitmap($cw, $ch, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $r = [Convert]::ToInt32($hex.Substring(0, 2), 16)
  $g = [Convert]::ToInt32($hex.Substring(2, 2), 16)
  $b = [Convert]::ToInt32($hex.Substring(4, 2), 16)
  for ($y = 0; $y -lt $ch; $y++) {
    for ($x = 0; $x -lt $cw; $x++) {
      $c = $src.GetPixel($minX + $x, $minY + $y)
      $lum = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
      # alpha: white -> 0, black -> 255, linear between with soft thresholds
      if ($lum -ge 240) { $a = 0 }
      elseif ($lum -le 40) { $a = 255 }
      else { $a = [int]((240 - $lum) / 200.0 * 255) }
      $bmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($a, $r, $g, $b))
    }
  }
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "saved $outPath (${cw}x${ch})"
}

New-Logo '1A1410' 'public\images\logo-dark.png'
New-Logo 'F7F3EC' 'public\images\logo-light.png'
$src.Dispose()
