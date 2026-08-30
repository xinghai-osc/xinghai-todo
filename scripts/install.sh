#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
ENV_FILE="$ROOT_DIR/.env"
COMPOSE=(docker compose --env-file "$ENV_FILE")

say() { printf '\033[1;36m[拾光]\033[0m %s\n' "$*"; }
die() { printf '\033[1;31m[错误]\033[0m %s\n' "$*" >&2; exit 1; }

command -v docker >/dev/null 2>&1 || die '未检测到 Docker，请先安装 Docker Engine。'
docker compose version >/dev/null 2>&1 || die '未检测到 Docker Compose plugin，请升级 Docker。'
command -v curl >/dev/null 2>&1 || die '未检测到 curl，请先安装 curl。'

umask 077
if [[ ! -f "$ENV_FILE" ]]; then
  app_port="${APP_PORT:-3000}"
  app_url="${NUXT_PUBLIC_APP_URL:-http://localhost:${app_port}}"
  postgres_db="${POSTGRES_DB:-todo}"
  postgres_user="${POSTGRES_USER:-todouser}"
  postgres_password="${POSTGRES_PASSWORD:-$(openssl rand -hex 24 2>/dev/null || od -An -N24 -tx1 /dev/urandom | tr -d ' \n')}"
  auth_secret="${NUXT_AUTH_SECRET:-$(openssl rand -hex 32 2>/dev/null || od -An -N32 -tx1 /dev/urandom | tr -d ' \n')}"
  database_url="postgres://${postgres_user}:${postgres_password}@postgres:5432/${postgres_db}"
  cat > "$ENV_FILE" <<EOF
APP_PORT=${app_port}
NUXT_PUBLIC_APP_URL=${app_url}
POSTGRES_DB=${postgres_db}
POSTGRES_USER=${postgres_user}
POSTGRES_PASSWORD=${postgres_password}
DATABASE_URL=${database_url}
NUXT_DATABASE_URL=${database_url}
NUXT_AUTH_SECRET=${auth_secret}
NUXT_DEMO_MODE=false
NUXT_SMTP_HOST=${NUXT_SMTP_HOST:-}
NUXT_SMTP_PORT=${NUXT_SMTP_PORT:-587}
NUXT_SMTP_USER=${NUXT_SMTP_USER:-}
NUXT_SMTP_PASSWORD=${NUXT_SMTP_PASSWORD:-}
NUXT_SMTP_FROM="${NUXT_SMTP_FROM:-拾光 <no-reply@example.com>}"
EOF
  say "已创建 .env，并生成随机数据库密码和认证密钥。"
else
  say "沿用现有 .env，不覆盖已有配置。"
fi

# Load only the local operator-controlled env file for checks and output.
set -a
# shellcheck disable=SC1091
. "$ENV_FILE"
set +a
: "${APP_PORT:=3000}"
: "${NUXT_PUBLIC_APP_URL:?NUXT_PUBLIC_APP_URL 未配置}"
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD 未配置}"
: "${NUXT_DATABASE_URL:?NUXT_DATABASE_URL 未配置}"
: "${DATABASE_URL:?DATABASE_URL 未配置}"
: "${NUXT_AUTH_SECRET:?NUXT_AUTH_SECRET 未配置}"
case "$NUXT_AUTH_SECRET" in
  change-me-in-production|replace-with-*|replace_me*|*your*secret*)
    die 'NUXT_AUTH_SECRET 仍是示例值，请修改 .env。'
    ;;
esac
[[ "${#NUXT_AUTH_SECRET}" -ge 32 ]] || die 'NUXT_AUTH_SECRET 至少需要 32 个字符。'
case "$POSTGRES_PASSWORD" in
  todopass|replace-with-*|change-me-in-production)
    die 'POSTGRES_PASSWORD 仍是示例值，请修改 .env。'
    ;;
esac

if command -v ss >/dev/null 2>&1 && ss -ltn | awk '{print $4}' | grep -Eq "[:.]${APP_PORT}$"; then
  say "警告：端口 ${APP_PORT} 已被占用，Docker 启动时可能失败。可在 .env 中修改 APP_PORT。"
fi

say '开始构建并启动 PostgreSQL、迁移任务和拾光服务……'
"${COMPOSE[@]}" up -d --build

migration_container=''
for _ in {1..60}; do
  migration_container="$("${COMPOSE[@]}" ps -aq migrate 2>/dev/null || true)"
  if [[ -n "$migration_container" ]]; then
    migration_state="$(docker inspect -f '{{.State.Status}}:{{.State.ExitCode}}' "$migration_container" 2>/dev/null || true)"
    case "$migration_state" in
      exited:0) break ;;
      exited:*) "${COMPOSE[@]}" logs migrate >&2; die '数据库迁移失败。' ;;
    esac
  fi
  sleep 2
done
[[ -n "$migration_container" ]] || die '迁移服务未能启动。'

health_url="${NUXT_PUBLIC_APP_URL%/}/api/health"
for _ in {1..60}; do
  if curl -fsS --max-time 3 "$health_url" >/dev/null 2>&1; then
    say "安装完成：${NUXT_PUBLIC_APP_URL}"
    say '查看日志：docker compose logs -f app'
    say '备份数据：./scripts/backup.sh'
    exit 0
  fi
  sleep 2
done
"${COMPOSE[@]}" logs --tail=80 migrate app >&2 || true
die "应用健康检查超时，请检查 ${health_url} 和容器日志。"
