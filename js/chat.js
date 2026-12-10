// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
const hlc_log = document.querySelector('#messages');
const hlc_input = document.querySelector('#prompt');
const hlc_clear = document.querySelector('#clear');
const hlc_export = document.querySelector('#export');
const hlc_send = document.querySelector('#send');
const hlc_cancel = document.querySelector('#cancel');
const hlc_status = document.querySelector('#status');
const hlc_form = document.querySelector('form');
const hlc_history = [];
let hlc_abort = null;

function hlc_bubble(hlc_role, hlc_text, hlc_markdown = false) {
  document.querySelector('#empty').hidden = true;
  const hlc_box = document.createElement('div');
  hlc_box.className = 'hlc_message';
  hlc_box.dataset.role = hlc_role;
  const hlc_author = document.createElement('small');
  hlc_author.textContent = hlc_role === 'user' ? '你' : hlc_log.dataset.assistant || 'AI 助手';
  const hlc_body = document.createElement('div');
  hlc_body.className = 'hlc_messageBody';
  if (hlc_markdown && typeof window.hlc_renderMarkdown === 'function') {
    window.hlc_renderMarkdown(hlc_body, hlc_text);
  } else {
    const hlc_p = document.createElement('p');
    hlc_p.textContent = hlc_text;
    hlc_body.append(hlc_p);
  }
  hlc_box.append(hlc_author, hlc_body);
  hlc_log.append(hlc_box);
  hlc_log.scrollTop = hlc_log.scrollHeight;
  return hlc_box;
}

function hlc_syncButtons() {
  const hlc_empty = hlc_history.length === 0;
  hlc_clear.disabled = hlc_empty;
  if (hlc_export) hlc_export.disabled = hlc_empty;
}

hlc_clear.addEventListener('click', () => {
  hlc_history.length = 0;
  hlc_log.querySelectorAll('.hlc_message').forEach(hlc_node => hlc_node.remove());
  document.querySelector('#empty').hidden = false;
  hlc_syncButtons();
  hlc_status.dataset.error = 'false';
  hlc_status.textContent = '';
  hlc_input.focus();
});

