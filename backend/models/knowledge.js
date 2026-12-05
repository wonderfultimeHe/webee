// 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4
const hlc_db = require('./db');
const { hlc_embedTexts } = require('./chat');

const hlc_stopwords = new Set([
  '可以', '请问', '什么', '怎么', '一下', '的是', '这个', '那个', '是否', '需要',
  '如果', '以及', '我们', '你们', '他们', '一个', '没有', '已经', '进行', '或者',
  '因为', '所以', '但是', '然后', '就是', '还是', '不是', '如何', '哪些', '哪里',
  '多少', '多久', '在哪', '时候', '吗', '呢', '啊', '吧', '了', '的', '是', '在',
  '和', '与', '请'
]);

// 保留英文词以及过滤停用词后的中文连续双字，提升稀疏检索精度。
function hlc_vector(hlc_text) {
  const hlc_counts = Object.create(null);
  for (const hlc_word of String(hlc_text || '').toLowerCase().match(/[\p{Script=Han}]+|[a-z0-9]+/gu) || []) {
    if (/^[\p{Script=Han}]+$/u.test(hlc_word)) {
      if (hlc_word.length === 1) {
        if (!hlc_stopwords.has(hlc_word)) {
          hlc_counts[hlc_word] = (hlc_counts[hlc_word] || 0) + 1;
        }
        continue;
      }
      for (let hlc_i = 0; hlc_i < hlc_word.length - 1; hlc_i++) {
        const hlc_term = hlc_word.slice(hlc_i, hlc_i + 2);
        if (!hlc_stopwords.has(hlc_term)) {
          hlc_counts[hlc_term] = (hlc_counts[hlc_term] || 0) + 1;
        }
      }
    } else if (!hlc_stopwords.has(hlc_word)) {
      hlc_counts[hlc_word] = (hlc_counts[hlc_word] || 0) + 1;
    }
  }
  return hlc_counts;
}

async function hlc_prepare(hlc_text, hlc_service, hlc_signal) {
  const hlc_parts = [];
  for (let hlc_start = 0; hlc_start < hlc_text.length; hlc_start += 420) {
    const hlc_excerpt = hlc_text.slice(hlc_start, hlc_start + 500);
    hlc_parts.push({ text: hlc_excerpt, vector: hlc_vector(hlc_excerpt) });
    if (hlc_start + 500 >= hlc_text.length) break;
  }

  let hlc_vectorMode = 'sparse';
  if (hlc_parts.length && hlc_service?.key && hlc_service?.embedUrl) {
    try {
      const hlc_embeddings = await hlc_embedTexts(
        hlc_parts.map(hlc_p => hlc_p.text),
        hlc_service,
        hlc_signal
      );
      for (let hlc_i = 0; hlc_i < hlc_parts.length; hlc_i++) {
        hlc_parts[hlc_i].embedding = hlc_embeddings[hlc_i];
      }
      hlc_vectorMode = 'embedding';
    } catch (hlc_err) {
      console.warn('Embedding 向量化降级为本地 TF-IDF：', hlc_err.message);
    }
  }
  return { chunks: hlc_parts, vectorMode: hlc_vectorMode };
}

function hlc_cosineDense(hlc_a, hlc_b) {
  let hlc_dot = 0;
  let hlc_normA = 0;
  let hlc_normB = 0;
  for (let hlc_i = 0; hlc_i < hlc_a.length; hlc_i++) {
    const hlc_va = hlc_a[hlc_i];
    const hlc_vb = hlc_b[hlc_i];
    hlc_dot += hlc_va * hlc_vb;
    hlc_normA += hlc_va * hlc_va;
    hlc_normB += hlc_vb * hlc_vb;
  }
  const hlc_denom = Math.sqrt(hlc_normA) * Math.sqrt(hlc_normB);
  return hlc_denom > 0 ? hlc_dot / hlc_denom : 0;
}

