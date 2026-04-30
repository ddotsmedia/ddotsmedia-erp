@echo off
title DdotsMedia ERP - Setup
color 0A
cd /d "%~dp0"

echo.
echo  =====================================================
echo    DdotsMedia ERP v2.0 - Multi-Tenant Setup
echo  =====================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo  ERROR: Node.js not installed. Get it from https://nodejs.org
  pause & exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do echo  Node.js %%v OK

echo.
echo  [1/4] Installing backend packages...
if not exist node_modules (
  call npm install --omit=dev --silent
  if errorlevel 1 ( echo  ERROR: npm install failed. & pause & exit /b 1 )
)
echo  Done.

echo.
echo  [2/4] Building frontend...
if exist client\build rmdir /s /q client\build
cd client
if not exist node_modules ( call npm install --silent )
call npm run build
if errorlevel 1 ( echo  ERROR: Frontend build failed. & cd .. & pause & exit /b 1 )
cd ..
echo  Done.

echo.
echo  [3/4] Creating databases and seeding...
node scripts/seed.js
if errorlevel 1 ( echo  ERROR: Seed failed. & pause & exit /b 1 )
echo  Done.

echo.
echo  [4/4] Adding to Windows startup...
set STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
powershell -Command "$ws=New-Object -ComObject WScript.Shell;$s=$ws.CreateShortcut('%STARTUP%\DdotsMedia ERP.lnk');$s.TargetPath='%~dp0AUTOSTART.bat';$s.WorkingDirectory='%~dp0';$s.WindowStyle=7;$s.Save()" >nul 2>&1
echo  Done.

echo.
echo  =====================================================
echo   Setup Complete! Starting ERP now...
echo  =====================================================
echo.

start "DdotsMedia ERP Server" cmd /k "node src/index.js"
echo  Waiting for server...
set tries=0
:wait
  set /a tries+=1
  if %tries% gtr 40 ( echo  ERROR: Server timeout. Check server window. & pause & exit /b 1 )
  timeout /t 1 /nobreak >nul
  netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 goto wait

start "" http://localhost:5050
echo.
echo  ─────────────────────────────────────────────────
echo   URL: http://localhost:5050
echo.
echo   Super Admin:  superadmin@ddotsmedia.com
echo   Password:     SuperAdmin@123
echo.
echo   Demo Company: admin@democompany.ae / Admin@123
echo   Company ID:   demo-company
echo  ─────────────────────────────────────────────────
echo.
pause
