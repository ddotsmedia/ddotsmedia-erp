#!/usr/bin/env node
/**
 * DdotsMedia ERP Update Manager
 * Usage: node update-manager.js [zip-path]
 * If no zip given, pulls from GitHub instead
 */
const fs   = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const ROOT = __dirname.endsWith('scripts') ? path.join(__dirname, '..') : __dirname;

// Files/folders that must NEVER be touched during update
const PROTECTED = [
  'databases', '.env', 'node_modules',
  'client/node_modules', 'client/build',
  'CONNECT_GITHUB.bat', 'RESET_DB.bat'
];

// Files Claude generates that should always be updated
const UPDATE_TARGETS = [
  'src', 'client/src', 'client/public',
  'scripts/seed.js', 'scripts/migrate.js',
  'prisma', 'version.json', 'package.json',
  'client/package.json', '.gitignore'
];

function log(msg, color = 'white') {
  const colors = { green:'\x1b[32m', yellow:'\x1b[33m', red:'\x1b[31m', cyan:'\x1b[36m', white:'\x1b[37m' };
  console.log(`${colors[color] || ''}${msg}\x1b[0m`);
}

function stopServer() {
  log('\n[1/6] Stopping server...', 'cyan');
  try {
    if (process.platform === 'win32') {
      execSync('for /f "tokens=5" %a in (\'netstat -ano ^| findstr ":5050 " ^| findstr "LISTENING"\') do taskkill /PID %a /F', { shell: true, stdio: 'ignore' });
    } else {
      execSync('pkill -f "node src/index.js" || true', { stdio: 'ignore' });
    }
  } catch {}
  log('    Server stopped.', 'green');
}

function installPackages() {
  log('\n[2/6] Installing packages...', 'cyan');
  execSync('npm install --omit=dev --silent', { cwd: ROOT, stdio: 'inherit' });
  log('    Packages ready.', 'green');
}

function runMigrations() {
  log('\n[3/6] Running database migrations...', 'cyan');
  try {
    execSync('node scripts/migrate.js', { cwd: ROOT, stdio: 'inherit' });
  } catch (e) {
    log('    Migration warning (non-fatal): ' + e.message, 'yellow');
  }
  log('    Database up to date.', 'green');
}

function buildFrontend() {
  log('\n[4/6] Building frontend...', 'cyan');
  const buildDir = path.join(ROOT, 'client', 'build');
  if (fs.existsSync(buildDir)) fs.rmSync(buildDir, { recursive: true });

  const clientDir = path.join(ROOT, 'client');
  if (!fs.existsSync(path.join(clientDir, 'node_modules'))) {
    log('    Installing frontend packages...', 'yellow');
    execSync('npm install --silent', { cwd: clientDir, stdio: 'inherit' });
  }
  execSync('npm run build', { cwd: clientDir, stdio: 'inherit' });
  log('    Frontend built.', 'green');
}

function pushToGit(message) {
  log('\n[5/6] Pushing to GitHub...', 'cyan');
  try {
    execSync('git add .', { cwd: ROOT, stdio: 'ignore' });
    execSync(`git commit -m "${message || 'Update ' + new Date().toISOString().split('T')[0]}"`, { cwd: ROOT, stdio: 'ignore' });
    execSync('git push origin main', { cwd: ROOT, stdio: 'inherit' });
    log('    Pushed to GitHub.', 'green');
  } catch (e) {
    log('    Git push skipped (no changes or not connected): ' + e.message, 'yellow');
  }
}

function startServer() {
  log('\n[6/6] Starting server...', 'cyan');
  const server = spawn(process.execPath, [path.join(ROOT, 'src', 'index.js')], {
    cwd: ROOT, detached: true, stdio: 'ignore'
  });
  server.unref();
  // Wait for it
  let tries = 0;
  const http = require('http');
  function check() {
    tries++;
    if (tries > 30) { log('    ERROR: Server did not start.', 'red'); process.exit(1); }
    http.get('http://localhost:5050/api/health', res => {
      if (res.statusCode === 200) {
        log('    Server running at http://localhost:5050', 'green');
        openBrowser();
      } else setTimeout(check, 1000);
    }).on('error', () => setTimeout(check, 1000));
  }
  setTimeout(check, 2000);
}

function openBrowser() {
  try {
    if (process.platform === 'win32') execSync('start "" http://localhost:5050');
    else if (process.platform === 'darwin') execSync('open http://localhost:5050');
    else execSync('xdg-open http://localhost:5050');
  } catch {}
  log('\n  ─────────────────────────────────────', 'cyan');
  log('   ERP is running!', 'green');
  log('   URL: http://localhost:5050', 'green');
  log('  ─────────────────────────────────────\n', 'cyan');
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
async function main() {
  const args = process.argv.slice(2);
  const cmd  = args[0] || 'deploy';

  log('\n  DdotsMedia ERP Update Manager', 'cyan');
  log('  ──────────────────────────────\n', 'cyan');

  try {
    if (cmd === 'deploy') {
      // Full local deploy: install + migrate + build + start
      stopServer();
      installPackages();
      runMigrations();
      buildFrontend();
      log('\n[5/6] Skipping push (local deploy)...', 'cyan');
      startServer();

    } else if (cmd === 'push') {
      // Developer: build + push to GitHub
      const msg = args.slice(1).join(' ') || 'Update';
      stopServer();
      installPackages();
      runMigrations();
      buildFrontend();
      pushToGit(msg);
      startServer();

    } else if (cmd === 'pull') {
      // Client: pull from GitHub + rebuild
      log('\n[1/6] Pulling latest from GitHub...', 'cyan');
      try {
        execSync('git pull origin main', { cwd: ROOT, stdio: 'inherit' });
        log('    Updated from GitHub.', 'green');
      } catch (e) {
        log('    Could not pull from GitHub: ' + e.message, 'yellow');
      }
      stopServer();
      installPackages();
      runMigrations();
      buildFrontend();
      startServer();

    } else if (cmd === 'start') {
      startServer();

    } else {
      log('Usage: node update-manager.js [deploy|push|pull|start]', 'yellow');
      log('  deploy  — install + build + start (for fresh zip installs)', 'white');
      log('  push    — build + push to GitHub + start (you/developer)', 'white');
      log('  pull    — pull from GitHub + build + start (clients)', 'white');
      log('  start   — just start the server', 'white');
    }
  } catch (e) {
    log('\nERROR: ' + e.message, 'red');
    process.exit(1);
  }
}

main();
