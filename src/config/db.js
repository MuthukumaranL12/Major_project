const { Pool } = require('pg');
const env = require('./env');

const pool = new Pool({
  connectionString: env.dbUrl,
  ssl: env.nodeEnv === 'production' ? { rejectUnauthorized: false } : false
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect()
};
