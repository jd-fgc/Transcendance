FROM node:20-alpine

RUN apk add --no-cache socat

WORKDIR /app

EXPOSE 3000
EXPOSE 5555

CMD ["sh", "-c", "npm install && npx prisma generate && npx prisma migrate deploy && npx prisma db push && node server.js"]
