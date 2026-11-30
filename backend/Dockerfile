FROM node:22-alpine AS base
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN NODE_ENV=development npm run build && cd .medusa/server && npm install --omit=dev

ENV NODE_ENV=production
EXPOSE 9000

CMD ["sh", "-c", "cd .medusa/server && npx medusa start"]
