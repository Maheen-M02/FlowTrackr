# Quick Fix Script for Browser Order Creation
# This script checks and fixes common issues

Write-Host "Quick Fix for Browser Order Creation" -ForegroundColor Cyan
Write-Host "============================================================"

# Check 1: Backend running
Write-Host "`nStep 1: Checking if backend is running..." -ForegroundColor Yellow
$backendRunning = $false
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/v1/health" -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        Write-Host "   SUCCESS: Backend is running" -ForegroundColor Green
        $backendRunning = $true
    }
} catch {
    Write-Host "   ERROR: Backend is NOT running" -ForegroundColor Red
    Write-Host "   FIX: Start it with: npm run dev" -ForegroundColor Yellow
}

# Check 2: Frontend running
Write-Host "`nStep 2: Checking if frontend is running..." -ForegroundColor Yellow
$frontendRunning = $false
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5173" -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        Write-Host "   SUCCESS: Frontend is running" -ForegroundColor Green
        $frontendRunning = $true
    }
} catch {
    Write-Host "   ERROR: Frontend is NOT running" -ForegroundColor Red
    Write-Host "   FIX: cd frontend; npm run dev" -ForegroundColor Yellow
}

# Check 3: CORS configuration
Write-Host "`nStep 3: Checking CORS configuration..." -ForegroundColor Yellow
if (Test-Path ".env") {
    $envContent = Get-Content ".env" -Raw
    if ($envContent -match "CORS_ORIGIN.*5173") {
        Write-Host "   SUCCESS: CORS includes port 5173" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: CORS might not include frontend port" -ForegroundColor Yellow
        Write-Host "   FIX: Check .env file has CORS_ORIGIN with port 5173" -ForegroundColor Yellow
    }
} else {
    Write-Host "   WARNING: .env file not found" -ForegroundColor Yellow
}

# Summary
Write-Host "`n============================================================"
Write-Host "`nSUMMARY" -ForegroundColor Cyan

if ($backendRunning -and $frontendRunning) {
    Write-Host "`nSUCCESS: Both backend and frontend are running!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Yellow
    Write-Host "1. Open browser to: http://localhost:5173" -ForegroundColor White
    Write-Host "2. Do a HARD REFRESH: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)" -ForegroundColor White
    Write-Host "3. Login as buyer: buyer@test.com / Test123!@#" -ForegroundColor White
    Write-Host "4. Try placing an order" -ForegroundColor White
    Write-Host "`nIf you still see errors:" -ForegroundColor Yellow
    Write-Host "- Run: node diagnose-browser-issue.js" -ForegroundColor White
    Write-Host "- Check: BROWSER_FIX_INSTRUCTIONS.md" -ForegroundColor White
} else {
    Write-Host "`nWARNING: Services not running!" -ForegroundColor Yellow
    Write-Host "`nTo start services:" -ForegroundColor Yellow
    
    if (-not $backendRunning) {
        Write-Host "`nBackend:" -ForegroundColor Cyan
        Write-Host "  npm run dev" -ForegroundColor White
    }
    
    if (-not $frontendRunning) {
        Write-Host "`nFrontend (in new terminal):" -ForegroundColor Cyan
        Write-Host "  cd frontend" -ForegroundColor White
        Write-Host "  npm run dev" -ForegroundColor White
    }
    
    Write-Host "`nThen run this script again to verify." -ForegroundColor Yellow
}

Write-Host "`nFor detailed instructions, see: BROWSER_FIX_INSTRUCTIONS.md" -ForegroundColor Cyan
Write-Host ""
