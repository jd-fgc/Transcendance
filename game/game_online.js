import { GameState } from "./GameState.js"
import { Character } from "./utils.js"
import frameDataJSON from './data/frame_data.json'
import spriteDataJSON from './data/sprite_manifest.json'
import { select_screen, Icons, reset_icons } from "./select_screen.js"

const ip = import.meta.env.VITE_IP
let token = localStorage.getItem("token")
let ws = null
const game = new GameState("joining_queue", "")
let listening_inputs = false
game.state = "pending_queue"

let p1 = new Character(0, 0)
let p2 = new Character(0, 0)
let roll = null
let roomID = null
let characterChoice = ""
const ROUNDS_TO_WIN = 3
const TICK_RATE = 1000/60
const dt = TICK_RATE/1000
let sprite = null
let matchWinner = null
let gp = null

let canvas = null
let ctx = null
let size_x = 0
let size_y = 0
let p1StartX = 0
let p2StartX = 0
let mx = 0
let my = 0

const aspectRatio = 1280 / 720
let roundOver = false
let roundWinner = null
let inCountdown = false
let countdownTimer = 0
let koPause = false
let koTimer = 0
let pendingWinner = null
let pendingLoser = null
const spdPerSec = 100
const PUSHBOX_WIDTH = () => size_x * 0.5
const CANCEL_WINDOW_FRAMES = 19
let dashData = frameDataJSON.dashData
let matchTimer = 10
let matchResultSent = false


// INPUT VARIABLES
let left = false
let right = false
let attacking = false


const characterFrames = import.meta.glob('../../game/data/Assets/*/*.png', {
    eager: true,
    import: 'default'
})
const stageImages = import.meta.glob('../../game/data/Assets/Stages/*.png', {
    eager: true,
    import: 'default'
})

//UI sprite
const backgroundImg = loadImage(new URL("../../game/data/Assets/UI/background.png", import.meta.url).href)
const shieldIcon = loadImage(new URL("../../game/data/Assets/UI/Shield.png", import.meta.url).href)
const roundEmptyIcon = loadImage(new URL("../../game/data/Assets/UI/coche.png", import.meta.url).href)
const roundFullIcon = loadImage(new URL("../../game/data/Assets/UI/coche_pleine.png", import.meta.url).href)
const confirmIcon = loadImage(new URL("../../game/data/Assets/UI/confirm.png", import.meta.url).href)
const counterIcon = loadImage(new URL("../../game/data/Assets/UI/counter.png", import.meta.url).href)
const punishIcon = loadImage(new URL("../../game/data/Assets/UI/punish.png", import.meta.url).href)
const stages = loadStages(7)

import backDashSound from "../../game/data/Assets/UI/backDash.mp3"
import breakSound from "../../game/data/Assets/UI/break.mp3"
import dmgSound from "../../game/data/Assets/UI/dmg.mp3"
import forwardDashSound from "../../game/data/Assets/UI/forwardDash.mp3"
import guardSound from "../../game/data/Assets/UI/guard.mp3"
import koSound from "../../game/data/Assets/UI/KO.mp3"
import normalDirectionalSound from "../../game/data/Assets/UI/normalDirectionnel.mp3"
import normalNeutralSound from "../../game/data/Assets/UI/normalNeutral.mp3"
import specialDirectionalSound from "../../game/data/Assets/UI/specialDirectionnel.mp3"
import specialNeutralSound from "../../game/data/Assets/UI/specialNeutral.mp3"

const b_Dash_S = new Audio(backDashSound)
const break_S = new Audio(breakSound)
const hit_S = new Audio(dmgSound)
const f_dash_S = new Audio(forwardDashSound)
const block_S = new Audio(guardSound)
const ko_S = new Audio(koSound)
const normal_d_S = new Audio(normalDirectionalSound)
const normal_n_S = new Audio(normalNeutralSound)
const special_d_S = new Audio(specialDirectionalSound)
const special_n_S = new Audio(specialNeutralSound)


let currentBackground = null
let popupImg = null
let popupTimer = 0
let popupOwner = null


document.addEventListener("keydown", function(event) {
    if (!listening_inputs) {
        return
    }

    if (event.repeat) {
        return
    }

    switch (roll) {
        // Player
        case "p1":
            if (event.key === "a" || event.key === "A") {
                let now = performance.now()
                if ((now - p1.lastLeftPress) < 300 && p1.isDashing == false && p1.isAttacking == false && p1.isStunned == false && p1.dashCooldown <= 0 && inCountdown === false && p1.lastLeftPress > p1.lastRightPress) {
                    send_message({type: "DASH", opponent: roll, direction: "left"})
                    startDash(p1, "left", p2)
                }
                p1.lastLeftPress = now
                p1.left = true
            }

            if (event.key === "d" || event.key === "D") {
                let now = performance.now()
                if ((now - p1.lastRightPress) < 300 && p1.isDashing == false && p1.isAttacking == false && p1.isStunned == false && p1.dashCooldown <= 0 && inCountdown === false && p1.lastLeftPress < p1.lastRightPress) {
                    send_message({type: "DASH", opponent: roll, direction: "right"})
                    startDash(p1, "right", p2)
                }
                p1.lastRightPress = now
                p1.right = true
            }

            if (event.key === " " && canStartCharge(p1)) {
                if (p1.isAttacking === true) {
                    p1.queuedState = (p1.left || p1.right) ? "specialDirectional" : "specialNeutral"
                } else {
                    p1.chargingAttack = true
                    p1.attackPressTime = performance.now()
                }
            }
            break
        case "p2":
            if (event.key === "a" || event.key === "A") {
                let now = performance.now()
                if ((now - p2.lastLeftPress) < 300 && p2.isDashing == false && p2.isAttacking == false && p2.isStunned == false && p2.dashCooldown <= 0 && inCountdown === false && p2.lastLeftPress > p2.lastRightPress) {
                    send_message({type: "DASH", opponent: roll, direction: "left"})
                    startDash(p2, "left", p1)
                }
                p2.lastLeftPress = now
                p2.left = true
            }

            if (event.key === "d" || event.key === "D") {
                let now = performance.now()
                if ((now - p2.lastRightPress) < 300 && p2.isDashing == false && p2.isAttacking == false && p2.isStunned == false && p2.dashCooldown <= 0 && inCountdown === false && p2.lastLeftPress < p2.lastRightPress) {
                    send_message({type: "DASH", opponent: roll, direction: "right"})
                    startDash(p2, "right", p1)
                }
                p2.lastRightPress = now
                p2.right = true
            }

            if (event.key === " " && canStartCharge(p2)) {
                if (p2.isAttacking === true) {
                    p2.queuedState = (p2.left || p2.right) ? "specialDirectional" : "specialNeutral"
                } else {
                    p2.chargingAttack = true
                    p2.attackPressTime = performance.now()
                }
            }
            break
    }
})

