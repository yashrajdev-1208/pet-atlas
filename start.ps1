$ErrorActionPreference = "Stop"

Write-Host "Starting Merged SmartPaws Full-Stack Platform..." -ForegroundColor Magenta

Write-Host "Starting Unified Backend + Frontend Server on port 5000..." -ForegroundColor Green
$serverProc = Start-Process -FilePath "npx.cmd" -ArgumentList "ts-node-dev", "--respawn", "--transpile-only", "src/index.ts" -WorkingDirectory ".\backend" -NoNewWindow -PassThru

Write-Host "=========================================" -ForegroundColor Yellow
Write-Host "SmartPaws Full-Stack Website is running!" -ForegroundColor Yellow
Write-Host "Open in browser: http://localhost:5000" -ForegroundColor Cyan
Write-Host "Health Check:    http://localhost:5000/api/health" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Yellow

Write-Host "Press Ctrl+C to stop server." -ForegroundColor Gray
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} finally {
    Stop-Process -Id $serverProc.Id -Force -ErrorAction SilentlyContinue
}
