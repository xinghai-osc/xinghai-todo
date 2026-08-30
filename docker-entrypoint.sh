#!/bin/sh
set -eu

: "${NUXT_DATABASE_URL:?NUXT_DATABASE_URL must be configured}"
: "${NUXT_AUTH_SECRET:?NUXT_AUTH_SECRET must be configured}"
: "${NUXT_PUBLIC_APP_URL:?NUXT_PUBLIC_APP_URL must be configured}"

exec "$@"
