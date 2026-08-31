<!-- JS -->

<script setup>
	defineProps({
		isLoggedIn: { type: Boolean, required: true }
	})
	import { ref } from 'vue'
	import AppButton from './Components/AppButton.vue'
	import { userPlace } from './Stores/UserPlace.js'
	const CurrentPlace = userPlace()
</script>

<!-- HTML -->

<template>

<!-- LOGO -->

	<h1>Multiplayer</h1>

<!-- Menu buttons -->

	<div class="buttons">
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Multiplayer', 'GameLocal')">Local</AppButton>
		<AppButton variant="secondary" @click="isLoggedIn && CurrentPlace.setPlace('Multiplayer', 'GameOnline')">Online</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Multiplayer', 'MainMenu')">Menu</AppButton>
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
