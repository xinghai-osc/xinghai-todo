#!/usr/bin/env bash
set -Eeuo pipefail
ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
ENV_FILE="$ROOT_DIR/.env"
[[ -f "$ENV_FILE" ]] || { printf '未找到 .env，请先运行 ./scripts/install.sh\n' >&2; exit 1; }
set -a
# shellcheck disable=SC1091
. "$ENV_FILE"
set +a
: "${POSTGRES_DB:?POSTGRES_DB 未配置}"
: "${POSTGRES_USER:?POSTGRES_USER 未配置}"
COMPOSE=(docker compose --env-file "$ENV_FILE")
BACKUP_DIR="${BACKUP_DIR:-$ROOT_DIR/backups}"
mkdir -p "$BACKUP_DIR"
backup_file="$BACKUP_DIR/shiguang-${POSTGRES_DB}-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"

"${COMPOSE[@]}" exec -T postgres pg_dump --clean --if-exists --no-owner --no-privileges -U "$POSTGRES_USER" -d "$POSTGRES_DB" | gzip -9 > "$backup_file"
printf '\033[1;32m[拾光]\033[0m 备份完成：%s\n' "$backup_file"
