# Download JSZip minified release into scripts/ to avoid CDN dependency
# Usage (PowerShell):
#   cd bms_site_pro\scripts
#   .\fetch_jszip.ps1

$dest = Join-Path (Resolve-Path ..).Path 'scripts\jszip.min.js'
$url = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'
Write-Host "Downloading JSZip from $url to $dest"
try{
    Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing -ErrorAction Stop
    Write-Host "Downloaded jszip.min.js to $dest"
}catch{
    Write-Host "Failed to download jszip.min.js: $_" -ForegroundColor Yellow
    Write-Host "You can manually download from: $url"
}
