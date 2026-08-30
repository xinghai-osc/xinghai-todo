#!/usr/bin/env bash
set -Eeuo pipefail
ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
ENV_FILE="$ROOT_DIR/.env"
[[ -f "$ENV_FILE" ]] || { printf '未找到 .env，跳过卸载。\n'; exit 0; }
COMPOSE=(docker compose --env-file "$ENV_FILE")

printf '将停止并删除拾光容器，但默认保留 PostgreSQL 数据。\n'
read -r -p '确认继续？输入 yes：' answer
[[ "$answer" == 'yes' ]] || { printf '已取消。\n'; exit 0; }
"${COMPOSE[@]}" down
printf '容器已删除，数据卷仍保留。\n'
read -r -p '是否同时删除 PostgreSQL 数据卷？此操作不可恢复，输入 DELETE：' purge
if [[ "$purge" == 'DELETE' ]]; then
  "${COMPOSE[@]}" down -v
  printf '数据卷已删除。\n'
else
  printf '已保留 PostgreSQL 数据卷。\n'
fi
