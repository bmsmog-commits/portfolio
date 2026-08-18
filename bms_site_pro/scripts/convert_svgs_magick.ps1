# Convert SVG files to PNG using ImageMagick (magick) or Inkscape as fallback
# Run locally in PowerShell:
#   cd bms_site_pro\scripts
#   .\convert_svgs_magick.ps1 -Source "..\assets" -Width 1200 -Height 630
param(
  [string]$Source = "..\assets",
  [int]$Width = 1200,
  [int]$Height = 630,
  [switch]$Recursive
)
$srcPath = Resolve-Path $Source
Write-Host "Scanning:" $srcPath
$pattern = "*.svg"
$files = Get-ChildItem -Path $srcPath -Filter $pattern -File -Recurse:($Recursive.IsPresent)
if($files.Count -eq 0){ Write-Host "No SVG files found."; exit 0 }
foreach($f in $files){
  $rel = $f.FullName.Substring($srcPath.Path.Length).TrimStart('\')
  $out = Join-Path $srcPath ( [IO.Path]::ChangeExtension($rel, '.png') )
  $outDir = Split-Path $out -Parent
  if(!(Test-Path $outDir)){ New-Item -ItemType Directory -Path $outDir | Out-Null }
  Write-Host "Converting $($f.FullName) -> $out"
  # Try ImageMagick first
  if(Get-Command magick -ErrorAction SilentlyContinue){
    & magick convert `"$($f.FullName)`" -background none -resize ${Width}x${Height} `"$out`"
  }
  elseif(Get-Command convert -ErrorAction SilentlyContinue){
    & convert `"$($f.FullName)`" -background none -resize ${Width}x${Height} `"$out`"
  }
  else{
    # Try Inkscape CLI (newer versions use 'inkscape --export-filename')
    if(Get-Command inkscape -ErrorAction SilentlyContinue){
      & inkscape `"$($f.FullName)`" --export-filename=`"$out`" --export-width=$Width --export-height=$Height
    }
    else{
      Write-Host "No conversion binary found (magick/convert/inkscape). Install ImageMagick or Inkscape and re-run." -ForegroundColor Yellow
      break
    }
  }
}
Write-Host "Done."
