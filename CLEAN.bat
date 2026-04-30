@echo off
cd /d "%~dp0"
echo Cleaning old build...
if exist client\build (
  rmdir /s /q client\build
  echo Old build removed.
) else (
  echo No old build found.
)
echo.
echo Running fresh build...
call REBUILD.bat
