class Character {
    constructor(x, y) {
        this.x = x
        this.y = y
        this.left = false
        this.right = false
        this.facing = "right"
        this.state = ""
        this.isAttacking = false
        this.attackTimer = 0
        this.hitConfirmed = false
    }
}

const canvas = document.getElementById("game")
let size_x = 32*3 / Math.floor(canvas.width/1280)
let size_y = 32*6 / Math.floor(canvas.height/720)
let ctx = canvas.getContext("2d")
const aspectRatio = 1280 / 720
let dt = 0
const p1 = new Character(canvas.width/3, 720-2*size_y)
const p2 = new Character(2*canvas.width/3, 720-2*size_y)
let lastFrame = 0
const spdPerSec = 100

// Aspect Ratio
function resizeCanvas() {
    let wight = window.innerWidth * 0.9
    let heigth = wight / aspectRatio

    if (heigth > window.innerHeight * 0.9) {
        heigth = window.innerHeight * 0.9
        wight = heigth * aspectRatio
    }
    canvas.style.width = wight + "px"
    canvas.style.height = heigth + "px"
}

window.addEventListener("resize", resizeCanvas)
resizeCanvas()

// Input
document.addEventListener("keydown", function(event) {
    if (event.key === "a") {
        p1.left = true
    }

    if (event.key === "d") {
        p1.right = true
    }

    if (event.key === " " && p1.isAttacking === false) {
        p1.isAttacking = true
        p1.attackTimer = 0
        p1.hitConfirmed = false
        p1.state = "normalLight"
    }

    if (event.key === "ArrowRight") {
        p2.right = true
    }

    if (event.key === "ArrowLeft") {
        p2.left = true
    }

    if (event.key === "Shift") {
        p2.isAttacking = true
    }
})

document.addEventListener("keyup", function(event) {
    if (event.key === "a") {
        p1.left = false
    }

    if (event.key === "d") {
        p1.right = false
    }

    if (event.key === ' ') {
        p1.isAttacking = false
    }

    if (event.key === "ArrowRight") {
        p2.right = false
    }

    if (event.key === "ArrowLeft") {
        p2.left = false
    }

    if (event.key === "Shift") {
        p2.isAttacking = false
    }
})

// Gestion de coups
const moveData = {
    normalLight: {
        startup: 3,
        active: 2,
        recovery: 6,
        hitbox: { offsetX: 40, width: 30, height: 25 },
        damage: 3,
        pushback: 8
    }
}

function getAttackPhase(character, move) {
    if (character.attackTimer < move.startup) {
        return "startup"
    } else if (character.attackTimer < move.startup + move.active) {
        return "active"
    } else if (character.attackTimer < move.startup + move.active + move.recovery) {
        return "recovery"
    } else {
        return "done"
    }
}

function updateAttack(character, opponent, dt) {
    if (character.isAttacking == false) {
        return
    }

    character.attackTimer += dt * 60
    let move = moveData[character.state]
    let phase = getAttackPhase(character, move)

    if (phase === "active" && character.hitConfirmed === false) {
        let hitbox = getHitboxPosition(character, move)
        let opponentBox = { x: opponent.x, y: opponent.y, width: size_x, height: size_y }

        if (checkCollision(hitbox, opponentBox)) {
            // appliquer dégâts et pushback ici
            character.hitConfirmed = true
        }
    }

    if (phase === "done") {
        character.isAttacking = false
        character.state = "idle"
        character.attackTimer = 0
    }
}

function getHitboxPosition(character, move) {
    let hitboxX
    if (character.facing === "right") {
        hitboxX = character.x + move.hitbox.offsetX
    } else {
        hitboxX = character.x - move.hitbox.offsetX
    }

    return { x: hitboxX, y: character.y, width: move.hitbox.width, height: move.hitbox.height }
}

function checkCollision(boxA, boxB) {
    return (
        boxA.x < boxB.x + boxB.width &&
        boxA.x + boxA.width > boxB.x &&
        boxA.y < boxB.y + boxB.height &&
        boxA.y + boxA.height > boxB.y
    )
}

// Check les deplacements
function checkMove(player, opponent) {
    const speedBackward = 240
    const speedForward = 260
    if (player.left && !player.right) {
        if (player.facing === "right") {
            player.x -= speedBackward * dt
        } else if (player.facing === "left") {
            player.x -= speedForward * dt
        }
    }
    if (player.right && !player.left) {
        if (player.facing === "left") {
            player.x += speedBackward * dt
        } else if (player.facing === "right") {
            player.x += speedForward * dt
        }
    }
    if (player.x <= 0) {
        player.x = 0
    }
    if (player.x + size_x >= canvas.width) {
        player.x = canvas.width - size_x
    }

    if (player.facing === "left") {
        if (player.x <= opponent.x + size_x) {
            player.x = opponent.x + size_x
        }
    } else if (player.facing === "right") {
        if (player.x + size_x >= opponent.x) {
            player.x = opponent.x - size_x
        }
    }
}

function updateFacing() {
    if (p1.x < p2.x) {
        p1.facing = "right"
        p2.facing = "left"
    } else {
        p1.facing = "left"
        p2.facing = "right"
    }
}

// Refresh screen
function ScreenRefresh(timestamp) {
    if (!lastFrame) {
        lastFrame = timestamp
    }

    const deltaTime = (timestamp - lastFrame) / 1000
    dt = deltaTime
    lastFrame = timestamp
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    updateFacing()

    checkMove(p1, p2)
    checkMove(p2, p1)
    checkState(p1, p2)
    checkState(p2, p1)
    updateAttack(p1, p2, dt)
    updateAttack(p2, p1, dt)

    ctx.fillStyle = "black"
    ctx.fillRect(p1.x, p1.y, size_x, size_y)
    ctx.fillStyle = "gray"
    ctx.fillRect(p2.x, p2.y, size_x, size_y)

    debugPrint(p1, "p1", 20)
    debugPrint(p2, "p2", 500)

    requestAnimationFrame(ScreenRefresh)
}

// State machine
function checkState(character, opponent) {
    if (character.isAttacking) {
        return
    }

    if (character.left === character.right) {
        character.state = "idle"
    } else if (character.facing === "right" && character.right) {
        character.state = "walkForward"
    } else if (character.facing === "right" && character.left) {
        character.state = "walkBackward"
    } else if (character.facing === "left" && character.right) {
        character.state = "walkBackward"
    } else if (character.facing === "left" && character.left) {
        character.state = "walkForward"
    }
}

// Debug Fonction
function debugPrint(character, label, startY) {
    ctx.fillStyle = "red"
    ctx.font = "16px monospace"
    let y = startY
    for (let key in character) {
        let value = character[key]
        if (typeof value === "number") {
            value = value.toFixed(1)
        }
        ctx.fillText(`${label}.${key}: ${value}`, 10, y)
        y += 20
    }
}

// Main
function main() {
    ScreenRefresh()
}

main()
