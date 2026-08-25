
const MatchMakingQueue = []

const activeRooms = new Map();

export default async function gamesRoutes(fastify, opts) {
    fastify.get('/ws/play', { websocket: true }, (connection, req) => {

    })
}