document.addEventListener("keyup", function(event) {
    switch (roll) {
        case "p1":
            if (event.key === "a" || event.key === "A") {
                p1.left = false
            }

            if (event.key === "d" || event.key === "D") {
                p1.right = false
            }

            if (event.key === " ") {
                if (p1.isAttacking === true && p1.canCancel === true) {
                    if (p1.pendingCounter) {
                        showPopup(counterIcon, 1, p1)
                    } else if (p1.pendingPunish) {
                        showPopup(punishIcon, 1, p1)
                    }
                    p1.pendingCounter = false
                    p1.pendingPunish = false

                    p1.state = "specialNeutral"
                    p1.attackTimer = 0
                    p1.hitConfirmed = false
                    p1.canCancel = false
                    p1.advanceApplied = 0
                } else if (p1.chargingAttack === true) {
                    p1.chargingAttack = false
                    let holdDuration = performance.now() - p1.attackPressTime

                    if (holdDuration < 1000) {
                        if (p1.left || p1.right) {
                            p1.state = "normalDirectional"
                        } else {
                            p1.state = "normalNeutral"
                        }
                    } else {
                        if (p1.left || p1.right) {
                            p1.state = "specialDirectional"
                        } else {
                            p1.state = "specialNeutral"
                        }
                    }

                    p1.isAttacking = true
                    p1.attackTimer = 0
                    p1.hitConfirmed = false
                    p1.advanceApplied = 0
                }
            }
            break
        case "p2":
            if (event.key === "a" || event.key === "A") {
                p2.left = false
            }

            if (event.key === "d" || event.key === "D") {
                p2.right = false
            }

            if (event.key === " ") {
                if (p2.isAttacking === true && p2.canCancel === true) {
                    if (p2.pendingCounter) {
                        showPopup(counterIcon, 1, p2)
                    } else if (p2.pendingPunish) {
                        showPopup(punishIcon, 1, p2)
                    }
                    p2.pendingCounter = false
                    p2.pendingPunish = false

                    p2.state = "specialNeutral"
                    p2.attackTimer = 0
                    p2.hitConfirmed = false
                    p2.canCancel = false
                    p2.advanceApplied = 0
                } else if (p2.chargingAttack === true) {
                    p2.chargingAttack = false
                    let holdDuration = performance.now() - p2.attackPressTime

                    if (holdDuration < 1000) {
                        if (p2.left || p2.right) {
                            p2.state = "normalDirectional"
                        } else {
                            p2.state = "normalNeutral"
                        }
                    } else {
                        if (p2.left || p2.right) {
                            p2.state = "specialDirectional"
                        } else {
                            p2.state = "specialNeutral"
                        }
                    }

                    p2.isAttacking = true
                    p2.attackTimer = 0
                    p2.hitConfirmed = false
                    p2.advanceApplied = 0
                }
            }
            break
    }
})

function getToken() {
    return localStorage.getItem("token")
}

function connectWebSocket() {
    const token = getToken()

    ws = new WebSocket(
        `wss://${window.location.host}/ws/play?token=${encodeURIComponent(token)}`
    )
}

