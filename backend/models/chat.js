// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
const hlc_https = require('node:https');

const hlc_agents = new Map();

function hlc_agentFor(hlc_proxy) {
  const hlc_key = hlc_proxy || process.env.HTTPS_PROXY || '';
  if (!hlc_agents.has(hlc_key)) {
    hlc_agents.set(
      hlc_key,
      new hlc_https.Agent({ keepAlive: true, proxyEnv: { HTTPS_PROXY: hlc_key || undefined } })
    );
  }
  return hlc_agents.get(hlc_key);
}

const hlc_silicon = {
  name: '硅基流动',
  key: process.env.SILICONFLOW_API_KEY,
  model: process.env.SILICONFLOW_MODEL || 'THUDM/GLM-4-9B-0414',
  url: 'https://api.siliconflow.cn/v1/chat/completions',
  chatUrl: 'https://api.siliconflow.cn/v1/chat/completions',
  embedUrl: 'https://api.siliconflow.cn/v1/embeddings',
  embedModel: process.env.LLM_EMBEDDING_MODEL || 'BAAI/bge-m3',
  agent: hlc_agentFor(process.env.SILICONFLOW_PROXY)
};

const hlc_qiniu = {
  name: '七牛',
  key: process.env.QINIU_API_KEY,
  model: 'qiniu/conatus-free',
  url: 'https://api.qnaigc.com/v1/chat/completions',
  chatUrl: 'https://api.qnaigc.com/v1/chat/completions',
  agent: hlc_agentFor(process.env.QINIU_PROXY),
  instruction: '你是潮汐图集的在线客服，用简洁中文帮助访客使用项目。首页提供数据库连接、科技新闻、行星图鉴、AI 聊天、在线客服、知识库问答和商业评论分析入口。先理解问题，必要时询问细节。不要索要密码或密钥；不要声称已查看账户、创建工单或完成后台操作。'
};

const hlc_presetCatalog = [
  { id: 'THUDM/GLM-4-9B-0414', label: 'GLM-4-9B（免费）', inputPer1M: 0, outputPer1M: 0, isFree: true },
  { id: 'Qwen/Qwen2.5-7B-Instruct', label: 'Qwen2.5-7B（免费）', inputPer1M: 0, outputPer1M: 0, isFree: true },
  { id: 'Qwen/Qwen3-8B', label: 'Qwen3-8B（免费）', inputPer1M: 0, outputPer1M: 0, isFree: true },
  { id: 'deepseek-ai/DeepSeek-V3', label: 'DeepSeek-V3', inputPer1M: 2, outputPer1M: 8, isFree: false }
];

function hlc_getModels() {
  const hlc_defaultId = (process.env.LLM_MODEL || hlc_silicon.model).trim();
  const hlc_catalogMap = new Map(hlc_presetCatalog.map(hlc_item => [hlc_item.id, hlc_item]));
  const hlc_seen = new Set();
  const hlc_list = [];

  const hlc_pushModel = (hlc_id, hlc_isDefault = false) => {
    if (!hlc_id || hlc_seen.has(hlc_id)) return;
    hlc_seen.add(hlc_id);
    const hlc_known = hlc_catalogMap.get(hlc_id);
    hlc_list.push({
      id: hlc_id,
      label: hlc_known ? hlc_known.label : hlc_id,
      inputPer1M: hlc_known ? hlc_known.inputPer1M : 0,
      outputPer1M: hlc_known ? hlc_known.outputPer1M : 0,
      isFree: hlc_known ? hlc_known.isFree : false,
      isDefault: hlc_isDefault
    });
  };

  hlc_pushModel(hlc_defaultId, true);
  for (const hlc_item of hlc_presetCatalog) hlc_pushModel(hlc_item.id, false);
  const hlc_extra = (process.env.LLM_MODELS || '').split(',').map(hlc_s => hlc_s.trim()).filter(Boolean);
  for (const hlc_id of hlc_extra) hlc_pushModel(hlc_id, false);
  return hlc_list;
}

