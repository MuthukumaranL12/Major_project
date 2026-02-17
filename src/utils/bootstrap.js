const fs = require('fs');
const path = require('path');

const requiredDirs = [
  path.resolve(process.cwd(), 'logs'),
  path.resolve(process.cwd(), 'uploads'),
  path.resolve(process.cwd(), 'uploads', 'temp'),
  path.resolve(process.cwd(), 'uploads', 'documents'),
  path.resolve(process.cwd(), 'uploads', 'forms'),
  path.resolve(process.cwd(), 'uploads', 'filled')
];

const ensureRuntimeDirs = () => {
  requiredDirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

module.exports = { ensureRuntimeDirs };
