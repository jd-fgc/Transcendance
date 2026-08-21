<script>
import Game from './Game.vue'
import PauseMenu from './PauseMenu.vue'
import MainMenu from './MainMenu.vue'
import User from './Components/User.vue'
import Options from './Options.vue'
import Audio from './Audio.vue'
import Multiplayer from './Multiplayer.vue'
import Arcade from './Arcade.vue'
import { useTokenStore } from './Stores/token.js'

export default {
	components: { MainMenu, Game, PauseMenu, Options, Audio, Multiplayer, Arcade },
	data() {
		return {
			actual_screen: 'mainmenu',
			on_pause: false,
			backend_datas: {},
			TokenStore: useTokenStore()
		}
	},
	computed: {
		isLoggedIn() {
			return !!this.TokenStore.token
		}
	},
	methods: {

	}
}
</script>

<template>
  <div>
    <MainMenu :isLoggedIn="isLoggedIn" />
	<!-- <PauseMenu/> -->
	<!-- <Multiplayer :isLoggedIn="isLoggedIn"/> -->
	<!-- <Options/> -->
	<!-- <Audio/> -->
	<!-- <Arcade/> -->
  </div>
</template>
