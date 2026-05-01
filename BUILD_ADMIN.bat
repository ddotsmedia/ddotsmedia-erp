@echo off
cd /d "%~dp0"
title Build Admin Portal
echo.
echo  Building Admin Portal...
echo.

where node >nul 2>&1
if errorlevel 1 ( echo ERROR: Node.js not found. & pause & exit /b 1 )

:: Must build INTO admin-portal\build, NOT client\build
cd admin-portal

if not exist node_modules (
  echo  Installing packages...
  call npm install --silent
  if errorlevel 1 ( echo ERROR: npm install failed. & cd .. & pause & exit /b 1 )
)

:: Delete old build if exists
if exist build rmdir /s /q build

echo  Building...
call npm run build
if errorlevel 1 ( echo ERROR: Build failed. & cd .. & pause & exit /b 1 )

cd ..

:: Verify build landed in the right place
if not exist admin-portal\build\index.html (
  echo ERROR: Build output missing at admin-portal\build\index.html
  pause & exit /b 1
)

echo.
echo  Admin portal built successfully.
echo  Location: admin-portal\build\
echo.
pause
