<script>
import Game from './Game.vue'
import PauseMenu from './PauseMenu.vue'
import MainMenu from './MainMenu.vue'
import Options from './Options.vue'
import Audio from './Audio.vue'
import Multiplayer from './Multiplayer.vue'
import Arcade from './Arcade.vue'
import Training from './Training.vue'
import { useTokenStore } from './Stores/token.js'
import { userPlace } from './Stores/UserPlace.js'
import Online from './Online.vue'
import Local from './Local.vue'

export default {
	components: { MainMenu, Game, PauseMenu, Options, Audio, Multiplayer,
		          Arcade, Training, Online, Local },
	data() {
		return {
			actual_screen: 'mainmenu',
			on_pause: false,
			backend_datas: {},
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
	<Options v-if="currentPlace === 'Options'"/>
	<PauseMenu v-else-if="currentPlace === 'Pause'"/>
	<Multiplayer v-else-if="currentPlace === 'Multiplayer'" :isLoggedIn="isLoggedIn"/>
	<MainMenu v-else-if="currentPlace === 'MainMenu'" :isLoggedIn="isLoggedIn"/>
	<Arcade v-else-if="currentPlace === 'Arcade'" :isLoggedIn="isLoggedIn"/>
	<Training v-else-if="currentPlace === 'Training'" :isLoggedIn="isLoggedIn"/>
	<Audio v-else-if="currentPlace === 'Audio'" :isLoggedIn="isLoggedIn"/>
	<Online v-else-if="currentPlace === 'Online'" :isLoggedIn="isLoggedIn"/>
	<Local v-else-if="currentPlace === 'Local'" :isLoggedIn="isLoggedIn"/>
	<Game v-else-if="currentPlace === 'GameTraining'" :isLoggedIn="isLoggedIn"/>
  </div>
</template>
