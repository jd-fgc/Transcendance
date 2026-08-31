import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'
import jwt from '@fastify/jwt'
import qrcode from 'qrcode';
import { oplib } from 'otplib';


export default async function authRoutes(fastify, opts) {
    const createUserSchema = {
    body: {
      type: 'object',
      required: ['email', 'password', 'username'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 8 },
        username: {
          type: 'string',
          minLength: 1,
          pattern: '^[^\\s]+$'
        }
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
      const { email, password, username } = request.body

      const existEmail = await prisma.user.findUnique({ where: { email } })
      if (existEmail) {
          return reply.code(409).send({ error: "Email already used" })
      }

      const existUsername = await prisma.user.findUnique({ where: { username } })
      if (existUsername) {
          return reply.code(409).send({ error: "Username already used" })
      }
      const hashpwd = await bcrypt.hash(password, 10)

      const new_user = await prisma.user.create({
        data: { email: email, password: hashpwd, username: username}
      })

      return reply.code(201).send({ id: new_user.id, email: new_user.email })
  })

  fastify.post('/login', { schema: loginUserSchema }, async (request, reply) => {
    const { email, password } = request.body

    const exist = await prisma.user.findUnique({ where: { email: email }})
    if (!exist) {
      return reply.code(401).send({ error: "Email or password incorrect"})
    }

    const validPWD = await bcrypt.compare(password, exist.password)
    if (!validPWD) {
      return reply.code(401).send({ error: "Email or password incorrect"})
    }

    await prisma.user.update({
      where: { id: exist.id },
      data: { status: true }
    })

    const token = fastify.jwt.sign({ id: exist.id, username: exist.username }, { expiresIn: '15min'})
    const refreshtoken = fastify.jwt.sign({ id: exist.id, username: exist.username }, { expiresIn: '7d'})
    reply.code(200)
    return reply.code(201).send({ token, refreshtoken })
  })

  fastify.post('/logout', async (request, reply) => {
      try {
        const token = await request.jwtVerify();

        await prisma.user.update({
          where: { id: request.user.id },
          data: { status: false }
        })

        return reply.code(201).send({ message: "disconnected succesfull" })
    } catch (err) {
      return reply.code(400).send({ error: "Invalid Token" });
    }
  });

  fastify.post('/refresh', async (request, reply) => {
    const { refreshtoken } = request.body

    if (!refreshtoken) {
        return reply.code(400).send({ error: "Refresh token unavailable" })
    }

    try {
      const verifToken = fastify.jwt.verify(refreshtoken)
      const new_token = fastify.jwt.sign({ id: verifToken.id, username: verifToken.username}, { expiresIn: "15min"})

      return reply.code(200).send({ new_token })
    } catch (err) {
      return reply.code(401).send({ error: "Refresh token expired or invalid"})
    }
  })

  fastify.get('/me', { preHandler: [fastify.authenticate] }, async (request, reply) => {
      try {
        const user = await prisma.user.findUnique(
          {
            where : { id: request.user.id},
            select: { id: true, email: true, username: true }
          }
        )
        return reply.code(200).send(user)
      } catch (err) {
        return reply.code(400).send({ error: "Internal Server Error" });
      }
  })

  fastify.post('/generate', async (request, reply) => {
        const userId = request.user.id

        const secret = oplib.generateSecret()

        await prisma.user.update({
            where: { id: userId},
            data: {
                twoFactorSecret: secret,
                isTwoFactorEnabled: false
            }
        })

        const user = await prisma.user.findUnique({ where: { userId }})
        const opAuth = oplib.keyuri(user.username, "料理", secret)
        const toQrCode = qrcode.toDataURL(opAuth)

        return reply.code(201).send({ qrcode: toQrCode })
    })

    fastify.post('/generate/verif', async (request, reply) => {
        const userId = request.user.id
        const userCode = request.body.code

        if (!userCode) {
            return reply.code(400).send({ error: "Invalid code"})
        }

        const user = await prisma.user.findUnique({ where: { userId } })

        if (!user.twoFactorSecret) {
            return reply.code(400).send({ error: "Missing secret"})
        }

        const isValidSecret = oplib.verify({
            token: userCode,
            secret: user.twoFactorSecret
        })

        if (!isValidSecret) {
            return reply.code(400).send({ error: "Invalid 2fa code"})
        }

        await prisma.user.update({
            where: { id: userId },
            data: { isTwoFactorEnabled: true }
        })
        return reply.code(201).send({ success: "2fa enable"})
    })
}
