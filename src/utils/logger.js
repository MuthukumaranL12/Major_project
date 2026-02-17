const fs = require('fs');
const path = require('path');

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const appendLog = (fileName, payload) => {
  const logsDir = path.resolve(process.cwd(), 'logs');
  ensureDir(logsDir);
  const line = `${new Date().toISOString()} ${JSON.stringify(payload)}\n`;
  fs.appendFileSync(path.join(logsDir, fileName), line, 'utf8');
};

module.exports = {
  info: (payload) => appendLog('app.log', { level: 'info', ...payload }),
  error: (payload) => appendLog('error.log', { level: 'error', ...payload }),
  audit: (payload) => appendLog('audit.log', { level: 'audit', ...payload })
};
