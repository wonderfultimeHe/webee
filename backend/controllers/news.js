// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const { hlc_listNews } = require('../models/news');

async function hlc_getNews(hlc_req, hlc_res) {
  try {
    const hlc_items = await hlc_listNews();
    hlc_res.json({ code: 0, msg: '科技新闻已加载', data: { items: hlc_items } });
  } catch (hlc_error) {
    console.error('读取科技新闻失败', hlc_error.code);
    hlc_res.status(503).json({ code: 503, msg: '暂时无法读取科技新闻，请稍后重试。', data: null });
  }
}

module.exports = { hlc_getNews };
