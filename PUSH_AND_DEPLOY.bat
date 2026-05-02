@echo off
setlocal enabledelayedexpansion
title DdotsMedia ERP - Push and Deploy
color 0A
cd /d "%~dp0"

set VPS_IP=194.164.151.202
set VPS_USER=root
set VPS_DIR=/opt/ddotsmedia-erp

echo.
echo ============================================
echo   DdotsMedia ERP - Push and Deploy to VPS
echo ============================================
echo.
echo   VPS: %VPS_USER%@%VPS_IP%

where git >nul 2>&1
if errorlevel 1 ( echo ERROR: Git not installed. & pause & exit /b 1 )
if not exist .git ( echo ERROR: Not a git repo. Move this .bat to your ERP folder. & pause & exit /b 1 )

set /p MSG=Describe this update (or press Enter to skip): 
if "%MSG%"=="" set MSG=Update %DATE%

echo.
echo [1/3] Pushing to GitHub...
git add .
git commit -m "%MSG%" 2>nul
git push origin main
if errorlevel 1 ( echo ERROR: Push failed. & pause & exit /b 1 )
echo       Done.

echo.
echo [2/3] Deploying to VPS...
echo       Enter VPS password when prompted.
echo.

ssh -o StrictHostKeyChecking=no -o ConnectTimeout=20 %VPS_USER%@%VPS_IP% "cd %VPS_DIR% && git config pull.rebase false && git fetch --all && git reset --hard origin/main && bash auto-deploy.sh"

if errorlevel 1 (
    echo.
    echo ERROR: VPS deploy failed.
    echo Try manually: ssh %VPS_USER%@%VPS_IP%
    echo Then run: cd %VPS_DIR% ^&^& bash auto-deploy.sh
    pause & exit /b 1
)

echo.
echo ============================================
echo   Done! Open in browser:
echo   ERP:    http://%VPS_IP%:5050
echo   Admin:  http://%VPS_IP%:5051
echo ============================================
echo.
pause
