// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
const hlc_get = hlc_id => document.getElementById(hlc_id);
const hlc_mode = document.body.dataset.mode;
let hlc_request = null;
let hlc_currentRecord = null;

function hlc_formatBytes(hlc_bytes) {
  const hlc_n = Number(hlc_bytes || 0);
  if (hlc_n < 1024) return hlc_n + ' B';
  if (hlc_n < 1048576) return (hlc_n / 1024).toFixed(1) + ' KB';
  return (hlc_n / 1048576).toFixed(2) + ' MB';
}

function hlc_makeBadge(hlc_text, hlc_tone = '') {
  const hlc_span = document.createElement('span');
  hlc_span.className = 'hlc_badge' + (hlc_tone ? ' ' + hlc_tone : '');
  hlc_span.textContent = hlc_text;
  return hlc_span;
}

async function hlc_read(hlc_response) {
  const hlc_body = await hlc_response.json();
  console.log('接口响应', hlc_body);
  if (!hlc_response.ok || hlc_body.code) {
    throw Object.assign(new Error(hlc_body.msg || '请求失败'), {
      trace: hlc_body.data?.trace,
      payload: hlc_body.data
    });
  }
  return hlc_body.data;
}

async function hlc_loadModels() {
  const hlc_select = hlc_get('model');
  if (!hlc_select) return;
  try {
    const hlc_info = await hlc_read(await fetch('/api/ai/models'));
    hlc_select.replaceChildren();
    for (const hlc_m of hlc_info.models || []) {
      const hlc_suffix = hlc_m.isDefault ? '（默认）' : '';
      const hlc_opt = new Option(hlc_m.label + hlc_suffix, hlc_m.id);
      if (hlc_m.isDefault) hlc_opt.selected = true;
      hlc_select.add(hlc_opt);
    }
  } catch (hlc_error) {
    console.error('加载模型列表失败', hlc_error);
    hlc_select.replaceChildren(new Option('GLM-4-9B（默认）', 'THUDM/GLM-4-9B-0414'));
  }
}

async function hlc_library() {
  const hlc_docs = await hlc_read(await fetch('/api/ai/documents'));
  hlc_get('library').querySelector('summary').textContent = '已入库文件（' + hlc_docs.length + '）';
  const hlc_embeddedCount = hlc_docs.filter(hlc_d => hlc_d.hlc_vector_mode === 'embedding').length;
  const hlc_summaryEl = hlc_get('docSummary');
  if (hlc_summaryEl) {
    hlc_summaryEl.textContent =
      '共 ' + hlc_docs.length + ' 份文档 · 已生成语义向量 ' + hlc_embeddedCount + ' 份';
  }

  hlc_get('docs').replaceChildren();
  for (const hlc_doc of hlc_docs) {
    const hlc_li = document.createElement('li');
    const hlc_info = document.createElement('div');
    hlc_info.className = 'hlc_docInfo';

    const hlc_title = document.createElement('span');
    hlc_title.className = 'hlc_docTitle';
    hlc_title.textContent = hlc_doc.hlc_name;

    const hlc_badges = document.createElement('div');
    hlc_badges.className = 'hlc_docBadges';
    hlc_badges.append(
      hlc_makeBadge(hlc_doc.hlc_parts + ' 个片段'),
      hlc_makeBadge(hlc_formatBytes(hlc_doc.hlc_size)),
      hlc_makeBadge(hlc_doc.hlc_status === 'parsed' ? '已解析' : String(hlc_doc.hlc_status || '已解析'), 'hlc_badgeOk'),
      hlc_makeBadge(
        hlc_doc.hlc_vector_mode === 'embedding' ? 'Embedding 向量' : 'TF-IDF 稀疏',
        hlc_doc.hlc_vector_mode === 'embedding' ? 'hlc_badgeInfo' : ''
      )
    );
    if (hlc_doc.hlc_created_at) {
      hlc_badges.append(hlc_makeBadge(hlc_doc.hlc_created_at));
    }

    hlc_info.append(hlc_title, hlc_badges);

    const hlc_button = document.createElement('button');
    hlc_button.type = 'button';
    hlc_button.textContent = '删除';
    hlc_button.onclick = async () => {
      if (!window.confirm('移除知识库中的“' + hlc_doc.hlc_name + '”？')) return;
      try {
        await hlc_read(await fetch('/api/ai/documents/' + hlc_doc.hlc_id, { method: 'DELETE' }));
        await hlc_library();
      } catch (hlc_error) {
        hlc_fileError(hlc_error);
      }
    };
    hlc_li.append(hlc_info, hlc_button);
    hlc_get('docs').append(hlc_li);
  }
}

