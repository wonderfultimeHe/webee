// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const { hlc_listGallery } = require('../models/gallery');

async function hlc_getGallery(hlc_req, hlc_res) {
  try {
    const hlc_items = await hlc_listGallery();
    hlc_res.json({ code: 0, msg: '图文列表已加载', data: { items: hlc_items } });
  } catch (hlc_error) {
    console.error('读取图文列表失败', hlc_error.code);
    hlc_res.status(503).json({ code: 503, msg: '暂时无法读取图文列表，请稍后重试。', data: null });
  }
}
module.exports = { hlc_getGallery };
