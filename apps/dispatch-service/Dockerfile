FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/ ./packages/
COPY apps/dispatch-service/ ./apps/dispatch-service/
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter "./packages/*" build && pnpm --filter @nexus/dispatch-service build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY --from=builder /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=builder /app/packages/ ./packages/
COPY --from=builder /app/apps/dispatch-service/package.json ./apps/dispatch-service/
COPY --from=builder /app/apps/dispatch-service/dist ./apps/dispatch-service/dist
RUN pnpm install --prod
EXPOSE 4301
CMD ["node", "apps/dispatch-service/dist/main.js"]
