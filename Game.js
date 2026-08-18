import { main_menu, canvas, ctx } from "./menu.js"
import jsonData from './data/frame_data.json' with { type: 'json' };

class Game {
    constructor(state) {
        this.state = state
    }

    draw_state() {
        switch (this.state) {
            case "main":
                jeu()
                break;
        }
    }
}

function change_state(button) {
    switch (button.text) {
        case "Solo":
            game.state = "solo"
            break
        case "Option":
            game.state = "option"
            break
        case "Return":
            game.state = "main"
            break
    }
}

class FootMan {
    constructor(x, y) {
        this.x = x
        this.y = y
        this.left = false
        this.right = false
        this.facing = "right"
        this.state = ""
        this.buffer = 0
    }
}

let size_x = 32*3
let size_y = 32*6
let dt = 0
let lastFrame = 0
const spdPerSec = 100

export
const p1 = new FootMan(canvas.width/3, 720-2*size_y)
export
const p2 = new FootMan(2*canvas.width/3, 720-2*size_y)
p2.facing = "left"

export
const game = new Game("main")

export
function jeu() {
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    // ai_opponent(p2, p1)
    checkMove(p1, p2)
    // ai_opponent(p1, p2)
    checkMove(p2, p1)
    ctx.fillStyle = "white"
    ctx.fillRect(p1.x, p1.y, size_x, size_y)
    ctx.fillStyle = "gray"
    ctx.fillRect(p2.x, p2.y, size_x, size_y)
}

export
function checkMove(p_1, p_2) {
    if (p_1.buffer > 0 && p_1.state === "attacking") {
        return
    }

    if (p_1.left && !p_1.right) {
        if (p_1.facing === "right") {
            p_1.x -= 240 * dt
            p_1.state = "backward"
        } else if (p_1.facing === "left") {
            p_1.x -= 260 * dt
            p_1.state = "forward"
        }
    }
    if (p_1.right && !p_1.left) {
        if (p_1.facing === "left") {
            p_1.x += 240 * dt
            p_1.state = "backward"
        } else if (p_1.facing === "right") {
            p_1.x += 260 * dt
            p_1.state = "forward"
        }
    } else {
        p_1.state = "idle"
    }

    if (p_1.facing === "left") {
        if (p_1.x <= p_2.x + size_x) {
            p_1.x = p_2.x + size_x
        }
    } else if (p_1.facing === "right") {
        if (p_1.x + size_x >= p_2.x) {
            p_1.x = p_2.x - size_x
        }
    }

    if (p_1.x <= 0) {
        p_1.x = 0
    }
    if (p_1.x + size_x >= canvas.width) {
        p_1.x = canvas.width - size_x
    }
}

function checkState(player_1, player_2) {
    if (player_1.state === "attacking") {
        draw_hit(player_1)
        hit(player_1, player_2)
    }
}

export
function updateFrame(timestamp) {
    if (!lastFrame) {
        lastFrame = timestamp
    }

    const deltaTime = (timestamp - lastFrame) / 1000
    dt = deltaTime
    lastFrame = timestamp
}

document.addEventListener("keydown", function(event) {
    if (p1.buffer > 0) {
        p1.buffer -= 1
        checkState(p1, p2)
        return
    }

    if (event.key === "ArrowRight") {
        p2.right = true
    }

    if (event.key === "ArrowLeft") {
        p2.left = true
    }

    if (event.key === "d") {
        p1.right = true
    }

    if (event.key === "a") {
        p1.left = true
    }

    if (event.key === " ") {
        attack(p1, p2)
    }
})

document.addEventListener("keyup", function(event) {
    if (event.key === "ArrowRight") {
        p2.right = false
    }

    if (event.key === "ArrowLeft") {
        p2.left = false
    }

    if (event.key === "d") {
        p1.right = false
    }

    if (event.key === "a") {
        p1.left = false
    }

    if (event.key === " ") {
    }
})


function ai_opponent(real_player, ai_player) {
    if (ai_player.buffer > 0) {
        ai_player.buffer -= 1
        if (ai_player.state === "attacking") {
            draw_hit(ai_player)
            hit(ai_player, real_player)
        }
        return
    }
    var range = Math.abs(ai_player.x - real_player.x + size_x)
    var close = false

    if (range <= 2*size_y/3) {
        close = true
    }

    if (close) {
        close_range(ai_player, real_player)
    } else {
        long_range(ai_player, real_player)
    }
}

function move(ai_player, real_player, close) {
    var dir = Math.random()

    if (close) {
        if (dir < 0.6) {
            if (ai_player.facing === "left") {
                ai_player.state = "backward"
                ai_player.left = false
                ai_player.right = true
            } else {
                ai_player.state = "backward"
                ai_player.left = true
                ai_player.right = false
            }
        } else {
            
            if (ai_player.facing === "left") {
                ai_player.state = "forward"
                ai_player.right = false
                ai_player.left = true
            } else {
                ai_player.state = "forward"
                ai_player.right = true
                ai_player.left = false
            }
        }
    } else {
        if (dir < 0.6) {
            if (ai_player.facing === "left") {
                ai_player.state = "forward"
                ai_player.left = true
                ai_player.right = false
            } else {
                ai_player.state = "backward"
                ai_player.left = false
                ai_player.right = true
            }
        } else {
            
            if (ai_player.facing === "left") {
                ai_player.state = "backward"
                ai_player.right = true
                ai_player.left = false
            } else {
                ai_player.state = "forward"
                ai_player.right = false
                ai_player.left = true
            }
        }
    }
}

function attack(ai_player, real_player) {
    ai_player.buffer = 20
    ai_player.left = false
    ai_player.right = false
    ai_player.state = "attacking"
}

function hit(ai_player, real_player) {
    if (ai_player.facing === "left") {
        if (real_player.x + size_x >= ai_player.x - size_y/2) {
            if (real_player.left) {
                ai_player.state = "blocked"
                ai_player.buffer = 30
            } else {
                real_player.state = "stun"
                real_player.buffer = 45
            }
        }
    } else {
        if (real_player.x <= ai_player.x + size_x + size_y/2) {
            if (real_player.right) {
                ai_player.state = "blocked"
                ai_player.buffer = 30
            } else {
                real_player.state = "stun"
                real_player.buffer = 45
            }
        }
    }
}

function draw_hit(ai_player) {
    if (ai_player.facing === "left") {
        ctx.fillStyle = "gray"
        ctx.fillRect(ai_player.x - size_y/2, ai_player.y + size_y/4, size_y/2, size_x/3)
    } else if (ai_player.facing === "right") {
        ctx.fillStyle = "white"
        ctx.fillRect(ai_player.x + size_x, ai_player.y + size_y/4, size_y/2, size_x/3)
    }
}

function block(ai_player) {
    ai_player.state = "backward"
    if (ai_player.facing === "left") {
        ai_player.left = false
        ai_player.right = true
    } else {
        ai_player.right = false
        ai_player.left = true 
    }
}


function close_range(ai_player, real_player) {
    var action = Math.random()

    if (action < 0.6) {
        attack(ai_player, real_player)
    } else if (action < 0.9) {
        ai_player.buffer = 12
        block(ai_player)
    } else {
        ai_player.buffer = 12
        move(ai_player, real_player, true)
    }
}

function long_range(ai_player, real_player) {
    var action = Math.random()

    if (action < 0.7) {
        ai_player.buffer = 12
        move(ai_player, real_player, false)
    } else if (action < 0.9) {
        attack(ai_player, real_player)
    } else {
        ai_player.buffer = 12
        block(ai_player)
    }
}
