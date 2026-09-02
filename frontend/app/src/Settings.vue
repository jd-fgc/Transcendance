<!-- JS -->

<script setup>
	import { ref } from 'vue'
	import AppButton from './Components/AppButton.vue'
	import App from './App.vue';
	import { userPlace } from './Stores/UserPlace.js'

	const CurrentPlace = userPlace()
	const toggleFullscreen = () => {
		if (!document.fullscreenElement) {
			document.documentElement.requestFullscreen().catch(err => {console.error(`Activation Error : ${err.message}`);
			});
		} else {
			document.exitFullscreen();
		}
	}

	const emit = defineEmits(['close'])

	const currentTab = ref('main')
</script>

<!-- HTML -->

<template>
<div class="modal-overlay">
<div class="modal-content">
	<div v-if="currentTab === 'main'">
		<h1 class="main-title">SETTINGS</h1>
		<div class="main-buttons">
			<AppButton variant="secondary" @click="currentTab='audio'">Audio</AppButton>
			<AppButton variant="secondary" @click="toggleFullscreen">Fullscreen</AppButton>
			<AppButton variant="secondary">Keybinding</AppButton>
			<AppButton variant="secondary" @click="currentTab='credits'">Credits</AppButton>
			<AppButton variant="secondary" @click="emit('close')">Back</AppButton>
		</div>
	</div>
	<div v-else-if="currentTab === 'audio'">
		<h1 class="audio-title">AUDIO MANAGER</h1>
		<div class="audio-body">
			<form class="audio-field">
				<label>SFX :</label>
				<input type="range" value="20" min="0" max="100"/>
				<label>Music :</label>
				<input type="range" value="20" min="0" max="100"/>
				<label>General :</label>
				<input type="range" value="20" min="0" max="100"/>
			</form>
			<form class="audio-field">
				<div class="audio-buttons">
					<AppButton type="button" variant="secondary">Test sound</AppButton>
					<br>
					<AppButton variant="secondary" @click="emit('close')">Settings</AppButton>
				</div>
			</form>
		</div>
	</div>
	<div v-else-if="currentTab === 'credits'">
		<div class="credits-body">
			<div class="credits-window">
				<div class="credits-container">
				<h1 class="game-title">料理</h1>

				<h2 class="section-title">Direction</h2>
					<div class="credit-row">
						<div class="role">Creation Director</div>
						<div class="name">Jogamber</div>
					</div>

				<h2 class="section-title">Developpement</h2>
					<div class="credit-row">
						<div class="role">Game</div>
						<div class="name">Jogamber & Nisalmon</div>
					</div>
					<div class="credit-row">
						<div class="role">Frontend</div>
						<div class="name">Anacharp</div>
					</div>
					<div class="credit-row">
						<div class="role">Backend</div>
						<div class="name">Erifflar</div>
					</div>

				<h2 class="section-title">Design</h2>
					<div class="credit-row">
						<div class="role">Game Design</div>
						<div class="name">Jogamber</div>
					</div>
					<div class="credit-row">
						<div class="role">Web Design</div>
						<div class="name">Anacharp</div>
					</div>

				<h2 class="section-title">Audio & Music</h2>
					<div class="credit-row">
						<div class="role">Compositeur</div>
						<div class="name">Jogamber</div>
					</div>

				<h2 class="section-title">Thanks</h2>
					<p class="thanks">Thanks to our beta-testers and to our community.</p>
					<p class="thanks">Made in 2026.</p>

					<form class="credits-field">
						<div class="credits-buttons">
							<AppButton variant="secondary" @click="emit('close')">Settings</AppButton>
						</div>
				</form>
				</div>
			</div>
		</div>
	</div>
</div>
</div>

</template>

<style scoped>

	.modal-overlay {
		position: absolute;
		inset: 0;
		background-color: black;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.modal-content {
		background-color: black;
		width: 100vw;
		text-align: center;
		height: 100vh;
		border-radius: 7px;
		overflow: auto;
	}

/* MAIN */

	.main-title {
		color: #ece9e9;
		text-align: center;
		font-size: 42px;
	}

	.main-buttons {
		display: grid;
		grid-template-columns: repeat(1, 115px);
		grid-gap: 20px;
		grid-auto-rows: minmax(75px, auto);
		place-content: center;
		min-height: 83vh;
	}

/* AUDIO */

	.audio-title {
		color: #ece9e9;
		text-align: center;
		font-size: 42px;
	}

	.audio-body {
		text-align: center;
	}

	.audio-field {
		width: 100%;
		margin-top: 200px;
		margin-top: 200px;
	}

	.audio-field label {
		display: block;
		font-size: 30px;
		margin-bottom: 5px;
		color: #ece9e9;
	}

	.audio-field input {
		width: 50%;
		height: 40px;
	}

	.audio-buttons button {
		place-content: center;
		height: 50px;
		width: 100px;
		text-transform: uppercase;
		cursor: pointer;
		margin-top: 5px;
	}

/* CREDITS */

  .credits-body {
      margin: 0;
      padding: 0;
      background-color: #050505;
      color: #e0e0e0;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      overflow: hidden;
      height: 100vh;
      display: flex;
      justify-content: center;
  }
  .credits-window {
      position: relative;
      width: 100%;
      max-width: 800px;
      height: 100%;
      mask-image: linear-gradient(to bottom, transparent, white 20%, white 80%, transparent);
      -webkit-mask-image: linear-gradient(to bottom, transparent, white 20%, white 80%, transparent);
  }
  .credits-container {
      position: absolute;
      width: 100%;
      top: 100%;
      animation: scroll-credits 25s linear infinite;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 40px;
      text-align: center;
  }
  @keyframes scroll-credits {
      0% {
          top: 100%;
          transform: translateY(0%);
      }
      100% {
          top: 0%;
          transform: translateY(-100%);
      }
  }
  .game-title {
      font-size: 5rem;
      letter-spacing: 6px;
      color: #e4e1d6;
      margin-bottom: 20px;
  }
  .section-title {
      font-size: 1.5rem;
      letter-spacing: 3px;
      color: #ffffff;
      margin-bottom: 10px;
      border-bottom: 1px solid #333;
      padding-bottom: 5px;
      width: 60%;
  }
  .credit-row {
      display: flex;
      justify-content: center;
      width: 100%;
      font-size: 1.1rem;
      margin: 5px 0;
  }
  .role {
      width: 45%;
      text-align: right;
      padding-right: 20px;
      color: #888888;
      font-weight: bold;
  }

  .name {
      width: 45%;
      text-align: left;
      padding-left: 20px;
      color: #ffffff;
  }

  .thanks {
      font-style: italic;
      color: #aaaaaa;
      margin-top: 20px;
  }

  .credits-buttons button {
		place-content: center;
		height: 50px;
		width: 100px;
		text-transform: uppercase;
		cursor: pointer;
		margin-top: 5px;
	}


</style>
