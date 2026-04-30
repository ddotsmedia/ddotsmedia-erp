@echo off
cd /d "%~dp0"
title DdotsMedia ERP - Deploy
echo Running full deploy...
node scripts/update-manager.js deploy
pause
