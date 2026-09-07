import prisma from "../lib/prisma.js"
import bcrypt from 'bcrypt'

export default async function userRoutes(fastify, opts) {

  const validChangeSchema = {
      params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'integer' }
          }
        },
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            username: {
              type: 'string',
              minLength: 2,
              pattern: '^[^\\s]+$'
            },
            password: { type: 'string', minLength: 8 }
          },
          additionalProperties: false
        }
      }


    const idParamSchema = {
        params: {
            type: 'object',
            required: ['id'],
            properties: { id: { type: 'integer' } }
        }
    }

  fastify.get('/',  { preHandler : [fastify.authenticate] }, async (request, reply) => {
  const validChangeSchema = {
      params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'integer' }
          }
        },
        body: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email' },
            username: {
              type: 'string',
              minLength: 2,
              pattern: '^[^\\s]+$'
            },
            password: { type: 'string', minLength: 8 }
          },
          additionalProperties: false
        }
      }


    const idParamSchema = {
        params: {
            type: 'object',
            required: ['id'],
            properties: { id: { type: 'integer' } }
        }
    }

  fastify.get('/',  { preHandler : [fastify.authenticate] }, async (request, reply) => {
    const users = await prisma.user.findMany()
    const safe_users = users.map(user => {
      return {
        id: user.id,
        username: user.username
        };
      });
    return reply.code(200).send(safe_users)
  })

  fastify.get('/:id', { schema: idParamSchema, preHandler : [fastify.authenticate]}, async (request, reply) => {
    const id = request.params.id
  fastify.get('/:id', { schema: idParamSchema, preHandler : [fastify.authenticate]}, async (request, reply) => {
    const id = request.params.id

    const user = await prisma.user.findUnique({where : { id: Number(id)}})

    if (!user) {
      return reply.code(404).send({ message: "User not found"})
    }
    return reply.code(200).send({
        id: user.id,
        username: user.username,
        status: user.status,
        avatarBase64: user.avatarBase64
      })
  })

  fastify.put('/:id', {schema: validChangeSchema, preHandler: [fastify.authenticate]} , async (request, reply) => {
  fastify.put('/:id', {schema: validChangeSchema, preHandler: [fastify.authenticate]} , async (request, reply) => {
    const id = Number(request.params.id)

    if (!Number.isInteger(id)) {
      return reply.code(400).send({ error: "Invalid ID" })
    }

    if (request.user.id !== Number(id)) {
      return reply.code(403).send({ error: "Not authorized" })
    }

    const { email, password, username } = request.body;
    const data = {}

    if (!email && !password && !username) {
        return reply.code(400).send({ error: "No data provided to update" });
    }

    if (!email && !password && !username) {
        return reply.code(400).send({ error: "No data provided to update" });
    }

    if (email) {
      const emailExist = await prisma.user.findUnique({ where: { email: email }})
      if (emailExist) {
        return reply.code(409).send({ error: "This email is already used"})
      }
      const emailExist = await prisma.user.findUnique({ where: { email: email }})
      if (emailExist) {
        return reply.code(409).send({ error: "This email is already used"})
      }
      data.email = email
    }

    if (username) {
      const usernameExist = await prisma.user.findUnique({ where: { username: username }})
      if (usernameExist) {
        return reply.code(409).send({ error: "This username is already used"})
      }
      const usernameExist = await prisma.user.findUnique({ where: { username: username }})
      if (usernameExist) {
        return reply.code(409).send({ error: "This username is already used"})
      }
      data.username = username
    }

    if (password) {
      data.password = await bcrypt.hash(password, 10)
    }

    try {
      const update_user = await prisma.user.update({
        where: { id: Number(id) },
        data
      })
      return reply.code(200).send({ id: update_user.id, email: update_user.email, username: update_user.username })
    } catch (error) {
      return reply.code(404).send({error: "User not found"})
    }
  })

  fastify.delete('/:id', { preHandler: [fastify.authenticate]},  async (request, reply) => {
    const id = Number(request.params.id)

    if (!Number.isInteger(id)) {
      return reply.code(400).send({ error: "Invalid ID" })
    }

    if (request.user.id !== Number(id)) {
      return reply.code(403).send({ error: "Not authorized" })
    }

    try {
      const delete_user = await prisma.user.delete(
        {
          where: { id : Number(id)},
        }
      )
      return reply.code(200).send({
        message: "User has been deleted",
        id: id
      });
    } catch (error) {
        return reply.code(500).send({ error: "Could not delete user" })
        return reply.code(500).send({ error: "Could not delete user" })
    }
  })

  fastify.post('/:id/avatar', { schema: idParamSchema, preHandler : [fastify.authenticate]}, async (request, reply) => {
    const id = request.params.id
  fastify.post('/:id/avatar', { schema: idParamSchema, preHandler : [fastify.authenticate]}, async (request, reply) => {
    const id = request.params.id

    if (request.user.id !== Number(id)) {
      return reply.code(403).send({ error: "Not authorized" })
    }

    const avatar = await request.file()
    if (!avatar || !avatar.mimetype.startsWith('image/')) {
        return reply.status(400).send({ error: "Invalid file." });
      }

    try {
      const buffer = await avatar.toBuffer();
      const base64String = `data:${avatar.mimetype};base64,${buffer.toString('base64')}`;

      await prisma.user.update({
          where: { id: id },
          data: { avatarBase64: base64String }
      });
      return reply.code(200).send({ message: "Updated avatar", avatar: base64String });
      return reply.code(200).send({ message: "Updated avatar", avatar: base64String });
    } catch (err) {
      return reply.code(500).send({ error: "Internal server error"})
    }
  })

  fastify.get('/:id/status', { schema: idParamSchema, preHandler : [fastify.authenticate]} , async (request, reply) => {
    const id = request.params.id
  fastify.get('/:id/status', { schema: idParamSchema, preHandler : [fastify.authenticate]} , async (request, reply) => {
    const id = request.params.id

    const user = await prisma.user.findUnique({where : { id: Number(id)}})

    if (!user) {
      return reply.code(404).send({ message: "User not found"})
    }
    return reply.code(200).send({ id: id, status: user.status })
  })
  })
}