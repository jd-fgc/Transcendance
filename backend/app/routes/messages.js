import prisma from "../lib/prisma.js"

const onlineUsers = new Map();

export default async function messagesRoutes(fastify, opts) {

    const sendMessageSchema = {
    body: {
        type: 'object',
        required: ['receiverId', 'content'],
        properties: {
            receiverId: { type: 'integer' },
            content: { 
                type: 'string', 
                minLength: 1, 
                maxLength: 500
            }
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

    fastify.get("/:id", { schema: idParamSchema, preHandler : [fastify.authenticate]} , async (request, reply) => {
        const userId = request.user.id
        const receiverId = request.params.id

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

    fastify.post("/", { schema: sendMessageSchema, preHandler: [fastify.authenticate]}, async (request, reply) => {
        const userId = request.user.id
        const receiverId = request.body.receiverId
        const content = request.body.content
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
                        const savedMessage = await prisma.message.create({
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