function init_receiver() {
    ws.addEventListener("message", (event) => {
        const txt = event.data
        const data = JSON.parse(txt.toString())

        switch (data.type) {
            case "MATCH_FOUND":
                roomID = data.roomId
                roll = data.playerRole
                game.state = "selection"
                break
            case "GAME_START":
                setup_player(data.opponent)
                sprite = buildSpriteTable([p1.name, p2.name])
                pickRandomStage()
                inCountdown = true
                countdownTimer = 3
                game.state = "game"
                break
            case "OPPONENT_INPUT":
                switch (roll) {
                    case "p1":
                        p2.left = data.input.left
                        p2.right = data.input.right
                        p2.isAttacking = data.input.attacking
                        p2.state = data.input.state
                        p2.attackTimer = data.input.attackTimer
                        p2.x = data.input.x
                        p2.y = data.input.y
                        break
                    case "p2":
                        p1.left = data.input.left
                        p1.right = data.input.right
                        p1.isAttacking = data.input.attacking
                        p1.state = data.input.state
                        p1.attackTimer = data.input.attackTimer
                        p1.x = data.input.x
                        p1.y = data.input.y
                        break
                }
                break
            case "HIT": {
                const attacker = data.attacker === "p1" ? p1 : p2
                const victim = data.attacker === "p1" ? p2 : p1

                const move = getMoveData(attacker.name, data.move)

                if (!move) {
                    console.error("Move introuvable pour HIT:", attacker.name, data.move)
                    break
                }

                if (data.hitType === "ko") {
                    victim.state = "ko"
                    victim.isAttacking = false
                    victim.isDashing = false
                    victim.isStunned = false
                    victim.stunTimer = 0
                } else {
                    victim.isAttacking = false
                    victim.attackTimer = 0
                    victim.canCancel = false

                    victim.isStunned = true
                    victim.stunTimer = move.hitstun
                    victim.stunTotal = move.hitstun
                    victim.state = "hitstun"
                }

                break
            }
            case "DASH":
                switch (data.opponent) {
                    case "p1":
                        startDash(p1, data.direction, p2)
                        break
                    case "p2":
                        startDash(p2, data.direction, p1)
                        break
                }
                break
            case "BLOCK":
                switch (data.opponent) {
                    case "p1":
                        applyBlockstun(
                            p1,
                            data.shield,
                            data.stunTimer,
                            data.stunTotal
                        )
                        break

                    case "p2":
                        applyBlockstun(
                            p2,
                            data.shield,
                            data.stunTimer,
                            data.stunTotal
                        )
                        break
                }
                break
            case "ROUND_OVER":
                const winner = data.winner === "p1" ? p1 : p2
                const loser = data.winner === "p1" ? p2 : p1

                roundWinner = winner
                pendingWinner = winner
                pendingLoser = loser

                switch (data.winner) {
                    case "p1":
                        p2.state = "ko"
                        p2.isAttacking = false
                        p2.isStunned = false
                        p2.isDashing = false

                        p1.isAttacking = false
                        p1.isDashing = false
                        p1.isStunned = false
                        break
                    case "p2":
                        p2.isAttacking = false
                        p2.isStunned = false
                        p2.isDashing = false

                        p1.isAttacking = false
                        p1.isDashing = false
                        p1.isStunned = false
                        p1.state = "ko"
                        break
                }
                roundOver = true
                break
            case "RAGE_QUIT":
                game.state = "end_match"
                listening_inputs = false
                rage_quit()
                break
            case "MATCH_FINISHED":
                game.state = ""
                if (data.winner === roll) {
                    win()
                } else {
                    loose()
                }
                break

        }
    })
}

function setup_global_variables(canvasElements) {
    canvas = canvasElements

    if (!canvas) {
        canvas = document.getElementById("game")
    }

    connectWebSocket()
    ctx = canvas.getContext("2d")
    ctx.imageSmoothingEnabled = false

    size_x = 75 * 2.5 / Math.floor(canvas.width / 1280)
    size_y = 32 * 6.5 / Math.floor(canvas.height / 720)
    p1StartX = canvas.width/5
    p2StartX = 2*canvas.width/3
}

function new_url(new_token) {
    ws.url = `wss://${window.location.host}/ws/play?token=${new_token}`
}

function setup_canvas_listener() {
    canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect()

        mx = (e.clientX - rect.left) * canvas.width / rect.width
        my = (e.clientY - rect.top) * canvas.height / rect.height
    })
    canvas.addEventListener("click", (e) => {
        if (game.state === "selection")
        for (let i = 0; i < Icons.length; i++) {
            if (Icons[i].is_mouse_on(mx, my)) {
                if (characterChoice === "") {
                    Icons[i].selected = true
                    characterChoice = Icons[i].name
                    send_message({type: "READY", character: characterChoice})
                }
            }
        }
    })
}

function resizeCanvas() {
    if (!canvas) {
        return
    }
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


//// GAME PAD
const gamepads = {};

let previousGamepadLeft = false
let previousGamepadRight = false

function gamepadHandler(event, connected) {
  const gamepad = event.gamepad;
  if (connected) {
    gamepads[gamepad.index] = gamepad;
    gp = gamepads[0]
  } else {
    delete gamepads[gamepad.index];
  }
}

let previousAttackPressed = false

function updateGamepadInput() {
    const player = roll === "p1" ? p1 : p2
    const opp = roll === "p1" ? p2 : p1
    const pads = navigator.getGamepads()

    const pad = pads[0]

    if (!pad) {
        return
    }

    gp = pad

    const left = gp.buttons[14].pressed
    const right = gp.buttons[15].pressed

    const attackPressed = pad.buttons[0]?.pressed ?? false

    if (attackPressed && !previousAttackPressed) {
        pressAttack(player)
    }

    if (!attackPressed && previousAttackPressed) {
        releaseAttack(player)
    }

    previousAttackPressed = attackPressed

    if (left && !previousGamepadLeft) {
        let now = performance.now()

        if (
            (now - player.lastLeftPress) < 300 &&
            !player.isDashing &&
            !player.isAttacking &&
            !player.isStunned &&
            player.dashCooldown <= 0 &&
            !inCountdown &&
            player.lastLeftPress > player.lastRightPress
        ) {
            send_message({type: "DASH", opponent: roll, direction: "left"})
            startDash(player, "left", opp)
        }

        player.lastLeftPress = now
    }

    if (right && !previousGamepadRight) {
        let now = performance.now()

        if (
            (now - player.lastRightPress) < 300 &&
            !player.isDashing &&
            !player.isAttacking &&
            !player.isStunned &&
            player.dashCooldown <= 0 &&
            !inCountdown &&
            player.lastLeftPress < player.lastRightPress
        ) {
            send_message({type: "DASH", opponent: roll, direction: "right"})
            startDash(player, "right", opp)
        }
        player.lastRightPress = now
    }

    player.left = left
    player.right = right

    previousGamepadLeft = left
    previousGamepadRight = right
}

function pressAttack(character) {
    if (!canStartCharge(character)) {
        return
    }

    if (character.isAttacking === true) {
        character.queuedState =
            (character.left || character.right)
                ? "specialDirectional"
                : "specialNeutral"
    } else {
        character.chargingAttack = true
        character.attackPressTime = performance.now()
    }
}

function releaseAttack(character) {
    if (
        character.isAttacking === true &&
        character.canCancel === true
    ) {
        if (character.pendingCounter) {
            showPopup(counterIcon, 1, character)
        } else if (character.pendingPunish) {
            showPopup(punishIcon, 1, character)
        }

        character.pendingCounter = false
        character.pendingPunish = false

        character.state = "specialNeutral"
        character.attackTimer = 0
        character.hitConfirmed = false
        character.canCancel = false
        character.advanceApplied = 0

        return
    }

    if (character.chargingAttack === true) {
        character.chargingAttack = false

        const holdDuration =
            performance.now() - character.attackPressTime

        if (holdDuration < 1000) {
            character.state =
                (character.left || character.right)
                    ? "normalDirectional"
                    : "normalNeutral"
        } else {
            character.state =
                (character.left || character.right)
                    ? "specialDirectional"
                    : "specialNeutral"
        }

        character.isAttacking = true
        character.attackTimer = 0
        character.hitConfirmed = false
        character.advanceApplied = 0
    }
}


window.addEventListener("gamepadconnected", (e) => {
  gamepadHandler(e, true);
});
window.addEventListener("gamepaddisconnected", (e) => {
  gamepadHandler(e, false);
});

////


function send_message(json_text) {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        console.error("WebSocket is not open", ws?.readyState)
        return
    }

    ws.send(JSON.stringify(json_text))
}

