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
- PostgreSQL + Drizzle schema 与迁移
- Docker Compose 自托管和一键安装脚本

> 当前首页包含一组用于体验交互的演示数据。正式部署前请配置真实的认证、SMTP 和数据库，并不要在公网继续使用 demo identity。

## 一键安装（推荐：Linux 服务器）

安装 Docker Engine 与 Compose plugin 后，在项目目录执行：

```bash
chmod +x install.sh scripts/*.sh
./install.sh
```

安装脚本会自动：

1. 检查 Docker、Compose 和 curl；
2. 生成仅本机可读的 `.env`；
3. 自动生成 PostgreSQL 密码和认证密钥；
4. 构建 Nuxt、迁移镜像和运行镜像；
5. 初始化 PostgreSQL 数据库并执行 Drizzle 迁移；
6. 等待 `/api/health` 通过后输出访问地址。

默认地址：<http://localhost:3000>。

安装配置可以在 `.env` 中修改：

```dotenv
APP_PORT=3000
NUXT_PUBLIC_APP_URL=https://todo.example.com
NUXT_SMTP_HOST=smtp.example.com
NUXT_SMTP_PORT=587
NUXT_SMTP_USER=todo@example.com
NUXT_SMTP_PASSWORD=replace-me
NUXT_SMTP_FROM="拾光 <todo@example.com>"
```

生产模板见 `.env.production.example`。请将 `NUXT_PUBLIC_APP_URL` 改成实际域名，并在反向代理层配置 HTTPS。

### 常用运维命令

```bash
./scripts/update.sh       # 构建新镜像、执行迁移并重启应用
./scripts/backup.sh       # 导出压缩 PostgreSQL 备份到 backups/
docker compose --env-file .env logs -f app

docker compose --env-file .env ps
./scripts/uninstall.sh    # 停止服务；默认保留数据库数据卷
```

卸载脚本只有在二次确认并输入 `DELETE` 后才会删除数据库数据卷。

## Docker Compose 手动运行

```bash
cp .env.production.example .env
# 修改 .env 中的密码、域名和 NUXT_AUTH_SECRET
docker compose --env-file .env up -d --build
```

Compose 包含以下服务：

- `postgres`：带持久化卷和健康检查的 PostgreSQL 16；
- `migrate`：一次性执行数据库迁移，成功后才启动 app；
- `app`：Nuxt/Nitro Node 服务，带应用健康检查；
- `mailpit`：仅在 `dev` profile 中启用的本地邮件预览服务。

开发环境可以运行 Mailpit：

```bash
docker compose --env-file .env --profile dev up -d mailpit
# 邮件预览：http://localhost:8025
```

## 本地开发（不使用完整 app 容器）

```bash
pnpm install
cp .env.example .env
# 先准备 PostgreSQL，然后：
pnpm db:migrate
pnpm dev
```

打开 <http://localhost:3000>。分享页演示地址：`/s/demo-list-7f3a`，演示密码为 `shiguang`。

## 数据库与迁移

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
| `DATABASE_URL` | Drizzle 迁移使用的 PostgreSQL 连接串 |
| `NUXT_DATABASE_URL` | Nuxt 运行时 PostgreSQL 连接串 |
| `NUXT_PUBLIC_APP_URL` | 应用公开地址，用于分享链接和健康检查 |
| `NUXT_AUTH_SECRET` | 生产环境认证密钥，至少 32 个随机字符 |
| `NUXT_DEMO_MODE` | 仅本地演示使用，生产必须为 `false` |
| `NUXT_SMTP_HOST` / `NUXT_SMTP_PORT` | 邮件服务器 |
| `NUXT_SMTP_USER` / `NUXT_SMTP_PASSWORD` | SMTP 凭据 |
| `NUXT_SMTP_FROM` | 发件人 |
| `APP_PORT` | 宿主机访问端口，默认 3000 |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | PostgreSQL 初始化参数 |

生产环境请使用强随机密钥、HTTPS、托管 PostgreSQL SSL、真实 SMTP，并定期运行备份。不要把原始分享 token、密码或 SMTP 凭据写入日志。

## 故障排查

- **迁移失败**：运行 `docker compose --env-file .env logs migrate`，确认 `DATABASE_URL` 与数据库凭据一致。
- **健康检查失败**：运行 `docker compose --env-file .env logs app`，确认 `NUXT_DATABASE_URL`、`NUXT_AUTH_SECRET` 和 `NUXT_PUBLIC_APP_URL` 已设置。
- **端口被占用**：在 `.env` 中修改 `APP_PORT`，然后运行 `docker compose --env-file .env up -d`。
- **无法收到邮件**：确认 SMTP 参数；本地可用 `--profile dev` 启动 Mailpit。
- **升级前**：先运行 `./scripts/backup.sh`，再运行 `./scripts/update.sh`。

## 当前生产边界

当前代码仍保留演示首页和 demo cookie 身份，用于快速预览 UI。要正式开放互联网访问，还需要将 `server/utils/http.ts` 中的 demo identity 替换为真实邮箱密码认证/session 校验，并在上线前完成 HTTPS、限流、CSRF 和安全审计。
