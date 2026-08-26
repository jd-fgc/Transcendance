import { GameState } from "./GameState.js"


const ws = new WebSocket("ws://10.12.2.4:3000/ws/play")
const game = new GameState("joining_queue", "")

let roomID = null

ws.addEventListener("open", (event) => {
    ws.send(JSON.stringify({type: "Mange mon zizi"}))
})

ws.addEventListener("message", (event) => {
    console.log(event.data)
})


// function setup_room() {
//     switch (game.state) {
//         case "joining_queue":
//             join()
//         case "pending_queue":
//             find_opponent()
//     }
// }


// function join() {
//     ws.send(JSON.stringify({type:"JOIN_QUEUE"}))
//     game.state = "pending_queue"
// }

// async function find_opponent() {
//     await 
// }

