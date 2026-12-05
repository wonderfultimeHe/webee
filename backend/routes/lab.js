// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
const hlc_express = require('express');
const hlc_router = hlc_express.Router();
const {
  hlc_models,
  hlc_documents,
  hlc_upload,
  hlc_reindex,
  hlc_delete,
  hlc_analyze,
  hlc_history,
  hlc_detail,
  hlc_deleteHistory
} = require('../controllers/lab');

hlc_router.get('/ai/models', hlc_models);
hlc_router.get('/ai/documents', hlc_documents);
hlc_router.post('/ai/documents', hlc_express.raw({ type: 'application/octet-stream', limit: '2mb' }), hlc_upload);
hlc_router.post('/ai/documents/reindex', hlc_reindex);
hlc_router.delete('/ai/documents/:id', hlc_delete);
hlc_router.post('/ai/chat', hlc_express.json({ limit: '32kb' }), hlc_analyze);
hlc_router.get('/ai/history', hlc_history);
hlc_router.get('/ai/history/:id', hlc_detail);
hlc_router.delete('/ai/history/:id', hlc_deleteHistory);

hlc_router.use((hlc_err, hlc_req, hlc_res, hlc_next) => {
  if (hlc_res.headersSent) return hlc_next(hlc_err);
  const hlc_code = hlc_err.status || 500;
  if (hlc_code === 429 && hlc_err.retryAfter) {
    hlc_res.set('Retry-After', hlc_err.retryAfter);
  }
  hlc_res.status(hlc_code).json({
    code: hlc_code,
    msg: hlc_code === 500 ? 'AI 服务处理失败，请检查数据库或后台日志。' : hlc_err.message,
    data: null
  });
});

module.exports = hlc_router;
