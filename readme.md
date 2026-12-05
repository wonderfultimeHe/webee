<!-- 姓名：何良辰 | 学号：24001010908 | 时间：2026-12-05 | 大模型：Gemini 4 -->

# 潮汐图集

何良辰 · 学号 24001010908 · 自选项目

以海洋等深线为视觉主题的课程页面导航。前端使用原生 HTML、CSS、JavaScript 与 Canvas（无第三方框架或 CDN），Express 提供静态资源、开放跨域访问与 REST / SSE 接口。

## 本地运行

1. 新机器首次部署时，请先使用 MySQL 8.0 客户端导入 `backend/init.sql`（脚本会创建并使用 `hlc_tidal_atlas` 数据库，按顺序建表并插入示例数据；请勿在已有课程表上重复导入）。已有库升级历史见 [backend/hlc_database.md](backend/hlc_database.md)。
2. 复制配置模板并填写实际凭据：

```sh
cd backend
copy .env.example .env
```

3. 在 `backend/.env` 中配置 `DB_HOST`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`（默认 `hlc_tidal_atlas`）以及大模型配置 `LLM_API_KEY`、`LLM_BASE_URL`（默认 `https://api.siliconflow.cn/v1`）、`LLM_MODEL`（默认 `THUDM/GLM-4-9B-0414`）、`LLM_EMBEDDING_MODEL`（默认 `BAAI/bge-m3`）。如需复用或独立配置硅基流动/七牛密钥与本机代理，可同时设置 `SILICONFLOW_API_KEY`、`SILICONFLOW_PROXY`、`QINIU_API_KEY`、`QINIU_PROXY`。
4. 安装依赖并启动服务：

```sh
cd backend
npm config set registry https://registry.npmmirror.com
npm ci
npm start
```

Windows 下也可直接双击根目录的 [start-backend.bat](start-backend.bat) 启动服务。

打开 [项目首页](http://localhost:8908/)。服务状态接口为 `GET /api/status`。

## 页面与功能清单

- **首页导航**（`index.html`）：等深线 Canvas 动画、个人信息与全部 8 个课程页面入口。
- **数据库连接**（`database.html`）：通过 `POST /api/db-test` 测试 MySQL 连接并返回数据库版本；表单预填值来自 `backend/.env` 的公开演示变量 `FORM_DEMO_USER` / `FORM_DEMO_PASSWORD`。
- **科技新闻**（`news.html`）：调用 `GET /api/news` 展示科技新闻列表与接口原始 JSON。
- **行星图鉴**（`gallery.html`）：调用 `GET /api/gallery` 展示“上图下文”图文网格，支持图片加载失败占位与手机端适配。
- **AI 聊天与在线客服**（`chat.html` / `support.html`）：支持多轮上下文、SSE 流式输出、原生 Markdown 渲染、Enter 发送 / Shift+Enter 换行、中断请求、Token 用量显示与 Markdown 对话导出。
- **知识库问答（RAG）**（`rag.html`）：
  - 上传 UTF-8 TXT 或文字版 PDF（最大 2 MB，提取文本 1~100000 字符），展示上传进度条、文件大小、解析状态与索引模式，支持删除与一键“重建向量索引”。
  - 文本按 500 字符、重叠 80 字符切分；优先调用 `BAAI/bge-m3` 生成语义向量，结合过滤停用词的 TF-IDF 稀疏检索（模型服务不可用时自动降级为 TF-IDF），检索 Top-3 片段并生成带可点击 `[1]` 引用标记的回答。
  - 支持 SSE 流式输出、模型切换、Token 统计与费用估算、最近记录回放、删除以及导出 JSON / Markdown。
- **商业评论分析（Harness Engineering）**（`review.html`）：
  - 基于低温度（`0.1`）+ 3 条少样本约束输出 `sentiment`、`confidence`、`aspects`、`entities`、`summary`、`need_review` 六个字段。
  - 服务端完成多级 JSON 提取、严格字段/类型校验、带具体错误反馈的自动重试（最多 2 次）及安全兜底对象返回。
  - 前端以情感色标、置信度进度条、维度标签和实体表格可视化呈现，并可展开核对原始 JSON 与模型请求/响应报文。

## 项目目录

- `frontend/`：原生 HTML 页面与 `css/`、`js/`、`fonts/`、`images/`（包含原生 `js/markdown.js` 渲染器）。
- `backend/`：Express 服务入口（端口 `8908`）、`routes/`、`controllers/`、`models/`、`init.sql`、`.env.example` 与接口/数据库记录文档。
- 项目规范见 [AGENTS.md](AGENTS.md)，AI 提示词记录见 [hlc_prompt.md](hlc_prompt.md)，接口文档见 [backend/hlc_interface.md](backend/hlc_interface.md)。
