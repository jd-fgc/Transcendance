<!-- JS -->

<script setup>
	import { ref } from 'vue'
	import AppButton from './AppButton.vue'
	import { userPlace } from '../Stores/UserPlace.js'
	import Settings from '../Settings.vue'
	const CurrentPlace = userPlace()
	const emit = defineEmits(['close'])
	const showSettings = ref(false)
</script>

<!-- HTML -->

<template>
	<div class="modal-overlay">
		<div class="modal-content">
			<Settings v-if="showSettings" @close="showSettings = false" />
			<template v-else>
			<div class="modal-header">
				<h1 class="modal-title">PAUSE</h1>
			</div>
			<div class="modal-body">
				<form class="field-pause">
					<div class="buttons">
						<AppButton variant="secondary" @click="emit('close')">Resume</AppButton>
						<AppButton variant="secondary" @click="showSettings=true">Settings</AppButton>
						<AppButton variant="secondary" @click="CurrentPlace.setPlace('Pause', 'MainMenu')">Menu</AppButton>
					</div>
				</form>
			</div>
			</template>
		</div>
	</div>

</template>

<style scoped>

	.modal-overlay {
		position: fixed;
		inset: 0;
		background-color: rgba(0, 0, 0, 0.6);
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.modal-content {
		background-color: rgba(0, 0, 0, 0.6);
		width: 100vw;
		text-align: center;
		height: 100vh;
		border-radius: 7px;
		overflow: hidden;
	}
	.modal-header {
		text-align: center;
	}
	.modal-title {
		color: #ece9e9;
		text-align: center;
		font-size: 42px;
	}

	.modal-body {
		padding: 50px;
	}

	.buttons {
		display: grid;
		grid-template-columns: repeat(1, 115px);
		grid-gap: 20px;
		grid-auto-rows: minmax(75px, auto);
		place-content: center;
		min-height: 83vh;
	}

</style>
