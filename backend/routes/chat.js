// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
const hlc_express = require('express');
const { hlc_chat } = require('../controllers/chat');
const hlc_router = hlc_express.Router();

hlc_router.post('/chat', hlc_express.json({ limit: '512kb' }), hlc_chat);
hlc_router.post('/support', hlc_express.json({ limit: '512kb' }), hlc_chat);
hlc_router.use((hlc_error, hlc_req, hlc_res, hlc_next) => {
  if (hlc_res.headersSent) return hlc_next(hlc_error);
  const hlc_code = hlc_error.status || 500;
  hlc_res.status(hlc_code).json({ code: hlc_code, msg: '聊天请求格式有误或内容过长。', data: null });
});
module.exports = hlc_router;
