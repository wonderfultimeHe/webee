<!-- 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex） -->

# 接口记录

## 2026-11-19 · 查询服务状态

- 接口路径：`/api/status`
- HTTP 方法：`GET`
- 请求参数：无。示例：`GET /api/status`
- 成功响应：HTTP 200，`application/json`。示例：

```json
{ "code": 0, "msg": "服务运行中", "data": { "status": "ok" } }
```

## 2026-11-19 18:17:40 · MySQL 连接表单

- `GET /api/database/defaults`，无请求参数。返回专供页面预填的公开课程示例值。HTTP 200 响应结构示例：
  `{"code":0,"msg":"已加载表单默认值。","data":{"username":"demo","password":"example"}}`
- `POST /api/database/connect`，Content-Type 为 `application/json`。请求示例：
  `{"username":"demo","password":"example"}`。用户名必填，密码为字符串，目标主机和数据库由后台配置决定。
- 测试连接后释放连接。HTTP 200 示例：`{"code":0,"msg":"连接成功，MySQL 已响应。","data":null}`。
- HTTP 401 示例：`{"code":401,"msg":"登录失败，请检查用户名和密码。","data":null}`。无效参数返回 400，无数据库访问权限返回 403，服务不可用或配置的数据库不存在返回 503。

## 2026-11-19 18:22:27 · 测试 MySQL 连接与版本

- 路径和方法：`POST /api/db-test`。旧路径 `POST /api/database/connect` 同样返回版本。
- JSON 请求：`{"username":"demo","password":"example"}`。主机和可选数据库名从服务器环境配置读取。
- 成功示例（HTTP 200）：`{"code":0,"msg":"数据库连接成功","data":{"version":"8.0.36"}}`。版本来自当前连接执行的 `SELECT VERSION()`。
- 失败示例（HTTP 401）：`{"code":401,"msg":"登录失败，请检查用户名和密码。","data":null}`。请求无效、权限不足及服务不可用分别返回 400、403、503。

## 2026-11-19 18:40 · 科技新闻列表

- 接口路径与方法：`GET /api/news`。无请求参数，请求示例：`GET /api/news`。
- 成功响应（HTTP 200；示例仅展示一条）：

```json
{"code":0,"msg":"科技新闻已加载","data":{"items":[{"hlc_id":1,"hlc_title":"潮位观测站上线分钟级水位曲线","hlc_category":"海洋观测","hlc_summary":"校园海洋实验室接入潮位传感器。观测台可按分钟查看水位变化，并将异常读数单独标记，方便值班人员复核。","hlc_published_on":"2026-11-19"}]}}
```

- 按发布日期倒序，同日按 ID 倒序。空表返回空数组。
- 数据库不可用（HTTP 503）：`{"code":503,"msg":"暂时无法读取科技新闻，请稍后重试。","data":null}`。

## 2026-11-19 18:45 · 科技新闻列表

`GET /api/news`，无需请求参数。请求示例：`GET http://localhost:8908/api/news`。

从 `wy_news` 读取全部记录，按 `publish_time DESC, id DESC` 排序。成功时 HTTP 200；空表返回空的 `items` 数组。成功响应格式示例（节选一条）：

```json
{"code":0,"msg":"科技新闻已加载","data":{"items":[{"id":2,"title":"Python 3.13 发布，交互解释器支持多行编辑","summary":"Python 3.13.0 稳定版提供新版交互解释器，支持多行编辑和彩色异常回溯。","content":"开发者还可以试用关闭全局解释器锁的构建模式，以探索多线程并行。该模式在 3.13 中仍属实验功能。","source":"Python.org","publish_time":"2024-10-07 00:00:00","cover_img":null,"source_url":"https://www.python.org/downloads/release/python-3130/"}]}}
```

数据库不可用时返回 HTTP 503，例如 `{"code":503,"msg":"暂时无法读取科技新闻，请稍后重试。","data":null}`。

## 2026-11-19 18:49 · 行星图文列表

- 接口路径和方法：`GET /api/gallery`。无请求参数，请求示例：`GET http://localhost:8908/api/gallery`。
- 成功响应（HTTP 200，以下节选一项）：`{"code":0,"msg":"图文列表已加载","data":{"items":[{"hlc_id":1,"hlc_title":"水星","hlc_description":"水星离太阳最近，绕太阳一周只需约 88 个地球日。它的表面密布撞击坑，记录着岩石天体长期受到陨石撞击的历史。","hlc_image_path":"/images/planets/mercury.jpg","hlc_source_url":"https://science.nasa.gov/mercury/"}]}}`。
- 按 ID 升序返回；空表返回空数组。数据库不可用时返回 HTTP 503：`{"code":503,"msg":"暂时无法读取图文列表，请稍后重试。","data":null}`。

## 2026-11-19 18:54 · 图文列表字段更新

