@echo off
title Connect to GitHub
color 0A
cd /d "%~dp0"

echo.
echo  ============================================
echo    Connect DdotsMedia ERP to GitHub
echo    (Run this ONCE on each PC)
echo  ============================================
echo.

:: ── Check Git ────────────────────────────────────────────────────────────────
where git >nul 2>&1
if errorlevel 1 (
  echo  Git not found. Download from: https://git-scm.com/download/win
  echo  Install it, restart this bat file.
  pause & exit /b 1
)

:: ── Already connected? ────────────────────────────────────────────────────────
if exist .git (
  echo  Already connected to GitHub.
  git remote -v
  echo.
  echo  Run UPDATE.bat to get the latest code.
  pause & exit /b 0
)

:: ── Get GitHub URL ────────────────────────────────────────────────────────────
echo  Steps to get your GitHub repo URL:
echo  1. Go to github.com and sign in
echo  2. Create a new repository called "ddotsmedia-erp"
echo  3. Copy the URL (e.g. https://github.com/yourname/ddotsmedia-erp.git)
echo.
set /p REPO_URL=Paste your GitHub repo URL here: 

if "%REPO_URL%"=="" (
  echo  No URL entered. Exiting.
  pause & exit /b 1
)

:: ── Git name/email (needed once) ─────────────────────────────────────────────
echo.
set /p GIT_NAME=Your name (for git commits): 
set /p GIT_EMAIL=Your email: 
git config --global user.name "%GIT_NAME%"
git config --global user.email "%GIT_EMAIL%"

:: ── Init and push ─────────────────────────────────────────────────────────────
echo.
echo  Connecting to GitHub...
git init
git add .
git commit -m "Initial DdotsMedia ERP setup"
git branch -M main
git remote add origin %REPO_URL%
git push -u origin main

if errorlevel 1 (
  echo.
  echo  ERROR: Could not push to GitHub.
  echo  Make sure:
  echo  1. The repo URL is correct
  echo  2. You are logged into GitHub in your browser
  echo  3. The repo exists and is empty
  pause & exit /b 1
)

echo.
echo  ─────────────────────────────────────────
echo   Connected to GitHub successfully!
echo.
echo   To update clients:
echo   1. Run PUSH_UPDATE.bat after making changes
echo   2. Clients run UPDATE.bat on their PC
echo  ─────────────────────────────────────────
echo.
pause
