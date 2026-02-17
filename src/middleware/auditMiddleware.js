const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const logger = require('../utils/logger');

const audit = (action) => async (req, res, next) => {
  const entry = {
    id: uuidv4(),
    user_id: req.user?.userId || null,
    action,
    route: `${req.method} ${req.originalUrl}`,
    ip_address: req.ip,
    metadata: JSON.stringify({
      role: req.user?.role || null
    })
  };

  try {
    await db.query(
      `INSERT INTO audit_logs (id, user_id, action, route, ip_address, metadata)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [entry.id, entry.user_id, entry.action, entry.route, entry.ip_address, entry.metadata]
    );
    logger.audit(entry);
  } catch (err) {
    logger.error({ message: 'Failed to persist audit log', reason: err.message, action });
  }

  next();
};

module.exports = audit;
