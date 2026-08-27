# Build context: repository root (docker build -f apps/graphql-server/Dockerfile .)
FROM node:21.7-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9.14.2 --activate

WORKDIR /repo

COPY . .

RUN pnpm install --frozen-lockfile

RUN pnpm exec nx run graphql-server:build

RUN pnpm --filter graphql-server deploy --prod /deploy

FROM node:21.7-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /deploy/ ./

USER node

EXPOSE 4000

CMD ["node", "--require", "./dist/instrumentation.js", "dist/main.js"]
