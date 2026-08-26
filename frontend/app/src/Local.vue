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

	<h1>Local</h1>

<!-- Menu buttons -->

	<div class="buttons">

	</div>

</template>

<style scoped>

/* LOGO */

	h1 {
		color: #ece9e9;
		text-align: center;
		font-size: 42px;
	}

</style>