if (hlc_export) {
  hlc_export.addEventListener('click', () => {
    if (!hlc_history.length) return;
    const hlc_lines = ['# ' + document.title, ''];
    for (const hlc_m of hlc_history) {
      hlc_lines.push('## ' + (hlc_m.role === 'user' ? '用户' : '助手'), '', hlc_m.content, '');
    }
    const hlc_blob = new Blob([hlc_lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const hlc_url = URL.createObjectURL(hlc_blob);
    const hlc_a = document.createElement('a');
    hlc_a.href = hlc_url;
    hlc_a.download = 'hlc-chat-' + Date.now() + '.md';
    document.body.append(hlc_a);
    hlc_a.click();
    hlc_a.remove();
    URL.revokeObjectURL(hlc_url);
  });
}

hlc_input.addEventListener('keydown', hlc_e => {
  if (hlc_e.key === 'Enter' && !hlc_e.shiftKey && !hlc_e.isComposing) {
    hlc_e.preventDefault();
    hlc_form.requestSubmit();
  }
});

if (hlc_cancel) {
  hlc_cancel.addEventListener('click', () => hlc_abort?.abort());
}

hlc_form.addEventListener('submit', async hlc_event => {
  hlc_event.preventDefault();
  const hlc_text = hlc_input.value.trim();
  if (!hlc_text || hlc_send.disabled) return;
  const hlc_message = { role: 'user', content: hlc_text };
  const hlc_pendingUser = hlc_bubble('user', hlc_text);
  let hlc_pendingBot = null;

  hlc_abort = new AbortController();
  hlc_input.readOnly = hlc_send.disabled = hlc_clear.disabled = true;
  if (hlc_export) hlc_export.disabled = true;
  if (hlc_cancel) hlc_cancel.hidden = false;
  hlc_input.value = '';
  hlc_status.dataset.error = 'false';
  hlc_status.textContent = '正在等待回复…';

  let hlc_retryAt = 0;
  try {
    const hlc_payload = { messages: [...hlc_history.slice(-14), hlc_message], stream: true };
    console.log('接口请求', hlc_payload);
    const hlc_response = await fetch(hlc_event.currentTarget.action, {
      method: 'POST',
      signal: hlc_abort.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hlc_payload)
    });

    if (hlc_response.status === 429) {
      const hlc_wait = hlc_response.headers.get('Retry-After') || '';
      hlc_retryAt = /^\d+$/.test(hlc_wait) ? Date.now() + Number(hlc_wait) * 1000 : Date.parse(hlc_wait);
    }

    const hlc_ctype = hlc_response.headers.get('Content-Type') || '';
    let hlc_doneData = null;

    if (!hlc_response.ok || hlc_ctype.includes('application/json')) {
      const hlc_result = await hlc_response.json();
      console.log('接口响应', hlc_result);
      if (!hlc_response.ok || hlc_result.code !== 0) throw new Error(hlc_result.msg);
      hlc_doneData = hlc_result.data;
      hlc_bubble('assistant', hlc_doneData.reply, true);
    } else {
      hlc_pendingBot = hlc_bubble('assistant', '', true);
      const hlc_botBody = hlc_pendingBot.querySelector('.hlc_messageBody');
      const hlc_reader = hlc_response.body.getReader();
      const hlc_decoder = new TextDecoder('utf-8');
      let hlc_buffer = '';
      let hlc_acc = '';

      const hlc_handleLine = (hlc_line) => {
        const hlc_trimmed = hlc_line.trim();
        if (!hlc_trimmed.startsWith('data:')) return;
        const hlc_str = hlc_trimmed.slice(5).trim();
        if (!hlc_str) return;
        let hlc_ev;
        try { hlc_ev = JSON.parse(hlc_str); } catch { return; }
        if (hlc_ev.type === 'delta') {
          hlc_acc += hlc_ev.text || '';
          window.hlc_renderMarkdown(hlc_botBody, hlc_acc);
          hlc_log.scrollTop = hlc_log.scrollHeight;
        } else if (hlc_ev.type === 'done') {
          hlc_doneData = hlc_ev.data;
          console.log('接口响应', hlc_doneData);
        } else if (hlc_ev.type === 'error') {
          throw new Error(hlc_ev.msg || '回复失败');
        }
      };

      while (true) {
        const { value: hlc_chunk, done: hlc_done } = await hlc_reader.read();
        if (hlc_done) break;
        hlc_buffer += hlc_decoder.decode(hlc_chunk, { stream: true });
        const hlc_lines = hlc_buffer.split(/\r?\n/);
        hlc_buffer = hlc_lines.pop() || '';
        for (const hlc_line of hlc_lines) hlc_handleLine(hlc_line);
      }
      hlc_buffer += hlc_decoder.decode();
      if (hlc_buffer.trim()) hlc_handleLine(hlc_buffer);
      if (!hlc_doneData) throw new Error('流式响应提前结束，请重试。');
    }

    hlc_history.push(hlc_message, { role: 'assistant', content: hlc_doneData.reply });
    if (hlc_doneData.usage) {
      const hlc_u = hlc_doneData.usage;
      hlc_status.textContent =
        'Token：输入 ' +
        hlc_u.prompt_tokens +
        ' / 输出 ' +
        hlc_u.completion_tokens +
        ' / 合计 ' +
        hlc_u.total_tokens +
        (hlc_u.estimated ? '（估算）' : '');
    } else {
      hlc_status.textContent = '';
    }
  } catch (hlc_error) {
    console.error(hlc_error);
    hlc_pendingUser.remove();
    hlc_pendingBot?.remove();
    document.querySelector('#empty').hidden = hlc_history.length > 0;
    hlc_input.value = hlc_text;
    hlc_status.dataset.error = 'true';
    hlc_status.textContent = hlc_error.name === 'AbortError' ? '已停止等待。' : hlc_error.message;
  } finally {
    hlc_abort = null;
    hlc_input.readOnly = hlc_send.disabled = false;
    if (hlc_cancel) hlc_cancel.hidden = true;
    if (Number.isFinite(hlc_retryAt) && hlc_retryAt > Date.now()) {
      hlc_send.disabled = true;
      const hlc_tick = () => {
        const hlc_seconds = Math.ceil((hlc_retryAt - Date.now()) / 1000);
        if (hlc_seconds > 0) {
          hlc_status.textContent = '服务限流，可在 ' + hlc_seconds + ' 秒后重试。';
          window.setTimeout(hlc_tick, 1000);
        } else {
          hlc_send.disabled = false;
          hlc_status.textContent = '可以重新发送了。';
        }
      };
      hlc_tick();
    }
    hlc_syncButtons();
    hlc_input.focus();
  }
});
