@echo off
cd /d "%~dp0"
title Install Packages
echo Installing all required packages...
echo.
call npm install --omit=dev
if errorlevel 1 ( echo ERROR: Failed. & pause & exit /b 1 )
echo.
echo Done! Now restart the server (START.bat or DEPLOY.bat)
pause
