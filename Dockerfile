FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.22.0 --activate

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm build

FROM deps AS migrator
COPY drizzle.config.ts tsconfig.json ./
COPY server/database ./server/database
COPY server/utils ./server/utils

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nuxt
COPY --from=build --chown=nuxt:nodejs /app/.output ./.output
COPY --from=build /app/docker-entrypoint.sh /usr/local/bin/shiguang-entrypoint
RUN chmod +x /usr/local/bin/shiguang-entrypoint
USER nuxt
EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/shiguang-entrypoint"]
CMD ["node", ".output/server/index.mjs"]
