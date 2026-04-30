@echo off
cd /d "%~dp0"
title DdotsMedia ERP

:: Already running?
netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
  echo Already running. Opening browser...
  start "" http://localhost:5050
  exit /b 0
)

:: First time setup needed?
if not exist node_modules (
  echo First time setup - running DEPLOY...
  call DEPLOY.bat
  exit /b 0
)

if not exist client\build\index.html (
  echo Frontend not built - running DEPLOY...
  call DEPLOY.bat
  exit /b 0
)

:: Normal start
echo Starting DdotsMedia ERP...
start "DdotsMedia ERP Server" cmd /k "node src/index.js"

set tries=0
:wait
  set /a tries+=1
  if %tries% gtr 40 ( echo Server failed to start. Run DEPLOY.bat & pause & exit /b 1 )
  timeout /t 1 /nobreak >nul
  netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 goto wait

start "" http://localhost:5050
echo ERP is running at http://localhost:5050
echo.
pause
