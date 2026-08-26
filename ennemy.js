import {ctx, canvas, size_x, size_y, getMoveData, getAttackPhase, startDash,
    getHitboxPosition, checkCollision
} from "/game_local.js"

export
class AI {
    constructor(x, y) {
        this.x = x
        this.y = y
        this.verticalOffset = 0
        this.left = false
        this.right = false
        this.facing = "right"
        this.state = "idle"
        this.lastState = ""
        this.isAttacking = false
        this.attackTimer = 0
        this.hitConfirmed = false
        this.isDashing = false
        this.dashTimer = 0
        this.dashType = null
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
        this.decisionTimer = 0
        this.alwaysBlock = false
    }
}


export
function ai_opponent(real_player, ai_player, dt) {
    if (ai_player.decisionTimer > 0) {
        ai_player.decisionTimer -= dt
        return
    }
    const situation = analyzeSituation(ai_player, real_player)

    decide_situation(ai_player, real_player, situation)
    if (situation.opponentAttacking){
        ai_player.decisionTimer = 0.05
    } else {
        ai_player.decisionTimer = 0.1
    }
}

function analyzeSituation(ai, opponent) {
    var range = Math.abs(
        (ai.x + size_x / 2) -
        (opponent.x + size_x / 2)
    )

    return {
        distance: range,
        opponentAttacking: opponent.isAttacking,
        aiAttacking: ai.isAttacking,
        aiDashing: ai.isDashing,
        attackRange: range <= 160
    }
}

function decide_situation(ai, opponent, situation) {
    if (ai.isAttacking && ai.canCancel) {
        confirmAttack(ai, opponent)
        return
    }

    if (situation.aiAttacking || situation.aiDashing) {
        return
    }

    if (situation.opponentAttacking) {
        react(ai, opponent, situation)
        return
    }

    if (!situation.attackRange) {
        approach(ai, opponent)
        return
    }

    if (situation.attackRange && situation.distance <= 100) {
        retreat(ai, opponent)
        return
    }

    if (situation.attackRange) {
        fight(ai, opponent, situation.distance)
    }
}

function fight(ai_player, real_player, range) {
    var action = Math.random()

    if (action < 0.6) {
        attack(ai_player, real_player, range)
    } else if (action < 0.8) {
        block(ai_player)
    } else {
        approach(ai_player, real_player)
    }
}


function block(ai_player) {
    if (ai_player.facing === "left") {
        ai_player.left = false
        ai_player.right = true
    } else {
        ai_player.right = false
        ai_player.left = true 
    }
}

function attack(ai_player, real_player, range) {
    if (ai_player.isAttacking || ai_player.isDashing) {
        return
    }
    if (range > 160) {
        return
    }
    ai_player.isAttacking = true
    ai_player.attackTimer = 0
    ai_player.hitConfirmed = false
    ai_player.canCancel = false
    var hit = Math.random()
    if (hit < 0.5) {
        ai_player.state = "normalNeutral"
        ai_player.left = false
        ai_player.right = false
    } else {
        if (ai_player.left || ai_player.right) {
            ai_player.left = false
            ai_player.right = false
            ai_player.state = "normalDirectional"
        } else {
            ai_player.state = "normalNeutral"
        }
    }
}

function approach(ai, opponent) {
    if (ai.x < opponent.x) {
        ai.right = true
        ai.left = false
    } else {
        ai.left = true
        ai.right = false
    }
}

function retreat(ai, opponent) {
    if (ai.x < opponent.x) {
        startDash(ai, "left")
    } else {
        startDash(ai, "right")
    }

}

function react(ai, opponent, situation) {
    const move = getMoveData(opponent.name, opponent.state)
    if (!move) {
        return
    }
    const phase = getAttackPhase(opponent, move)

    const threat = isAttackThreatening(ai, opponent)

    if (phase === "startup" || phase === "active" || threat) {
        block(ai)
        return
    }
    if (phase === "recovery") {
        if (situation.distance <= 160) {
            attack(ai, opponent, situation.distance)
        } else {
            approach(ai, opponent)
        }
    }
}

function isAttackThreatening(ai, opponent) {
    const move = getMoveData(opponent.name, opponent.state)
    if (!move) {
        return false
    }
    const hitbox = getHitboxPosition(opponent, move)
    const aiBox = {
        x: ai.x,
        y: ai.y,
        width: size_x,
        height: size_y
    }
    return checkCollision(hitbox, aiBox)
}

function confirmAttack(ai, opponent) {
    // On peut confirmer uniquement pendant la fenêtre
    if (!ai.canCancel) {
        return
    }

    // Ici on décide si l'IA veut confirmer
    const confirm = Math.random()

    if (confirm < 0.8) {
        ai.state = "specialNeutral"
        ai.attackTimer = 0
        ai.hitConfirmed = false
        ai.canCancel = false
        ai.cancelTimer = 0
        ai.isAttacking = true
    }
}
