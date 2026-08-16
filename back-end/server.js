import Fastify from 'fastify'
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import friendRoutes from './routes/friends.js'
import messageRoutes from './routes/messages.js'
import games from './routes/games.js'

const fastify = Fastify({
  logger: true,
  ignoreTrailingSlash: true 
})

// fastify.register(authRoutes, { prefix: "/api/"})
fastify.register(userRoutes, { prefix: '/users' })
// fastify.register(friendRoutes, { prefix: "/api/"})
// fastify.register(messageRoutes, { prefix: "/api/"})
// fastify.register(games, { prefix: "/api/"})


try {
    await fastify.listen({ port: 3000 })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
