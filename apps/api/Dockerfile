FROM node:20-slim

RUN apt-get update && apt-get install -y \
    graphicsmagick \
    ghostscript \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copie les package.json pour profiter du cache Docker
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/ ./packages/

RUN npm install

COPY apps/api/ ./apps/api/

RUN cd apps/api && npm run build

EXPOSE 8080

CMD ["node", "apps/api/dist/server.js"]