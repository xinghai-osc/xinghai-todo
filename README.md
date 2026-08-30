# 拾光 · 协作待办

一个面向桌面和手机的 Nuxt + PostgreSQL 协作 ToDo 系统。默认中文界面，支持清单、标签、子任务、重复任务、活动记录，以及按清单或单条 Todo 创建独立分享链接。

## 功能

- 响应式工作区：桌面侧栏 / 平板抽屉 / 手机底部导航
- 创建、完成、删除 Todo，搜索、优先级筛选和详情编辑
- 清单、标签、子任务、截止日期、重复规则数据模型
- 三套可切换主题：现代清爽、极简黑白、活力多彩
- 浅色、深色、跟随系统显示模式
- 分享整个清单或单条 Todo
- 分享链接支持只读/编辑、可选密码、到期时间和撤销字段
- token 仅以 SHA-256 摘要存储；访问密码使用 scrypt 摘要；访客使用 HttpOnly 会话
- PostgreSQL + Drizzle schema 与迁移
- Docker Compose 自托管、Nitro 平台构建和 GitHub Actions 检查

> 当前首页包含一组用于体验交互的演示数据。生产环境接入 Better Auth、SMTP 和数据库后，将演示身份替换为真实 session guard。

## 本地开发

```bash
pnpm install
cp .env.example .env
pnpm dev
```

打开 <http://localhost:3000>。分享页演示地址：`/s/demo-list-7f3a`，演示密码为 `shiguang`。

## Docker Compose

```bash
docker compose up -d postgres mailpit
pnpm db:migrate
pnpm dev
```

完整容器运行：

```bash
docker compose up --build
```

Mailpit 界面为 <http://localhost:8025>。

## 数据库

```bash
pnpm db:generate   # 根据 server/database/schema.ts 生成迁移
pnpm db:migrate    # 应用迁移
pnpm db:studio     # 打开 Drizzle Studio
```

数据库 schema 位于 `server/database/schema.ts`，包括认证基础表、清单、Todo、标签、分享链接、访客会话和活动记录。

## 检查与构建

```bash
pnpm typecheck
pnpm test
pnpm build
```

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | PostgreSQL 连接串 |
| `APP_URL` | 应用公开地址，用于生成分享链接 |
| `SMTP_HOST` / `SMTP_PORT` | 邮件服务器 |
| `SMTP_USER` / `SMTP_PASSWORD` | SMTP 凭据 |
| `SMTP_FROM` | 发件人 |
| `BETTER_AUTH_SECRET` | 生产环境认证密钥，必须替换 |

生产环境请使用强随机密钥、HTTPS、托管 PostgreSQL SSL、真实 SMTP，并定期备份数据库。不要把原始分享 token 或密码写入日志。
