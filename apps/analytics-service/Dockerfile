FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/ ./packages/
COPY apps/analytics-service/ ./apps/analytics-service/
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter "./packages/*" build && pnpm --filter @nexus/analytics-service build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY --from=builder /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=builder /app/packages/ ./packages/
COPY --from=builder /app/apps/analytics-service/package.json ./apps/analytics-service/
COPY --from=builder /app/apps/analytics-service/dist ./apps/analytics-service/dist
RUN pnpm install --prod
EXPOSE 4602
CMD ["node", "apps/analytics-service/dist/main.js"]
