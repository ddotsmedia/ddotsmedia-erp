@echo off
title Building DdotsMedia ERP Client
color 0B
cd /d "%~dp0"

echo.
echo  ============================================
echo    DdotsMedia ERP — Build Frontend
echo    (Run this ONCE before starting the ERP)
echo  ============================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo  ERROR: Node.js not found. Download from https://nodejs.org
  pause
  exit /b 1
)

if not exist client (
  echo  ERROR: client folder not found. Make sure you extracted the full zip.
  pause
  exit /b 1
)

cd client

echo  Step 1/2 — Installing frontend packages...
call npm install
if errorlevel 1 (
  echo  ERROR: npm install failed.
  pause
  exit /b 1
)

echo.
echo  Step 2/2 — Building frontend (takes 1-2 minutes)...
call npm run build
if errorlevel 1 (
  echo  ERROR: Build failed. See error above.
  pause
  exit /b 1
)

echo.
echo  ============================================
echo   Build complete!
echo   Now run START.bat to launch the ERP.
echo  ============================================
echo.
pause
