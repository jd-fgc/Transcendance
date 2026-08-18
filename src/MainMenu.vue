<!-- JS -->

<script setup>
	defineProps({
		isLoggedIn: { type: Boolean, required: true }
	})
	import { ref } from 'vue'
	import AppButton from './AppButton.vue'
	import Modal from './Modal.vue'
	import Chat from './Chat.vue'
	const showModal = ref(false)
	const showChat = ref(false)
	const showModalIn = ref(false)
	const showModalUp = ref(false)
</script>

<!-- HTML -->

<template>

<!-- LOGO -->

	<h1>LOGO</h1>

<!-- Menu buttons -->

	<div class="buttons">
		<AppButton :variant="isLoggedIn ? 'secondary' : 'primary'">Arcade mode</AppButton>
		<AppButton :variant="isLoggedIn ? 'secondary' : 'primary'">Multiplayer</AppButton>
		<AppButton variant="secondary">Training</AppButton>
		<AppButton variant="secondary">Options</AppButton>
	</div>

<!-- Chat -->

  <div class="chat">
    <AppButton :variant="isLoggedIn ? 'secondary' : 'primary'" @click="showChat = true">Chat</AppButton>
  </div>
  <div v-if="isLoggedIn">
	<Chat title="Chat" v-if="showChat" @close="showChat = false"></Chat>
  </div>

<!-- Sign in and sign up buttons -->

	<div class="sign">
		<div v-if="isLoggedIn">
			<AppButton variant="secondary">user pseudo</AppButton>
		</div>
		<div v-else>
			<AppButton variant="secondary" @click="showModalIn = true">sign in</AppButton>
			<AppButton variant="secondary" @click="showModalUp = true">sign up</AppButton>
			<Modal title="SIGN IN" v-if="showModalIn" @close="showModalIn = false"></Modal>
			<Modal title="SIGN UP" v-if="showModalUp" @close="showModalUp = false"></Modal>
		</div>
	</div>

</template>

<style scoped>

/* LOGO */

	h1 {
		color: #000000;
		text-align: center;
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

/* <!-- Sign in and sign up buttons --> */

	.sign {
		display: grid;
		grid-template-columns: repeat(0, 75px);
		grid-gap: 5px;
		position: absolute;
		top: 15px;
		right: 15px;
	}

/* <!-- CHAT --> */

	.chat {
		position: absolute;
		bottom: 15px;
		right: 15px;
	}

</style>
