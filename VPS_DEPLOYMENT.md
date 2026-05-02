# DdotsMedia ERP — VPS Deployment Guide

## Requirements
- Ubuntu 20.04 / 22.04 / 24.04 VPS
- Minimum 1GB RAM, 20GB disk
- Root SSH access
- Domain name (optional but recommended for SSL)

---

## One-Command Setup

SSH into your VPS as root, then:

```bash
# 1. Clone the repo
git clone https://github.com/ddotsmedia/ddotsmedia-erp.git /var/www/erp
cd /var/www/erp

# 2. Run the setup script
bash setup-vps.sh
```

The script will ask for:
- Your domain name (e.g. `erp.yourdomain.com`) — or press Enter for IP-only
- Your GitHub repo URL

It will automatically:
- Install Node.js 20, Nginx, PM2, Certbot
- Clone your code
- Install all packages
- Build both frontends
- Configure Nginx reverse proxy
- Get free SSL certificate (if domain provided)
- Set up PM2 to auto-start on reboot
- Configure firewall

---

## After Setup — Login URLs

**With domain:**
- Company ERP: `https://erp.yourdomain.com`
- Admin Portal: `https://admin.erp.yourdomain.com`

**IP only:**
- Company ERP: `http://YOUR_SERVER_IP`
- Admin Portal: `http://YOUR_SERVER_IP:8080`

**Credentials:**
- Super Admin: `superadmin@ddotsmedia.com` / `SuperAdmin@123`
- Demo Company: `admin@democompany.ae` / `Admin@123`

⚠️ **Change these passwords immediately after first login!**

---

## Deploying Updates

When you push new code from your developer PC:

```bash
# On your developer PC:
PUSH_UPDATE.bat   (or: git add . && git commit -m "update" && git push)

# SSH into VPS and run:
bash /var/www/erp/update-vps.sh
```

Or set up auto-deploy with a webhook.

---

## PM2 Commands (on VPS)

```bash
pm2 status              # Check if apps are running
pm2 logs ddots-erp      # View ERP logs
pm2 logs ddots-admin    # View Admin Portal logs
pm2 restart all         # Restart both apps
pm2 stop all            # Stop both apps
pm2 reload all          # Zero-downtime reload
```

---

## File Locations on VPS

| Path | What |
|------|------|
| `/var/www/erp/` | Application code |
| `/var/www/erp/databases/` | SQLite databases (back this up!) |
| `/var/www/erp/.env` | Environment variables |
| `/var/log/ddots-erp-error.log` | ERP error logs |
| `/etc/nginx/sites-available/ddots-erp` | Nginx config |

---

## Database Backup

```bash
# Backup (run on VPS)
tar -czf backup-$(date +%Y%m%d).tar.gz /var/www/erp/databases/

# Download to your PC
scp root@YOUR_VPS_IP:/var/www/erp/backup-*.tar.gz ./
```

Set up automated daily backups:
```bash
echo "0 2 * * * tar -czf /root/backup-\$(date +\%Y\%m\%d).tar.gz /var/www/erp/databases/ && find /root -name 'backup-*.tar.gz' -mtime +7 -delete" | crontab -
```

---

## SSL Renewal (automatic)

Certbot auto-renews certificates. Check with:
```bash
certbot renew --dry-run
```

---

## Adding AI Features

Edit `/var/www/erp/.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-api03-...
```
Then restart: `pm2 restart all`

---

## Troubleshooting

**App not starting:**
```bash
pm2 logs ddots-erp --lines 50
```

**Nginx errors:**
```bash
nginx -t
tail -50 /var/log/nginx/error.log
```

**Port in use:**
```bash
lsof -i :5050
pm2 kill && pm2 start ecosystem.config.js
```

**Reset everything:**
```bash
pm2 delete all
rm -rf /var/www/erp/databases
cd /var/www/erp && node scripts/seed.js
pm2 start ecosystem.config.js
```
