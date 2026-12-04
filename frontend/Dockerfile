FROM node:22-bookworm-slim AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_CLINICA_ORIGIN=http://127.0.0.1:3000
ENV NEXT_PUBLIC_CLINICA_ORIGIN=$NEXT_PUBLIC_CLINICA_ORIGIN \
    API_ORIGIN=http://api:8000

RUN npm run build

FROM node:22-bookworm-slim AS run

WORKDIR /app

ENV NODE_ENV=production \
    API_ORIGIN=http://api:8000 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

EXPOSE 3000

CMD ["node", "server.js"]