function hlc_fileError(hlc_error) {
  console.error(hlc_error);
  hlc_get('fileStatus').textContent = hlc_error.message;
}

if (hlc_mode === 'rag') {
  hlc_library().catch(hlc_fileError);

  hlc_get('reindex').onclick = async () => {
    const hlc_btn = hlc_get('reindex');
    hlc_btn.disabled = true;
    hlc_get('fileStatus').textContent = '正在为知识库文档重建向量索引…';
    try {
      const hlc_res = await hlc_read(await fetch('/api/ai/documents/reindex', { method: 'POST' }));
      hlc_get('fileStatus').textContent =
        '索引重建完成：共 ' + hlc_res.total + ' 份，语义向量 ' + hlc_res.embedded + ' 份，稀疏回退 ' + hlc_res.sparse + ' 份。';
      await hlc_library();
    } catch (hlc_error) {
      hlc_fileError(hlc_error);
    } finally {
      hlc_btn.disabled = false;
    }
  };

  hlc_get('upload').onsubmit = hlc_event => {
    hlc_event.preventDefault();
    const hlc_file = hlc_get('file').files[0];
    if (!hlc_file || hlc_file.size > 2097152 || !/\.(pdf|txt)$/i.test(hlc_file.name)) {
      return hlc_fileError(new Error('请选择 2 MB 以内的 PDF 或 TXT。'));
    }
    const hlc_button = hlc_get('upload').querySelector('button');
    const hlc_progress = hlc_get('uploadProgress');
    const hlc_xhr = new XMLHttpRequest();
    hlc_xhr.open('POST', '/api/ai/documents?name=' + encodeURIComponent(hlc_file.name));
    hlc_xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    hlc_xhr.timeout = 60000;
    hlc_progress.hidden = false;
    hlc_progress.value = 0;

    hlc_xhr.upload.onprogress = hlc_e => {
      const hlc_pct = hlc_e.total ? Math.round((100 * hlc_e.loaded) / hlc_e.total) : 100;
      hlc_progress.value = hlc_pct;
      hlc_get('fileStatus').textContent =
        hlc_e.loaded === hlc_e.total ? '正在解析并生成向量索引…' : '上传中 ' + hlc_pct + '%';
    };
    hlc_xhr.onload = async () => {
      try {
        const hlc_data = JSON.parse(hlc_xhr.responseText);
        console.log('上传响应', hlc_data);
        if (hlc_data.code) throw new Error(hlc_data.msg);
        const hlc_modeText = hlc_data.data.vectorMode === 'embedding' ? 'Embedding 向量' : 'TF-IDF 稀疏';
        hlc_get('fileStatus').textContent =
          hlc_data.msg + ' · ' + hlc_data.data.parts + ' 个片段 · ' + hlc_modeText;
        hlc_get('file').value = '';
        await hlc_library();
      } catch (hlc_error) {
        hlc_fileError(hlc_error);
      }
    };
    hlc_xhr.onerror = hlc_xhr.ontimeout = () => hlc_fileError(new Error('文件上传失败，请检查网络。'));
    hlc_xhr.onloadend = () => {
      hlc_button.disabled = false;
      hlc_progress.hidden = true;
      hlc_progress.value = 0;
    };
    hlc_button.disabled = true;
    hlc_get('fileStatus').textContent = '正在上传…';
    hlc_xhr.send(hlc_file);
  };
}

