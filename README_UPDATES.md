# How to Deploy Updates — DdotsMedia ERP

## One-Time Setup (Do This First)

### On YOUR developer PC:
1. Create a free account at **github.com**
2. Create a new private repository called `ddotsmedia-erp`
3. Run `CONNECT_GITHUB.bat` in the ERP folder → paste the repo URL when asked

### On EACH CLIENT PC:
1. Install Git from **git-scm.com/download/win** (free, one time)
2. Delete the old ERP folder
3. Open cmd anywhere and run:
   ```
   git clone https://github.com/YOURNAME/ddotsmedia-erp.git C:\DdotsERP
   cd C:\DdotsERP
   SETUP.bat
   ```
   That's it — they're connected forever.

---

## Every Time You Add a New Feature

### On your PC (after Claude generates the new code):
1. Copy the new files into your ERP folder (replace old ones)
2. Double-click `PUSH_UPDATE.bat`
3. Type a short description like "Added PDF invoices"
4. Done — GitHub has the update

### On client PCs:
1. Double-click `UPDATE.bat`
2. Wait 2-3 minutes
3. Browser opens with the new version automatically

**The database is never touched during updates.** All company data stays safe.

---

## Quick Reference

| File | What it does |
|------|-------------|
| `CONNECT_GITHUB.bat` | One-time: links this folder to GitHub |
| `PUSH_UPDATE.bat` | You run: pushes new code to GitHub |
| `UPDATE.bat` | Clients run: pulls latest + rebuilds |
| `SETUP.bat` | First install only |
| `START.bat` | Daily use: start the ERP |
| `RESET_DB.bat` | Emergency: wipe and reseed database |

---

## Giving a New Client Access

1. Give them the GitHub repo URL (make sure repo is set to **private**)
2. Add them as a collaborator in GitHub settings (or keep private and use PAT)
3. They run:
   ```
   git clone https://github.com/YOURNAME/ddotsmedia-erp.git C:\DdotsERP
   cd C:\DdotsERP
   SETUP.bat
   ```
4. Log into Super Admin → Add their company → Issue license → Give them credentials

---

## The Server Tells You When Updates Are Available

When you start the server (`START.bat`), the terminal window shows:
- ✅ `ERP v2.1.0 — up to date` — all good
- ⚡ `UPDATE AVAILABLE: 3 new commits` — run UPDATE.bat
