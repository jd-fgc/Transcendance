export
class Button {
    // PENSEZ POUR X ET Y DE RETIRER RESPECTIVEMENT - SIZE_X/2 ET -SIZE_Y/2 LORS DE L'INITIALISATION
    constructor(text, x, y, color, size_x, size_y) {
        this.x = x
        this.y = y
        this.text = text
        this.color = color
        this.size_x = size_x
        this.size_y = size_y
    }

    is_mouse_on() {
        return (mx >= this.x && mx <= this.x + this.size_x
            && my >= this.y && my <= this.y + this.size_y
        )
    }

    is_clicked() {
        if (this.is_mouse_on() && click) {
            click = false
            change_state(this)
        }
    }

    draw() {
        ctx.fillStyle = this.color
        ctx.fillRect(this.x, this.y, this.size_x, this.size_y)
    }
}

export
const canvas = document.getElementById("test")
export
let ctx = canvas.getContext("2d")
let mx = 0
let my = 0
let click = false

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect()

    mx = (e.clientX - rect.left) * canvas.width / rect.width
    my = (e.clientY - rect.top) * canvas.height / rect.height
})

canvas.addEventListener("click", (e) => {
    click = true
})

const SOLO = new Button("Solo", canvas.width/2 - 60, canvas.height/2 - 20, "brown", 120, 40)
const OPTION = new Button("Option", canvas.width/2 - 60, 2*canvas.height/3 - 20, "brown", 120, 40)

const Buttons = [
    SOLO, OPTION
]

export
function main_menu() {
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    draw_buttons()
}

function draw_buttons() {
    for (let i = 0; i < Buttons.length; i++) {
        if (Buttons[i].is_mouse_on()) {
            Buttons[i].color = "red"
        } else {
            Buttons[i].color = "brown"
        }
        Buttons[i].is_clicked()
        Buttons[i].draw()
    }
}