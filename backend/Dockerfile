
# Stage 1: Build Admin frontend
FROM node:24-bookworm-slim AS admin-build

WORKDIR /app/admin

COPY admin/package*.json ./

RUN npm ci

COPY admin/ ./

RUN npm run build


# Stage 2: Backend production
FROM node:24-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY package*.json ./

RUN npm ci --omit=dev

COPY src/ ./src/

COPY --from=admin-build /app/admin/dist ./admin/dist

EXPOSE 5000

USER node

CMD ["npm", "start"]
