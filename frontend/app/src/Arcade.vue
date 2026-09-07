<!-- JS -->

<script setup>
	import { ref } from 'vue'
	import AppButton from './Components/AppButton.vue'
	import { userPlace } from './Stores/UserPlace.js'
	import { useI18n } from 'vue-i18n'

	const { t, locale, availableLocales } = useI18n({useScope: 'global'})
	const CurrentPlace = userPlace()
	function reload() {
		window.location.reload()
	}
</script>

<!-- HTML -->

<template>

<!-- LOGO -->

	<h1>{{t('play.arcade')}}</h1>

<!-- Menu buttons -->

	<div class="buttons">
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('GameArcade')">{{t('play.play')}}</AppButton>
		<AppButton variant="secondary" @click="reload()">Menu</AppButton>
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
