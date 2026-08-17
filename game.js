class Character {
    constructor(x, y) {
        this.x = x
        this.y = y
        this.left = false
        this.right = false
        this.facing = "right"
        this.state = ""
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
    if (event.key === "ArrowRight") {
        p1.right = true
    }

    if (event.key === "ArrowLeft") {
        p1.left = true
    }

    if (event.key === "A") {
        p2.left = true
    }

    if (event.key === "D") {
        p2.right = true
    }
})

document.addEventListener("keyup", function(event) {
    if (event.key === "ArrowRight") {
        p1.right = false
    }

    if (event.key === "ArrowLeft") {
        p1.left = false
    }

    if (event.key === "A") {
        p2.left = false
    }

    if (event.key === "D") {
        p2.right = false
    }
})

function checkMove(player, opponent) {
    if (player.left && !player.right) {
        player.x -= 240 * dt
    }
    if (player.right && !player.left) {
        player.x += 260 * dt
    }
    if (player.x <= 0) {
        player.x = 0
    }
    if (player.x + size_x >= canvas.width) {
        player.x = canvas.width - size_x
    }
    if (player.x + size_x >= opponent.x) {
        player.x = opponent.x - size_x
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
    checkState(p1, p2)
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
