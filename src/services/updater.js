const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Check if git is available and this is a repo
function isGitRepo() {
  try {
    execSync('git rev-parse --git-dir', { stdio: 'ignore' });
    return true;
  } catch { return false; }
}

// Get current version
function getCurrentVersion() {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'version.json'), 'utf8'));
    return v.version;
  } catch { return 'unknown'; }
}

// Check for updates silently
function checkForUpdates() {
  if (!isGitRepo()) return;
  try {
    execSync('git fetch origin main --quiet', { timeout: 5000, stdio: 'ignore' });
    const behind = execSync('git rev-list HEAD..origin/main --count', { timeout: 3000 }).toString().trim();
    if (parseInt(behind) > 0) {
      console.log(`\n⚡ UPDATE AVAILABLE: ${behind} new commit(s) on GitHub.`);
      console.log(`   Run UPDATE.bat to install the latest version.\n`);
    } else {
      console.log(`✅ ERP v${getCurrentVersion()} — up to date`);
    }
  } catch {
    // No internet or git error — silent fail
  }
}

module.exports = { checkForUpdates, getCurrentVersion };
