# syntax=docker/dockerfile:1

# --- dev: todas as dependências + código-fonte (usado pelos testes) ---
FROM node:22-alpine AS dev
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
CMD ["npm", "test"]

# --- build: compila TypeScript para dist/ ---
FROM dev AS build
RUN npm run build

# --- runtime: só dependências de produção + dist/ ---
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/public ./public
# Pasta das fotos enviadas (volume no compose); precisa ser do usuário node.
RUN mkdir -p uploads/products && chown -R node:node uploads
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]
