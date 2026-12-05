// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_express = require('express');
const hlc_router = hlc_express.Router();
const { hlc_defaults, hlc_connect } = require('../controllers/database');
hlc_router.get('/database/defaults', hlc_defaults);
hlc_router.post(['/db-test', '/database/connect'], hlc_express.json({ limit: '8kb' }), hlc_connect);
hlc_router.use((hlc_error, hlc_req, hlc_res, hlc_next) => {
  if (hlc_res.headersSent) return hlc_next(hlc_error);
  const hlc_status = hlc_error.status || 500;
  hlc_res.status(hlc_status).json({ code: hlc_status, msg: '无法读取连接请求。', data: null });
});
module.exports = hlc_router;
