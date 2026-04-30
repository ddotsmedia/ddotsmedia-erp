@echo off
cd /d "%~dp0"
title Update from GitHub
echo Pulling latest update from GitHub...
node scripts/update-manager.js pull
pause
