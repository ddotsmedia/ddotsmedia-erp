module.exports = {
  apps: [
    {
      name: 'ddots-erp',
      script: 'src/index.js',
      cwd: '/opt/ddotsmedia-erp',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 5050,
      },
      error_file: '/var/log/ddots-erp-error.log',
      out_file:   '/var/log/ddots-erp-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
    {
      name: 'ddots-admin',
      script: 'admin-portal/server.js',
      cwd: '/opt/ddotsmedia-erp',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
        ADMIN_PORT: 5051,
      },
      error_file: '/var/log/ddots-admin-error.log',
      out_file:   '/var/log/ddots-admin-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    }
  ]
};
