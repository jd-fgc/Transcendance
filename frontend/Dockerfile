# Étape 1 : build de l'app Vue avec Vite (nécessite Node, mais seulement pour builder)
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

# Les variables VITE_* sont figées DANS le bundle au moment du build,
# pas lues au runtime -- d'où le passage en ARG/ENV avant "npm run build".
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Étape 2 : sert uniquement les fichiers statiques générés, via nginx.
# Image finale beaucoup plus légère : pas de Node, pas de node_modules.
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
