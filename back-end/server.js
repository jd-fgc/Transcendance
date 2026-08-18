import Fastify from 'fastify'
import jwt from '@fastify/jwt'


import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import friendRoutes from './routes/friends.js'
import messageRoutes from './routes/messages.js'
import games from './routes/games.js'
import prisma from './lib/prisma.js'



const fastify = Fastify({
  logger: true,
  ignoreTrailingSlash: true 
})

fastify.register(jwt, {
  secret: process.env.JWT_SECRET
})
fastify.register(authRoutes, { prefix: "/api/auth"})
fastify.register(userRoutes, { prefix: '/api/users' })
// fastify.register(friendRoutes, { prefix: "/api/"})
// fastify.register(messageRoutes, { prefix: "/api/"})
// fastify.register(games, { prefix: "/api/"})

// por les tokens ana tu dois recup le token et le stocker puis a chaque requete tu reutilise le token 
fastify.decorate('authenticate', async function (request, reply) {
  try {
    const token = await request.jwtVerify({ onlyToken: true });

    const InvalidToken = await prisma.UsedToken.findUnique({ where: {token: token}})
    if (InvalidToken) {
      reply.code(401)
      return { error: "Token as expired"}
    }

  } catch (err) {
    reply.code(401).send({ error: 'Not authorized' })
  }
})

try {
    await fastify.listen({ port: 3000 })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
