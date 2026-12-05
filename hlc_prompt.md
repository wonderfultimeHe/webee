<!-- 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex） -->

## 2026-11-19 17:56:11 | GPT-6（Codex）

```text
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8xxx（xxx 为本人学号最后三位，示例：学号后 325，则端口为 8325）。
- 使用 express.static 托管 frontend/ 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  npm config set registry https://registry.npmmirror.com
- 后端依赖安装： npm i 包名
- 数据库：MySQL（用户名 root、密码：****）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
  不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 wy_ 开头
- 每个文件头部包含注释块：
  姓名：【需修改：你的姓名】 | 学号：【需修改：你的学号】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- wangyao_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/wy_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/wy_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外
```

## 2026-11-19 17:59:57 | GPT-6（Codex）

```text
这是我老师发的提示词，帮我把包括angents.md在内的部分进行修改，我叫何良辰不叫wangyao，wy什么的换成hlc
```

## 2026-11-19 18:03:38 | GPT-6（Codex）

```text
我的学号24001010908，后三位是908
```

## 2026-11-19 18:08:24 | GPT-6（Codex）

```text
请初始化本项目：
1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页 index.html，包括姓名**、学号**、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
4、创建 readme.md，在根目录下，包括学号、姓名。
```

## 2026-11-19 18:12:26 | GPT-6（Codex）

```text
创建运行后台的 bat 文件，放在项目根目录：
1、自动切换到 backend 目录再启动（用 %~dp0，双击时不受当前路径影响）；
2、使用 chcp 65001 避免中文日志乱码；
3、启动命令与 package.json 中的脚本保持一致；
4、结尾加 pause，出错时窗口不关闭。创建运行后台的 bat 文件，放在项目根目录：
1、自动切换到 backend 目录再启动（用 %~dp0，双击时不受当前路径影响）；
2、使用 chcp 65001 避免中文日志乱码；
3、启动命令与 package.json 中的脚本保持一致；
4、结尾加 pause，出错时窗口不关闭。
```

## 2026-11-19 18:17:40 | GPT-6（Codex）

```text
创建 database.html 页面，输入用户名，密码，链接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root，密码 1234。
```

## 2026-11-19 18:22:27 | GPT-6（Codex）

```text
在 frontend/ 下创建 database.html：
1、页面有用户名、密码两个输入框，默认用户名 root，密码默认 xxxx，一个"测试连接"按钮；
2、点击后调用后端接口 /api/db-test，把用户名密码发给后端；
3、后端用 mysql2 尝试连接 MySQL，成功返回 { code:0, msg:"数据库连接成功", data:{ 数据库版本 } }，失败返回 code 非 0 和错误信息；
4、前端把结果显示在页面上：成功用绿色，失败用红色，同时在控制台输出；
5、数据库凭据从 backend/.env 读取，不要写死在代码里；
6、完成后在 frontend/index.html 加上本页面的超链接入口。
```

## 2026-11-19 18:40:55 | GPT-6（Codex）

```text
完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
```

## 2026-11-19 18:45:34 | GPT-6（Codex）

```text
完成科技新闻列表页面：
1、在 MySQL 中建表 wy_news，字段包含：id、title、summary、content、source、publish_time、cover_img；
2、插入至少 8 条真实的科技新闻测试数据；
3、后端提供 GET /api/news 接口，返回全部新闻（按发布时间倒序），统一 JSON 格式 { code, msg, data }；
4、新建 frontend/news.html，页面顶部显示当前调用的接口地址，下方以列表展示新闻标题、摘要、来源、时间；
5、数据用 fetch 获取，控制台输出返回数据；
6、把建表与插入数据的 SQL 追加写入 backend/wy_database.md，接口信息追加写入 backend/wy_interface.md，本次提示词追加写入 wangyao_prompt.md；
7、在 frontend/index.html 增加入口链接。
```

## 2026-11-19 18:49:01 | GPT-6（Codex）

```text
完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。
```

## 2026-11-19 18:54:01 | GPT-6（Codex）

```text
完成图文列表页面：
1、在 MySQL 中新建表 hlc_gallery，字段：id、title、description、img_url、category、create_time，插入至少 8 条测试数据；
2、后端提供 GET /api/gallery 接口，返回全部图文数据；
3、新建 frontend/gallery.html，页面顶部显示接口地址，下方用网格布局展示"上图下文"卡片：图片、标题、描述；
4、图片加载失败时显示占位色块，不要出现破图图标；
5、页面适配手机宽度；
6、记录写入 backend/hlc_database.md、backend/hlc_interface.md 和 heliangchen_prompt.md，并在首页加入口。
```

## 2026-11-23 14:04:34 | GPT-6（Codex）

使用硅基流动API key创建基本AI应用:AI聊天
Api-key：[密钥已脱敏]

## 2026-11-23 14:40:45 | GPT-6（Codex）

使用七牛的 api key 完成在线客服页面：
Model ID：qiniu/conatus-free
Api-key：https://api.qnaigc.com/v1
OpenAI BaseURL：https://api.qnaigc.com/v1

## 2026-11-23 14:49:44 | GPT-6（Codex）

用户仅上传截图：七牛在线客服提示请求过于频繁，发送按钮在窄屏换行。

## 2026-12-05 17:53:24 | GPT-6（Codex）

指导书推介选择2和3，那就选择2和3吧，然后完成
（附图：实验指导书的四种应用方向。）
后续补充：先不写报告


## 2026-12-05 18:20:39 | Gemini 4

```text
帮我按照知道书看看项目是否完成，哪里还能改进
（附《高级网页设计I · LLM应用设计》实验指导书全文与项目报告模板两页截图）
```

## 2026-12-05 18:59:44 | Gemini 4

```text
行，你都做了吧，报告后面再说
```
