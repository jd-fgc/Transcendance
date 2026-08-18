<script>
import Game from './Game.vue'
import PauseMenu from './PauseMenu.vue'
import AppButton from './AppButton.vue'
import MainMenu from './MainMenu.vue'
import Modal from './Modal.vue'
import Chat from './Chat.vue'

export default {
	components: { MainMenu, Game, PauseMenu },
	data() {
		return {
			actual_screen: 'mainmenu',
			on_pause: false,
			backend_datas: {},
			isLoggedIn: false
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
