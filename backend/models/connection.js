// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_mysql = require('mysql2/promise');

async function hlc_checkConnection(hlc_user, hlc_password) {
  const hlc_connection = await hlc_mysql.createConnection({
    host: process.env.DB_HOST,
    database: process.env.DB_NAME || undefined,
    user: hlc_user,
    password: hlc_password,
    connectTimeout: 5000
  });
  try {
    const [hlc_rows] = await hlc_connection.query('SELECT VERSION() AS hlc_version');
    return hlc_rows[0].hlc_version;
  } finally {
    await hlc_connection.end();
  }
}

module.exports = { hlc_checkConnection };
