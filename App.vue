<script>
import MainMenuIn from './MainMenuIn.vue'
import Game from './Game.vue'
import PauseMenu from './PauseMenu.vue'
import MainMenuOut from './MainMenuOut.vue'

export default {
	components: { MainMenuIn, MainMenuOut, Game, PauseMenu },
	data() {
		return {
			actual_screen: 'main_menu_out',
			on_pause: false,
			backend_datas: {}
		}
	},
	methods: {

	}
}
</script>

<template>
  <div>
    <MainMenuOut />
  </div>
</template>
