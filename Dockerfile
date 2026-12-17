FROM node:24-slim AS base
WORKDIR /app
# Prisma a besoin d'OpenSSL, absent de l'image slim.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS build
COPY package.json package-lock.json ./
# Le schéma est nécessaire dès l'installation : postinstall génère le client Prisma.
COPY prisma ./prisma
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build && npm prune --omit=dev --ignore-scripts

FROM base AS runner
ENV NODE_ENV=production
COPY --from=build /app/package.json /app/next.config.ts /app/tsconfig.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build /app/public ./public
# prisma/ et lib/ servent aux migrations et au seed, lancés au démarrage.
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/lib ./lib
COPY docker-entrypoint.sh ./
USER node
EXPOSE 3000
ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
CMD ["node_modules/.bin/next", "start"]
