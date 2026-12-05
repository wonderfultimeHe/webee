// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const { hlc_checkConnection } = require('../models/connection');

function hlc_defaults(hlc_req, hlc_res) {
  // 仅使用专供页面展示的课程预填值。
  hlc_res.set('Cache-Control', 'no-store').json({
    code: 0, msg: '已加载表单默认值。',
    data: { username: process.env.FORM_DEMO_USER || '', password: process.env.FORM_DEMO_PASSWORD || '' }
  });
}

async function hlc_connect(hlc_req, hlc_res) {
  const { username: hlc_user, password: hlc_password } = hlc_req.body || {};
  if (typeof hlc_user !== 'string' || !hlc_user.trim() || typeof hlc_password !== 'string') {
    return hlc_res.status(400).json({ code: 400, msg: '请填写用户名并提供密码字段。', data: null });
  }
  try {
    const hlc_version = await hlc_checkConnection(hlc_user, hlc_password);
    hlc_res.json({ code: 0, msg: '数据库连接成功', data: { version: hlc_version } });
  } catch (hlc_error) {
    const hlc_errors = {
      ER_ACCESS_DENIED_ERROR: [401, '登录失败，请检查用户名和密码。'],
      ER_DBACCESS_DENIED_ERROR: [403, '该用户无权访问配置的数据库。'],
      ER_BAD_DB_ERROR: [503, '配置的数据库不存在，请检查 DB_NAME。']
    };
    const [hlc_status, hlc_msg] = hlc_errors[hlc_error.code] || [503, '无法连接 MySQL，请检查数据库服务和主机配置。'];
    hlc_res.status(hlc_status).json({ code: hlc_status, msg: hlc_msg, data: null });
  }
}

module.exports = { hlc_defaults, hlc_connect };