function hlc_buildIdf(hlc_allChunks) {
  const hlc_df = Object.create(null);
  const hlc_total = hlc_allChunks.length || 1;
  for (const hlc_chunk of hlc_allChunks) {
    const hlc_vec = hlc_chunk?.vector || {};
    for (const hlc_term of Object.keys(hlc_vec)) {
      if (!hlc_stopwords.has(hlc_term)) {
        hlc_df[hlc_term] = (hlc_df[hlc_term] || 0) + 1;
      }
    }
  }
  const hlc_idf = Object.create(null);
  for (const [hlc_term, hlc_count] of Object.entries(hlc_df)) {
    hlc_idf[hlc_term] = Math.log((hlc_total + 1) / (hlc_count + 1)) + 1;
  }
  return hlc_idf;
}

function hlc_cosineTfIdf(hlc_queryVec, hlc_chunkVec, hlc_idf) {
  let hlc_dot = 0;
  let hlc_qNormSq = 0;
  let hlc_cNormSq = 0;

  for (const [hlc_term, hlc_tf] of Object.entries(hlc_queryVec || {})) {
    if (hlc_stopwords.has(hlc_term)) continue;
    const hlc_w = hlc_tf * (hlc_idf[hlc_term] || 1);
    hlc_qNormSq += hlc_w * hlc_w;
    if (hlc_chunkVec && Object.hasOwn(hlc_chunkVec, hlc_term)) {
      const hlc_cw = hlc_chunkVec[hlc_term] * (hlc_idf[hlc_term] || 1);
      hlc_dot += hlc_w * hlc_cw;
    }
  }

  for (const [hlc_term, hlc_tf] of Object.entries(hlc_chunkVec || {})) {
    if (hlc_stopwords.has(hlc_term)) continue;
    const hlc_cw = hlc_tf * (hlc_idf[hlc_term] || 1);
    hlc_cNormSq += hlc_cw * hlc_cw;
  }

  const hlc_denom = Math.sqrt(hlc_qNormSq) * Math.sqrt(hlc_cNormSq);
  return hlc_denom > 0 ? hlc_dot / hlc_denom : 0;
}

function hlc_parseChunks(hlc_raw) {
  if (Array.isArray(hlc_raw)) return hlc_raw;
  if (typeof hlc_raw === 'string') {
    try {
      const hlc_parsed = JSON.parse(hlc_raw);
      return Array.isArray(hlc_parsed) ? hlc_parsed : [];
    } catch { return []; }
  }
  return [];
}

