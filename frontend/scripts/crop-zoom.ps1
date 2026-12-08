param(
  [Parameter(Mandatory=$true)][string]$Path,
  [Parameter(Mandatory=$true)][int]$X,
  [int]$Y = 0,
  [int]$W = 0,
  [int]$H = 0,
  [Parameter(Mandatory=$true)][string]$Out,
  [int]$Scale = 3
)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Path))
if ($W -le 0) { $W = $src.Width }
if ($H -le 0) { $H = $src.Height }
$rect = New-Object System.Drawing.Rectangle($X, $Y, $W, $H)
$crop = $src.Clone($rect, $src.PixelFormat)
$zoom = New-Object System.Drawing.Bitmap(($W * $Scale), ($H * $Scale))
$g = [System.Drawing.Graphics]::FromImage($zoom)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$g.DrawImage($crop, 0, 0, ($W * $Scale), ($H * $Scale))
$zoom.Save((Join-Path (Get-Location) $Out), [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $zoom.Dispose(); $crop.Dispose(); $src.Dispose()
Write-Output "$Out written (${W}x${H} x$Scale)"
