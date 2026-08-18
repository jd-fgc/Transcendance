<!-- JS -->

<script setup>
	defineProps({
		isLoggedIn: { type: Boolean, required: true }
	})
	import { ref } from 'vue'
	import AppButton from './AppButton.vue'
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

<!-- Sign in and sign up buttons -->

	<div class="sign">
		<AppButton v-if="isLoggedIn" variant="secondary" @click="showModalIn = true">sign in</AppButton>
		<AppButton v-if="isLoggedIn" variant="secondary" @click="showModalUp = true">sign up</AppButton>
	</div>

	<div id="modal_in" v-if="showModalIn" style="display: flex;">
		<div class="modal_in-content">
			<div class="header">
				<h1>SIGN IN</h1>
			</div>
			<div class="footer">
				<AppButton class="btn-secondary" @click="showModalIn = false">Close</AppButton>
			</div>
		</div>
	</div>

	<div id="modal_up" v-if="showModalUp" style="display: flex;">
		<div class="modal_up-content">
			<div class="header">
				<h1>SIGN UP</h1>
			</div>
			<div class="footer">
				<AppButton class="btn-secondary" @click="showModalUp = false">Close</AppButton>
			</div>
		</div>
	</div>

<!-- Chat -->

  <div class="chat">
    <AppButton :variant="isLoggedIn ? 'secondary' : 'primary'" @click="showChat = true">Chat</AppButton>
  </div>

  <div id="modal_chat" v-if="showChat" style="display: flex;">
    <div class="modal_chat-content">
      <div class="header">
        <h3>Chat</h3>
      </div>
      <div class="body">
      </div>
      <div class="footer">
        <input id="message" type="text" name="message" placeholder="Send message">
         <div class="close_chat">
          <AppButton class="btn-secondary" @click="showChat = false">Close Chat</AppButton>
        </div>
      </div>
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
	grid-template-columns: repeat(2, 75px);
	grid-gap: 3px;
	position: absolute;
	top: 15px;
	right: 15px;
}

#modal_in {
	position: fixed;
	inset: 0;
	background-color: rgba(0, 0, 0, 0.6);

	display: none;
	justify-content: center;
	align-items: center;
}

.modal_in-content {
	background-color: #e7e7e7;
	min-width: 35vw;
	width: calc(100vw - 750px);
	text-align: center;
	min-height: 35vh;
	padding: calc(100vh - 750px);
	border-radius: 7px;
}

#modal_up {
	position: fixed;
	inset: 0;
	background-color: rgba(0, 0, 0, 0.6);

	display: none;
	justify-content: center;
	align-items: center;
}

.modal_up-content {
	background-color: #e7e7e7;
	min-width: 35vw;
	width: calc(100vw - 750px);
	text-align: center;
	min-height: 35vh;
	padding: calc(100vh - 750px);
	border-radius: 7px;
}

.header {
	background-color: rgb(185, 185, 197);
	border-radius: 15px 15px 15px 15px;
	text-align: center;
}



	.chat {
		position: absolute;
		bottom: 15px;
		right: 15px;
	}

	#modal_chat {
		position: absolute;
		inset: 0;

		display: none;
		pointer-events: none;
		justify-content: right;
	}

	.modal_chat-content {
		pointer-events: auto;
		position: absolute;
		bottom: 0px;
		max-width: 40vw;
		width: calc(100vw - 600px);
		min-width: 40vw;
		height: calc(100vh - 520px);
		min-height: 50vh;
		background-color: #e7e7e7;
		border-radius: 8px 8px 0 0;
		box-shadow: 0px 0px 50px rgba(0, 0, 0, 0.15);
		}

	.header {
		background-color: rgb(185, 185, 197);
		border-radius: 15px 15px 15px 15px;
		text-align: center;
	}

	.footer {
		position: absolute;
		bottom: 15px;
	}

	.close_chat {
		position: fixed;
		bottom: 15px;
		right: 15px;
	}
</style>
