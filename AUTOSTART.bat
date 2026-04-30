@echo off
cd /d "%~dp0"

:: Wait 10 seconds for Windows to finish booting
timeout /t 10 /nobreak >nul

:: Check if already running
netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 exit /b 0

:: Start server silently in background
start "" /B node src/index.js

:: Wait for server then open browser
:wait
timeout /t 2 /nobreak >nul
netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 goto wait

start "" http://localhost:5050
