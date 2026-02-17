const db = require('../config/db');

const getAuditLogs = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT id, user_id, action, route, ip_address, metadata, created_at
       FROM audit_logs
       ORDER BY created_at DESC
       LIMIT 200`,
      []
    );
    return res.status(200).json({ logs: result.rows });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAuditLogs };
