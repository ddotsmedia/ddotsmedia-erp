# DdotsMedia ERP v2.0
**UAE Business Management System**

## Quick Start (Windows — No Electron)

1. Install [Node.js 18+](https://nodejs.org) if not installed
2. Extract the zip to a folder (e.g. `C:\DdotsERP`)
3. Double-click `START.bat`
4. Browser opens automatically at `http://localhost:5050`

**Login:**
- Email: `admin@ddotsmedia.com`
- Password: `Admin@123`

**To stop:** Double-click `STOP.bat` or press `Ctrl+C` in the terminal window

---

## Manual Setup (First time only)

```cmd
cd C:\DdotsERP
npm install
npx prisma db push
node scripts/seed.js
node src/index.js
```

Then open: http://localhost:5050

---

## Modules

| Module | Features |
|--------|----------|
| Dashboard | KPI summary, alerts, recent activity |
| Customers | CRM, balance tracking, TRN |
| Invoices | Create/send, VAT calculation, payment tracking |
| Products | Stock management, low stock alerts |
| Expenses | Categorized expenses with VAT |
| PDC Cheques | Post-dated cheque tracker, clear/bounce |
| Petty Cash | Running balance, receipts & payments |
| VAT Returns | Auto-calculate from invoices/bills |
| Employees | UAE HR — passport, visa, Emirates ID expiry alerts |
| Salary/WPS | Monthly salary generation, WPS-ready |

---

## Fixes in v2.0 (vs previous version)

- ✅ **Single instance lock** — app can no longer open multiple times
- ✅ **Server starts only once** — no duplicate backend processes
- ✅ **START.bat checks if already running** before launching
- ✅ **Health check polling** — browser only opens after server is ready
- ✅ **STOP.bat** — clean shutdown utility
- ✅ Full **SQLite** database (no PostgreSQL needed for desktop use)
- ✅ **UAE VAT 5%** auto-calculated on all invoices and bills

---

## Build Electron .exe (optional)

```cmd
cd C:\DdotsERP
npm install
cd client && npm install && npm run build && cd ..
npm run build:win
```
Installer will be in `dist/` folder.
