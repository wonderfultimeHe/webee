<!-- 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex） -->

# 潮汐图集

何良辰 · 学号 24001010908 · 自选项目

以海洋等深线为视觉主题的课程页面导航。首页使用原生 HTML、CSS 和 Canvas，Express 提供静态资源与 REST 接口。

## 本地运行

在项目根目录执行：

```sh
cd backend
npm ci
npm start
```

打开 [项目首页](http://localhost:8908/)。服务状态接口为 `GET /api/status`。

首页和状态接口可独立运行。使用数据库功能时，在本机 `backend/.env` 中填写 `DB_HOST`、`DB_USER`、`DB_PASSWORD` 和 `DB_NAME`。

## 项目目录

- `frontend/` 包含首页以及 `css/`、`js/`、`fonts/`、`images/`。
- `backend/` 包含服务入口、路由、控制器、数据库连接和开发记录。
- 项目约定见 [AGENTS.md](AGENTS.md)，开发提示词见 [hlc_prompt.md](hlc_prompt.md)。
