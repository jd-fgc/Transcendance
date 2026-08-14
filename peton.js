class FootMan {
    constructor(x, y) {
        this.x = x
        this.y = y
        this.left = false
        this.right = false
    }
}

const canvas = document.getElementById("test")
let size_x = 32*3 / Math.floor(canvas.width/1280)
let size_y = 32*6 / Math.floor(canvas.height/720)
let ctx = canvas.getContext("2d")
let dt = 0
const JD = new FootMan(canvas.width/3, 720-2*size_y)
const p2 = new FootMan(2*canvas.width/3, 720-2*size_y)

let lastFrame = 0
const spdPerSec = 100

document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowRight") {
        JD.right = true
    }

    if (event.key === "ArrowLeft") {
        JD.left = true
    }

    if (event.key === "d") {
        p2.right = true
    }

    if (event.key === "a") {
        p2.left = true
    } 
})

document.addEventListener("keyup", function(event) {
    if (event.key === "ArrowRight") {
        JD.right = false
    }

    if (event.key === "ArrowLeft") {
        JD.left = false
    }

    if (event.key === "d") {
        p2.right = false
    }

    if (event.key === "a") {
        p2.left = false
    } 
})

function checkMove() {
    if (JD.left) {
        JD.x -= 240 * dt
    }
    if (JD.right) {
        JD.x += 260 * dt
    }
    if (p2.left) {
        p2.x -= 260 * dt
    }
    if (p2.right) {
        p2.x += 240 * dt
    }
    if (JD.x <= 0) {
        JD.x = 0
    }
    if (JD.x + size_x >= canvas.width) {
        JD.x = canvas.width - size_x
    }
    if (p2.x <= 0) {
        p2.x = 0
    }
    if (p2.x + size_x >= canvas.width) {
        p2.x = canvas.width - size_x
    }
}

function ScreenRefresh(timestamp) {
    if (!lastFrame) {
        lastFrame = timestamp
    }
    const deltaTime = (timestamp - lastFrame) / 1000
    dt = deltaTime
    lastFrame = timestamp
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    checkMove()
    ctx.fillStyle = "white"
    ctx.fillRect(JD.x, JD.y, size_x, size_y)
    ctx.fillStyle = "gray"
    ctx.fillRect(p2.x, p2.y, size_x, size_y)

    requestAnimationFrame(ScreenRefresh)
}

function main() {
    ScreenRefresh()
}

main()
