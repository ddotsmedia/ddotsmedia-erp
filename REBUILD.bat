@echo off
title Rebuild DdotsMedia ERP
color 0B
cd /d "%~dp0"

echo.
echo  Removing old build...
if exist client\build rmdir /s /q client\build
echo  Done.

echo.
echo  Installing frontend packages...
cd client
if not exist node_modules call npm install
if errorlevel 1 ( echo ERROR: npm install failed. & pause & exit /b 1 )

echo.
echo  Building frontend...
call npm run build
if errorlevel 1 ( echo ERROR: Build failed. & pause & exit /b 1 )
cd ..

echo.
echo  ============================
echo   Build complete! Run START.bat now.
echo  ============================
echo.
pause
