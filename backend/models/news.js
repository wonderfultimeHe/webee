// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_db = require('./db');

async function hlc_listNews() {
  const [hlc_rows] = await hlc_db.query(`
    SELECT id, title, summary, content, source, cover_img, source_url,
           DATE_FORMAT(publish_time, '%Y-%m-%d %H:%i:%s') AS publish_time
    FROM wy_news
    ORDER BY wy_news.publish_time DESC, id DESC
  `);
  return hlc_rows;
}

module.exports = { hlc_listNews };
