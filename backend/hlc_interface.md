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
