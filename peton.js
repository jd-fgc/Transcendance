import { Button, ctx, canvas } from "/menu.js"
import { game, checkMove, updateFrame } from "./Game.js"


function ScreenRefresh(timestamp) {
    if (!timestamp) {
        updateFrame(0)
    } else {
        updateFrame(timestamp)
    }
    game.draw_state()
    requestAnimationFrame(ScreenRefresh)
}

function main() {
    ScreenRefresh()
}

main()