function hlc_highlightSource(hlc_num) {
  const hlc_cards = hlc_get('sources').querySelectorAll('.hlc_sourceCard');
  for (const hlc_card of hlc_cards) hlc_card.classList.remove('hlc_sourceActive');
  const hlc_target = hlc_get('source-' + hlc_num);
  if (hlc_target) {
    hlc_target.classList.add('hlc_sourceActive');
    hlc_target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function hlc_renderSources(hlc_sources) {
  const hlc_box = hlc_get('sources');
  hlc_box.replaceChildren();
  for (const [hlc_i, hlc_s] of (hlc_sources || []).entries()) {
    const hlc_num = hlc_i + 1;
    const hlc_card = document.createElement('article');
    hlc_card.className = 'hlc_sourceCard';
    hlc_card.id = 'source-' + hlc_num;

    const hlc_head = document.createElement('div');
    hlc_head.className = 'hlc_sourceHead';

    const hlc_title = document.createElement('span');
    hlc_title.textContent = '[' + hlc_num + '] ' + hlc_s.file + ' · 片段 ' + hlc_s.part;

    const hlc_meta = document.createElement('div');
    hlc_meta.className = 'hlc_docBadges';
    if (typeof hlc_s.score === 'number') {
      hlc_meta.append(hlc_makeBadge('相似度 ' + Number(hlc_s.score).toFixed(4)));
    }
    if (hlc_s.method) {
      hlc_meta.append(
        hlc_makeBadge(
          hlc_s.method === 'embedding' ? 'Embedding' : 'TF-IDF',
          hlc_s.method === 'embedding' ? 'hlc_badgeInfo' : ''
        )
      );
    }

    hlc_head.append(hlc_title, hlc_meta);
    const hlc_body = document.createElement('p');
    hlc_body.className = 'hlc_sourceBody';
    hlc_body.textContent = hlc_s.text;

    hlc_card.append(hlc_head, hlc_body);
    hlc_box.append(hlc_card);
  }
}

function hlc_renderMetaBar(hlc_data) {
  const hlc_bar = hlc_get('metaBar');
  if (!hlc_bar) return;
  hlc_bar.replaceChildren();
  const hlc_items = [];

  if (hlc_data.model) hlc_items.push('模型：' + hlc_data.model);
  if (hlc_mode === 'rag' && hlc_data.retrievalMode) {
    const hlc_map = {
      embedding: '语义向量 + TF-IDF',
      hybrid: '混合检索',
      'sparse-tfidf': 'TF-IDF 稀疏检索'
    };
    hlc_items.push('检索：' + (hlc_map[hlc_data.retrievalMode] || hlc_data.retrievalMode));
  }
  const hlc_msTotal = (hlc_data.trace || []).reduce((hlc_s, hlc_t) => hlc_s + Number(hlc_t.ms || 0), 0);
  if (hlc_msTotal > 0) hlc_items.push('耗时：' + hlc_msTotal + ' ms');
  if (hlc_data.usage) {
    const hlc_u = hlc_data.usage;
    hlc_items.push(
      'Token：输入 ' +
        hlc_u.prompt_tokens +
        ' / 输出 ' +
        hlc_u.completion_tokens +
        ' / 合计 ' +
        hlc_u.total_tokens +
        (hlc_u.estimated ? '（估算）' : '')
    );
  }
  if (hlc_data.cost) {
    hlc_items.push(
      hlc_data.cost.is_free ? '费用：免费' : '估算费用：¥' + Number(hlc_data.cost.total_cny || 0).toFixed(6)
    );
  }

  for (const hlc_label of hlc_items) {
    hlc_bar.append(hlc_makeBadge(hlc_label));
  }
  hlc_bar.hidden = hlc_items.length === 0;
}

function hlc_renderReviewCard(hlc_result, hlc_data) {
  const hlc_answer = hlc_get('answer');
  hlc_answer.replaceChildren();
  const hlc_grid = document.createElement('div');
  hlc_grid.className = 'hlc_reviewGrid';

  if (hlc_data.fallback) {
    const hlc_banner = document.createElement('div');
    hlc_banner.className = 'hlc_reviewBanner';
    hlc_banner.textContent =
      '模型两次输出均未通过 JSON 结构校验' +
      (hlc_data.errors?.length ? '（' + hlc_data.errors.join('；') + '）' : '') +
      '，已启用安全兜底结果，请人工复核。';
    hlc_grid.append(hlc_banner);
  }

  const hlc_topRow = document.createElement('div');
  hlc_topRow.className = 'hlc_reviewRow';
  const hlc_sentMap = {
    positive: ['正向评价 (positive)', 'hlc_badgeOk'],
    neutral: ['中性评价 (neutral)', 'hlc_badgeInfo'],
    negative: ['负向评价 (negative)', 'hlc_badgeErr'],
    mixed: ['正负混合 (mixed)', 'hlc_badgeWarn']
  };
  const [hlc_sentLabel, hlc_sentTone] = hlc_sentMap[hlc_result.sentiment] || [hlc_result.sentiment, ''];
  hlc_topRow.append(
    hlc_makeBadge(hlc_sentLabel, hlc_sentTone),
    hlc_makeBadge(
      hlc_result.need_review ? '需要人工复核 (need_review: true)' : '自动通过 (need_review: false)',
      hlc_result.need_review ? 'hlc_badgeWarn' : 'hlc_badgeOk'
    )
  );
  hlc_grid.append(hlc_topRow);

  const hlc_confRow = document.createElement('div');
  hlc_confRow.className = 'hlc_reviewRow';
  const hlc_confLabel = document.createElement('span');
  const hlc_pct = Math.round(Math.max(0, Math.min(1, Number(hlc_result.confidence || 0))) * 100);
  hlc_confLabel.textContent = '置信度：' + Number(hlc_result.confidence || 0).toFixed(2) + '（' + hlc_pct + '%）';
  const hlc_meter = document.createElement('div');
  hlc_meter.className = 'hlc_meter';
  const hlc_fill = document.createElement('div');
  hlc_fill.className = 'hlc_meterFill';
  hlc_fill.style.width = hlc_pct + '%';
  hlc_meter.append(hlc_fill);
  hlc_confRow.append(hlc_confLabel, hlc_meter);
  hlc_grid.append(hlc_confRow);

  const hlc_quote = document.createElement('blockquote');
  hlc_quote.className = 'hlc_mdQuote';
  hlc_quote.textContent = hlc_result.summary || '';
  hlc_grid.append(hlc_quote);

  const hlc_aspTitle = document.createElement('strong');
  hlc_aspTitle.textContent = '评价维度（aspects）';
  const hlc_chips = document.createElement('div');
  hlc_chips.className = 'hlc_chips';
  if ((hlc_result.aspects || []).length) {
    for (const hlc_a of hlc_result.aspects) {
      const hlc_chip = document.createElement('span');
      hlc_chip.className = 'hlc_chip';
      hlc_chip.textContent = hlc_a;
      hlc_chips.append(hlc_chip);
    }
  } else {
    hlc_chips.append(hlc_makeBadge('无'));
  }
  hlc_grid.append(hlc_aspTitle, hlc_chips);

  const hlc_entTitle = document.createElement('strong');
  hlc_entTitle.textContent = '识别实体（entities）';
  hlc_grid.append(hlc_entTitle);
  if ((hlc_result.entities || []).length) {
    const hlc_table = document.createElement('table');
    hlc_table.className = 'hlc_entityTable';
    const hlc_thead = document.createElement('thead');
    const hlc_hr = document.createElement('tr');
    const hlc_th1 = document.createElement('th');
    hlc_th1.textContent = '实体名称';
    const hlc_th2 = document.createElement('th');
    hlc_th2.textContent = '类型';
    hlc_hr.append(hlc_th1, hlc_th2);
    hlc_thead.append(hlc_hr);
    const hlc_tbody = document.createElement('tbody');
    for (const hlc_ent of hlc_result.entities) {
      const hlc_tr = document.createElement('tr');
      const hlc_td1 = document.createElement('td');
      hlc_td1.textContent = hlc_ent.name;
      const hlc_td2 = document.createElement('td');
      hlc_td2.textContent = hlc_ent.type;
      hlc_tr.append(hlc_td1, hlc_td2);
      hlc_tbody.append(hlc_tr);
    }
    hlc_table.append(hlc_thead, hlc_tbody);
    hlc_grid.append(hlc_table);
  } else {
    hlc_grid.append(hlc_makeBadge('未抽取到实体'));
  }

  hlc_answer.append(hlc_grid);

  const hlc_rawWrap = hlc_get('rawJsonWrap');
  const hlc_rawPre = hlc_get('rawJson');
  if (hlc_rawWrap && hlc_rawPre) {
    hlc_rawPre.textContent = JSON.stringify(hlc_result, null, 2);
    hlc_rawWrap.hidden = false;
  }
}

function hlc_updateExportButtons() {
  const hlc_hasRecord = Boolean(hlc_currentRecord?.data);
  const hlc_canDelete = Boolean(hlc_currentRecord?.id);
  if (hlc_get('exportJson')) hlc_get('exportJson').disabled = !hlc_hasRecord;
  if (hlc_get('exportMd')) hlc_get('exportMd').disabled = !hlc_hasRecord;
  if (hlc_get('deleteHistory')) hlc_get('deleteHistory').disabled = !hlc_canDelete;
}

function hlc_render(hlc_data, hlc_inputText = '') {
  if (hlc_mode === 'rag') {
    window.hlc_renderMarkdown(hlc_get('answer'), hlc_data.answer || '', {
      onCite: hlc_highlightSource
    });
    hlc_renderSources(hlc_data.sources);
  } else if (hlc_data.result) {
    hlc_renderReviewCard(hlc_data.result, hlc_data);
    hlc_get('sources').replaceChildren();
  }
  hlc_renderMetaBar(hlc_data);
  hlc_get('trace').textContent = JSON.stringify(hlc_data.trace || [], null, 2);
  hlc_get('evidence').hidden = !(hlc_data.trace && hlc_data.trace.length);
  hlc_get('output').hidden = false;
  hlc_get('status').textContent =
    hlc_mode === 'review' ? (hlc_data.fallback ? '校验失败（已兜底）' : '结构校验通过') : '检索完成';

  hlc_currentRecord = {
    id: hlc_data.id || null,
    mode: hlc_mode,
    input: hlc_inputText || hlc_get('input').value.trim(),
    data: hlc_data
  };
  hlc_updateExportButtons();
}

async function hlc_streamRag(hlc_body, hlc_signal) {
  const hlc_response = await fetch('/api/ai/chat', {
    method: 'POST',
    signal: hlc_signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(hlc_body)
  });

  const hlc_ctype = hlc_response.headers.get('Content-Type') || '';
  if (!hlc_response.ok || hlc_ctype.includes('application/json')) {
    return hlc_read(hlc_response);
  }

  const hlc_reader = hlc_response.body.getReader();
  const hlc_decoder = new TextDecoder('utf-8');
  let hlc_buffer = '';
  let hlc_answerText = '';
  let hlc_finalData = null;

  hlc_get('answer').replaceChildren();
  hlc_get('sources').replaceChildren();
  hlc_get('evidence').hidden = true;
  hlc_get('metaBar').hidden = true;

  const hlc_handleLine = (hlc_line) => {
    const hlc_trimmed = hlc_line.trim();
    if (!hlc_trimmed.startsWith('data:')) return;
    const hlc_jsonStr = hlc_trimmed.slice(5).trim();
    if (!hlc_jsonStr) return;
    let hlc_ev;
    try { hlc_ev = JSON.parse(hlc_jsonStr); } catch { return; }
    if (hlc_ev.type === 'meta') {
      hlc_renderSources(hlc_ev.sources || []);
      hlc_get('output').hidden = false;
      hlc_get('status').textContent = '模型生成中…';
    } else if (hlc_ev.type === 'delta') {
      hlc_answerText += hlc_ev.text || '';
      window.hlc_renderMarkdown(hlc_get('answer'), hlc_answerText, {
        onCite: hlc_highlightSource
      });
      hlc_get('output').hidden = false;
    } else if (hlc_ev.type === 'done') {
      hlc_finalData = hlc_ev.data;
      console.log('接口响应', hlc_finalData);
    } else if (hlc_ev.type === 'error') {
      throw new Error(hlc_ev.msg || '流式输出失败');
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

  if (!hlc_finalData) throw new Error('流式响应提前结束，请重试。');
  return hlc_finalData;
}

hlc_get('input').onkeydown = hlc_e => {
  if (hlc_e.key === 'Enter' && !hlc_e.shiftKey && !hlc_e.isComposing) {
    hlc_e.preventDefault();
    hlc_get('ask').requestSubmit();
  }
};
hlc_get('cancel').onclick = () => hlc_request?.abort();

hlc_get('ask').onsubmit = async hlc_e => {
  hlc_e.preventDefault();
  const hlc_text = hlc_get('input').value.trim();
  if (!hlc_text || hlc_request) return;
  hlc_request = new AbortController();
  hlc_get('send').disabled = true;
  hlc_get('cancel').hidden = false;
  hlc_get('output').hidden = true;
  hlc_get('status').textContent = '处理中…';
  try {
    const hlc_wantStream = hlc_mode === 'rag' && Boolean(hlc_get('stream')?.checked);
    const hlc_body = {
      mode: hlc_mode,
      text: hlc_text,
      model: hlc_get('model')?.value || undefined,
      stream: hlc_wantStream
    };
    console.log('接口请求', hlc_body);
    const hlc_data = hlc_wantStream
      ? await hlc_streamRag(hlc_body, hlc_request.signal)
      : await hlc_read(
          await fetch('/api/ai/chat', {
            method: 'POST',
            signal: hlc_request.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(hlc_body)
          })
        );
    hlc_render(hlc_data, hlc_text);
    await hlc_refreshHistory();
  } catch (hlc_error) {
    console.error(hlc_error);
    if (hlc_error.payload?.result) {
      hlc_render(hlc_error.payload, hlc_text);
    } else if (hlc_error.trace?.length) {
      hlc_get('trace').textContent = JSON.stringify(hlc_error.trace, null, 2);
      hlc_get('evidence').hidden = false;
      hlc_get('evidence').open = true;
      hlc_get('output').hidden = false;
    }
    hlc_get('status').textContent =
      hlc_error.name === 'AbortError' ? '已停止等待。' : hlc_error.message;
  } finally {
    hlc_request = null;
    hlc_get('send').disabled = false;
    hlc_get('cancel').hidden = true;
  }
};

async function hlc_refreshHistory() {
  const hlc_items = await hlc_read(await fetch('/api/ai/history?mode=' + hlc_mode));
  const hlc_select = hlc_get('history');
  hlc_select.replaceChildren(new Option('选择一条记录', ''));
  for (const hlc_item of hlc_items) {
    const hlc_opt = new Option(hlc_item.hlc_input.slice(0, 60), hlc_item.hlc_id);
    if (hlc_currentRecord?.id && Number(hlc_item.hlc_id) === Number(hlc_currentRecord.id)) {
      hlc_opt.selected = true;
    }
    hlc_select.add(hlc_opt);
  }
}

hlc_get('history').onchange = async hlc_e => {
  if (!hlc_e.target.value || hlc_request) return;
  try {
    const hlc_row = await hlc_read(await fetch('/api/ai/history/' + hlc_e.target.value));
    hlc_get('input').value = hlc_row.hlc_input;
    hlc_render({ id: hlc_row.hlc_id, ...hlc_row.hlc_data }, hlc_row.hlc_input);
  } catch (hlc_error) {
    console.error(hlc_error);
    hlc_get('status').textContent = hlc_error.message;
  }
};

if (hlc_get('deleteHistory')) {
  hlc_get('deleteHistory').onclick = async () => {
    if (!hlc_currentRecord?.id) return;
    if (!window.confirm('确认删除当前选中的历史记录？')) return;
    try {
      await hlc_read(await fetch('/api/ai/history/' + hlc_currentRecord.id, { method: 'DELETE' }));
      hlc_currentRecord = null;
      hlc_updateExportButtons();
      hlc_get('output').hidden = true;
      hlc_get('status').textContent = '已删除记录。';
      await hlc_refreshHistory();
    } catch (hlc_error) {
      console.error(hlc_error);
      hlc_get('status').textContent = hlc_error.message;
    }
  };
}

function hlc_downloadFile(hlc_filename, hlc_content, hlc_mime) {
  const hlc_blob = new Blob([hlc_content], { type: hlc_mime });
  const hlc_url = URL.createObjectURL(hlc_blob);
  const hlc_a = document.createElement('a');
  hlc_a.href = hlc_url;
  hlc_a.download = hlc_filename;
  document.body.append(hlc_a);
  hlc_a.click();
  hlc_a.remove();
  URL.revokeObjectURL(hlc_url);
}

if (hlc_get('exportJson')) {
  hlc_get('exportJson').onclick = () => {
    if (!hlc_currentRecord) return;
    hlc_downloadFile(
      'hlc-' + hlc_mode + '-' + Date.now() + '.json',
      JSON.stringify(hlc_currentRecord, null, 2),
      'application/json;charset=utf-8'
    );
  };
}

if (hlc_get('exportMd')) {
  hlc_get('exportMd').onclick = () => {
    if (!hlc_currentRecord) return;
    const hlc_d = hlc_currentRecord.data;
    const hlc_lines = [
      '# ' + (hlc_mode === 'rag' ? '知识库问答记录' : '商业评论结构化分析记录'),
      '',
      '- 模型：' + (hlc_d.model || '未记录'),
      '- 输入：' + hlc_currentRecord.input,
      ''
    ];
    if (hlc_mode === 'rag') {
      hlc_lines.push('## 回答', '', hlc_d.answer || '', '', '## 引用片段', '');
      for (const [hlc_i, hlc_s] of (hlc_d.sources || []).entries()) {
        hlc_lines.push('- [' + (hlc_i + 1) + '] ' + hlc_s.file + ' · 片段 ' + hlc_s.part + '：' + hlc_s.text);
      }
    } else if (hlc_d.result) {
      hlc_lines.push('## 结构化 JSON', '', '```json', JSON.stringify(hlc_d.result, null, 2), '```');
    }
    hlc_downloadFile(
      'hlc-' + hlc_mode + '-' + Date.now() + '.md',
      hlc_lines.join('\n'),
      'text/markdown;charset=utf-8'
    );
  };
}

hlc_loadModels();
hlc_refreshHistory().catch(console.error);
