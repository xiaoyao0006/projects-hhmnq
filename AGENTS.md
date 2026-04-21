# 项目上下文

### 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **AI**: coze-coding-dev-sdk (LLM对话 + TTS语音)
- **包管理器**: pnpm

## 项目简介

**哄哄模拟器** - 情侣吵架后不知道怎么哄？通过10轮对话，把TA的好感度哄到80以上！

### 核心功能
- 选择对方性别（女朋友/男朋友）
- 从5个预设场景中选择
- 选择对方的声音类型（5种可选）
- AI动态生成对话和选项
- 好感度系统（20分起始，满分100，最低-50）
- TTS语音播放对方的话
- 成功/失败动画效果
- 用户注册/登录系统
- 恋爱攻略博客
- 游戏记录（个人中心）
- 排行榜

### 场景列表
1. 忘记纪念日 - 三周年忘了
2. 深夜不回消息 - 打游戏到凌晨
3. 被发现和异性聊天 - 暧昧聊天记录
4. 把对方的猫弄丢了 - 照顾时跑丢
5. 当众让对方没面子 - 聚会开过分玩笑

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
├── src/
│   ├── app/
│   │   ├── api/game/      # API Routes
│   │   │   ├── chat/      # LLM对话API
│   │   │   ├── tts/       # TTS语音API
│   │   │   ├── record/    # 游戏记录API
│   │   │   └── leaderboard/ # 排行榜API
│   │   ├── auth/          # 认证页面
│   │   │   ├── login/     # 登录页
│   │   │   └── register/  # 注册页
│   │   ├── blog/          # 博客页面
│   │   │   ├── [id]/      # 博客详情
│   │   │   └── admin/     # 博客管理
│   │   ├── profile/       # 个人中心页面
│   │   ├── leaderboard/   # 排行榜页面
│   │   ├── setup/         # 设置页面
│   │   │   ├── scene/     # 场景选择
│   │   │   └── voice/     # 声音选择
│   │   ├── game/          # 游戏页面
│   │   │   └── end/       # 结束页面
│   │   ├── layout.tsx     # 根布局
│   │   ├── page.tsx       # 首页（性别选择）
│   │   └── globals.css    # 全局样式 + 动画
│   ├── components/
│   │   ├── ui/            # Shadcn UI 组件库
│   │   └── game-router.tsx # 游戏路由组件
│   ├── hooks/
│   │   └── use-game.tsx   # 游戏状态管理
│   └── lib/
│       ├── game-types.ts  # 类型定义和常量
│       └── utils.ts       # 工具函数
├── next.config.ts
├── package.json
└── tsconfig.json
```

## API 端点

### POST /api/game/chat
LLM对话生成接口。

**请求体：**
```json
{
  "gender": "girlfriend | boyfriend",
  "sceneId": "场景ID",
  "affection": 20,
  "round": 1,
  "conversationHistory": [{"role": "ai | user", "content": "消息内容"}],
  "lastUserChoice": "用户选择的选项内容"
}
```

**响应：**
```json
{
  "aiMessage": "AI说的话",
  "options": [{"id": "opt1", "content": "选项内容", "isPositive": true/false}],
  "newAffection": 新的好感度,
  "isGameOver": true/false,
  "isWin": true/false,
  "endingMessage": "结束语"
}
```

### POST /api/game/tts
TTS语音合成接口。

**请求体：**
```json
{
  "text": "要转换的文本",
  "speaker": "音色ID",
  "uid": "用户ID"
}
```

**响应：**
```json
{
  "audioUri": "data:audio/mp3;base64,...",
  "audioSize": 25965
}
```

## 游戏规则

- 初始好感度：20分
- 胜利条件：10轮内好感度 >= 80
- 失败条件：好感度降到 -50 以下，或10轮用完好感度仍 < 80
- 每轮6个选项：2个加分（+5到+20），4个减分（-5到-30）
- 减分选项包含普通敷衍选项和搞笑选项

## 动画效果

CSS动画定义在 `src/app/globals.css`：
- `animate-fall` - 撒花掉落
- `animate-heartbeat` - 心跳动画
- `animate-break-heart` - 心碎动画
- `animate-spin-slow` - 慢速旋转

## 用户认证系统

### 数据库表结构
使用 Supabase PostgreSQL 数据库，**users** 表：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 自增主键 |
| username | varchar(50) | 用户名，唯一 |
| password | varchar(255) | bcrypt 加密后的密码 |
| created_at | timestamp | 注册时间 |

### 认证API端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/auth/register` | POST | 用户注册 |
| `/api/auth/login` | POST | 用户登录 |

### 注册接口 POST /api/auth/register

**请求体：**
```json
{
  "username": "用户名",
  "password": "密码"
}
```

**响应：**
```json
{
  "message": "注册成功",
  "user": { "id": 1, "username": "用户名" }
}
```

### 登录接口 POST /api/auth/login

**请求体：**
```json
{
  "username": "用户名",
  "password": "密码"
}
```

**响应：**
```json
{
  "message": "登录成功",
  "user": { "id": 1, "username": "用户名" }
}
```

