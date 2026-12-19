FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/ ./packages/
COPY apps/incident-service/ ./apps/incident-service/
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter "./packages/*" build && pnpm --filter @nexus/incident-service build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
COPY --from=builder /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=builder /app/packages/ ./packages/
COPY --from=builder /app/apps/incident-service/package.json ./apps/incident-service/
COPY --from=builder /app/apps/incident-service/dist ./apps/incident-service/dist
RUN pnpm install --prod
EXPOSE 4101
CMD ["node", "apps/incident-service/dist/main.js"]
