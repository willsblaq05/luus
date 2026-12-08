param(
  [string]$SiteDir = "public\images",
  [string]$FrameDir = "_frames",
  [int]$Top = 6,
  [string]$Only = "",
  [string]$Pattern = "rf-*.jpg"
)
$DefaultTargets = @('jahi-2-1.jpg','project-cf-1.jpg','project-heavens-1.jpg','project-mh-1.jpg','project-nynne-1.jpg','project-nynne-2.jpg','project-pt-1.jpg','service-office.jpg','service-residential.jpg','nynee-ext-1.jpg','project-heavens-2.jpg')
if ($Only) { $Targets = $Only.Split(',') } else { $Targets = $DefaultTargets }
Add-Type -AssemblyName System.Drawing

function Get-Features([string]$path) {
  $img = [System.Drawing.Image]::FromFile($path)
  $bmp = New-Object System.Drawing.Bitmap(32, 56)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, 32, 56)
  $g.Dispose(); $img.Dispose()
  $bytes = New-Object 'byte[]' (32 * 56 * 3)
  $i = 0
  for ($y = 0; $y -lt 56; $y++) {
    for ($x = 0; $x -lt 32; $x++) {
      $c = $bmp.GetPixel($x, $y)
      $bytes[$i++] = $c.R; $bytes[$i++] = $c.G; $bytes[$i++] = $c.B
    }
  }
  $bmp.Dispose()
  return ,$bytes
}

function Get-Distance($a, $b) {
  $sum = 0
  for ($i = 0; $i -lt $a.Length; $i++) { $sum += [math]::Abs($a[$i] - $b[$i]) }
  return [math]::Round($sum / $a.Length, 1)
}

$frames = @{}
Get-ChildItem "$FrameDir\$Pattern" | ForEach-Object { $frames[$_.Name] = Get-Features $_.FullName }

foreach ($name in $Targets) {
  $path = Join-Path $SiteDir $name
  if (-not (Test-Path $path)) { Write-Output "$name  MISSING"; continue }
  $tf = Get-Features $path
  $scores = foreach ($k in $frames.Keys) {
    [pscustomobject]@{ Frame = $k; Dist = (Get-Distance $tf $frames[$k]) }
  }
  $best = $scores | Sort-Object Dist | Select-Object -First $Top
  $line = '{0,-26}' -f $name
  foreach ($o in $best) { $line += '  {0} ({1})' -f $o.Frame, $o.Dist }
  Write-Output $line
}
