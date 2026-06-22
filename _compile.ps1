$ErrorActionPreference = "Stop"
$projectDir = $PWD.Path
$nodeDir = Split-Path -Parent (Get-Command node.exe).Source
$nodeExe = Join-Path $nodeDir "node.exe"

Write-Host "=== Trading Journal SEA Builder ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Generate assets
Write-Host "[1/5] Generating embedded assets..." -ForegroundColor Yellow
node _build.js
Write-Host "  -> assets.js created" -ForegroundColor Green
Write-Host ""

# Step 2: Bundle with esbuild
Write-Host "[2/5] Bundling dependencies..." -ForegroundColor Yellow
npx --yes esbuild server.js --bundle --platform=node --outfile=bundle.js
Write-Host "  -> bundle.js created" -ForegroundColor Green
Write-Host ""

# Step 3: Generate SEA blob
Write-Host "[3/5] Generating SEA blob..." -ForegroundColor Yellow
$blobFile = Join-Path $projectDir "sea-prep.blob"
Remove-Item -LiteralPath $blobFile -ErrorAction SilentlyContinue
node --experimental-sea-config sea-config.json
if (-not (Test-Path -LiteralPath $blobFile)) {
  Write-Host "  ERROR: SEA blob not created!" -ForegroundColor Red
  exit 1
}
Write-Host "  -> sea-prep.blob created" -ForegroundColor Green
Write-Host ""

# Step 4: Copy node.exe and inject blob
Write-Host "[4/5] Creating executable..." -ForegroundColor Yellow
$outExe = Join-Path $projectDir "TradingJournal.exe"
Remove-Item -LiteralPath $outExe -ErrorAction SilentlyContinue
Copy-Item -LiteralPath $nodeExe -Destination $outExe
npx --yes postject $outExe NODE_SEA_BLOB $blobFile --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2
Write-Host "  -> TradingJournal.exe created" -ForegroundColor Green
Write-Host ""

# Step 5: Clean up build artifacts
Write-Host "[5/5] Cleaning up..." -ForegroundColor Yellow
Remove-Item -LiteralPath $blobFile -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath (Join-Path $projectDir "bundle.js") -Force -ErrorAction SilentlyContinue
Write-Host "  -> Cleaned up temp files" -ForegroundColor Green
Write-Host ""

Write-Host "=== Done! ===" -ForegroundColor Cyan
Write-Host "Output: $outExe" -ForegroundColor White
Write-Host ""

# Get file size
$size = (Get-Item -LiteralPath $outExe).Length
$sizeMB = [math]::Round($size / 1MB, 1)
Write-Host "Size: $sizeMB MB ($size bytes)" -ForegroundColor Gray
Write-Host ""
Write-Host "Usage:" -ForegroundColor White
Write-Host "  - Double-click TradingJournal.exe to run" -ForegroundColor Gray
Write-Host "  - data/trades.json is auto-created next to the .exe" -ForegroundColor Gray
Write-Host "  - Works on any Windows PC without installing Node.js" -ForegroundColor Gray
