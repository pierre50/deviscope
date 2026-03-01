FROM node:20-slim

RUN apt-get update && apt-get install -y \
    graphicsmagick \
    ghostscript \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g pnpm

WORKDIR /app

COPY pnpm-lock.yaml ./
COPY pnpm-workspace.yaml ./
COPY package.json ./
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/

RUN pnpm install --frozen-lockfile

# Build shared en premier
RUN pnpm --filter @deviscope/shared build

# Puis l'api
RUN pnpm --filter api build

EXPOSE 8080

CMD ["node", "apps/api/dist/server.js"]