`GET /api/gallery` 无请求参数，请求示例：`GET http://localhost:8908/api/gallery`。按 ID 升序返回全表；空表返回空的 items 数组。source_url 为可选来源链接。

成功响应（HTTP 200，示例）：
```json
{"code":0,"msg":"图文列表已加载","data":{"items":[{"id":1,"title":"水星","description":"水星绕太阳一周约需 88 个地球日。","img_url":"/images/planets/mercury.jpg","category":"类地行星","create_time":"2026-11-19 18:54:00","source_url":"https://science.nasa.gov/mercury/"}]}}
```
数据库不可用时返回 HTTP 503：`{"code":503,"msg":"暂时无法读取图文列表，请稍后重试。","data":null}`。

## 2026-11-23 14:04:34 · AI 聊天

`POST /api/chat` 接受本机页面发送的 JSON，messages 包含最近的 user、assistant 消息，以当前用户消息结尾。

请求示例：`{"messages":[{"role":"user","content":"你好"}]}`。
成功响应示例：`{"code":0,"msg":"回复成功","data":{"reply":"你好，有什么想聊的？"}}`。
参数错误返回 400，非本机来源返回 403，缺少密钥返回 503，上游出错返回 502。例如 `{"code":502,"msg":"等待回复超时，请重试。","data":null}`。

硅基流动密钥配置在后台 .env 的 SILICONFLOW_API_KEY。可通过 SILICONFLOW_MODEL 指定模型，使用 Node 24.5+ 时可通过 SILICONFLOW_PROXY 配置本机代理。

## 2026-11-23 14:40:45 · 七牛在线客服

`POST /api/support`，本机同源请求。请求参数为 messages 数组（当前问题和最近的 user、assistant 对话，最多 15 条），例如 `{"messages":[{"role":"user","content":"如何查看行星图鉴？"}]}`。
HTTP 200 示例：`{"code":0,"msg":"回复成功","data":{"reply":"请从首页打开行星图鉴。"}}`。
参数错误为 400，来源错误为 403，缺少密钥为 503，上游错误为 502。示例：`{"code":503,"msg":"后台尚未配置有效的七牛密钥。","data":null}`。

服务端从 backend/.env 的 QINIU_API_KEY 读取七牛 AI 推理密钥，使用 qiniu/conatus-free 调用 https://api.qnaigc.com/v1/chat/completions。如需代理可配置 QINIU_PROXY。更改配置后重启服务。

## 2026-11-23 14:49:44 · POST /api/support 与 POST /api/chat 限流响应

请求示例：`{"messages":[{"role":"user","content":"你好"}]}`。上游限流时返回 HTTP 429，例如 `{"code":429,"msg":"七牛免费模型当前请求量已达全局上限，请稍后重试。","data":null}`。上游提供 Retry-After 时透传该响应头。

## 2026-12-05 · LLM 双方向实验接口

所有接口由本机页面调用。code=0 成功；错误时 data 通常为 null。

| 接口 | 参数示例 | 成功响应示例 |
| --- | --- | --- |
| GET /api/ai/documents | 无 | `{"code":0,"msg":"已加载文档","data":[{"hlc_id":1,"hlc_name":"自提点.txt","hlc_parts":1}]}` |
| POST /api/ai/documents?name=demo.txt | application/octet-stream，正文为 UTF-8 文本或 PDF 原始字节；文件名 URL 编码 | HTTP 201，`{"code":0,"msg":"已解析并入库","data":{"id":9,"parts":2}}` |
| DELETE /api/ai/documents/:id | 如 /api/ai/documents/9 | `{"code":0,"msg":"已删除文档及索引","data":null}` |
| POST /api/ai/chat | `{"mode":"rag","text":"自提点在哪里？"}` | `{"code":0,"msg":"已回答","data":{"answer":"海棠楼一层服务台 [1]。","sources":[{"file":"自提点.txt","id":1,"part":1,"text":"…","score":0.3}],"trace":[{"model":"模型ID","messages":[],"reply":"…","ms":800}]}}` |
| POST /api/ai/chat | `{"mode":"review","text":"月湾茶味道不错。"}` | `{"code":0,"msg":"结构校验通过","data":{"result":{"sentiment":"positive","confidence":0.9,"aspects":["口味"],"entities":[{"name":"月湾茶","type":"商品"}],"summary":"认可茶的口味。","need_review":false},"trace":[]}}` |
| GET /api/ai/history?mode=rag | mode 为 rag 或 review | `{"code":0,"msg":"最近记录","data":[{"hlc_id":1,"hlc_input":"自提点在哪里？"}]}` |
| GET /api/ai/history/:id | 如 /api/ai/history/1 | `{"code":0,"msg":"已读取","data":{"hlc_input":"自提点在哪里？","hlc_data":{"answer":"…","sources":[],"trace":[]}}}` |

