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
</script>

<!-- HTML -->

<template>

<!-- LOGO -->

	<h1>SETTINGS</h1>

<!-- Menu buttons -->

	<div class="buttons">
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Audio')">Audio</AppButton>
		<AppButton variant="secondary" @click="toggleFullscreen">Fullscreen</AppButton>
		<AppButton variant="secondary">Keybinding</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Credits')">Credits</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('MainMenu')">Menu</AppButton>
	</div>

</template>

<style scoped>

/* LOGO */

	h1 {
		color: #ece9e9;
		text-align: center;
		font-size: 42px;
	}

/* Menu buttons */

	.buttons {
		display: grid;
		grid-template-columns: repeat(1, 115px);
		grid-gap: 20px;
		grid-auto-rows: minmax(75px, auto);
		place-content: center;
		min-height: 83vh;
	}

</style>
