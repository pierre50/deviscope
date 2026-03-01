FROM node:20-slim

RUN apt-get update && apt-get install -y \
    graphicsmagick \
    ghostscript \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Monorepo — copie tout depuis la racine
COPY package*.json ./
COPY packages/ ./packages/
COPY apps/api/ ./apps/api/

RUN npm install

RUN cd apps/api && npm run build

EXPOSE 8080

CMD ["node", "apps/api/dist/server.js"]