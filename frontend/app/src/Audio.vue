<!-- JS -->

<script setup>
	import { ref } from 'vue'
	import AppButton from './Components/AppButton.vue'
	import { userPlace } from './Stores/UserPlace.js'
	const CurrentPlace = userPlace()
</script>

<!-- HTML -->

<template>

<!-- LOGO -->

	<h1>AUDIO MANAGER</h1>

	<div class="body">
		<form class="field">
			<label>SFX :</label>
			<input type="range" value="20" min="0" max="100"/>
			<label>Music :</label>
			<input type="range" value="20" min="0" max="100"/>
			<label>General :</label>
			<input type="range" value="20" min="0" max="100"/>
		</form>
		<form class="field">
			<div class="buttons">
				<AppButton type="button" variant="secondary">Test sound</AppButton>
				<br>
				<AppButton variant="secondary" @click="CurrentPlace.setPlace('Settings')">Settings</AppButton>
			</div>
		</form>
	</div>

<!-- Menu buttons -->

</template>

<style scoped>

/* LOGO */

	h1 {
		color: #ece9e9;
		text-align: center;
		font-size: 42px;
	}

	.body {
		text-align: center;
	}

	.field {
		width: 100%;
		margin-top: 200px;
		margin-top: 200px;
	}

	.field label {
		display: block;
		font-size: 30px;
		margin-bottom: 5px;
		color: #ece9e9;
	}

	.field input {
		width: 50%;
		height: 40px;
	}

	.buttons button {
		place-content: center;
		height: 50px;
		width: 100px;
		text-transform: uppercase;
		cursor: pointer;
		margin-top: 5px;
	}

</style>
