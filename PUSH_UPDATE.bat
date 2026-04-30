@echo off
cd /d "%~dp0"
title Push Update to GitHub
set /p MSG=Describe this update: 
if "%MSG%"=="" set MSG=Update
node scripts/update-manager.js push %MSG%
pause
