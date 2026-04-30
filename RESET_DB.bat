@echo off
cd /d "%~dp0"
echo Resetting databases...
if exist databases rmdir /s /q databases
if exist erp.db del erp.db
echo Databases cleared.
echo Reseeding...
node scripts/seed.js
if errorlevel 1 (
  echo ERROR: Seed failed. See error above.
  pause
  exit /b 1
)
echo.
echo Done! Now run START.bat
echo.
echo Login credentials:
echo   Super Admin: superadmin@ddotsmedia.com / SuperAdmin@123
echo   Demo Company: admin@democompany.ae / Admin@123
echo   Company ID: demo-company
echo.
pause
