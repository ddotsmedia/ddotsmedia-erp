@echo off
title DdotsMedia ERP
color 0A
cd /d "%~dp0"

:: ── If already running just open browser ─────────────────────────────────────
netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
  echo Already running. Opening browser...
  start "" http://localhost:5050
  goto end
)

echo.
echo  ============================================
echo    DdotsMedia ERP v2.0
echo  ============================================
echo.

:: ── Check Node.js ─────────────────────────────────────────────────────────────
where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: Node.js not found. Download from https://nodejs.org
  goto end
)

:: ── Force delete old BMS/stale build ─────────────────────────────────────────
:: Check if existing build is from old BMS version
if exist client\build\index.html (
  findstr /i "BMS\|bms-" client\build\index.html >nul 2>&1
  if not errorlevel 1 (
    echo  Old BMS build detected. Removing...
    rmdir /s /q client\build
    echo  Removed.
  )
)

:: ── Install backend packages ───────────────────────────────────────────────────
if not exist node_modules (
  echo  Installing backend packages...
  call npm install --omit=dev
  if errorlevel 1 ( echo ERROR: npm install failed. & goto end )
)

:: ── Generate Prisma ───────────────────────────────────────────────────────────
if not exist node_modules\.prisma (
  echo  Setting up Prisma...
  call npx prisma generate
  if errorlevel 1 ( echo ERROR: Prisma generate failed. & goto end )
)

:: ── Build frontend if missing ──────────────────────────────────────────────────
if not exist client\build\index.html (
  echo  Building frontend (2-3 min first time)...
  cd client
  if not exist node_modules (
    echo  Installing frontend packages...
    call npm install
    if errorlevel 1 ( echo ERROR: Frontend npm install failed. & cd .. & goto end )
  )
  call npm run build
  if errorlevel 1 ( echo ERROR: Frontend build failed. & cd .. & goto end )
  cd ..
  echo  Frontend ready.
)

:: ── Setup database ────────────────────────────────────────────────────────────
if not exist erp.db (
  echo  Creating database...
  call npx prisma db push --skip-generate
  if errorlevel 1 ( echo ERROR: Database setup failed. & goto end )
  echo  Seeding data...
  call node scripts/seed.js
)

:: ── Start server ──────────────────────────────────────────────────────────────
echo.
echo  Starting server...
start "DdotsMedia ERP Server" cmd /k "node src/index.js"

:: ── Wait for port 5050 ────────────────────────────────────────────────────────
echo  Waiting for server...
set tries=0
:wait
  set /a tries+=1
  if %tries% gtr 30 (
    echo ERROR: Server did not start. Check the Server window for errors.
    goto end
  )
  timeout /t 1 /nobreak >nul
  netstat -ano | findstr ":5050 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 goto wait

:: ── Done ──────────────────────────────────────────────────────────────────────
echo.
echo  ─────────────────────────────────────────
echo   URL:      http://localhost:5050
echo   Login:    admin@ddotsmedia.com
echo   Password: Admin@123
echo  ─────────────────────────────────────────
echo.
start "" http://localhost:5050
echo  To stop: close the "DdotsMedia ERP Server" window.

:end
echo.
pause
