// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_path = require('node:path');
const hlc_express = require('express');
const hlc_cors = require('cors');

require('dotenv').config({ path: hlc_path.join(__dirname, '.env'), quiet: true });
const hlc_app = hlc_express();
hlc_app.use(hlc_cors());
hlc_app.use('/api', require('./routes/database'));
hlc_app.use('/api', require('./routes/status'));
hlc_app.use('/api', require('./routes/news'));
hlc_app.use('/api', require('./routes/gallery'));
hlc_app.use('/api', require('./routes/chat'));
hlc_app.use('/api', require('./routes/lab'));
hlc_app.use('/api', (hlc_req, hlc_res) => {
  hlc_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});
hlc_app.use(hlc_express.static(hlc_path.join(__dirname, '../frontend')));
if (require.main === module) {
  hlc_app.listen(8908, (hlc_error) => {
    if (hlc_error) throw hlc_error;
    console.log('潮汐图集 http://localhost:8908');
  });
}
module.exports = hlc_app;
