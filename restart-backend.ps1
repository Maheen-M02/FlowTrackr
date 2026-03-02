# Kill any process running on port 3001
Write-Host "Stopping backend on port 3001..." -ForegroundColor Yellow

$process = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($process) {
    Stop-Process -Id $process -Force
    Write-Host "✅ Backend stopped" -ForegroundColor Green
    Start-Sleep -Seconds 2
} else {
    Write-Host "⚠️  No process found on port 3001" -ForegroundColor Yellow
}

Write-Host "`nStarting backend with admin routes..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the backend`n" -ForegroundColor Gray

# Start backend
npm run dev
