FROM node:20-alpine

WORKDIR /app

CMD ["npm", "install"]
CMD ["npx", "prisma", "generate"]

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]
