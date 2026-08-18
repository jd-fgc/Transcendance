<script>
import Game from './Game.vue'
import PauseMenu from './PauseMenu.vue'
import AppButton from './Components/AppButton.vue'
import MainMenu from './MainMenu.vue'
import SignIn from './Components/SignIn.vue'
import Chat from './Components/Chat.vue'

export default {
	components: { MainMenu, Game, PauseMenu },
	data() {
		return {
			actual_screen: 'mainmenu',
			on_pause: false,
			backend_datas: {},
			isLoggedIn: true
		}
	},
	methods: {

	}
}
</script>

<template>
  <div>
    <MainMenu :isLoggedIn="isLoggedIn" />
  </div>
</template>
