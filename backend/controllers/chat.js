// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
const { hlc_sendChat, hlc_sendChatStream, hlc_silicon, hlc_qiniu } = require('../models/chat');

async function hlc_chat(hlc_req, hlc_res) {
  const hlc_service = hlc_req.route.path === '/support' ? hlc_qiniu : hlc_silicon;
  const hlc_messages = hlc_req.body?.messages;
  const hlc_wantStream = hlc_req.body?.stream === true;
  if (
    !Array.isArray(hlc_messages) ||
    !hlc_messages.length ||
    hlc_messages.length > 15 ||
    hlc_messages.at(-1)?.role !== 'user' ||
    !hlc_messages.every(
      hlc_m =>
        ['user', 'assistant'].includes(hlc_m?.role) &&
        typeof hlc_m.content === 'string' &&
        hlc_m.content.trim() &&
        hlc_m.content.length <= 8000
    )
  ) {
    return hlc_res.status(400).json({ code: 400, msg: '请提交有效的聊天消息。', data: null });
  }
  if (!hlc_service.key || /^https?:\/\//i.test(hlc_service.key)) {
    return hlc_res.status(503).json({ code: 503, msg: '后台尚未配置有效的' + hlc_service.name + '密钥。', data: null });
  }

  const hlc_cleanMessages = hlc_messages.map(({ role: hlc_role, content: hlc_content }) => ({
    role: hlc_role,
    content: hlc_content
  }));
  const hlc_abort = new AbortController();
  hlc_res.once('close', () => {
    if (!hlc_res.writableEnded) hlc_abort.abort();
  });

  console.log('LLM 请求', hlc_service.model, hlc_cleanMessages);

  if (hlc_wantStream) {
    hlc_res.status(200);
    hlc_res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    hlc_res.setHeader('Cache-Control', 'no-cache, no-transform');
    hlc_res.setHeader('Connection', 'keep-alive');
    hlc_res.setHeader('X-Accel-Buffering', 'no');
    hlc_res.flushHeaders();
    const hlc_write = (hlc_payload) => {
      if (hlc_res.destroyed || hlc_res.writableEnded) return;
      hlc_res.write('data: ' + JSON.stringify(hlc_payload) + '\n\n');
      if (typeof hlc_res.flush === 'function') hlc_res.flush();
    };
    try {
      const hlc_result = await hlc_sendChatStream(
        hlc_cleanMessages,
        hlc_service,
        hlc_abort.signal,
        {},
        (hlc_piece) => hlc_write({ type: 'delta', text: hlc_piece })
      );
      console.log('LLM 回复', hlc_result.content);
      hlc_write({
        type: 'done',
        data: { reply: hlc_result.content, usage: hlc_result.usage, model: hlc_result.model }
      });
      return hlc_res.end();
    } catch (hlc_error) {
      if (hlc_res.destroyed) return;
      const hlc_msg =
        hlc_error.name === 'AbortError' || hlc_error.name === 'TimeoutError'
          ? '等待回复超时，请重试。'
          : hlc_error.message;
      hlc_write({ type: 'error', code: hlc_error.status || 502, msg: hlc_msg });
      return hlc_res.end();
    }
  }

  try {
    const hlc_result = await hlc_sendChat(hlc_cleanMessages, hlc_service, hlc_abort.signal);
    console.log('LLM 回复', hlc_result.content);
    hlc_res.json({
      code: 0,
      msg: '回复成功',
      data: { reply: hlc_result.content, usage: hlc_result.usage, model: hlc_result.model }
    });
  } catch (hlc_error) {
    if (hlc_res.destroyed) return;
    if (hlc_error.status === 429) {
      if (hlc_error.retryAfter) hlc_res.set('Retry-After', hlc_error.retryAfter);
      return hlc_res.status(429).json({ code: 429, msg: hlc_error.message, data: null });
    }
    const hlc_msg =
      hlc_error.name === 'AbortError' || hlc_error.name === 'TimeoutError'
        ? '等待回复超时，请重试。'
        : hlc_error.code || hlc_error instanceof SyntaxError
          ? hlc_service.name + '服务暂时无法连接，请稍后重试。'
          : hlc_error.message;
    hlc_res.status(502).json({ code: 502, msg: hlc_msg, data: null });
  }
}

module.exports = { hlc_chat };
