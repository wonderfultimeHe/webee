// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_router = require('express').Router();
const { hlc_getStatus } = require('../controllers/status');
hlc_router.get('/status', hlc_getStatus);
module.exports = hlc_router;
