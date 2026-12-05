// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
(function () {
  function hlc_appendInline(hlc_parent, hlc_text, hlc_options) {
    const hlc_pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[(\d+)\])/g;
    let hlc_last = 0;
    let hlc_match;
    while ((hlc_match = hlc_pattern.exec(hlc_text)) !== null) {
      if (hlc_match.index > hlc_last) {
        hlc_parent.append(document.createTextNode(hlc_text.slice(hlc_last, hlc_match.index)));
      }
      const hlc_token = hlc_match[0];
      if (hlc_token.startsWith('`') && hlc_token.endsWith('`')) {
        const hlc_code = document.createElement('code');
        hlc_code.className = 'hlc_inlineCode';
        hlc_code.textContent = hlc_token.slice(1, -1);
        hlc_parent.append(hlc_code);
      } else if (hlc_token.startsWith('**') && hlc_token.endsWith('**')) {
        const hlc_strong = document.createElement('strong');
        hlc_strong.textContent = hlc_token.slice(2, -2);
        hlc_parent.append(hlc_strong);
      } else if (hlc_match[2] && typeof hlc_options?.onCite === 'function') {
        const hlc_num = Number(hlc_match[2]);
        const hlc_btn = document.createElement('button');
        hlc_btn.type = 'button';
        hlc_btn.className = 'hlc_cite';
        hlc_btn.dataset.cite = String(hlc_num);
        hlc_btn.textContent = hlc_token;
        hlc_btn.addEventListener('click', () => hlc_options.onCite(hlc_num));
        hlc_parent.append(hlc_btn);
      } else {
        hlc_parent.append(document.createTextNode(hlc_token));
      }
      hlc_last = hlc_pattern.lastIndex;
    }
    if (hlc_last < hlc_text.length) {
      hlc_parent.append(document.createTextNode(hlc_text.slice(hlc_last)));
    }
  }

  function hlc_renderTextBlock(hlc_container, hlc_blockText, hlc_options) {
    const hlc_lines = hlc_blockText.split(/\r?\n/);
    let hlc_i = 0;
    while (hlc_i < hlc_lines.length) {
      const hlc_line = hlc_lines[hlc_i];
      if (!hlc_line.trim()) {
        hlc_i++;
        continue;
      }
      const hlc_heading = hlc_line.match(/^(#{1,3})\s+(.+)$/);
      if (hlc_heading) {
        const hlc_level = Math.min(4, hlc_heading[1].length + 2);
        const hlc_el = document.createElement('h' + hlc_level);
        hlc_el.className = 'hlc_mdHeading';
        hlc_appendInline(hlc_el, hlc_heading[2].trim(), hlc_options);
        hlc_container.append(hlc_el);
        hlc_i++;
        continue;
      }
      if (/^\s*[-*]\s+/.test(hlc_line)) {
        const hlc_ul = document.createElement('ul');
        hlc_ul.className = 'hlc_mdList';
        while (hlc_i < hlc_lines.length && /^\s*[-*]\s+/.test(hlc_lines[hlc_i])) {
          const hlc_li = document.createElement('li');
          hlc_appendInline(hlc_li, hlc_lines[hlc_i].replace(/^\s*[-*]\s+/, ''), hlc_options);
          hlc_ul.append(hlc_li);
          hlc_i++;
        }
        hlc_container.append(hlc_ul);
        continue;
      }
      if (/^\s*\d+\.\s+/.test(hlc_line)) {
        const hlc_ol = document.createElement('ol');
        hlc_ol.className = 'hlc_mdList';
        while (hlc_i < hlc_lines.length && /^\s*\d+\.\s+/.test(hlc_lines[hlc_i])) {
          const hlc_li = document.createElement('li');
          hlc_appendInline(hlc_li, hlc_lines[hlc_i].replace(/^\s*\d+\.\s+/, ''), hlc_options);
          hlc_ol.append(hlc_li);
          hlc_i++;
        }
        hlc_container.append(hlc_ol);
        continue;
      }
      if (/^\s*>\s?/.test(hlc_line)) {
        const hlc_quote = document.createElement('blockquote');
        hlc_quote.className = 'hlc_mdQuote';
        const hlc_parts = [];
        while (hlc_i < hlc_lines.length && /^\s*>\s?/.test(hlc_lines[hlc_i])) {
          hlc_parts.push(hlc_lines[hlc_i].replace(/^\s*>\s?/, ''));
          hlc_i++;
        }
        hlc_appendInline(hlc_quote, hlc_parts.join(' '), hlc_options);
        hlc_container.append(hlc_quote);
        continue;
      }
      const hlc_paraLines = [];
      while (
        hlc_i < hlc_lines.length &&
        hlc_lines[hlc_i].trim() &&
        !/^(#{1,3})\s+/.test(hlc_lines[hlc_i]) &&
        !/^\s*[-*]\s+/.test(hlc_lines[hlc_i]) &&
        !/^\s*\d+\.\s+/.test(hlc_lines[hlc_i]) &&
        !/^\s*>\s?/.test(hlc_lines[hlc_i])
      ) {
        hlc_paraLines.push(hlc_lines[hlc_i]);
        hlc_i++;
      }
      const hlc_p = document.createElement('p');
      hlc_p.className = 'hlc_mdPara';
      hlc_paraLines.forEach((hlc_pl, hlc_idx) => {
        if (hlc_idx > 0) hlc_p.append(document.createElement('br'));
        hlc_appendInline(hlc_p, hlc_pl, hlc_options);
      });
      hlc_container.append(hlc_p);
    }
  }

  window.hlc_renderMarkdown = function hlc_renderMarkdown(hlc_container, hlc_markdown, hlc_options = {}) {
    hlc_container.replaceChildren();
    const hlc_text = String(hlc_markdown || '').trim();
    if (!hlc_text) return;

    const hlc_fence = /```([A-Za-z0-9_-]*)\r?\n?([\s\S]*?)```/g;
    let hlc_last = 0;
    let hlc_match;
    while ((hlc_match = hlc_fence.exec(hlc_text)) !== null) {
      if (hlc_match.index > hlc_last) {
        hlc_renderTextBlock(hlc_container, hlc_text.slice(hlc_last, hlc_match.index), hlc_options);
      }
      const hlc_pre = document.createElement('pre');
      hlc_pre.className = 'hlc_codeBlock';
      const hlc_code = document.createElement('code');
      if (hlc_match[1]) hlc_code.dataset.lang = hlc_match[1];
      hlc_code.textContent = hlc_match[2].replace(/\n$/, '');
      hlc_pre.append(hlc_code);
      hlc_container.append(hlc_pre);
      hlc_last = hlc_fence.lastIndex;
    }
    if (hlc_last < hlc_text.length) {
      hlc_renderTextBlock(hlc_container, hlc_text.slice(hlc_last), hlc_options);
    }
  };
})();
