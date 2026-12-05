// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
async function hlc_loadNews() {
  const hlc_status = document.getElementById('status');
  const hlc_template = document.getElementById('story');
  try {
    const hlc_endpoint = document.getElementById('endpoint');
    hlc_endpoint.textContent = 'GET ' + hlc_endpoint.href;
    const hlc_response = await fetch(hlc_endpoint.href);
    const hlc_payload = await hlc_response.json();
    document.getElementById('json').textContent = JSON.stringify(hlc_payload, null, 2);
    document.getElementById('response').hidden = false;
    if (!hlc_response.ok || hlc_payload.code !== 0) throw new Error(hlc_payload.msg);
    console.log(hlc_payload);
    const hlc_items = hlc_payload.data.items;
    const hlc_list = document.getElementById('stories');
    for (const hlc_item of hlc_items) {
      const hlc_story = hlc_template.content.cloneNode(true);
      const hlc_date = hlc_story.querySelector('time');
      hlc_date.dateTime = hlc_item.publish_time.replace(' ', 'T');
      hlc_date.textContent = hlc_item.publish_time.replace(/ 00:00:00$/, '');
      const hlc_source = hlc_story.querySelector('.hlc_source');
      hlc_source.textContent = hlc_item.source;
      if (/^https?:\/\//i.test(hlc_item.source_url)) hlc_source.href = hlc_item.source_url;
      hlc_story.querySelector('h2').textContent = hlc_item.title;
      hlc_story.querySelector('.hlc_summary').textContent = hlc_item.summary;
      hlc_list.append(hlc_story);
    }
    hlc_status.textContent = hlc_items.length ? '共 ' + hlc_items.length + ' 条 · 按发布日期排序' : '暂无科技新闻。';
  } catch (hlc_error) {
    console.error(hlc_error);
    hlc_status.textContent = '新闻加载失败。' + (hlc_error.message || '请刷新重试。');
  }
}

hlc_loadNews();
