// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_db = require('./db');

async function hlc_listGallery() {
  const [hlc_rows] = await hlc_db.query(`
    SELECT id, title, description, img_url, category,
           DATE_FORMAT(create_time, '%Y-%m-%d %H:%i:%s') AS create_time, source_url
    FROM hlc_gallery
    ORDER BY id
  `);
  return hlc_rows;
}

module.exports = { hlc_listGallery };