function applyBlockstun(character, shield, stunTimer, stunTotal) {
    character.shields = shield

    character.isAttacking = false
    character.attackTimer = 0
    character.canCancel = false
    character.cancelTimer = 0
    character.advanceApplied = 0

    character.isDashing = false
    character.dashTimer = 0

    character.isStunned = true
    character.stunTimer = stunTimer
    character.stunTotal = stunTotal

    // character.isBlocking = false

    character.state = "blockstun"

    character.currentFrame = 0
    character.frameTimer = 0
    character.lastState = "blockstun"
}

function setup_player(opponent) {
    const p1StartX = canvas.width/5
    const p2StartX = 2*canvas.width/3
    const pStartY = 720-2*size_y

    switch (roll) {
        case "p1":
            p1.x = p1StartX
            p1.y = pStartY
            p1.name = characterChoice
            p2.x = p2StartX
            p2.y = pStartY
            p2.name = opponent
            break
        case "p2":
            p2.x = p2StartX
            p2.y = pStartY
            p2.name = characterChoice
            p1.x = p1StartX
            p1.y = pStartY
            p1.name = opponent
            break
    }
    p1.role = "p1"
    p2.role = "p2"
}


function join() {
    matchResultSent = false
    send_message({type:"JOIN_QUEUE"})
    characterChoice = ""
    game.state = "pending_queue"

}

function search_room() {
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = "60px KOFont"
    ctx.textAlign = "center"
    ctx.fillStyle = "white"
    ctx.fillText("Searching for a room...", canvas.width / 2, canvas.height / 2)
    ctx.textAlign = "left"
}

function rage_quit() {
    let fontSize = 60
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = `${fontSize}px KOFont`
    ctx.textAlign = "center"
    ctx.fillStyle = "white"
    ctx.fillText("Your opponent rage quitted", canvas.width / 2, canvas.height / 2 + 2*fontSize)
    ctx.fillText("You won !", canvas.width / 2, canvas.height / 2)
    ctx.textAlign = "left"
}

// GESTION MOVE

function getMoveData(characterName, moveName) {
    return frameDataJSON.characters[characterName][moveName]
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


// GESTION BACKGROUND

function loadStages(count) {
    let stages = []
    const availablePaths = Object.keys(stageImages)

    for (let i = 1; i <= count; i++) {
        const matchKey = availablePaths.find(key => {
            const lowerKey = key.toLowerCase()
            return lowerKey.includes(`stage_${i}.png`) || lowerKey.includes(`stage${i}.png`)
        })

        const img = new Image()
        if (matchKey) {
            img.src = stageImages[matchKey]
        } else {
            console.error(`Stage introuvable pour l'index ${i}`)
        }
        stages.push(img)
    }
    return stages
}

function pickRandomStage() {
    let index = Math.floor(Math.random() * stages.length)
    currentBackground = stages[index]
}

function showPopup(img, duration, owner) {
    popupImg = img
    popupTimer = duration
    popupOwner = owner
}

// GESTION SFX

function loadSound(path) {
    let audio = new Audio(path)
    return audio
}

function playSound(audio) {
    audio.currentTime = 0
    audio.play()
}

// GESTION SPRITE

function drawIconRow(icon, count, startX, y, spacing, iconSize) {
    for (let i = 0; i < count; i++) {
        let x = startX + i * spacing
        ctx.drawImage(icon, x, y, iconSize, iconSize)
    }
}

function drawRoundIcons(roundsWon, startX, y, spacing, iconSize) {
    for (let i = 0; i < ROUNDS_TO_WIN; i++) {
        let icon = i < roundsWon ? roundFullIcon : roundEmptyIcon
        let x = startX + i * spacing
        ctx.drawImage(icon, x, y, iconSize, iconSize)
    }
}

function loadImage(src) {
    let img = new Image()
    img.src = src
    return img
}

function loadCharacterFrame(characterName, frameFileName) {
    const img = new Image()
    const searchPath = `/${characterName}/${frameFileName}`.toLowerCase()

    const matchKey = Object.keys(characterFrames).find(k => k.toLowerCase().includes(searchPath))

    if (matchKey) {
        img.src = characterFrames[matchKey]
    } else {
        console.error(`Frame introuvable pour ${characterName} : ${frameFileName}`)
    }

    return img
}

function buildSpriteTable(namesToLoad) {
    let table = {}
    for (let charName of namesToLoad) {
        table[charName] = {}
        let anims = spriteDataJSON[charName].animations
        for (let animName in anims) {
            let range = anims[animName]
            if (range) {
                table[charName][animName] = frameRange(charName, range[0], range[1])
            }
        }
    }
    return table
}

function frameRange(character, start, end) {
    let frames = []

    for (let i = start; i <= end; i++) {
        let frameNum = String(i).padStart(3, '0')
        let fileName = `frame_${frameNum}.png`

        let searchPath = `/${character}/${fileName}`.toLowerCase()
        let matchKey = Object.keys(characterFrames).find(key =>
            key.toLowerCase().includes(searchPath)
        )

        let img = new Image()
        if (matchKey) {
            img.src = characterFrames[matchKey]
        } else {
            console.error(`Frame introuvable pour ${character} : ${fileName}`)
        }

        frames.push(img)
    }

    return frames
}

function drawCharacter(character) {
    let framesTable = sprite[character.name]
    let frames = framesTable ? framesTable[character.state] : null
    let rawFrame = frames ? frames[character.currentFrame] : null

    if (!rawFrame) return

    let img = rawFrame

    if (typeof rawFrame === 'string') {
        img = loadCharacterFrame(character.name, rawFrame)
        frames[character.currentFrame] = img
    }

    if (!img.complete || img.naturalWidth === 0) {
        ctx.fillStyle = character.fallbackColor
        ctx.fillRect(character.x, character.y, size_x, size_y)
        return
    }

    let scale = getCharacterScale(character)
    if (!scale) {
        scale = size_y / img.naturalHeight
    }

    let drawWidth = img.naturalWidth * scale
    let drawHeight = img.naturalHeight * scale
    let drawX = character.x + (size_x - drawWidth) / 2
    let drawY = character.y + size_y - drawHeight - character.verticalOffset

    ctx.save()
    if (character.facing === "left") {
        ctx.translate(drawX + drawWidth, drawY)
        ctx.scale(-1, 1)
        ctx.drawImage(img, 0, 0, drawWidth, drawHeight)
    } else {
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)
    }
    ctx.restore()
}

