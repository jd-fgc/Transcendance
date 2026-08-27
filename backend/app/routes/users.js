import prisma from "../lib/prisma.js"
import bcrypt from 'bcrypt'

export default async function userRoutes(fastify, opts) {

  fastify.get('/', async (request, reply) => {
    const users = await prisma.user.findMany()
    const safe_users = users.map(user => {
      return {
        id: user.id,
        email: user.email,
        username: user.username
        };
      });
    return reply.code(200).send(safe_users)
  })

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;

    const user = await prisma.user.findUnique({where : { id: Number(id)}})

    if (!user) {
      return reply.code(404).send({ message: "User not found"})
    }
    return reply.code(200).send({
        id: user.id,
        username: user.username
      })
  })

  fastify.put('/:id', async (request, reply) => {
    const { id } = request.params;
    const { email, password } = request.body;
    const hashpwd = await bcrypt.hash(password, 10)

    try {
      const update_user = await prisma.user.update({
        where: { id : Number(id) },
        data: {
          email: email,
          password: hashpwd
        }
      }
      )
      reply.code(201)
      return {id : id, email: email}
    } catch (error) {
      return reply.code(404).send({error: "User not found"})
    }

  })

  fastify.delete('/:id', async (request, reply) => {
    const { id } = request.params;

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
        return error
    }
  })

  fastify.post('/api/users/:id/avatar', {preHandler: [fastify.authenticate] },async (request, reply) => {
    const id = Number(request.params.id)

    if (!Number.isInteger(id)) {
      return reply.code(400).send({ error: "Invalid ID" })
    }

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
      return reply.code(201).send({ message: "Updated avatar", avatar: base64String });
    } catch (err) {
      return reply.code(500).send({ error: "Internal server error"})
    }
  })

  fastify.get('/:id/status', { preHandler: [fastify.authenticate]} , async (request, reply) => {
    const { id } = request.params;
    const user = await prisma.user.findUnique({where : { id: Number(id)}})

    if (!user) {
      return reply.code(404).send({ message: "User not found"})
    }
    return reply.code(200).send({ id: id, status: user.status })
    })
}
