<template>
  <div class="body">
    <div id="crt-container">
    <canvas id="game" ref="canvasRef" width="1280" height="720"></canvas>
    <div id="crt-overlay"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { main } from "../../game/game_local.js";
import { mainOnline } from "../../game/game_online.js";
import { userPlace } from './Stores/UserPlace.js'

const store = userPlace()
const currentPlace = store.place
const canvasRef = ref(null)
let gametype = 'local'

if (currentPlace === 'GameTraining') {
    gametype = 'training'
  } else if (currentPlace === 'GameArcade') {
      gametype = 'cpu'
    } else if (currentPlace === 'GameOnline') {
        gametype = 'online'
      } else {
          gametype = 'local'
        }

onMounted(async () => {
  if (gametype === "online") {
    mainOnline(gametype, canvasRef.value)
  } else {
    main(gametype, canvasRef.value)
  }
  
})
</script>

<style scoped>
    @import "../../game/style/style.css";

    @font-face {
        font-family: "KOFont";
        src: url("../../game/data/Assets/UI/upheavtt.ttf") format("truetype");
    }
</style>
