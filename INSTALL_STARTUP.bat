@echo off
cd /d "%~dp0"

echo.
echo  Adding DdotsMedia ERP to Windows Startup...
echo.

:: Get the startup folder path
set STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup

:: Create a shortcut using PowerShell
powershell -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%STARTUP%\DdotsMedia ERP.lnk'); $s.TargetPath = '%~dp0AUTOSTART.bat'; $s.WorkingDirectory = '%~dp0'; $s.WindowStyle = 7; $s.Description = 'DdotsMedia ERP Auto Start'; $s.Save()"

if exist "%STARTUP%\DdotsMedia ERP.lnk" (
  echo  SUCCESS! ERP will now start automatically on every Windows login.
  echo.
  echo  Startup shortcut location:
  echo  %STARTUP%\DdotsMedia ERP.lnk
  echo.
  echo  To REMOVE auto-start later, run REMOVE_STARTUP.bat
) else (
  echo  ERROR: Could not create startup shortcut.
  echo  Try running this file as Administrator (right-click ^> Run as administrator)
)

echo.
pause
