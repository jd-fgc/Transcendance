FROM node:20-alpine

WORKDIR /app

# Copié séparément pour profiter du cache Docker : tant que package.json ne
# change pas, cette couche n'est pas réinstallée à chaque build.
COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

# Génère le client Prisma à partir du schema (nécessaire avant le premier démarrage)
RUN npx prisma generate

EXPOSE 3000

# Applique les migrations en attente puis démarre le serveur.
# "prisma migrate deploy" (contrairement à "migrate dev") ne pose pas de
# question interactive : c'est la commande à utiliser en prod/CI.
CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]
