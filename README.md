

# Telegram Driver Bot

- 将文件分享至 Telegram 频道或群组
- 通过直观的 Web 面板管理您的云端文件

## 功能特性

- 自动检测 Telegram 频道/群组中的文件上传
- 使用 Prisma 和 Supabase 存储文件信息
- 提供 RESTful API 供前端查询
- 支持 Cloudflare Workers 部署
- 支持多种文件类型（文档、图片、视频、音频等）

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 8
- Supabase account
- Telegram Bot Token

### 安装依赖

```bash
pnpm install
```

### 配置环境变量

复制 `.env.example` 文件并重命名为 `.env`，然后填写必要的环境变量：

```bash
cp .env.example .env
```

需要配置的环境变量：
- `TELEGRAM_BOT_TOKEN`: 你的 Telegram Bot Token
- `TELEGRAM_CHAT_ID`: 允许监听的频道/群组 ID（可选）
- `DATABASE_URL`: Supabase 数据库连接 URL

### 数据库设置

1. 生成 Prisma 客户端：
```bash
pnpm prisma:generate
```

2. 运行数据库迁移：
```bash
pnpm prisma:migrate
```

### 本地开发

```bash
# 启动 Node.js 应用
pnpm dev

# 或者启动 Cloudflare Workers 开发服务器
pnpm cf-dev
```

### 构建

```bash
pnpm build
```

### 部署

#### 部署到 Cloudflare Workers

```bash
pnpm cf-deploy
```

## API 接口

- `GET /api/files` - 获取所有文件列表
- `GET /api/files/:id` - 根据 ID 获取文件信息
- `GET /api/files/search/:query` - 搜索文件
- `GET /api/files/type/:type` - 根据文件类型获取文件

## 项目结构

```
src/
├── bot/          # Telegram Bot 实现
├── api/          # Hono API 实现
├── lib/          # 共享库
└── index.ts      # Node.js 应用入口
└── worker.ts     # Cloudflare Worker 入口
```

