// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
async function hlc_loadGallery() {
  const hlc_endpoint = document.getElementById('endpoint');
  const hlc_status = document.getElementById('status');
  hlc_endpoint.textContent = 'GET ' + hlc_endpoint.href;
  try {
    const hlc_response = await fetch(hlc_endpoint.href);
    const hlc_payload = await hlc_response.json();
    document.getElementById('json').textContent = JSON.stringify(hlc_payload, null, 2);
    document.getElementById('response').hidden = false;
    if (!hlc_response.ok || hlc_payload.code !== 0) throw new Error(hlc_payload.msg);
    console.log(hlc_payload);
    const hlc_list = document.getElementById('gallery');
    const hlc_template = document.getElementById('card');
    for (const hlc_item of hlc_payload.data.items) {
      const hlc_card = hlc_template.content.cloneNode(true);
      const hlc_img = hlc_card.querySelector('img');
      hlc_img.alt = hlc_item.title;
      hlc_img.addEventListener('load', () => { hlc_img.hidden = false; });
      hlc_img.addEventListener('error', () => { hlc_img.hidden = true; });
      if (hlc_item.img_url) hlc_img.src = hlc_item.img_url;
      hlc_card.querySelector('.hlc_group').textContent = hlc_item.category;
      hlc_card.querySelector('h2').textContent = hlc_item.title;
      hlc_card.querySelector('p').textContent = hlc_item.description;
      const hlc_source = hlc_card.querySelector('a');
      if (/^https?:\/\//i.test(hlc_item.source_url)) {
        hlc_source.href = hlc_item.source_url;
        hlc_source.hidden = false;
      }
      hlc_list.append(hlc_card);
    }
    const hlc_total = hlc_payload.data.items.length;
    hlc_status.textContent = hlc_total ? '共 ' + hlc_total + ' 组图文' : '暂无图文。';
  } catch (hlc_error) {
    console.error(hlc_error);
    hlc_status.textContent = '图文加载失败。' + hlc_error.message;
  }
}
hlc_loadGallery();
