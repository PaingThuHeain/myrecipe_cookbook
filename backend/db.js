const mysql = require('mysql2/promise');

let pool;

function getPool() {
  if (!pool) {
    for (const key of ['DB_HOST', 'DB_USER', 'DB_PASSWORD']) {
      if (!process.env[key]) {
        throw new Error('Missing database setting: ' + key);
      }
    }

    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 4000),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'cookbook_db',
      ssl: { rejectUnauthorized: true, verifyIdentity: true },
      connectionLimit: 5
    });
  }

  return pool;
}

module.exports = getPool;
