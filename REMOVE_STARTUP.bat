@echo off
set STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
if exist "%STARTUP%\DdotsMedia ERP.lnk" (
  del "%STARTUP%\DdotsMedia ERP.lnk"
  echo  Auto-start removed.
) else (
  echo  Not found in startup.
)
echo.
pause
