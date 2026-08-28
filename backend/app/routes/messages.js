import prisma from "../lib/prisma.js"

const onlineUsers = new Map();

export default async function messagesRoutes(fastify, opts) {

    fastify.get('/api/games/history/:id', async (request, reply) => {
        const userId = Number(request.params.id);

        if (!Number.isInteger(userId)) {
            return reply.code(400).send({ error: "Invalid ID" });
        }
        try {
            const history = await prisma.game.findMany({
                where: {
                    OR: [
                        { player1Id: userId },
                        { player2Id: userId }
                    ]
                },
                orderBy: {
                    createdAt: 'desc'
                },
                include: {
                    player1: { select: { username: true, avatarBase64: true } },
                    player2: { select: { username: true, avatarBase64: true } }
                }
            })
            return reply.send({ history: history });
        } catch (error) {
            return reply.status(500).send({ error: "Erreur Internal server error" });
        }
    })

    fastify.get("/:id", { preHandler : [fastify.authenticate]} , async (request, reply) => {
        const userId = request.user.id
        const receiverId = Number(request.params.id)

        if (!Number.isInteger(receiverId)) {
        return reply.code(400).send({ error: "Invalid ID" })
        }

        try {
            const receiver = await prisma.user.findUnique({where : { id: Number(receiverId)}})

            if (!receiver) {
                return reply.code(404).send({ message: "User not found"})
            }

            const messages = await prisma.message.findMany({
                where: {
                    OR: [
                        { senderId: userId, receiverId: receiverId},
                        { senderId: receiverId, receiverId: userId}
                    ]
                },
                orderBy: { createdAt: "asc"},
                take: 50
            })

            return reply.code(200).send(messages)
        } catch (err) {
            return reply.code(500).send({ error: "Internal server error"})
        }
    })

    fastify.post("/", { preHandler: [fastify.authenticate]}, async (request, reply) => {
        const userId = request.user.id
        const receiverId = Number(request.body.receiverId)
        const content = request.body.content

        if (!Number.isInteger(receiverId) || userId == receiverId) {
            return reply.code(400).send({ error: "Invalid ID" })
        }

        if (!content) {
            return reply.code(400).send({ error: "Invalid content"})
        }

        try {
            const receiver = await prisma.user.findUnique({where : { id: Number(receiverId)}})

            if (!receiver) {
                return reply.code(404).send({ message: "User not found"})
            }

            const friendship = await prisma.friendship.findFirst({
                where: {
                    OR: [
                        { senderId: userId, receiverId: receiverId },
                        { senderId: receiverId, receiverId: userId}
                    ]
                }
            })

            if (friendship && friendship.status == "BLOCKED") {
                return reply.code(403).send({ error: "Forbidden, user is blocked"})
            }

            const message = await prisma.message.create({data :{ senderId: userId, receiverId: receiverId, content: content }})
            return reply.code(201).send({message})
        } catch (err) {
            return reply.code(500).send({ error: "Internal server error"})
        }
    })

    fastify.delete("/:id", { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id
        const messageId = Number(request.params.id)

        if (!Number.isInteger(messageId)) {
            return reply.code(400).send({ error: "Invalid ID" })
        }

        try {
            const message = await prisma.message.findUnique({ where: { id: messageId } })

            if (!message) {
                return reply.code(404).send({ error: "Message not found" })
            }

            if (message.senderId !== userId) {
                return reply.code(403).send({ error: "Not authorized" })
            }

            await prisma.message.delete({ where: { id: messageId } })

            return reply.code(204).send()
        } catch (err) {
            return reply.code(500).send({ error: "Internal server error" })
        }
    })

    fastify.post("/:id/block", { preHandler: [fastify.authenticate] }, async (request, reply) => {
        const userId = request.user.id
        const targetId = Number(request.params.id)

        if (!Number.isInteger(targetId)) {
            return reply.code(400).send({ error: "Invalid ID" })
        }
        if (targetId === userId) {
            return reply.code(400).send({ error: "Cannot block yourself" })
        }

        try {
            const target = await prisma.user.findUnique({ where: { id: targetId } })
            if (!target) {
                return reply.code(404).send({ error: "User not found" })
            }

            const existing = await prisma.friendship.findFirst({
                where: {
                    OR: [
                        { senderId: userId, receiverId: targetId },
                        { senderId: targetId, receiverId: userId }
                    ]
                }
            })

            if (existing) {
                if (existing.status === "BLOCKED") {
                    return reply.code(409).send({ error: "User already blocked" })
                }
                const updated = await prisma.friendship.update({
                    where: { id: existing.id },
                    data: { status: "BLOCKED" }
                })
                return reply.code(200).send(updated)
            }

            const blocked = await prisma.friendship.create({
                data: { senderId: userId, receiverId: targetId, status: "BLOCKED" }
            })
            return reply.code(201).send(blocked)
        } catch (err) {
            return reply.code(500).send({ error: "Internal server error" })
        }
    })

    fastify.get('/ws/chat', { websocket: true }, async (connection, req) => {
        const token = req.query.token;
        if (!token) {
            connection.close(1008, "Token is missing");
            return;
        }

        let userId
        try {
            const decoded = fastify.jwt.verify(token);
            userId = decoded.id;
        } catch (error) {
            connection.close(1008, "Invalid token")
            return;
        }

        onlineUsers.set(userId, connection)

        connection.on("message", async (message) => {
            let data;
            try {
                data = JSON.parse(message.toString())
            } catch (error) {
                return;
            }
            switch (data.type) {
                case "CHECK_STATUS":
                    const onlineFriends = data.friends.map(id => ({
                        userId: id,
                        online: onlineUsers.has(id)

                    }))

                    connection.send(JSON.stringify({ type: 'STATUS_RESULT', status: onlineFriends}))
                    break
                case "SEND_MSG":
                    const receiverId = data.receiver
                    try {

                        const friendship = await prisma.friendship.findFirst({
                            where:
                            {
                                OR: [{senderId: userId, receiverId: receiverId},
                                    {senderId: receiverId, receiverId: userId}
                                ]
                            }
                        })
                        if (!friendship || friendship.status === "BLOCKED") {
                            connection.send(JSON.stringify({ type: 'ERROR', message: "Unauthorized" }));
                            return;
                        }
                        await prisma.message.create({
                            data: {
                                senderId: userId,
                                receiverId: receiverId,
                                content: data.message,
                            }
                        })
                        if (onlineUsers.has(receiverId)) {
                            const receiverConnection = onlineUsers.get(receiverId);
                            receiverConnection.send(JSON.stringify({ 
                                type: 'NEW_MSG', 
                                data: savedMessage 
                            }));
                        }
                    } catch (error) {
                        console.error("Error SEND_MSG:", error);
                    }
                    break
            }
        })
        connection.on('close', () => {onlineUsers.delete(userId)})
    })
}
