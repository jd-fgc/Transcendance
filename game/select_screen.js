import { canvas, ctx } from "./game_local.js"

const images = import.meta.glob('./data/Assets/*/*_select_screen.png', {
    eager: true,
    import: 'default'
})

class Icon {
    constructor(name, imgPath) {
        this.name = name
        this.img = new Image()
        if (imgPath) {
            this.img.src = imgPath
        } else {
            console.error(`Image introuvable pour le personnage : ${name}`)
        }
        this.x = 0
        this.y = 0
        this.selected = false
    }

    is_mouse_on(mx, my) {
        return (mx >= this.x && mx <= this.x + 120
            && my >= this.y && my <= this.y + 120
        )
    }
}

export let Icons = []

function set_icons(characters) {
    let Icons = []
    for (let i = 0; i < characters.length; i++) {
        const charName = characters[i]

        // Retrouve le chemin associé dans les modules importés par Vite
        const matchKey = Object.keys(images).find(path =>
            path.includes(`/${charName}/${charName}_select_screen.png`)
        )
        const imgUrl = matchKey ? images[matchKey] : null

        Icons.push(new Icon(charName, imgUrl))
    }
    return Icons
}

// class Icon {
//     constructor(name, img) {
//         this.name = name
//         this.img = new Image()
//         this.img.src = img
//         this.x = 0
//         this.y = 0
//         this.selected = false
//     }

//     is_mouse_on(mx, my) {
//         return (mx >= this.x && mx <= this.x + 120
//             && my >= this.y && my <= this.y + 120
//         )
//     }
// }

// export
// let Icons = []


// function set_icons(characters) {
//     let Icons = []
//     for (let i = 0; i < characters.length; i++) {
//         Icons.push(new Icon(characters[i], new URL(`./data/Assets/${characters[i]}/${characters[i]}_select_screen.png`, import.meta.url).href))
//     }
//     return Icons
// }

function draw_icons(Icons) {
    let posx = 200
    let posy = 10
    let space = 1.5
    ctx.save()
    for (let i = 0; i < Icons.length; i++) {
        const img = Icons[i].img

        if (i % 4 == 0) {
            posy += posx
        }
        if (img.complete){
            ctx.fillStyle = "black"
            if (Icons[i].selected) {
                ctx.fillStyle = "white"
            }
            ctx.fillRect((posx * (i % 4 + space)) - 10, posy - 10, 140, 140)
            ctx.fillStyle = "gray"
            ctx.fillRect((posx * (i % 4 + space)), posy, 120, 120)
            ctx.drawImage(Icons[i].img, posx * (i % 4 + space), posy, 120, 120)
            Icons[i].x = posx * (i % 4 + space)
            Icons[i].y = posy
        }
    }
    ctx.restore()
}

export
function select_screen(characters) {
    if (Icons.length == 0) {
        Icons = set_icons(characters)
    }
    ctx.fillStyle = "gray"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    draw_icons(Icons)
}
