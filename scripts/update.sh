#!/usr/bin/env bash
set -Eeuo pipefail
ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
ENV_FILE="$ROOT_DIR/.env"
[[ -f "$ENV_FILE" ]] || { printf '未找到 .env，请先运行 ./scripts/install.sh\n' >&2; exit 1; }
COMPOSE=(docker compose --env-file "$ENV_FILE")

printf '\033[1;36m[拾光]\033[0m 构建最新镜像……\n'
"${COMPOSE[@]}" build app migrate
printf '\033[1;36m[拾光]\033[0m 执行数据库迁移……\n'
"${COMPOSE[@]}" run --rm migrate
printf '\033[1;36m[拾光]\033[0m 重启应用……\n'
"${COMPOSE[@]}" up -d --no-deps app

set -a
# shellcheck disable=SC1091
. "$ENV_FILE"
set +a
health_url="${NUXT_PUBLIC_APP_URL%/}/api/health"
for _ in {1..45}; do
  if curl -fsS --max-time 3 "$health_url" >/dev/null 2>&1; then
    printf '\033[1;32m[拾光]\033[0m 更新完成：%s\n' "$NUXT_PUBLIC_APP_URL"
    exit 0
  fi
  sleep 2
done
"${COMPOSE[@]}" logs --tail=80 app >&2 || true
printf '\033[1;31m[错误]\033[0m 更新后健康检查失败。\n' >&2
exit 1
