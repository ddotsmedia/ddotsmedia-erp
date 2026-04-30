const { app, BrowserWindow, Tray, Menu, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

// ── SINGLE INSTANCE LOCK — prevents multiple app windows ─────────────────────
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  dialog.showErrorBox('Already Running', 'DdotsMedia ERP is already open.');
  app.quit();
  process.exit(0);
}

// ── State ─────────────────────────────────────────────────────────────────────
let mainWindow = null;
let tray = null;
let serverProcess = null;
let serverReady = false;
const SERVER_PORT = 5050;

// ── Paths ─────────────────────────────────────────────────────────────────────
const isPacked = app.isPackaged;
const appRoot = isPacked
  ? path.join(process.resourcesPath, 'app')
  : path.join(__dirname, '..');

// ── Start backend server (once only) ─────────────────────────────────────────
function startServer() {
  if (serverProcess) return; // guard — never spawn twice
  const serverEntry = path.join(appRoot, 'src', 'index.js');
  const env = {
    ...process.env,
    PORT: String(SERVER_PORT),
    NODE_ENV: 'production',
    DATABASE_URL: `file:${path.join(app.getPath('userData'), 'erp.db')}`,
    JWT_SECRET: 'ddotsmedia-erp-secret-2026',
  };
  serverProcess = spawn(process.execPath, [serverEntry], { env, cwd: appRoot });
  serverProcess.stdout.on('data', d => console.log('[server]', d.toString().trim()));
  serverProcess.stderr.on('data', d => console.error('[server]', d.toString().trim()));
  serverProcess.on('exit', (code) => {
    serverProcess = null;
    if (!app.isQuitting) console.warn('[server] exited with code', code);
  });
}

// ── Poll until server responds ────────────────────────────────────────────────
function waitForServer(cb, tries = 0) {
  if (tries > 40) { cb(false); return; }
  http.get(`http://localhost:${SERVER_PORT}/api/health`, (res) => {
    if (res.statusCode === 200) cb(true);
    else setTimeout(() => waitForServer(cb, tries + 1), 500);
  }).on('error', () => setTimeout(() => waitForServer(cb, tries + 1), 500));
}

// ── Create main window (once only) ───────────────────────────────────────────
function createWindow() {
  if (mainWindow) { mainWindow.show(); mainWindow.focus(); return; }

  const loadingPath = path.join(__dirname, 'loading.html');

  mainWindow = new BrowserWindow({
    width: 1366, height: 768,
    minWidth: 1024, minHeight: 600,
    title: 'DdotsMedia ERP',
    show: false,
    backgroundColor: '#0d1117',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Show loading screen immediately
  mainWindow.loadFile(loadingPath);
  mainWindow.once('ready-to-show', () => mainWindow.show());

  // Wait for backend then load app
  waitForServer((ok) => {
    if (!mainWindow) return;
    if (ok) {
      mainWindow.loadURL(`http://localhost:${SERVER_PORT}`);
    } else {
      dialog.showErrorBox('Server Error', 'Backend failed to start. Please restart the app.');
    }
  });

  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

// ── Tray icon ─────────────────────────────────────────────────────────────────
function createTray() {
  const iconFile = path.join(__dirname, 'icons', 'icon16.png');
  const iconPath = fs.existsSync(iconFile) ? iconFile : path.join(__dirname, 'icons', 'icon.png');
  if (!fs.existsSync(iconPath)) return; // skip if no icon

  tray = new Tray(iconPath);
  tray.setToolTip('DdotsMedia ERP');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open ERP', click: () => { createWindow(); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } },
  ]));
  tray.on('double-click', () => { createWindow(); });
}

// ── App menu ──────────────────────────────────────────────────────────────────
function createMenu() {
  const template = [
    { label: 'File', submenu: [
      { label: 'Dashboard', click: () => mainWindow?.loadURL(`http://localhost:${SERVER_PORT}/dashboard`) },
      { type: 'separator' },
      { label: 'Quit', accelerator: 'CmdOrCtrl+Q', click: () => { app.isQuitting = true; app.quit(); } },
    ]},
    { label: 'View', submenu: [
      { role: 'reload' }, { role: 'forceReload' },
      { type: 'separator' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' },
    ]},
    { label: 'Help', submenu: [
      { label: 'About DdotsMedia ERP', click: () => {
        dialog.showMessageBox({ type: 'info', title: 'DdotsMedia ERP', message: 'DdotsMedia ERP v2.0\nUAE Business Management System\n© 2026 Ddots Media' });
      }},
    ]},
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ── Second instance — focus existing window ───────────────────────────────────
app.on('second-instance', () => {
  if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); }
});

// ── IPC handlers ──────────────────────────────────────────────────────────────
ipcMain.handle('get-version', () => app.getVersion());
ipcMain.handle('server-port', () => SERVER_PORT);

// ── Lifecycle ─────────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createMenu();
  createTray();
  startServer();       // start backend exactly once
  createWindow();      // open window exactly once
});

// macOS: re-open window on dock click (but never create a new one)
app.on('activate', () => { createWindow(); });

// Windows/Linux: quit when all windows closed (but we hide to tray, so this won't fire normally)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Do nothing — we hide to tray instead of closing
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
  if (serverProcess) { try { serverProcess.kill(); } catch (_) {} serverProcess = null; }
});
