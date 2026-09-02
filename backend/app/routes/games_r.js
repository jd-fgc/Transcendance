import crypto from 'crypto';
import prisma from "../lib/prisma.js"

const MatchMakingQueue = []

const activeRooms = new Map();
const connectedClients = new Set()

export default async function gamesRoutes(fastify, opts) {

    fastify.get('/api/games/history/:id', { preHandler : [fastify.authenticate]}, async (request, reply) => {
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
            return reply.status(500).send({ error: "Internal server error" });
        }
    })

    fastify.get('/ws/play', { websocket: true }, (connection, req) => {

        connectedClients.add(connection)

        const token = req.query.token

        if (!token) {
            connection.close(1008, "Token is missing");
            return;
        }

        try {
            const decoded = fastify.jwt.verify(token);
            connection.userId = decoded.id;
            connection.username = decoded.username;
        } catch (err) {
            console.error("Invalid token");
            connection.close(1008, "Invalid token");
            return;
        }

        connection.roomId = null;
        connection.role = null;
        connection.isReady = false;

        connection.on('message', async (message) => {
            let data;
            try {
                data = JSON.parse(message.toString())
            } catch (err) {
                return;
            }
            switch (data.type) {
                case 'JOIN_QUEUE' :
                    MatchMakingQueue.push(connection);

                    if (MatchMakingQueue.length >= 2) {
                        const player1 = MatchMakingQueue.shift();
                        const player2 = MatchMakingQueue.shift();
                        const roomId = crypto.randomUUID();

                        player1.roomId = roomId;
                        player1.role = 'p1';
                        player2.roomId = roomId;
                        player2.role = 'p2';

                        activeRooms.set(roomId, { p1: player1, p2: player2 });

                        player1.send(JSON.stringify({ type: "MATCH_FOUND", roomId: roomId, playerRole: "p1" }));
                        player2.send(JSON.stringify({ type: "MATCH_FOUND", roomId: roomId, playerRole: "p2" }));
                    }
                    break
                case 'READY':
                    if (connection.roomId && activeRooms.has(connection.roomId)) {
                        connection.isReady = true

                        const actualRoom = activeRooms.get(connection.roomId)
                        switch (connection.role) {
                            case "p1":
                                actualRoom.p1.character = data.character
                                break
                            case "p2":
                                actualRoom.p2.character = data.character
                                break
                        }
                        if (actualRoom.p1.isReady && actualRoom.p2.isReady) {
                            actualRoom.p1.send(JSON.stringify({ type: "GAME_START", opponent: actualRoom.p2.character}));
                            actualRoom.p2.send(JSON.stringify({ type: "GAME_START", opponent: actualRoom.p1.character}));
                        }
                    }
                    break
                case 'PLAYER_INPUT':
                    if (connection.roomId && activeRooms.has(connection.roomId)) {
                        const actualRoom = activeRooms.get(connection.roomId)
                        let opponent
                        if (connection.role === 'p1') { opponent = actualRoom.p2}
                        else if (connection.role === 'p2') { opponent = actualRoom.p1}

                        opponent.send(JSON.stringify({ type: "OPPONENT_INPUT", frame: data.frame, input: data.input}))
                    }
                    break
                case 'MATCH_RESULT':
                    if (connection.roomId && activeRooms.has(connection.roomId)) {
                        const actualRoom = activeRooms.get(connection.roomId);
                        if (!actualRoom.result) {
                            actualRoom.result = data
                            return;
                        }


                        if (actualRoom.result.winner === data.winner) {
                            let trueWinner = null;
                            if (data.winner === "p1") { trueWinner = actualRoom.p1}
                            else if (data.winner === "p2") { trueWinner = actualRoom.p2}
                            try {
                                await prisma.game.create({
                                    data: {
                                        player1Id: actualRoom.p1.userId,
                                        player2Id: actualRoom.p2.userId,
                                        winnerId: trueWinner.userId,
                                        p1RoundsWon: data.p1RoundsWon,
                                        p2RoundsWon: data.p2RoundsWon,
                                        status: "FINISHED"
                                    }
                                })
                                actualRoom.p1.send(JSON.stringify({ type: "MATCH_FINISHED", roomId: actualRoom.roomId, playerRole: "p1" }));
                                actualRoom.p2.send(JSON.stringify({ type: "MATCH_FINISHED", roomId: actualRoom.roomId, playerRole: "p2" }));
                            } catch (err) {
                                connection.close(1008, "Invalid data");
                                return;
                            }
                        }

                    }
                    break
            }
        })

        connection.on('close', () => {
            connectedClients.delete(connection)
            activeRooms.delete(connection.roomId);

            const index = MatchMakingQueue.indexOf(connection);
            if (index > -1) MatchMakingQueue.splice(index, 1);
        })
    })
}
