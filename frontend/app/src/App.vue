<script>
import Game from './Game.vue'
import MainMenu from './MainMenu.vue'
import Multiplayer from './Multiplayer.vue'
import Arcade from './Arcade.vue'
import Training from './Training.vue'
import { useTokenStore } from './Stores/token.js'
import { userPlace } from './Stores/UserPlace.js'

export default {
	components: { MainMenu, Game, Multiplayer, Arcade, Training },
	data() {
		return {
			TokenStore: useTokenStore(),
			userPlaceStore: userPlace(),
		}
	},
	computed: {
		isLoggedIn() {
			return !!this.TokenStore.token
		},
		currentPlace() {
			return this.userPlaceStore.place
		}
	},
	methods: {

	}
}
</script>

<template>
  <div>
	<!-- <Settings v-if="currentPlace === 'Settings'"/> -->
	<Multiplayer v-if="currentPlace === 'Multiplayer'" :isLoggedIn="isLoggedIn"/>
	<MainMenu v-else-if="currentPlace === 'MainMenu'" :isLoggedIn="isLoggedIn"/>
	<Arcade v-else-if="currentPlace === 'Arcade'" :isLoggedIn="isLoggedIn"/>
	<Training v-else-if="currentPlace === 'Training'" :isLoggedIn="isLoggedIn"/>
	<!-- <Audio v-else-if="currentPlace === 'Audio'" :isLoggedIn="isLoggedIn"/>
	<Credits v-else-if="currentPlace === 'Credits'" :isLoggedIn="isLoggedIn"/> -->
	<Game v-else-if="currentPlace === 'GameTraining'" :isLoggedIn="isLoggedIn"/>
	<Game v-else-if="currentPlace === 'GameLocal'" :isLoggedIn="isLoggedIn"/>
	<Game v-else-if="currentPlace === 'GameArcade'" :isLoggedIn="isLoggedIn"/>
	<!-- <Game v-else-if="currentPlace === 'GameOnline'" :isLoggedIn="isLoggedIn"/> -->
  </div>
</template>
