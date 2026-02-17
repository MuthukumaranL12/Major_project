const fs = require('fs');
const https = require('https');
const app = require('./app');
const env = require('./config/env');
const { ensureRuntimeDirs } = require('./utils/bootstrap');

ensureRuntimeDirs();

if (env.httpsEnabled) {
  const key = fs.readFileSync(env.httpsKeyPath, 'utf8');
  const cert = fs.readFileSync(env.httpsCertPath, 'utf8');
  https.createServer({ key, cert }, app).listen(env.port, () => {
    console.log(`HTTPS server running on port ${env.port}`);
  });
} else {
  app.listen(env.port, () => {
    console.log(`HTTP server running on port ${env.port}`);
  });
}
