@echo off
cd /d "%~dp0"
title DdotsMedia ERP - Full Deploy
color 0A

echo.
echo  ============================================
echo    DdotsMedia ERP - Full Deploy
echo  ============================================
echo.

:: Stop any running servers
echo  [1/6] Stopping servers...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":5050 " ^| findstr "LISTENING"') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":5051 " ^| findstr "LISTENING"') do taskkill /PID %%a /F >nul 2>&1
timeout /t 2 /nobreak >nul
echo        Done.

:: Install ALL backend packages (always run to pick up new dependencies)
echo  [2/6] Installing backend packages...
call npm install --omit=dev
if errorlevel 1 ( echo  ERROR: npm install failed. & pause & exit /b 1 )
echo        Done.

:: Migrate DB
echo  [3/6] Updating database...
node scripts/migrate.js >nul 2>&1
echo        Done.

:: Build Company ERP
echo  [4/6] Building Company ERP...
if exist client\build rmdir /s /q client\build
cd client
if not exist node_modules ( call npm install )
call npm run build
if errorlevel 1 ( echo  ERROR: Company ERP build failed. & cd .. & pause & exit /b 1 )
cd ..
if not exist client\build\index.html ( echo  ERROR: client\build\index.html missing! & pause & exit /b 1 )
echo        Done.

:: Build Admin Portal
echo  [5/6] Building Admin Portal...
if exist admin-portal\build rmdir /s /q admin-portal\build
cd admin-portal
if not exist node_modules ( call npm install )
call npm run build
if errorlevel 1 ( echo  ERROR: Admin portal build failed. & cd .. & pause & exit /b 1 )
cd ..
if not exist admin-portal\build\index.html ( echo  ERROR: admin-portal\build\index.html missing! & pause & exit /b 1 )
echo        Done.

:: Start both servers
echo  [6/6] Starting servers...
start "DdotsMedia ERP :5050"   cmd /k "node src/index.js"
start "DdotsMedia Admin :5051" cmd /k "node admin-portal/server.js"

set tries=0
:wait50
  set /a tries+=1
  if %tries% gtr 40 ( echo  ERROR: ERP server not starting. & pause & exit /b 1 )
  timeout /t 1 /nobreak >nul
  netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 goto wait50

timeout /t 2 /nobreak >nul
start "" http://localhost:5050
start "" http://localhost:5051

echo.
echo  ============================================
echo   Both portals running!
echo   Company ERP:   http://localhost:5050
echo   Admin Portal:  http://localhost:5051
echo  ============================================
echo.
pause