function hlc_resolveLlmService(hlc_overrideModel) {
  if (hlc_overrideModel !== undefined && hlc_overrideModel !== null && hlc_overrideModel !== '') {
    if (typeof hlc_overrideModel !== 'string' || !/^[A-Za-z0-9._/-]{2,120}$/.test(hlc_overrideModel.trim())) {
      throw Object.assign(new Error('模型名称格式无效。'), { status: 400 });
    }
  }
  const hlc_base = (process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1').trim().replace(/\/+$/, '');
  if (!hlc_base.startsWith('https://')) {
    throw Object.assign(new Error('LLM_BASE_URL 需要使用 HTTPS。'), { status: 503 });
  }
  let hlc_host = '';
  try {
    hlc_host = new URL(hlc_base).hostname;
  } catch {
    throw Object.assign(new Error('LLM_BASE_URL 配置无效。'), { status: 503 });
  }
  const hlc_isSilicon = hlc_host === 'api.siliconflow.cn';
  const hlc_proxy = hlc_isSilicon
    ? (process.env.LLM_PROXY || process.env.SILICONFLOW_PROXY)
    : process.env.LLM_PROXY;
  const hlc_key = process.env.LLM_API_KEY || (hlc_isSilicon ? process.env.SILICONFLOW_API_KEY : '') || '';
  const hlc_model = (typeof hlc_overrideModel === 'string' && hlc_overrideModel.trim())
    ? hlc_overrideModel.trim()
    : (process.env.LLM_MODEL || hlc_silicon.model);
  const hlc_chatUrl = hlc_base + '/chat/completions';

  return {
    name: hlc_isSilicon ? '硅基流动' : '模型服务',
    key: hlc_key,
    model: hlc_model,
    url: hlc_chatUrl,
    chatUrl: hlc_chatUrl,
    embedUrl: hlc_base + '/embeddings',
    embedModel: process.env.LLM_EMBEDDING_MODEL || 'BAAI/bge-m3',
    agent: hlc_agentFor(hlc_proxy)
  };
}

function hlc_estimateTokens(hlc_text) {
  if (typeof hlc_text !== 'string' || !hlc_text) return 0;
  const hlc_han = (hlc_text.match(/[\p{Script=Han}]/gu) || []).length;
  const hlc_other = hlc_text.length - hlc_han;
  return Math.ceil(hlc_han + hlc_other / 3.5);
}

function hlc_normalizeUsage(hlc_rawUsage, hlc_messages, hlc_replyText) {
  if (
    hlc_rawUsage &&
    Number.isFinite(hlc_rawUsage.prompt_tokens) &&
    Number.isFinite(hlc_rawUsage.completion_tokens)
  ) {
    const hlc_prompt = Number(hlc_rawUsage.prompt_tokens);
    const hlc_completion = Number(hlc_rawUsage.completion_tokens);
    const hlc_total = Number.isFinite(hlc_rawUsage.total_tokens)
      ? Number(hlc_rawUsage.total_tokens)
      : hlc_prompt + hlc_completion;
    return {
      prompt_tokens: hlc_prompt,
      completion_tokens: hlc_completion,
      total_tokens: hlc_total,
      estimated: false
    };
  }
  const hlc_prompt = (Array.isArray(hlc_messages) ? hlc_messages : []).reduce(
    (hlc_sum, hlc_m) => hlc_sum + 4 + hlc_estimateTokens(hlc_m?.content || ''),
    0
  );
  const hlc_completion = hlc_estimateTokens(hlc_replyText);
  return {
    prompt_tokens: hlc_prompt,
    completion_tokens: hlc_completion,
    total_tokens: hlc_prompt + hlc_completion,
    estimated: true
  };
}

function hlc_estimateCost(hlc_modelId, hlc_usage) {
  const hlc_match = hlc_getModels().find(hlc_m => hlc_m.id === hlc_modelId);
  const hlc_inputRate = hlc_match ? hlc_match.inputPer1M : 0;
  const hlc_outputRate = hlc_match ? hlc_match.outputPer1M : 0;
  const hlc_isFree = hlc_match ? hlc_match.isFree : (hlc_inputRate === 0 && hlc_outputRate === 0);
  const hlc_prompt = Number(hlc_usage?.prompt_tokens || 0);
  const hlc_completion = Number(hlc_usage?.completion_tokens || 0);
  const hlc_totalCny = Number(
    ((hlc_prompt / 1e6) * hlc_inputRate + (hlc_completion / 1e6) * hlc_outputRate).toFixed(6)
  );
  return {
    currency: 'CNY',
    input_per_1m: hlc_inputRate,
    output_per_1m: hlc_outputRate,
    total_cny: hlc_totalCny,
    is_free: hlc_isFree
  };
}

function hlc_parseUpstreamError(hlc_statusCode, hlc_headers, hlc_text, hlc_serviceName) {
  let hlc_detail;
  try { hlc_detail = JSON.parse(hlc_text); } catch { /* 上游错误响应可能非 JSON */ }
  if (hlc_statusCode === 429) {
    const hlc_reason = hlc_detail?.error?.code;
    let hlc_message = '暂时限制了请求，请稍后重试。';
    if (hlc_reason === 'insufficient_quota') hlc_message = '可用额度不足，请检查账号额度。';
    if (hlc_reason === 'free_campaign_global_limit') hlc_message = '免费模型当前请求量已达全局上限，请稍后重试。';
    const hlc_error = new Error(hlc_serviceName + hlc_message);
    hlc_error.status = 429;
    hlc_error.retryAfter = hlc_headers['retry-after'];
    return hlc_error;
  }
  const hlc_reasons = { 401: '密钥验证失败。', 402: '账号额度不足。', 403: '账号无权调用该模型。' };
  const hlc_upstreamMsg = hlc_detail?.error?.message || hlc_detail?.message;
  const hlc_tail = hlc_upstreamMsg ? '（' + String(hlc_upstreamMsg).slice(0, 120) + '）' : '';
  const hlc_error = new Error(
    hlc_serviceName + (hlc_reasons[hlc_statusCode] || '返回错误（HTTP ' + hlc_statusCode + '）。') + hlc_tail
  );
  hlc_error.status = hlc_statusCode >= 500 ? 502 : hlc_statusCode;
  return hlc_error;
}

function hlc_combinedSignal(hlc_signal, hlc_ms = 60000) {
  const hlc_timeout = AbortSignal.timeout(hlc_ms);
  return hlc_signal ? AbortSignal.any([hlc_signal, hlc_timeout]) : hlc_timeout;
}

async function hlc_openRequest(hlc_url, hlc_service, hlc_body, hlc_signal, hlc_timeoutMs = 60000) {
  return new Promise((hlc_resolve, hlc_reject) => {
    const hlc_req = hlc_https.request(hlc_url, {
      agent: hlc_service.agent,
      method: 'POST',
      signal: hlc_combinedSignal(hlc_signal, hlc_timeoutMs),
      headers: {
        Authorization: 'Bearer ' + hlc_service.key,
        'Content-Type': 'application/json'
      }
    }, hlc_resolve);
    hlc_req.on('error', hlc_reject);
    hlc_req.end(hlc_body);
  });
}

function hlc_buildChatMessages(hlc_messages, hlc_service) {
  return hlc_service.instruction
    ? [{ role: 'system', content: hlc_service.instruction }, ...hlc_messages]
    : hlc_messages;
}

async function hlc_sendChat(hlc_messages, hlc_service = hlc_silicon, hlc_signal, hlc_options = {}) {
  const hlc_fullMessages = hlc_buildChatMessages(hlc_messages, hlc_service);
  const hlc_payload = {
    model: hlc_service.model,
    messages: hlc_fullMessages,
    max_tokens: hlc_options.maxTokens ?? 768,
    stream: false
  };
  if (typeof hlc_options.temperature === 'number') {
    hlc_payload.temperature = hlc_options.temperature;
  }
  const hlc_response = await hlc_openRequest(
    hlc_service.chatUrl || hlc_service.url,
    hlc_service,
    JSON.stringify(hlc_payload),
    hlc_signal,
    60000
  );
  let hlc_text = '';
  hlc_response.setEncoding('utf8');
  for await (const hlc_chunk of hlc_response) hlc_text += hlc_chunk;
  if (hlc_response.statusCode !== 200) {
    throw hlc_parseUpstreamError(hlc_response.statusCode, hlc_response.headers, hlc_text, hlc_service.name);
  }
  const hlc_parsed = JSON.parse(hlc_text);
  const hlc_reply = hlc_parsed.choices?.[0]?.message?.content;
  if (typeof hlc_reply !== 'string' || !hlc_reply.trim()) {
    throw new Error('模型未返回文本，请重试。');
  }
  return {
    content: hlc_reply,
    usage: hlc_normalizeUsage(hlc_parsed.usage, hlc_fullMessages, hlc_reply),
    model: hlc_parsed.model || hlc_service.model
  };
}

async function hlc_sendChatStream(hlc_messages, hlc_service = hlc_silicon, hlc_signal, hlc_options = {}, hlc_onDelta) {
  const hlc_fullMessages = hlc_buildChatMessages(hlc_messages, hlc_service);
  const hlc_payload = {
    model: hlc_service.model,
    messages: hlc_fullMessages,
    max_tokens: hlc_options.maxTokens ?? 768,
    stream: true
  };
  if (typeof hlc_options.temperature === 'number') {
    hlc_payload.temperature = hlc_options.temperature;
  }
  const hlc_response = await hlc_openRequest(
    hlc_service.chatUrl || hlc_service.url,
    hlc_service,
    JSON.stringify(hlc_payload),
    hlc_signal,
    60000
  );
  if (hlc_response.statusCode !== 200) {
    let hlc_errText = '';
    hlc_response.setEncoding('utf8');
    for await (const hlc_chunk of hlc_response) hlc_errText += hlc_chunk;
    throw hlc_parseUpstreamError(hlc_response.statusCode, hlc_response.headers, hlc_errText, hlc_service.name);
  }

  let hlc_buffer = '';
  let hlc_content = '';
  let hlc_rawUsage = null;
  let hlc_actualModel = hlc_service.model;
  let hlc_done = false;

  const hlc_processLine = (hlc_line) => {
    const hlc_trimmed = hlc_line.trim();
    if (!hlc_trimmed || !hlc_trimmed.startsWith('data:')) return;
    const hlc_dataStr = hlc_trimmed.slice(5).trim();
    if (hlc_dataStr === '[DONE]') {
      hlc_done = true;
      return;
    }
    let hlc_packet;
    try { hlc_packet = JSON.parse(hlc_dataStr); } catch { return; }
    if (hlc_packet.model) hlc_actualModel = hlc_packet.model;
    if (hlc_packet.usage) hlc_rawUsage = hlc_packet.usage;
    const hlc_delta = hlc_packet.choices?.[0]?.delta?.content;
    if (typeof hlc_delta === 'string' && hlc_delta.length > 0) {
      hlc_content += hlc_delta;
      if (typeof hlc_onDelta === 'function') hlc_onDelta(hlc_delta);
    }
  };

  hlc_response.setEncoding('utf8');
  for await (const hlc_chunk of hlc_response) {
    hlc_buffer += hlc_chunk;
    const hlc_lines = hlc_buffer.split(/\r?\n/);
    hlc_buffer = hlc_lines.pop() || '';
    for (const hlc_line of hlc_lines) {
      hlc_processLine(hlc_line);
      if (hlc_done) break;
    }
    if (hlc_done) break;
  }
  if (!hlc_done && hlc_buffer.trim()) {
    hlc_processLine(hlc_buffer);
  }
  if (!hlc_content.trim()) {
    throw new Error('模型流式输出未返回有效文本，请重试。');
  }
  return {
    content: hlc_content,
    usage: hlc_normalizeUsage(hlc_rawUsage, hlc_fullMessages, hlc_content),
    model: hlc_actualModel
  };
}

async function hlc_embedTexts(hlc_texts, hlc_service, hlc_signal) {
  if (!Array.isArray(hlc_texts) || !hlc_texts.length) return [];
  if (!hlc_service?.key || !hlc_service?.embedUrl) {
    throw new Error('缺少向量化服务配置。');
  }
  const hlc_vectors = [];
  for (let hlc_i = 0; hlc_i < hlc_texts.length; hlc_i += 16) {
    const hlc_batch = hlc_texts.slice(hlc_i, hlc_i + 16);
    const hlc_response = await hlc_openRequest(
      hlc_service.embedUrl,
      hlc_service,
      JSON.stringify({ model: hlc_service.embedModel || 'BAAI/bge-m3', input: hlc_batch }),
      hlc_signal,
      15000
    );
    let hlc_text = '';
    hlc_response.setEncoding('utf8');
    for await (const hlc_chunk of hlc_response) hlc_text += hlc_chunk;
    if (hlc_response.statusCode !== 200) {
      throw hlc_parseUpstreamError(hlc_response.statusCode, hlc_response.headers, hlc_text, hlc_service.name);
    }
    const hlc_parsed = JSON.parse(hlc_text);
    const hlc_items = Array.isArray(hlc_parsed.data)
      ? [...hlc_parsed.data].sort((hlc_a, hlc_b) => hlc_a.index - hlc_b.index)
      : [];
    if (hlc_items.length !== hlc_batch.length) {
      throw new Error('向量接口返回条数不匹配。');
    }
    for (const hlc_item of hlc_items) {
      if (!Array.isArray(hlc_item.embedding) || !hlc_item.embedding.length) {
        throw new Error('向量接口返回空向量。');
      }
      hlc_vectors.push(hlc_item.embedding.map(hlc_v => Number(Number(hlc_v).toFixed(6))));
    }
  }
  return hlc_vectors;
}

module.exports = {
  hlc_sendChat,
  hlc_sendChatStream,
  hlc_embedTexts,
  hlc_resolveLlmService,
  hlc_getModels,
  hlc_estimateCost,
  hlc_normalizeUsage,
  hlc_silicon,
  hlc_qiniu
};
