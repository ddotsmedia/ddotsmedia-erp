@echo off
cd /d "%~dp0"
title Reset Database
color 0C

echo.
echo  ============================================
echo   WARNING: This will delete ALL data
echo   and create fresh login credentials.
echo  ============================================
echo.
set /p CONFIRM=Type YES to confirm: 

if /i not "%CONFIRM%"=="YES" (
  echo Cancelled.
  pause
  exit /b 0
)

echo.
echo Stopping server...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":5050 " ^| findstr "LISTENING"') do taskkill /PID %%a /F >nul 2>&1
timeout /t 2 /nobreak >nul

echo Deleting old database...
if exist databases rmdir /s /q databases
if exist erp.db del erp.db

echo Creating fresh database...
node scripts/seed.js

echo.
echo  ============================================
echo   Done! New credentials:
echo.
echo   Super Admin:  superadmin@ddotsmedia.com
echo   Password:     SuperAdmin@123
echo.
echo   Demo Company: admin@democompany.ae
echo   Password:     Admin@123
echo   Company ID:   demo-company
echo  ============================================
echo.
pause
