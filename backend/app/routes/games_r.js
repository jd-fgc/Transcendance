import crypto from 'crypto';
import prisma from "../lib/prisma.js"

const MatchMakingQueue = []

const activeRooms = new Map();
const connectedClients = new Set()

export default async function gamesRoutes(fastify, opts) {
    fastify.get('/ws/play', { websocket: true }, (connection, req) => {



        connectedClients.add(connection)

        const token = req.query.token

        if (!token) {
            console.error("Invalid token");
            connection.close(1008, "Token is missing");
            return;
        }

        try {
            const decoded = fastify.jwt.verify(token);
            connection.userId = decoded.id;
            connection.username = decoded.username;
        } catch (err) {
            console.error("Invalid token 2");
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
                console.log("ERROR when receiving message")
                return;
            }
            switch (data.type) {
                case 'JOIN_QUEUE' :
                    if (MatchMakingQueue.includes(connection)) {
                        break
                    }

                    if (connection.roomId) {
                        const oldRoom = activeRooms.get(connection.roomId)

                        if (oldRoom) {
                            if (oldRoom.p1 === connection) {
                                oldRoom.p1 = null
                            }

                            if (oldRoom.p2 === connection) {
                                oldRoom.p2 = null
                            }

                            if (!oldRoom.p1 && !oldRoom.p2) {
                                activeRooms.delete(connection.roomId)
                            }
                        }
                    }

                    connection.roomId = null
                    connection.role = null
                    connection.character = ""
                    connection.isReady = false

                    MatchMakingQueue.push(connection);

                    if (MatchMakingQueue.length >= 2) {
                        const player1 = MatchMakingQueue.shift();
                        const player2 = MatchMakingQueue.shift();
                        const roomId = crypto.randomUUID();

                        player1.roomId = roomId;
                        player1.role = 'p1';
                        player1.character = ""
                        player2.roomId = roomId;
                        player2.role = 'p2';
                        player2.character = ""

                        activeRooms.set(roomId, { p1: player1, p2: player2, finished: false});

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
                            actualRoom.p1.send(JSON.stringify({ type: "GAME_START", roomId: connection.roomId, opponent: actualRoom.p2.character}));
                            actualRoom.p2.send(JSON.stringify({ type: "GAME_START", roomId: connection.roomId, opponent: actualRoom.p1.character}));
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
                case 'ROUND_OVER':
                    const actualRoom = activeRooms.get(connection.roomId)
                    actualRoom.p1.send(JSON.stringify({ type: "ROUND_OVER", winner: data.winner}));
                    actualRoom.p2.send(JSON.stringify({ type: "ROUND_OVER", winner: data.winner}));
                    break
                case "HIT": {
                    if (!connection.roomId) break

                    const room = activeRooms.get(connection.roomId)
                    if (!room) break

                    const opponent =
                        connection.role === "p1"
                            ? room.p2
                            : room.p1

                    opponent.send(JSON.stringify({
                        type: "HIT",
                        attacker: data.attacker,
                        victim: data.victim,
                        move: data.move,
                        hitType: data.hitType
                    }))

                    break
                }
                case "DASH":
                    const Room = activeRooms.get(connection.roomId)
                    switch (data.opponent) {
                        case "p1":
                            Room.p2.send(JSON.stringify({type: data.type, opponent: data.opponent, direction: data.direction}))
                            break
                        case "p2":
                            Room.p1.send(JSON.stringify({type: data.type, opponent: data.opponent, direction: data.direction}))
                            break
                    }
                    break
                case "BLOCK":
                    const curr_room = activeRooms.get(connection.roomId)
                    if (!curr_room) {
                        break
                    }

                    const target =
                        data.opponent === "p1"
                            ? curr_room.p1
                            : curr_room.p2

                    target.send(JSON.stringify({
                        type: "BLOCK",
                        opponent: data.opponent,
                        shield: data.shield,
                        stunTimer: data.stunTimer,
                        stunTotal: data.stunTotal
                    }))
                    break
                case 'MATCH_RESULT':
                    if (connection.roomId && activeRooms.has(connection.roomId)) {
                        const actualRoom = activeRooms.get(connection.roomId);

                        if (actualRoom.finished) {
                            break
                        }
                        actualRoom.result = data
                        actualRoom.finished = true

                        if (actualRoom.result.winner === data.winner) {
                            let trueWinner;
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
                                actualRoom.p1.send(JSON.stringify({type: "MATCH_FINISHED", winner: data.winner}))
                                actualRoom.p2.send(JSON.stringify({type: "MATCH_FINISHED", winner: data.winner}))

                                actualRoom.p1.roomId = null
                                actualRoom.p1.role = null
                                actualRoom.p1.isReady = false

                                actualRoom.p2.roomId = null
                                actualRoom.p2.role = null
                                actualRoom.p2.isReady = false

                                activeRooms.delete(connection.roomId)
                            } catch (err) {
                                console.log(err)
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
            const room = activeRooms.get(connection.roomId)

            if (!room) {
                const index = MatchMakingQueue.indexOf(connection)
                if (index > -1) {
                    MatchMakingQueue.splice(index, 1)
                }
                return
            }

            if (room.finished) {
                activeRooms.delete(connection.roomId)
                return
            }

            switch (connection.role) {
                case "p1":
                    room.p2.send(JSON.stringify({type: "RAGE_QUIT"}))
                    break
                case "p2":
                    room.p1.send(JSON.stringify({type: "RAGE_QUIT"}))
                    break
            }
            activeRooms.delete(connection.roomId);

            const index = MatchMakingQueue.indexOf(connection);
            if (index > -1) MatchMakingQueue.splice(index, 1);
        })
    })
}
