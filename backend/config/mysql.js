const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DB || 'lms_db',
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: 4000
});

const checkMySQLConnection = async () => {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    return { connected: true, message: 'MySQL connected successfully' };
  } catch (err) {
    return {
      connected: false,
      message: 'MySQL server not connected locally (schema.sql ready)',
      error: err.message
    };
  }
};

module.exports = { pool, checkMySQLConnection };
