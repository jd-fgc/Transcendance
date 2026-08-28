import { AI, ai_opponent } from "./ennemy.js"
import { GameState } from "./GameState.js"
import { select_screen, Icons } from "./select_screen.js"
import frameDataJSON from './data/frame_data.json'
import spriteDataJSON from './data/sprite_manifest.json'


class Character {
    constructor(x, y) {
        this.x = x
        this.y = y
        this.verticalOffset = 0
        this.left = false
        this.right = false
        this.facing = "right"
        this.isDashing = false
        this.dashTimer = 0
        this.dashCooldown = 0
        this.dashType = null
        this.state = "idle"
        this.lastState = ""
        this.isAttacking = false
        this.attackTimer = 0
        this.hitConfirmed = false
        this.lastLeftPress = 0
        this.lastRightPress = 0
        this.chargingAttack = false
        this.attackPressTime = 0
        this.canCancel = false
        this.cancelTimer = 0
        this.isStunned = false
        this.stunTimer = 0
        this.isBlocking = false
        this.shields = 3
        this.isGuardBroken = false
        this.currentFrame = 0
        this.frameTimer = 0
        this.name = ""
        this.roundsWon = 0
        this.matchesWon = 0
        this.whiffSoundPlayed = false
        this.pendingPunish = false
        this.pendingCounter = false
        this.punishRangeBonus = 0
        this.cancelWindowFrames = 16
        this.queuedState = null
    }
}

export let canvas = null
export let ctx = null
export let size_x = 0
export let size_y = 0

const aspectRatio = 1280 / 720
let dt = 0
let lastFrame = 0
let roundOver = false
let roundWinner = null
let inCountdown = false
let countdownTimer = 0
let koPause = false
let koTimer = 0
let pendingWinner = null
let pendingLoser = null
let game = new GameState("selection", "")
let mx = 0
let my = 0

const ROUNDS_TO_WIN = 3
let p1StartX = 0
let p2StartX = 0

const p1 = new Character(0, 0)
let p2 = new Character(0, 0)
const spdPerSec = 100
const PUSHBOX_WIDTH = () => size_x * 0.5
const CANCEL_WINDOW_FRAMES = 19
p1.name = ""
p2.name = ""

// Load data
let frameData = null
let spriteData = null
let dashData = null
let sprite = null
const characterFrames = import.meta.glob('../../game/data/Assets/*/*.png', {
    eager: true,
    import: 'default'
})
const stageImages = import.meta.glob('../../game/data/Assets/Stages/*.png', {
    eager: true,
    import: 'default'
})

function loadCharacterFrame(characterName, frameFileName) {
    const img = new Image()
    const searchPath = `/${characterName}/${frameFileName}`.toLowerCase()

    // Trouve le chemin correspondant géré par Vite
    const matchKey = Object.keys(characterFrames).find(k => k.toLowerCase().includes(searchPath))

    if (matchKey) {
        img.src = characterFrames[matchKey] // L'URL contiendra /@fs/ ou /assets/
    } else {
        console.error(`Frame introuvable pour ${characterName} : ${frameFileName}`)
    }

    return img
}

async function loadGameData() {
    frameData = await frameDataJSON
    spriteData = await spriteDataJSON
}

export
function getMoveData(characterName, moveName) {
    return frameData.characters[characterName][moveName]
}

function buildSpriteTable(namesToLoad) {
    let table = {}
    for (let charName of namesToLoad) {
        table[charName] = {}
        let anims = spriteData[charName].animations
        for (let animName in anims) {
            let range = anims[animName]
            if (range) {
                table[charName][animName] = frameRange(charName, range[0], range[1])
            }
        }
    }
    return table
}

function setup_global_variables(canvasElements) {
    canvas = canvasElements

    if (!canvas) {
        canvas = document.getElementById("game")
    }

    ctx = canvas.getContext("2d")
    ctx.imageSmoothingEnabled = false

    size_x = 75 * 2.5 / Math.floor(canvas.width / 1280)
    size_y = 32 * 6.5 / Math.floor(canvas.height / 720)
    p1StartX = canvas.width/5
    p2StartX = 2*canvas.width/3
    p1.x = p1StartX
    p1.y = 720-2*size_y
    p2.x = p2StartX
    p2.y = 720-2*size_y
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
                if (p1.name === "") {
                    Icons[i].selected = true
                    p1.name = Icons[i].name
                    if (game.gamemode !== "local") {
                        sprite = buildSpriteTable([p1.name, p2.name])
                        game.state = "game"
                    }
                } else {
                    Icons[i].selected = true
                    p2.name = Icons[i].name
                    sprite = buildSpriteTable([p1.name, p2.name])
                    game.state = "game"
                }
            }
        }
    })
}


