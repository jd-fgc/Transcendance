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
	<Multiplayer v-if="currentPlace === 'Multiplayer'" :isLoggedIn="isLoggedIn"/>
	<MainMenu v-else-if="currentPlace === 'MainMenu'" :isLoggedIn="isLoggedIn"/>
	<Arcade v-else-if="currentPlace === 'Arcade'"/>
	<Training v-else-if="currentPlace === 'Training'"/>
	<Game v-else-if="currentPlace === 'GameTraining'"/>
	<Game v-else-if="currentPlace === 'GameLocal'"/>
	<Game v-else-if="currentPlace === 'GameArcade'"/>
	<Game v-else-if="currentPlace === 'GameOnline'"/>
  </div>
</template>