trace 示例中的省略内容以实际调用为准。每次调用记录实际 messages、原始回复和耗时，不含鉴权头。无匹配片段时直接返回无依据提示。参数/格式错误为 400，缺失记录为 404，上传过大为 413，模型结构校验连续两次失败为 422，模型限流为 429、上游故障为 502、无模型密钥为 503、等待超时为 504。


## 2026-12-05 19:05 · 接口增强（开放跨域、SSE 流式输出、模型列表、向量索引、Token/费用统计与记录删除）

- 跨域策略：`backend/routes/chat.js` 与 `backend/routes/lab.js` 移除同源拦截中间件，统一由 `app.js` 的 `cors()` 开放跨域访问（响应头 `Access-Control-Allow-Origin: *`）。

| 接口 | 方法 | 请求参数示例 | 响应格式与字段说明 |
| --- | --- | --- | --- |
| `/api/ai/models` | `GET` | 无 | `{"code":0,"msg":"已加载模型列表","data":{"defaultModel":"THUDM/GLM-4-9B-0414","embedModel":"BAAI/bge-m3","models":[{"id":"THUDM/GLM-4-9B-0414","label":"GLM-4-9B（免费）","inputPer1M":0,"outputPer1M":0,"isFree":true,"isDefault":true}]}}` |
| `/api/ai/documents` | `GET` | 无 | 新增返回字段：`hlc_size`（字节数）、`hlc_status`（`parsed`）、`hlc_vector_mode`（`embedding` / `sparse`）、`hlc_created_at` |
| `/api/ai/documents?name=demo.txt` | `POST` | `application/octet-stream` 原始字节 | HTTP 201，返回 `{"code":0,"msg":"已解析并入库","data":{"id":9,"parts":2,"size":128,"status":"parsed","vectorMode":"embedding"}}` |
| `/api/ai/documents/reindex` | `POST` | 无 | 批量重新计算已有文档的停用词过滤词频及语义向量：`{"code":0,"msg":"向量索引重建完成","data":{"total":9,"embedded":9,"sparse":0,"embedModel":"BAAI/bge-m3"}}` |
| `/api/ai/chat` | `POST` | `{"mode":"rag","text":"自提点在哪里？","model":"THUDM/GLM-4-9B-0414","stream":true}` | 当 `stream:true` 且模式为 `rag` 时返回 `text/event-stream`，依次推送 `{"type":"meta","sources":[...],"retrievalMode":"embedding","model":"..."}`、若干 `{"type":"delta","text":"..."}` 与终态 `{"type":"done","data":{"id":12,"answer":"...","sources":[...],"retrievalMode":"embedding","model":"...","usage":{"prompt_tokens":120,"completion_tokens":36,"total_tokens":156,"estimated":false},"cost":{"currency":"CNY","input_per_1m":0,"output_per_1m":0,"total_cny":0,"is_free":true},"trace":[...]}}`；非流式时返回统一 JSON `{"code":0,"msg":"已回答","data":{...}}` |
| `/api/ai/chat` | `POST` | `{"mode":"review","text":"月湾茶味道很好，但快递晚了两天。","model":"THUDM/GLM-4-9B-0414"}` | 低温度 `0.1` + 3 条少样本约束；成功返回 `code:0`，包含 `result`、`fallback:false`、`model`、`usage`、`cost`、`trace`。若连续两次校验均失败，返回 HTTP 422 `{"code":422,"msg":"两次输出均未通过校验，已返回兜底结果，请人工复核。","data":{"result":{"sentiment":"neutral","confidence":0,"aspects":[],"entities":[],"summary":"模型输出未通过结构校验，已自动转人工复核。","need_review":true},"fallback":true,"errors":[...],"model":"...","usage":{...},"cost":{...},"trace":[...]}}` |
| `/api/ai/history` | `GET` | `?mode=rag`（可选） | 返回 `hlc_id`、`hlc_mode`、`hlc_input`、`hlc_created`；`mode` 非法返回 HTTP 400 |
| `/api/ai/history/:id` | `GET` | `/api/ai/history/12` | 校验数字编号（非数字返回 400），返回 `hlc_id`、`hlc_mode`、`hlc_input`、`hlc_data`、`hlc_created` |
| `/api/ai/history/:id` | `DELETE` | `/api/ai/history/12` | `{"code":0,"msg":"已删除记录","data":null}`；不存在返回 HTTP 404 |
| `/api/chat` 与 `/api/support` | `POST` | `{"messages":[{"role":"user","content":"你好"}],"stream":true}` | 支持可选 `stream:true` SSE 推送（`delta` / `done` / `error`），非流式返回 `{"code":0,"msg":"回复成功","data":{"reply":"...","usage":{...},"model":"..."}}` |