function getCharacterScale(character) {
    let framesTable = sprite[character.name]
    let idleFrames = framesTable ? framesTable.idle : null
    let referenceImg = idleFrames ? idleFrames[0] : null
    if (referenceImg && referenceImg.complete && referenceImg.naturalHeight > 0) {
        let baseScale = size_y / referenceImg.naturalHeight
        let charData = spriteDataJSON[character.name]
        let adjust = (charData && charData.scaleMultiplier) || 1
        return baseScale * adjust
    }
    return null
}

function updateSpriteFrame(character, dt) {
    let framesTable = sprite[character.name]
    let frames = framesTable ? framesTable[character.state] : null

    if (character.state !== character.lastState) {
        character.currentFrame = 0
        character.frameTimer = 0
        character.lastState = character.state
    }

    if (!frames) {
        return
    }

    let isAttackState = (character.state === "normalNeutral" || character.state === "normalDirectional" ||
                          character.state === "specialNeutral" || character.state === "specialDirectional")
    let isStunState = (character.state === "hitstun" || character.state === "blockstun" || character.state === "ko")

    if (isAttackState) {
        let move = getMoveData(character.name, character.state)
        let totalDuration = move.startup + move.active + move.recovery
        let progress = character.attackTimer / totalDuration
        let index = Math.floor(progress * frames.length)
        if (index >= frames.length) {
            index = frames.length - 1
        }
        character.currentFrame = index
    } else if (isStunState) {
        let progress
        if (character.state === "ko") {
            progress = 1 - (koTimer / 2.5)
        } else {
            progress = 1 - (character.stunTimer / character.stunTotal)
        }
        let index = Math.floor(progress * frames.length)
        if (index >= frames.length) {
            index = frames.length - 1
        }
        if (index < 0 || !Number.isFinite(index)) {
            index = 0
        }
        character.currentFrame = index
    } else {
        character.frameTimer += dt * 60
        if (character.frameTimer >= 6) {
            character.frameTimer = 0
            character.currentFrame = (character.currentFrame + 1) % frames.length
        }
    }
}

