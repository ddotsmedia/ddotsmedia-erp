@echo off
title Stop DdotsMedia ERP
echo Stopping DdotsMedia ERP...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5050"') do (
  taskkill /PID %%a /F >nul 2>&1
)
taskkill /FI "WINDOWTITLE eq DdotsMedia ERP" /F >nul 2>&1
echo Done. ERP server stopped.
timeout /t 2 >nul