// Aspect Ratio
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

// Input

document.addEventListener("keydown", function(event) {
    if (event.repeat) {
        return
    }

    // Training
    if (game.state === "game" && game.gamemode === "training") {
        if (event.key === "b") {
            p2.alwaysBlock = !p2.alwaysBlock
        }
    }
    // Player 1
    if (event.key === "a") {
        let now = performance.now()
        if ((now - p1.lastLeftPress) < 300 && p1.isDashing == false && p1.isAttacking == false && p1.isStunned == false && p1.dashCooldown <= 0 && inCountdown === false && p1.lastLeftPress > p1.lastRightPress) {
            startDash(p1, "left", p2)
        }
        p1.lastLeftPress = now
        p1.left = true
    }

    if (event.key === "d") {
        let now = performance.now()
        if ((now - p1.lastRightPress) < 300 && p1.isDashing == false && p1.isAttacking == false && p1.isStunned == false && p1.dashCooldown <= 0 && inCountdown === false && p1.lastLeftPress < p1.lastRightPress) {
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

    if (game.state === "game" && game.gamemode === "local") {
        // Player 2
        if (event.key === "ArrowLeft") {
            let now = performance.now()
            if ((now - p2.lastLeftPress) < 300 && p2.isDashing == false && p2.isAttacking == false && p2.isStunned == false && p2.dashCooldown <= 0 && inCountdown === false && p2.lastLeftPress > p2.lastRightPress) {
                startDash(p2, "left", p1)
            }
            p2.lastLeftPress = now
            p2.left = true
        }

        if (event.key === "ArrowRight") {
            let now = performance.now()
            if ((now - p2.lastRightPress) < 300 && p2.isDashing == false && p2.isAttacking == false && p2.isStunned == false && p2.dashCooldown <= 0 && inCountdown === false && p2.lastLeftPress < p2.lastRightPress) {
                startDash(p2, "right", p1)
            }
            p2.lastRightPress = now
            p2.right = true
        }

        if (event.key === "Shift" && canStartCharge(p2)) {
            if (p2.isAttacking === true) {
                p2.queuedState = (p2.left || p2.right) ? "specialDirectional" : "specialNeutral"
            } else {
                p2.chargingAttack = true
                p2.attackPressTime = performance.now()
            }
        }
    }
})

document.addEventListener("keyup", function(event) {
    if (event.key === "a") {
        p1.left = false
    }

    if (event.key === "d") {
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

    if (event.key === "ArrowRight") {
        p2.right = false
    }

    if (event.key === "ArrowLeft") {
        p2.left = false
    }

    if (event.key === "Shift") {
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
})

// Gestion des sprites
function frameRange(character, start, end) {
    let frames = []

    for (let i = start; i <= end; i++) {
        // Formate le numéro de frame (ex: 0 -> "000", 12 -> "012") selon la convention de tes fichiers
        let frameNum = String(i).padStart(3, '0')
        let fileName = `frame_${frameNum}.png`

        // Construit la clé de recherche relative (sensible/insensible à la casse)
        let searchPath = `/${character}/${fileName}`.toLowerCase()
        let matchKey = Object.keys(characterFrames).find(key =>
            key.toLowerCase().includes(searchPath)
        )

        let img = new Image()
        if (matchKey) {
            // allCharacterSprites[matchKey] contient la vraie URL /@fs/... générée par Vite
            img.src = characterFrames[matchKey]
        } else {
            console.error(`Frame introuvable pour ${character} : ${fileName}`)
        }

        frames.push(img)
    }

    return frames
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
        if (index < 0) {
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

function getCharacterScale(character) {
    let framesTable = sprite[character.name]
    let idleFrames = framesTable ? framesTable.idle : null
    let referenceImg = idleFrames ? idleFrames[0] : null
    if (referenceImg && referenceImg.complete && referenceImg.naturalHeight > 0) {
        let baseScale = size_y / referenceImg.naturalHeight
        let charData = spriteData[character.name]
        let adjust = (charData && charData.scaleMultiplier) || 1
        return baseScale * adjust
    }
    return null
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

// Gestion de coups
export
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

        if (opponent.isAttacking) {
            opponent.isAttacking = false
            opponent.attackTimer = 0
            opponent.canCancel = false
        }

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
        } else {
            if (isMoveSpecial) {
                playSound(ko_S)
                roundOver = true
                roundWinner = character
                opponent.state = "ko"
                opponent.isStunned = false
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

export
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

export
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
    if (character.facing === "right" && character.left) {
        character.isBlocking = true
    } else if (character.facing === "left" && character.right) {
        character.isBlocking = true
    } else {
        character.isBlocking = false
    }
}

function updateStun(character, dt) {
    if (character.isStunned === false) {
        return
    }
    character.stunTimer -= dt * 60
    if (character.stunTimer <= 0) {
        character.isStunned = false
        character.state = "idle"
    }
}

// Check les deplacements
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

function updateFacing() {
    if (p1.x < p2.x) {
        p1.facing = "right"
        p2.facing = "left"
    } else {
        p1.facing = "left"
        p2.facing = "right"
    }
}

export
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
        character.dashCooldown = 20   // ~330ms avant de pouvoir redasher
    }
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

//Sound Assets
const b_Dash_S = loadSound("../../game/data/Assets/UI/backDash.mp3")
const break_S = loadSound("../../game/data/Assets/UI/break.mp3")
const hit_S = loadSound("../../game/data/Assets/UI/dmg.mp3")
const f_dash_S = loadSound("../../game/data/Assets/UI/forwardDash.mp3")
const block_S = loadSound("../../game/data/Assets/UI/guard.mp3")
const ko_S = loadSound("../../game/data/Assets/UI/KO.mp3")
const normal_d_S = loadSound("../../game/data/Assets/UI/normalDirectionnel.mp3")
const normal_n_S = loadSound("../../game/data/Assets/UI/normalNeutral.mp3")
const special_d_S = loadSound("../../game/data/Assets/UI/specialDirectionnel.mp3")
const special_n_S = loadSound("../../game/data/Assets/UI/specialNeutral.mp3")

function loadSound(path) {
    let audio = new Audio(path)
    return audio
}

function playSound(audio) {
    audio.currentTime = 0
    audio.play()
}

//UI sprite
const backgroundImg = loadImage(new URL("../../game/data/Assets/UI/background.png", import.meta.url).href)
const shieldIcon = loadImage(new URL("../../game/data/Assets/UI/Shield.png", import.meta.url).href)
const roundEmptyIcon = loadImage(new URL("../../game/data/Assets/UI/coche.png", import.meta.url).href)
const roundFullIcon = loadImage(new URL("../../game/data/Assets/UI/coche_pleine.png", import.meta.url).href)
const confirmIcon = loadImage(new URL("../../game/data/Assets/UI/confirm.png", import.meta.url).href)
const counterIcon = loadImage(new URL("../../game/data/Assets/UI/counter.png", import.meta.url).href)
const punishIcon = loadImage(new URL("../../game/data/Assets/UI/punish.png", import.meta.url).href)
const stages = loadStages(7)

let currentBackground = null
let popupImg = null
let popupTimer = 0
let popupOwner = null

function loadImage(src) {
    let img = new Image()
    img.src = src
    return img
}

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

const CONFIRM_ZONE_WIDTH = 160
const TOO_LATE_ZONE_WIDTH = 40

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
    character.hitConfirmed = false
    character.canCancel = false
    character.cancelTimer = 0
}

// Refresh screen
function ScreenRefresh(timestamp) {
    if (game.state === "selection") {
        select_screen(Object.keys(frameData.characters))
    } else if (game.state === "game" && game.gamemode === "cpu") {
        cpu_fight(timestamp, true)
    } else if (game.state === "game" && game.gamemode === "training") {
        if (p2.alwaysBlock) {
            p2.isBlocking = true
        }
        cpu_fight(timestamp, false)
        printTraining(p2, "p2", canvas.width - 250, 20, dt)
    } else if (game.state === "game" && game.gamemode === "local") {
        cpu_fight(timestamp, false)
    }
    requestAnimationFrame(ScreenRefresh)
}

// State machine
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

// Debug Fonction
function debugPrint(character, label, startX, startY, dt) {
    ctx.fillStyle = "red"
    ctx.font = "16px monospace"
    let y = startY
    ctx.fillText(dt, startX, y)
    for (let key in character) {
        let value = character[key]
        if (typeof value === "number") {
            value = value.toFixed(1)
        }
        ctx.fillText(`${label}.${key}: ${value}`, startX, y)
        y += 20
    }
}

function printTraining(character, label, startX, startY, dt) {
    let txt = ["alwaysBlock"]
    ctx.fillStyle = "red"
    ctx.font = "16px monospace"
    let y = startY
    ctx.fillText(dt, startX, y)
    y += 20
    for (let key in character) {
        let value = character[key]
        if (typeof value === "number") {
            value = value.toFixed(1)
        }
        if (!check_keys(key, txt)){
            continue
        }
        ctx.fillText(`${label}.${key}: ${value}`, startX, y)
        y += 20
    }
}

function check_keys(key, txt) {
    for (let i = 0; i < txt.length; i++) {
        if (key === txt[i]) {
            return true
        }
    }
    return false
}

let fps = 0
let frameCount = 0
let fpsTimer = 0

function updateFPS(dt) {
    frameCount += 1
    fpsTimer += dt
    if (fpsTimer >= 1) {
        fps = frameCount
        frameCount = 0
        fpsTimer = 0
    }
}

function cpu_fight(timestamp, is_ai) {
    if (!lastFrame) {
        lastFrame = timestamp
    }

    if (roundOver) {
        koPause = true
        koTimer = 2.5
        pendingWinner = roundWinner
        pendingLoser = roundWinner === p1 ? p2 : p1
        roundOver = false
        roundWinner = null
    }

    const deltaTime = (timestamp - lastFrame) / 1000
    dt = deltaTime
    lastFrame = timestamp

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
        if (is_ai) {
            ai_opponent(p1, p2, dt)
        }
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

    p1.fallbackColor = "black"
    p2.fallbackColor = "gray"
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

    updateFPS(dt)

    ctx.fillStyle = "red"
    ctx.font = "20px monospace"
    ctx.fillText(`FPS: ${fps}`, 10, 27)

    // DEBUG CHARACTER DATA
    // debugPrint(p1, "p1", 10, 20, dt)
    // debugPrint(p2, "p2", canvas.width - 250, 20)

    // DEBUG HITBOX
    if (p1.isAttacking) {
        let move = getMoveData(p1.name, p1.state)
        if (move) {
            let phase = getAttackPhase(p1, move)
            if (phase === "active") {
                let hitbox = getHitboxPosition(p1, move)
                ctx.fillStyle = "rgba(255, 0, 0, 0.5)"
                ctx.fillRect(hitbox.x, hitbox.y, hitbox.width, hitbox.height)
            }
        }
    }

    if (p2.isAttacking) {
        let move = getMoveData(p2.name, p2.state)
        if (move) {
            let phase = getAttackPhase(p2, move)
            if (phase === "active") {
                let hitbox = getHitboxPosition(p2, move)
                ctx.fillStyle = "rgba(0, 100, 255, 0.5)"
                ctx.fillRect(hitbox.x, hitbox.y, hitbox.width, hitbox.height)
            }
        }
    }
}

function random_opponent() {
    let chars = Object.keys(frameData.characters)
    let opp = Math.floor(Math.random() * chars.length)
    p2.name = chars[opp]
}

// Main
export
async function main(gamemode, canvasElements) {
    setup_global_variables(canvasElements)
    setup_canvas_listener()
    resizeCanvas()
    game.gamemode = gamemode
    if (game.gamemode === "cpu") {
        p2 = new AI(p2StartX, 720-2*size_y)
        p2.name = ""
    }
    await loadGameData()
    await document.fonts.load("60px KOFont")
    pickRandomStage()
    random_opponent()
    dashData = frameData.dashData
    inCountdown = true
    countdownTimer = 3
    requestAnimationFrame(ScreenRefresh)
}
