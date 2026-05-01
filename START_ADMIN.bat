@echo off
cd /d "%~dp0"
title DdotsMedia ERP - Admin Portal

:: Build if needed
if not exist admin-portal\build\index.html (
  echo Building admin portal first...
  call BUILD_ADMIN.bat
)

:: Start admin portal server
echo Starting Admin Portal on port 5051...
start "DdotsMedia Admin Portal" cmd /k "node admin-portal/server.js"

set tries=0
:wait
  set /a tries+=1
  if %tries% gtr 20 ( echo ERROR: Admin portal failed to start. & pause & exit /b 1 )
  timeout /t 1 /nobreak >nul
  netstat -ano | findstr ":5051 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 goto wait

start "" http://localhost:5051
echo.
echo Admin Portal running at http://localhost:5051
echo Login: superadmin@ddotsmedia.com / SuperAdmin@123
echo.
pause
