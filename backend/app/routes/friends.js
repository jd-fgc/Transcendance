import prisma from "../lib/prisma.js"

export default async function friendsRoutes(fastify, opts) {

    const idParamSchema = {
        params: {
            type: 'object',
            required: ['id'],
            properties: { id: { type: 'integer' } }
        }
    }

    fastify.get('/', { preHandler: [fastify.authenticate] }, async (request, reply) => {
        try {
            const userId = request.user.id
            const allFriends = await prisma.friendship.findMany({
                where: {
                    OR: [
                        { senderId: userId },
                        { receiverId: userId }
                    ]
                },
                include: {
                    sender: true,
                    receiver: true
                    }
            })
            const safe_users = allFriends.map(friendship => {
                return {
                    id: friendship.id,
                    status: friendship.status,
                    createdAt: friendship.createdAt,
                    sender: {
                        id: friendship.sender.id,
                        username: friendship.sender.username
                    },
                    receiver: {
                        id: friendship.receiver.id,
                        username: friendship.receiver.username
                    }
                }
            });
            return reply.code(200).send(safe_users)
        } catch (err) {
            return reply.code(500).send({
                error: "Internal Server Error",
                message: "Friendships unavailable"
                });
            }
        });

    fastify.post('/:id', {schema: idParamSchema, preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id
        const receiverId = request.params.id

        if (!Number.isInteger(receiverId)) {
            return reply.code(400).send({ error: "Invalid ID" })
        }
        if (receiverId == userId) {
            return reply.code(400).send({ error: "Cannot add me" })
        }

        try {
            const existing = await prisma.friendship.findFirst({
                where: {
                    OR: [
                        { senderId: userId, receiverId: receiverId },
                        { senderId: receiverId, receiverId: userId}
                    ]
                }
            })
            if (existing) { return reply.code(409).send({ error: "Friendship already exist" })}

            const receiver = await prisma.user.findUnique({
                where: {
                    id: receiverId
                }
            })

            if (!receiver) { return reply.code(404).send({error: "User not found"})}
            // ici regarder si jai bloque la personne avant de pouvoir cree le friendship
            const friendship = await prisma.friendship.create({
                data: { senderId: userId, receiverId: receiverId, status: "PENDING" }
            })

            return reply.code(201).send(friendship)
        } catch (err) {
            return reply.code(500).send({
                error: "Internal Server Error",
                message: "Friendship unavailable"
            });
        }
    })

    fastify.delete('/:id',  {schema: idParamSchema, preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id
        const friendshipId = Number(request.params.id)

        if (!Number.isInteger(friendshipId)) {
            return reply.code(400).send({ error: "Invalid ID" })
        }

        try {
            const friendship = await prisma.friendship.findUnique(
            {
                where: {
                    id: friendshipId
                }
            })
            if (!friendship) {
                return reply.code(404).send({ error: "Friendship doesn't exist" })
            }

            if (friendship.senderId != userId && friendship.receiverId != userId) {
                return reply.code(403).send({ error: "Not authorized" })
            }

            await prisma.friendship.delete({
                where : { id: friendshipId }
            })

            return reply.code(204).send()
        } catch (err) {
            return reply.code(500).send({
                error: "Internal Server Error",
                message: "Friendship unavailable"
            });
        }
    })


    fastify.get('/requests', { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id

        try {
            const pendingRequest = await prisma.friendship.findMany({
                 where: { receiverId: userId, status: "PENDING" },
                 include: { sender: true }
                })

            const safe_users = pendingRequest.map(r => ({
                id: r.id,
                createdAt: r.createdAt,
                sender: {
                    id: r.sender.id,
                    username: r.sender.username
                }
            }))
            return reply.code(200).send(safe_users)
        } catch (err) {
            return reply.code(500).send( { error: "Internal Server Error" })
        }
    })

    fastify.post('/accept/:id', { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id
        const friendshipId = Number(request.params.id)

        if (!Number.isInteger(friendshipId)) {
            return reply.code(400).send({ error: "Invalid ID" })
        }

        try {
            const friendship = await prisma.friendship.findUnique({
                where: { id: friendshipId }
            })

            if (!friendship) {
                return reply.code(404).send({ error: "Friendship doesn't exist"})
            }

            if (friendship.receiverId !== userId) {
                return reply.code(403).send({ error: "Not authorized" })
            }

            if (friendship.status !== "PENDING") {
                return reply.code(409).send({ error: "This request is not in pending" })
            }

            const updated = await prisma.friendship.update({
                where: {
                    id: friendshipId
                },
                data: {
                    status: "ACCEPTED"
                }
            })
            return reply.code(200).send({ message: "request accepted", friendship: updated })
        } catch (err) {
            return reply.code(500).send({ error: "Internal Server Error"})
        }
    })
}
