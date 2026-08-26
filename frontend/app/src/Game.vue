<template>
    <title>Transcendence</title>

    <div id="crt-container">
    <canvas id="game" ref="canvasRef" width="1280" height="720"></canvas>
    <div id="crt-overlay"></div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { main } from "../../game/game_local.js";

const game = ref(null)

onMounted(() => {
  main("training", game.value)
})

</script>

<style scoped>
    @import "../../game/style/style.css";

    @font-face {
        font-family: "KOFont";
        src: url("../../game/data/Assets/UI/upheavtt.ttf") format("truetype");
    }
</style>