function checkState(character, opponent) {
    if (character.isAttacking || character.isDashing || character.isStunned || character.state === "ko") {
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

// COMBAT

function fight(timestamp) {
    if (!koPause && !roundOver) {
        switch (roll) {
            case "p1":
                send_message({type: "PLAYER_INPUT", frame: timestamp, input: {left: p1.left, right: p1.right, attacking: p1.isAttacking, state: p1.state, attackTimer: p1.attackTimer,
                    isStunned: p1.isStunned, stunTimer: p1.stunTimer, x: p1.x, y: p1.y
                }})
                break
            case "p2":
                send_message({type: "PLAYER_INPUT", frame: timestamp, input: {left: p2.left, right: p2.right, attacking: p2.isAttacking, state: p2.state, attackTimer: p2.attackTimer,
                    isStunned: p2.isStunned, stunTimer: p2.stunTimer, x: p2.x, y: p2.y
                }})
                break
        }
    }
    if (roundOver && !koPause) {
        koPause = true
        koTimer = 2.5
        pendingWinner = roundWinner
        pendingLoser = roundWinner === p1 ? p2 : p1
        roundOver = false
        roundWinner = null
    }

    if (koPause) {
        koTimer -= dt
        if (koTimer <= 0) {
            koPause = false
            endRound(pendingWinner, pendingLoser)
        }
    }

    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    if (currentBackground && currentBackground.complete && currentBackground.naturalWidth !== 0) {
        ctx.drawImage(currentBackground, 0, 65, 1280, 480)
    } else {
        ctx.fillStyle = "black"
        ctx.fillRect(0, 65, 1280, 480)
    }
    if (backgroundImg.complete) {
        ctx.drawImage(backgroundImg, 0, 0, canvas.width, canvas.height)
    }

    if (inCountdown) {
        countdownTimer -= dt
        if (countdownTimer <= 0) {
            inCountdown = false
            listening_inputs = true
        }
    }

    updateFacing()

    if (!inCountdown && !koPause) {
        updateDash(p1, p2, dt)
        updateDash(p2, p1, dt)
        updateAttack(p1, p2, dt)
        updateAttack(p2, p1, dt)
        checkBlocking(p1)
        checkBlocking(p2)
        updateStun(p1, dt)
        updateStun(p2, dt)
        checkMove(p1, p2)
        checkMove(p2, p1)
        checkState(p1, p2)
        checkState(p2, p1)

        clampToScreen(p1)
        clampToScreen(p2)
    }

    updateSpriteFrame(p1, dt)
    updateSpriteFrame(p2, dt)

    if (koPause) {
        let showConfirm = !(popupImg && popupOwner === pendingWinner)
        if (showConfirm) {
            let bgWidth = 770
            let bgHeight = 230
            let bgX
            let bgY = canvas.height/2 - bgHeight/2 + 35
            if (pendingWinner === p1) {
                bgX = 20
            } else {
                bgX = canvas.width - bgWidth - 20
            }
            ctx.drawImage(confirmIcon, bgX, bgY, bgWidth, bgHeight)
        }
    }

    if (popupImg && popupImg.complete) {
        let popupWidth = 770
        let popupHeight = 230
        let popupX
        let popupY = canvas.height/2 - popupHeight/2 + 35
        if (popupOwner === p1) {
            popupX = 20
        } else {
            popupX = canvas.width - popupWidth - 20
        }
        ctx.drawImage(popupImg, popupX, popupY, popupWidth, popupHeight)
    }

    drawCharacter(p1)
    drawCharacter(p2)
    drawConfirmBar(p1, 40, 90, 200, 20)
    drawConfirmBar(p2, canvas.width - 240, 90, 200, 20)

    if (koPause) {
        ctx.fillStyle = "black"
        ctx.font = "120px KOFont"
        ctx.textAlign = "center"
        ctx.fillText("K.O.", canvas.width / 2, 150)
        ctx.textAlign = "left"
    }

    if (inCountdown) {
        ctx.fillStyle = "black"
        ctx.font = "120px KOFont"
        ctx.textAlign = "center"
        ctx.fillText(Math.ceil(countdownTimer), canvas.width / 2, canvas.height / 2)
        ctx.textAlign = "left"
    }

    if (popupTimer > 0) {
        popupTimer -= dt
        if (popupTimer <= 0) {
            popupImg = null
        }
    }

    drawIconRow(shieldIcon, p1.shields, 250, canvas.height - 120, 55, 45)
    drawIconRow(shieldIcon, p2.shields, canvas.width - 400, canvas.height - 120, 55, 45)

    drawRoundIcons(p1.roundsWon, canvas.width/2 - 390, 660, 55, 45)
    drawRoundIcons(p2.roundsWon, canvas.width/2 + 240, 660, 55, 45)
    ctx.fillStyle = "black"
    ctx.font = "85px KOFont"
    ctx.textAlign = "left"
    ctx.fillText(String(p1.matchesWon).padStart(3, "0"), 50, canvas.height - 50)
    ctx.textAlign = "right"
    ctx.fillText(String(p2.matchesWon).padStart(3, "0"), canvas.width - 50, canvas.height - 50)
    ctx.textAlign = "left"
}

function endRound(winner, loser) {
    winner.roundsWon += 1
    if (winner.roundsWon >= ROUNDS_TO_WIN) {
        winner.matchesWon += 1
        winner.roundsWon = 0
        loser.roundsWon = 0
    }
    resetForRound(p1, p1StartX)
    resetForRound(p2, p2StartX)
    inCountdown = true
    countdownTimer = 3
    listening_inputs = false
}

function updateDash(character, opponent, dt) {
    if (character.dashCooldown > 0) {
        character.dashCooldown -= dt * 60
    }

    if (character.isDashing == false) {
        return
    }

    let data = dashData[character.dashType]
    let speedPerFrame = data.distance / data.recovery

    character.x += character.dashSign * speedPerFrame * dt * 60
    clampPosition(character, opponent)

    character.dashTimer += dt * 60
    if (character.dashTimer >= data.recovery) {
        character.isDashing = false
        character.dashTimer = 0
        character.state = "idle"
        character.dashCooldown = 20
    }
}

function resetForRound(character, startX) {
    character.x = startX
    character.shields = 3
    character.isGuardBroken = false
    character.isAttacking = false
    character.isStunned = false
    character.isDashing = false
    character.isBlocking = false
    character.state = "idle"
    character.attackTimer = 0
    character.stunTimer = 0
    character.stunTotal = 0
    character.hitConfirmed = false
    character.canCancel = false
    character.cancelTimer = 0
    character.cancelWindowFrames = 0
    character.advanceApplied = 0
    character.verticalOffset = 0
    character.queuedState = null
    character.chargingAttack = false
    character.whiffSoundPlayed = false
    character.pendingCounter = false
    character.pendingPunish = false
    character.punishRangeBonus = 0
    character.currentFrame = 0
    character.frameTimer = 0
    character.lastState = "idle"
}

function clampToScreen(player) {
    if (player.x <= 0) {
        player.x = 0
    }
    if (player.x + size_x >= canvas.width) {
        player.x = canvas.width - size_x
    }
}

function clampPosition(player, opponent) {
    clampToScreen(player)
    const pushboxWidth = PUSHBOX_WIDTH()
    if (player.facing === "left") {
        if (player.x <= opponent.x + pushboxWidth) {
            player.x = opponent.x + pushboxWidth
        }
    } else if (player.facing === "right") {
        if (player.x + pushboxWidth >= opponent.x) {
            player.x = opponent.x - pushboxWidth
        }
    }
}

function updateAttack(character, opponent, dt) {
    if (character.isAttacking == false) {
        return
    }
    if (character.role !== roll) {
        return
    }
    character.attackTimer += dt * 60
    let move = getMoveData(character.name, character.state)
    if (!move) {
        character.isAttacking = false
        return
    }
    let phase = getAttackPhase(character, move)

    let totalDuration = move.startup + move.active + move.recovery
    let framesTable = sprite[character.name]
    let frames = framesTable ? framesTable[character.state] : null

    if (move.riseHeight && frames) {
        let frameProgress = frames.length > 1 ? character.currentFrame / (frames.length - 1) : 0
        character.verticalOffset = Math.sin(frameProgress * Math.PI) * move.riseHeight
    } else {
        character.verticalOffset = 0
    }

    if (move.advance && phase === "active" && frames) {
        let frameProgress = frames.length > 1 ? character.currentFrame / (frames.length - 1) : 0
        let targetAdvance = move.advance * frameProgress
        let alreadyAdvanced = character.advanceApplied || 0
        let delta = targetAdvance - alreadyAdvanced
        let signe = character.facing === "right" ? 1 : -1
        character.x += delta * signe
        character.advanceApplied = targetAdvance
    }

    if (phase === "active" && character.hitConfirmed === false) {
        let hitbox = getHitboxPosition(character, move)
        let opponentBox = getOpponentHurtbox(opponent)

    if (checkCollision(hitbox, opponentBox)) {
        let isMoveSpecial = (character.state === "specialNeutral" || character.state === "specialDirectional")

        let opponentWasAttacking = opponent.isAttacking
        let opponentPhase = null
        if (opponentWasAttacking) {
            let opponentMove = getMoveData(opponent.name, opponent.state)
            if (opponentMove) {
                opponentPhase = getAttackPhase(opponent, opponentMove)
            }
        }
        let isCounterHit = opponentWasAttacking && (opponentPhase === "startup" || opponentPhase === "active")
        let isPunish = opponentWasAttacking && opponentPhase === "recovery"

        if (opponent.isBlocking && !opponent.isGuardBroken) {
            playSound(block_S)

            if (isMoveSpecial) {
            } else {
                opponent.shields -= 1
                if (opponent.shields <= 0) {
                    opponent.isGuardBroken = true
                }
            }
            opponent.isStunned = true
            opponent.stunTimer = move.blockstun
            opponent.stunTotal = move.blockstun
            opponent.state = "blockstun"
            send_message({
                type: "BLOCK",
                shield: opponent.shields,
                opponent: opponent.role,
                stunTimer: opponent.stunTimer,
                stunTotal: opponent.stunTotal
            })
        } else {
            if (isMoveSpecial) {
                playSound(ko_S)
                roundOver = true
                roundWinner = character
                opponent.state = "ko"
                opponent.isStunned = false
                send_message({
                    type: "ROUND_OVER",
                    winner: roll
                })
            } else {
                playSound(hit_S)
                opponent.isStunned = true
                opponent.stunTimer = move.hitstun
                opponent.stunTotal = move.hitstun
                opponent.state = "hitstun"

                if (isCounterHit) {
                    opponent.stunTimer += 10
                    opponent.stunTotal += 10
                    character.pendingCounter = true
                    character.pendingPunish = false
                } else if (isPunish) {
                    character.pendingPunish = true
                    character.pendingCounter = false
                    character.punishRangeBonus = 300
                }

                send_message({
                    type: "HIT",
                    attacker: character.role,
                    victim: opponent.role,
                    move: character.state,
                    hitType: isMoveSpecial ? "ko" : "hit"
                })
            }
        }

        opponent.x += move.pushback * (character.facing === "right" ? 1 : -1)
        clampPosition(opponent, character)
        character.hitConfirmed = true

        if (!isMoveSpecial) {
            character.canCancel = true
            character.cancelTimer = 0
            character.cancelWindowFrames = Math.min(CANCEL_WINDOW_FRAMES, move.recovery)
        }
    }
    }

        if (character.canCancel === true) {
            character.cancelTimer += dt * 60
            if (character.cancelTimer > character.cancelWindowFrames) {
                character.canCancel = false
            }
        }

        if (phase === "recovery" && character.hitConfirmed === false && character.whiffSoundPlayed === false) {
            playSound(normal_n_S)
            character.whiffSoundPlayed = true
        }

        if (phase === "done") {
            character.isAttacking = false
            character.state = "idle"
            character.attackTimer = 0
            character.canCancel = false
            character.cancelTimer = 0
            character.whiffSoundPlayed = false
            character.pendingPunish = false
            character.pendingCounter = false
            character.punishRangeBonus = 0

            if (character.queuedState) {
                character.state = character.queuedState
                character.queuedState = null
                character.isAttacking = true
                character.attackTimer = 0
                character.hitConfirmed = false
                character.advanceApplied = 0
            }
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

function getHitboxPosition(character, move) {
    let bonus = character.punishRangeBonus || 0
    let extendedWidth = move.hitbox.width + bonus

    let hitboxX
    if (character.facing === "right") {
        hitboxX = character.x + move.hitbox.offsetX
    } else {
        hitboxX = character.x + size_x - move.hitbox.offsetX - extendedWidth
    }

    return {
        x: hitboxX,
        y: character.y + move.hitbox.offsetY,
        width: extendedWidth,
        height: move.hitbox.height
    }
}

function getOpponentHurtbox(opponent) {
    let bodyBox = { x: opponent.x, y: opponent.y, width: size_x, height: size_y }

    if (opponent.isAttacking === false) {
        return bodyBox
    }

    let opponentMove = getMoveData(opponent.name, opponent.state)
    if (!opponentMove) {
        return bodyBox
    }

    let opponentPhase = getAttackPhase(opponent, opponentMove)
    if (opponentPhase !== "recovery") {
        return bodyBox
    }

    let limbBox = getHitboxPosition(opponent, opponentMove)

    let x0 = Math.min(bodyBox.x, limbBox.x)
    let y0 = Math.min(bodyBox.y, limbBox.y)
    let x1 = Math.max(bodyBox.x + bodyBox.width, limbBox.x + limbBox.width)
    let y1 = Math.max(bodyBox.y + bodyBox.height, limbBox.y + limbBox.height)

    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }
}

function checkCollision(boxA, boxB) {
    return (
        boxA.x < boxB.x + boxB.width &&
        boxA.x + boxA.width > boxB.x &&
        boxA.y < boxB.y + boxB.height &&
        boxA.y + boxA.height > boxB.y
    )
}

function checkBlocking(character) {
    if (character.isGuardBroken) {
        character.isBlocking = false
        return
    }
    if (character.state === "blockstun" && character.isStunned) {
        character.isBlocking = true
        return
    }
    if (character.facing === "right" && character.left) {
        character.isBlocking = true
    } else if (character.facing === "left" && character.right) {
        character.isBlocking = true
    } else {
        character.isBlocking = false
    }
}

function updateStun(character, dt) {
    if (!character.isStunned) {
        return
    }

    character.stunTimer -= dt * 60

    if (character.stunTimer <= 0) {
        character.stunTimer = 0
        character.stunTotal = 0
        character.isStunned = false
        character.isBlocking = false

        if (character.state === "hitstun" || character.state === "blockstun") {
            character.state = "idle"
            character.currentFrame = 0
            character.frameTimer = 0
        }
    }
}

function checkMove(player, opponent) {
    if (player.isAttacking || player.isStunned) {
        return
    }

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
    clampPosition(player, opponent)
}

function canStartCharge(character) {
    if (character.chargingAttack === true || character.isDashing === true || inCountdown === true) {
        return false
    }
    if (character.isAttacking === false) {
        return true
    }
    if (character.state === "specialNeutral" || character.state === "specialDirectional") {
        return false
    }
    let move = getMoveData(character.name, character.state)
    if (!move) {
        return false
    }
    let phase = getAttackPhase(character, move)
    return phase === "recovery" && character.canCancel === false
}

function startDash(character, rawDirection, opponent) {
    let estForward
    if ((rawDirection === "right" && character.facing === "right") || (rawDirection === "left" && character.facing === "left")) {
        estForward = true
    } else {
        estForward = false
    }

    let type
    if (estForward) {
        type = "forward"
        character.state = "dashForward"
        playSound(f_dash_S)
    } else {
        type = "backward"
        character.state = "dashBackward"
        playSound(b_Dash_S)
    }

    character.isDashing = true
    character.dashTimer = 0
    character.dashType = type

    if (rawDirection === "right") {
        character.dashSign = 1
    } else {
        character.dashSign = -1
    }
}

function drawConfirmBar(character, x, y, width, height) {
    let progress = character.cancelTimer / character.cancelWindowFrames
    if (progress > 1) {
        progress = 1
    }
    if (progress < 0) {
        progress = 0
    }

    ctx.fillStyle = "rgba(0, 100, 0, 0.4)"
    ctx.fillRect(x, y, width, height)

    ctx.fillStyle = "lime"
    ctx.fillRect(x, y, width * progress, height)

    ctx.strokeStyle = "black"
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, width, height)
}

function win() {
    let fontSize = 60
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = `${fontSize}px KOFont`
    ctx.textAlign = "center"
    ctx.fillStyle = "white"
    ctx.fillText("You won !", canvas.width / 2, canvas.height / 2)
    ctx.textAlign = "left"
    game.state = "end_match"
}

function loose() {
    let fontSize = 60
    ctx.fillStyle = "black"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = `${fontSize}px KOFont`
    ctx.textAlign = "center"
    ctx.fillStyle = "white"
    ctx.fillText("You loose..", canvas.width / 2, canvas.height / 2)
    ctx.textAlign = "left"
    game.state = "end_match"
}

function checkWin() {
    if (matchResultSent) {
        return
    }

    switch (roll) {
        case "p1":
            if (p1.matchesWon >= ROUNDS_TO_WIN) {
                send_message({type: "MATCH_RESULT", winner: "p1", p1RoundsWon: p1.matchesWon, p2RoundsWon: p2.matchesWon})
                matchResultSent = true
            }
            break
        case "p2":
            if (p2.matchesWon >= ROUNDS_TO_WIN) {
                send_message({type: "MATCH_RESULT", winner: "p2", p1RoundsWon: p1.matchesWon, p2RoundsWon: p2.matchesWon})
                matchResultSent = true
            }
            break
    }
}

function new_match() {
    let fontSize = 60
    ctx.font = `${fontSize}px KOFont`
    ctx.fillStyle = "black"
    ctx.fillRect(0, canvas.height / 2 + 3*fontSize, canvas.width, 200)
    ctx.textAlign = "center"
    ctx.fillStyle = "white"
    ctx.fillText("New match in:", canvas.width / 2, canvas.height / 2 + 3*fontSize)
    ctx.fillText(`${Math.floor(matchTimer)}`, canvas.width / 2, canvas.height / 2 + 4*fontSize)
    ctx.textAlign = "left"
}

function ScreenRefresh(timestamp) {
    switch (game.state) {
        case "pending_queue":
            search_room()
            break
        case "selection":
            select_screen(Object.keys(frameDataJSON.characters), canvas, ctx)
            break
        case "game":
            checkWin()

            if (listening_inputs) {
                updateGamepadInput()
            }

            fight(timestamp)
            break
        case "end_match":
            matchTimer -= dt
            new_match()
            if (matchTimer <= 0.5) {
                reset_icons()
                matchTimer = 10
                p1 = new Character(0, 0)
                p2 = new Character(0, 0)
                join()
            }
            break

    }
    requestAnimationFrame(ScreenRefresh)
}

export
async function mainOnline(gametype, canvasElements) {
    game.gamemode = gametype
    await document.fonts.load("60px KOFont")
    setup_global_variables(canvasElements)
    init_receiver()
    setup_canvas_listener()
    resizeCanvas()
    ws.addEventListener("open", () => {
        join()
    })

    requestAnimationFrame(ScreenRefresh)
}
