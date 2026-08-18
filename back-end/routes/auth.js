import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'


export default async function authRoutes(fastify, opts) {
    const createUserSchema = {
    body: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 8 }
      },
      additionalProperties: false
    },
    response: {
      201: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          email: { type: 'string' }
        }
      }
    }
  }

  const loginUserSchema = {
    body: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string'}
      },
      additionalProperties: false
    }
  }


    fastify.post('/register', { schema: createUserSchema }, async (request, reply) => {
        const { email, password } = request.body

        const exist = await prisma.user.findUnique({where: email})
        if (exist) {
          reply.code(409)
          return { error: "Email already used"}
        }
        const hashpwd = await bcrypt.hash(password, 10)

        const new_user = await prisma.user.create({
          data: { email, password: hashpwd }
        })

        reply.code(201)
        return { id: new_user.id, email: new_user.email }
    })

    fastify.post('/login', { schema: loginSchema }, async (request, reply) => {
      const { email, password } = request.body

      const exist = await prisma.user.findUnique({where: email})
      if (!exist) {
        reply.code(401)
        return { error: "Email or password incorrect"}
      }
        
      const validPWD = await bcrypt.compare(password, exist.password)
      if (!validPWD) {
        reply.code(401)
        return { error: "Email or password incorrect"}
      }

      const token = fastify.jwt.sign({ id: user.id, email: user.email })
      reply.code(201)
      return { token }
    })

    fastify.post('/logout', async (request, reply) => {
        try {
          const token = await request.jwtVerify({ onlyToken: true });

          await prisma.UsedToken.create({
            data: { token }
          });

          return { message: "disconnected succesfull" };
      } catch (err) {
        return reply.code(400).send({ error: "Invalid Token" });
      }
    });
}