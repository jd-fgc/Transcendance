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
const JD = new FootMan(64, 720-2*size_y)

// let lastFrame = 0
// const spdPerSec = 100

document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowRight") {
        JD.right = true
    }

    if (event.key === "ArrowLeft") {
        JD.left = true
    }
    
    if (JD.x <= 0) {
        JD.x = 0
    }
    if (JD.x + size_x >= canvas.width) {
        JD.x = canvas.width - size_x
    }
})

document.addEventListener("keyup", function(event) {
    if (event.key === "ArrowRight") {
        JD.right = false
    }

    if (event.key === "ArrowLeft") {
        JD.left = false
    }
    
    if (JD.x <= 0) {
        JD.x = 0
    }
    if (JD.x + size_x >= canvas.width) {
        JD.x = canvas.width - size_x
    }
})

function checkMove() {
    if (JD.left) {
        JD.x -= 10
    }
    if (JD.right) {
        JD.x += 10
    }
}

function ScreenRefresh() {
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = "white"
    checkMove()
    ctx.fillRect(JD.x, JD.y, size_x, size_y)
    requestAnimationFrame(ScreenRefresh)
}

function main() {
    ScreenRefresh()
}

main()
