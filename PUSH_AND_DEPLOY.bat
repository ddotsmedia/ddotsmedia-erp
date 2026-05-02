@echo off
title DdotsMedia ERP - Push & Deploy
color 0A
cd /d "%~dp0"

echo.
echo  ============================================
echo    DdotsMedia ERP - Push ^& Auto Deploy
echo  ============================================
echo.

:: ── Check git ─────────────────────────────────────────────────────────────────
where git >nul 2>&1
if errorlevel 1 ( echo ERROR: Git not installed. & pause & exit /b 1 )

if not exist .git (
  echo ERROR: Not connected to GitHub. Run CONNECT_GITHUB.bat first.
  pause & exit /b 1
)

:: ── Get VPS details ───────────────────────────────────────────────────────────
if not exist .vps-config (
  echo.
  echo  First time setup — enter your VPS details:
  echo  (These will be saved for future deploys)
  echo.
  set /p VPS_IP=VPS IP address (e.g. 123.456.789.0): 
  set /p VPS_USER=VPS username [root]: 
  if "!VPS_USER!"=="" set VPS_USER=root
  set /p VPS_DIR=App directory on VPS [/opt/ddotsmedia-erp]: 
  if "!VPS_DIR!"=="" set VPS_DIR=/opt/ddotsmedia-erp
  set /p VPS_KEY=SSH key path (press Enter if using password): 

  echo VPS_IP=!VPS_IP!>   .vps-config
  echo VPS_USER=!VPS_USER!>> .vps-config
  echo VPS_DIR=!VPS_DIR!>>  .vps-config
  echo VPS_KEY=!VPS_KEY!>> .vps-config
  echo.
  echo  VPS config saved to .vps-config
)

:: Load saved config
for /f "tokens=1,2 delims==" %%a in (.vps-config) do set %%a=%%b

echo  VPS: %VPS_USER%@%VPS_IP%:%VPS_DIR%
echo.

:: ── Describe this update ───────────────────────────────────────────────────────
set /p MSG=Describe this update (e.g. "Added invoice PDF"): 
if "%MSG%"=="" set MSG=Update %DATE%

:: ── Bump version ──────────────────────────────────────────────────────────────
node -e "
try {
  const fs=require('fs');
  const v=JSON.parse(fs.readFileSync('version.json','utf8'));
  const p=v.version.split('.');
  p[2]=parseInt(p[2]||0)+1;
  v.version=p.join('.');
  v.releaseDate=new Date().toISOString().split('T')[0];
  v.changelog='%MSG%';
  fs.writeFileSync('version.json',JSON.stringify(v,null,2));
  console.log('Version: '+v.version);
} catch(e) { console.log('Version bump skipped'); }
" 2>nul

:: ── Push to GitHub ────────────────────────────────────────────────────────────
echo.
echo  [1/3] Pushing to GitHub...
git add .
git commit -m "%MSG%" 2>nul
git push origin main
if errorlevel 1 (
  echo  ERROR: Push failed. Check internet / GitHub token.
  pause & exit /b 1
)
echo        Done.

:: ── Deploy to VPS via SSH ─────────────────────────────────────────────────────
echo.
echo  [2/3] Deploying to VPS %VPS_IP%...

:: Build SSH command
set SSH_CMD=ssh
if not "%VPS_KEY%"=="" set SSH_CMD=ssh -i "%VPS_KEY%"
set SSH_CMD=%SSH_CMD% -o StrictHostKeyChecking=no -o ConnectTimeout=15

:: Remote deploy commands
set REMOTE_CMD=cd %VPS_DIR% ^&^& bash deploy-remote.sh

%SSH_CMD% %VPS_USER%@%VPS_IP% "%REMOTE_CMD%"

if errorlevel 1 (
  echo.
  echo  ERROR: Could not connect to VPS.
  echo  Make sure:
  echo    1. VPS IP is correct: %VPS_IP%
  echo    2. SSH key or password is correct
  echo    3. Port 22 is open on the VPS
  echo.
  echo  Try manually: ssh %VPS_USER%@%VPS_IP%
  pause & exit /b 1
)

echo.
echo  [3/3] Verifying deployment...
%SSH_CMD% %VPS_USER%@%VPS_IP% "pm2 status"

echo.
echo  ============================================
echo   Deployment Complete!
echo   Version: %MSG%
echo  ============================================
echo.
pause
