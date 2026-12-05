// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_form = document.querySelector('#connection');
const hlc_user = document.querySelector('#username');
const hlc_password = document.querySelector('#password');
const hlc_button = hlc_form.querySelector('button');
const hlc_result = document.querySelector('#result');

function hlc_show(hlc_state, hlc_message) {
  hlc_result.dataset.state = hlc_state;
  hlc_result.textContent = hlc_message;
}

async function hlc_loadDefaults() {
  hlc_button.disabled = true;
  try {
    const hlc_response = await fetch('/api/database/defaults');
    const hlc_payload = await hlc_response.json();
    if (!hlc_response.ok || hlc_payload.code !== 0) throw new Error(hlc_payload.msg);
    if (!hlc_user.value) hlc_user.value = hlc_payload.data.username;
    if (!hlc_password.value) hlc_password.value = hlc_payload.data.password;
    console.log(hlc_payload.msg);
  } catch (hlc_error) {
    console.error(hlc_error);
    hlc_show('error', '未能载入默认值，请手动输入并确认后台已启动。');
  } finally {
    hlc_button.disabled = false;
  }
}

hlc_form.addEventListener('submit', async (hlc_event) => {
  hlc_event.preventDefault();
  if (hlc_button.disabled) return;
  hlc_button.disabled = true;
  hlc_show('pending', '正在连接 MySQL…');
  try {
    const hlc_response = await fetch('/api/db-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: hlc_user.value, password: hlc_password.value })
    });
    const hlc_payload = await hlc_response.json();
    if (!hlc_response.ok || hlc_payload.code !== 0) throw new Error(hlc_payload.msg);
    console.log(hlc_payload);
    hlc_show('success', hlc_payload.msg + '，MySQL 版本：' + hlc_payload.data.version);
  } catch (hlc_error) {
    console.error(hlc_error);
    hlc_show('error', hlc_error instanceof TypeError || hlc_error instanceof SyntaxError
      ? '无法访问连接接口，请确认后台已启动。' : hlc_error.message);
  } finally {
    hlc_button.disabled = false;
  }
});

hlc_loadDefaults();
