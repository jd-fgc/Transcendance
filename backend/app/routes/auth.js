import prisma from '../lib/prisma.js'
import bcrypt from 'bcrypt'
import jwt from '@fastify/jwt'
import qrcode from 'qrcode';
import * as otplib from 'otplib';

const authenticator = otplib.authenticator;
import qrcode from 'qrcode';
import * as otplib from 'otplib';

const authenticator = otplib.authenticator;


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
        password: { type: 'string'},
        code2fa: { type: 'string' }
      },
      additionalProperties: false
    }
  }

  const login42Schema = {
    body: {
      type: 'object',
      required: ['code'],
      properties: {
        code: { type: 'string'},
        code2fa: { type: 'string' }
        password: { type: 'string'},
        code2fa: { type: 'string' }
      },
      additionalProperties: false
    }
  }

  const login42Schema = {
    body: {
      type: 'object',
      required: ['code'],
      properties: {
        code: { type: 'string'},
        code2fa: { type: 'string' }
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


  // integration de 2fa

  // integration de 2fa
  fastify.post('/login', { schema: loginUserSchema }, async (request, reply) => {
    const { email, password, code2fa} = request.body
    const { email, password, code2fa} = request.body

    const exist = await prisma.user.findUnique({ where: { email: email }})
    if (!exist) {
      return reply.code(401).send({ error: "Email or password incorrect"})
    }

    const validPWD = await bcrypt.compare(password, exist.password)
    if (!validPWD) {
      return reply.code(401).send({ error: "Email or password incorrect"})
    }

    if (exist.isTwoFactorEnabled) {
      if (!code2fa) {
        return reply.code(403).send({ required2fa: true})
      }

      const isValidCode = authenticator.verify({
        token: code2fa,
        secret: exist.twoFactorSecret
      })

      if (!isValidCode) {
            return reply.code(401).send({ error: "Invalid code" })
        }
    }

    if (exist.isTwoFactorEnabled) {
      if (!code2fa) {
        return reply.code(403).send({ required2fa: true})
      }

      const isValidCode = authenticator.verify({
        token: code2fa,
        secret: exist.twoFactorSecret
      })

      if (!isValidCode) {
            return reply.code(401).send({ error: "Invalid code" })
        }
    }

    await prisma.user.update({
      where: { id: exist.id },
      data: { status: true }
    })

    const token = fastify.jwt.sign({ id: exist.id, username: exist.username, role: exist.role }, { expiresIn: '15min'})
    const refreshtoken = fastify.jwt.sign({ id: exist.id, username: exist.username, role: exist.role }, { expiresIn: '7d'})
    return reply.code(200).send({ token, refreshtoken })
  })


  fastify.post('/login/42', { schema: login42Schema }, async (request, reply) => {
    const {code, code2fa} = request.body;
    try {
      const tokenResponse = await fetch('https://api.intra.42.fr/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: process.env.FORTYTWO_CLIENT_ID,
          client_secret: process.env.FORTYTWO_CLIENT_SECRET,
          code: code,
          redirect_uri: process.env.FORTYTWO_REDIRECT_URI,
        })
      });

      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || !tokenData.access_token) {
        return reply.code(401).send({ error: "42 code not found or unavailable" });
      }
      const userResponse = await fetch('https://api.intra.42.fr/v2/me', {
        headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
      });
      const userData = await userResponse.json();

      let exist = await prisma.user.findUnique({ where: { email: userData.email } });
      if (!exist) {
        const fakepwd = await bcrypt.hash("42_oauth" + Date.now(), 10)
      
        exist = await prisma.user.create({
          data: {
            email: userData.email,
            username: userData.login,
            password: fakepwd
          }
      })}

      if (exist.isTwoFactorEnabled) {
        if (!code2fa) {
          return reply.code(403).send({ required2fa: true})
        }

        const isValidCode = authenticator.verify({
          token: code2fa,
          secret: exist.twoFactorSecret
        })

        if (!isValidCode) {
              return reply.code(401).send({ error: "Invalid code" })
          }
      }

      await prisma.user.update({
        where: { id: exist.id },
        data: { status: true }
      });

      const token = fastify.jwt.sign({ id: exist.id, username: exist.username, role: exist.role }, { expiresIn: '15min'})
      const refreshtoken = fastify.jwt.sign({ id: exist.id, username: exist.username, role: exist.role }, { expiresIn: '7d'})
      return reply.code(200).send({ token, refreshtoken })
    } catch (err) {
      return reply.code(500).send({ error: "Internal server error or API error"})
    }})


  fastify.post('/logout', { preHandler: [fastify.authenticate] }, async (request, reply) => {
      try {
        await prisma.user.update({
          where: { id: request.user.id },
          data: { status: false }
        })

        return reply.code(200).send({ message: "disconnected succesfull" })
        return reply.code(200).send({ message: "disconnected succesfull" })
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


  fastify.post('/2fa/enable', { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id

        const secret = authenticator.generateSecret()

        await prisma.user.update({
            where: { id: userId},
            data: {
                twoFactorSecret: secret,
                isTwoFactorEnabled: false
            }
        })

        const user = await prisma.user.findUnique({ where: { id: userId }})
        const opAuth = authenticator.keyuri(user.username, "料理", secret)
        const toQrCode = await qrcode.toDataURL(opAuth)

        return reply.code(200).send({ qrcode: toQrCode })
    })


    fastify.post('/2fa/verify', { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id
        const userCode = request.body.code

        if (!userCode) {
            return reply.code(400).send({ error: "Invalid code"})
        }

        const user = await prisma.user.findUnique({ where: { id: userId } })

        if (!user.twoFactorSecret) {
            return reply.code(400).send({ error: "Missing secret"})
        }

        const isValidSecret = authenticator.verify({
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
        return reply.code(200).send({ success: "2fa enable"})
    })
  })


  fastify.post('/2fa/enable', { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id

        const secret = authenticator.generateSecret()

        await prisma.user.update({
            where: { id: userId},
            data: {
                twoFactorSecret: secret,
                isTwoFactorEnabled: false
            }
        })

        const user = await prisma.user.findUnique({ where: { id: userId }})
        const opAuth = authenticator.keyuri(user.username, "料理", secret)
        const toQrCode = await qrcode.toDataURL(opAuth)

        return reply.code(200).send({ qrcode: toQrCode })
    })


    fastify.post('/2fa/verify', { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id
        const userCode = request.body.code

        if (!userCode) {
            return reply.code(400).send({ error: "Invalid code"})
        }

        const user = await prisma.user.findUnique({ where: { id: userId } })

        if (!user.twoFactorSecret) {
            return reply.code(400).send({ error: "Missing secret"})
        }

        const isValidSecret = authenticator.verify({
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
        return reply.code(200).send({ success: "2fa enable"})
    })
}