### 认证页面
- `/auth/register` - 注册页面
- `/auth/login` - 登录页面

### 登录状态
- 使用 localStorage 存储用户信息
- 登录成功后自动跳转首页
- 首页右上角显示用户信息或登录/注册按钮

## 博客系统

### 博客页面
- `/blog` - 博客列表页，展示文章卡片
- `/blog/[id]` - 文章详情页

### 数据库表结构
使用 Supabase PostgreSQL 数据库，**blog_posts** 表：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 自增主键 |
| title | varchar(255) | 文章标题 |
| summary | text | 文章摘要 |
| content | text | 文章正文 |
| created_at | timestamp | 创建时间 |

### 博客API端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/blog/list` | GET | 获取所有文章元数据列表 |
| `/api/blog/[id]` | GET | 获取单篇文章详情 |
| `/api/blog/migrate` | POST | 迁移初始3篇文章到数据库 |
| `/api/blog/generate` | POST | LLM生成新文章并保存 |

### 文章元数据
文章元数据（封面emoji、阅读时间、标签、发布日期）存储在代码中：
- 文件：`/workspace/projects/src/lib/blog-db.ts`
- 通过文章ID（id字段）关联

### 后台管理
- `/admin/blog` - 博客管理页面，AI生成新文章

### 博客类型定义
- `/workspace/projects/src/lib/blog-db.ts` - 数据库操作函数和类型

## 游戏记录系统

### 数据库表结构
使用 Supabase PostgreSQL 数据库，**game_records** 表：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | serial | 自增主键 |
| user_id | integer | 关联 users 表 |
| scenario | varchar(100) | 场景名称 |
| final_score | integer | 最终好感度分数 |
| result | varchar(20) | 'win' 或 'lose' |
| played_at | timestamp | 游戏时间 |

### 游戏记录API端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/game/record` | POST | 保存游戏记录 |
| `/api/game/record` | GET | 获取用户游戏记录和统计 |

### POST /api/game/record 保存记录

**请求体：**
```json
{
  "userId": 1,
  "scenario": "忘记纪念日",
  "finalScore": 85,
  "result": "win"
}
```

**响应：**
```json
{
  "message": "游戏记录保存成功",
  "record": { "id": 1, ... }
}
```

### 个人中心页面
- `/profile` - 展示用户信息、历史游戏记录和统计数据

## 排行榜系统

### 排行榜API端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/game/leaderboard` | GET | 获取排行榜（按最高分排名） |

### GET /api/game/leaderboard

**查询参数：**
- `limit` - 返回数量，默认20，最大50

**响应：**
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "userId": 1,
      "username": "用户名",
      "bestScore": 85,
      "achievedAt": "2026-04-20T21:17:06+08:00"
    }
  ],
  "total": 1
}
```

### 排行榜页面
- `/leaderboard` - 排行榜页面
- 显示前20名用户
- 当前登录用户高亮显示（带"你"标识）
- 所有人（包括未登录用户）都能查看
- 只有登录用户的成绩才会上榜

### 排行榜数据库查询
- 函数：`/workspace/projects/src/lib/game-record-db.ts` 的 `getLeaderboard()`
- 查询每个用户的最高分记录并按分数排序

- 项目文件（如 app 目录、pages 目录、components 等）默认初始化到 `src/` 目录下。

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。
**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

### 编码规范

- 默认按 TypeScript `strict` 心智写代码；优先复用当前作用域已声明的变量、函数、类型和导入，禁止引用未声明标识符或拼错变量名。
- 禁止隐式 `any` 和 `as any`；函数参数、返回值、解构项、事件对象、`catch` 错误在使用前应有明确类型或先完成类型收窄，并清理未使用的变量和导入。

### next.config 配置规范

- 配置的路径不要写死绝对路径，必须使用 path.resolve(__dirname, ...)、import.meta.dirname 或 process.cwd() 动态拼接。

### Hydration 问题防范

1. 严禁在 JSX 渲染逻辑中直接使用 typeof window、Date.now()、Math.random() 等动态数据。**必须使用 'use client' 并配合 useEffect + useState 确保动态内容仅在客户端挂载后渲染**；同时严禁非法 HTML 嵌套（如 <p> 嵌套 <div>）。
2. **禁止使用 head 标签**，优先使用 metadata，详见文档：https://nextjs.org/docs/app/api-reference/functions/generate-metadata
   1. 三方 CSS、字体等资源可在 `globals.css` 中顶部通过 `@import` 引入或使用 next/font
   2. preload, preconnect, dns-prefetch 通过 ReactDOM 的 preload、preconnect、dns-prefetch 方法引入
   3. json-ld 可阅读 https://nextjs.org/docs/app/guides/json-ld

## UI 设计与组件规范 (UI & Styling Standards)

- 模板默认预装核心组件库 `shadcn/ui`，位于`src/components/ui/`目录下
- Next.js 项目**必须默认**采用 shadcn/ui 组件、风格和规范，**除非用户指定用其他的组件和规范。**
