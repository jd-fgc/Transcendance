import crypto from 'crypto';
import prisma from "../lib/prisma.js"

const MatchMakingQueue = []

const activeRooms = new Map();

export default async function gamesRoutes(fastify, opts) {
    fastify.get('/ws/play', { websocket: true }, (connection, req) => {

        const connectedClients = new Set()
    
        connectedClients.add(connection.socket)

        connection.roomId = null;
        connection.role = null;
        connection.isReady = false;

        connection.on('message', message => {
            const data = JSON.parse(message.toString())
            
            switch (message) {
                case 'JOIN_QUEUE' :
                    matchmakingQueue.push(connection);

                    if (matchmakingQueue.length >= 2) {
                        const player1 = matchmakingQueue.shift();
                        const player2 = matchmakingQueue.shift();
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

                        const actuelRoom = activeRooms.get(connection.roomId)
                        if (actuelRoom.p1.isReady && actuelRoom.p2.isReady) {
                            actuelRoom.p1.send(JSON.stringify({ type: "GAME_START", roomId: actuelRoom.roomId, playerRole: "p1" }));
                            actuelRoom.p1.send(JSON.stringify({ type: "GAME_START", roomId: actuelRoom.roomId, playerRole: "p2" }));
                        }
                    }
                    break
                case 'PLAYER_INPUT':
                    if (connection.roomId && activeRooms.has(connection.roomId)) {
                        const actuelRoom = activeRooms.get(connection.roomId)
                        
                        if (connection.role == 'p1') { const opponent = room.p2}
                        else if (connection.role == 'p2') { const opponent = room.p1}

                        opponent.send({ type: "OPPONENT_INPUT", frame: data.frame, input: data.input})
                    }
                    break
                case 'MATCH_RESULT':
                    if (connection.roomId && activeRooms.has(connection.roomId)) {
                        const room = activeRooms.get(connection.roomId);
                        if (!room.result) {
                            
                        }

                    }
                    break
            }
        })

        connection.on('close', () => {
            connectedClients.delete(connection)
        })
    })
}