async function hlc_rank(hlc_question, hlc_service, hlc_signal) {
  const [hlc_docs] = await hlc_db.query(
    'SELECT hlc_id, hlc_name, hlc_chunks, hlc_vector_mode FROM hlc_documents ORDER BY hlc_id'
  );
  const hlc_parsedDocs = hlc_docs.map(hlc_d => ({
    ...hlc_d,
    hlc_chunks: hlc_parseChunks(hlc_d.hlc_chunks)
  }));
  const hlc_allChunks = hlc_parsedDocs.flatMap(hlc_d => hlc_d.hlc_chunks);
  const hlc_idf = hlc_buildIdf(hlc_allChunks);
  const hlc_querySparse = hlc_vector(hlc_question);

  const hlc_hasAnyDense = hlc_allChunks.some(
    hlc_c => Array.isArray(hlc_c?.embedding) && hlc_c.embedding.length > 0
  );
  let hlc_queryEmbed = null;
  if (hlc_hasAnyDense && hlc_service?.key && hlc_service?.embedUrl) {
    try {
      const hlc_res = await hlc_embedTexts([hlc_question], hlc_service, hlc_signal);
      hlc_queryEmbed = hlc_res[0] || null;
    } catch (hlc_err) {
      console.warn('提问 Embedding 失败，降级为本地 TF-IDF：', hlc_err.message);
      hlc_queryEmbed = null;
    }
  }

  const hlc_candidates = [];
  for (const hlc_doc of hlc_parsedDocs) {
    for (const [hlc_i, hlc_chunk] of hlc_doc.hlc_chunks.entries()) {
      const hlc_tfidfScore = hlc_cosineTfIdf(hlc_querySparse, hlc_chunk?.vector, hlc_idf);
      const hlc_canDense =
        hlc_queryEmbed &&
        Array.isArray(hlc_chunk?.embedding) &&
        hlc_chunk.embedding.length === hlc_queryEmbed.length;

      if (hlc_canDense) {
        const hlc_denseScore = hlc_cosineDense(hlc_queryEmbed, hlc_chunk.embedding);
        const hlc_score = hlc_denseScore * 0.8 + hlc_tfidfScore * 0.2;
        if (hlc_denseScore >= 0.54 || hlc_tfidfScore >= 0.14) {
          hlc_candidates.push({
            file: hlc_doc.hlc_name,
            id: hlc_doc.hlc_id,
            part: hlc_i + 1,
            text: hlc_chunk.text,
            score: Number(hlc_score.toFixed(4)),
            method: 'embedding'
          });
        }
      } else if (hlc_tfidfScore >= 0.08) {
        hlc_candidates.push({
          file: hlc_doc.hlc_name,
          id: hlc_doc.hlc_id,
          part: hlc_i + 1,
          text: hlc_chunk.text,
          score: Number(hlc_tfidfScore.toFixed(4)),
          method: 'sparse-tfidf'
        });
      }
    }
  }

  const hlc_top = hlc_candidates.sort((hlc_a, hlc_b) => hlc_b.score - hlc_a.score).slice(0, 3);
  let hlc_retrievalMode;
  if (!hlc_top.length) {
    hlc_retrievalMode = hlc_queryEmbed ? 'embedding' : 'sparse-tfidf';
  } else {
    const hlc_methods = new Set(hlc_top.map(hlc_s => hlc_s.method));
    if (hlc_methods.size === 1) {
      hlc_retrievalMode = hlc_top[0].method;
    } else {
      hlc_retrievalMode = 'hybrid';
    }
  }
  return { sources: hlc_top, retrievalMode: hlc_retrievalMode };
}

async function hlc_reindexAll(hlc_service, hlc_signal) {
  const [hlc_docs] = await hlc_db.query('SELECT hlc_id, hlc_name, hlc_chunks FROM hlc_documents ORDER BY hlc_id');
  let hlc_embedded = 0;
  let hlc_sparse = 0;

  for (const hlc_doc of hlc_docs) {
    const hlc_chunks = hlc_parseChunks(hlc_doc.hlc_chunks).map(hlc_c => ({
      text: hlc_c.text || '',
      vector: hlc_vector(hlc_c.text || '')
    }));
    let hlc_mode = 'sparse';
    if (hlc_chunks.length && hlc_service?.key && hlc_service?.embedUrl) {
      try {
        const hlc_vectors = await hlc_embedTexts(
          hlc_chunks.map(hlc_c => hlc_c.text),
          hlc_service,
          hlc_signal
        );
        for (let hlc_i = 0; hlc_i < hlc_chunks.length; hlc_i++) {
          hlc_chunks[hlc_i].embedding = hlc_vectors[hlc_i];
        }
        hlc_mode = 'embedding';
        hlc_embedded += 1;
      } catch (hlc_err) {
        console.warn('重建文档向量失败，保留 TF-IDF：', hlc_doc.hlc_name, hlc_err.message);
        hlc_sparse += 1;
      }
    } else {
      hlc_sparse += 1;
    }
    await hlc_db.execute(
      'UPDATE hlc_documents SET hlc_chunks=?, hlc_vector_mode=? WHERE hlc_id=?',
      [JSON.stringify(hlc_chunks), hlc_mode, hlc_doc.hlc_id]
    );
  }

  return {
    total: hlc_docs.length,
    embedded: hlc_embedded,
    sparse: hlc_sparse,
    embedModel: hlc_service?.embedModel || 'BAAI/bge-m3'
  };
}

module.exports = { hlc_vector, hlc_prepare, hlc_rank, hlc_reindexAll };
