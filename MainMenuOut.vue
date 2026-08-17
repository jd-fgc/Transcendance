<!-- JS -->

<script setup>
	import { ref } from 'vue'
	const message = ref('LOGO')
	const showModalIn = ref(false)
	const showModalUp = ref(false)
	const showChat = ref(false)
</script>

<!-- HTML -->

<template>

  <!-- Sign in and sign up buttons -->

	<div class="sign">
		<button @click="showModalIn = true">sign in</button>
		<button @click="showModalUp = true">sign up</button>
	</div>

	<div id="modal_in" v-if="showModalIn" style="display: flex;">
		<div class="modal_in-content">
			<div class="header">
			<h1>SIGN IN</h1>
			</div>
			<div class="footer">
			<button @click="showModalIn = false">Close</button>
			</div>
		</div>
	</div>

	<div id="modal_up" v-if="showModalUp" style="display: flex;">
		<div class="modal_up-content">
			<div class="header">
			<h1>SIGN UP</h1>
			</div>
			<div class="footer">
			<button @click="showModalUp = false">Close</button>
			</div>
		</div>
	</div>

<!-- LOGO -->

	<h1>{{ message }}</h1>

<!-- Menu buttons -->

	<div class="buttons">
		<button class="btn-primary">Arcade mode</button>
		<button class="btn-primary">Multiplayer</button>
		<button class="btn-secondary">Training</button>
		<button class="btn-secondary">Options</button>
	</div>

<!-- Chat -->

	<div class="chat">
		<button @click="showChat = true">Chat</button>
	</div>

	</template>

<!-- CSS -->

<style scoped>

/* <!-- Sign in and sign up buttons --> */

.sign {
	display: grid;
	grid-template-columns: repeat(2, 75px);
	grid-gap: 3px;
	position: absolute;
	top: 15px;
	right: 15px;
}

.sign button {
	background-color: #f1f0f7;
	font-size: 0.9rem;
	font-weight: bold;
	border-radius: 8px;
}

.sign button:hover {
	background-color: #cecefc;
	transform: translateY(-2px);
}

.sign button:active {
	transform: translateY(0);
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

.footer {

}

/* <!-- Menu buttons --> */

.buttons {
	display: grid;
	grid-template-columns: repeat(1, 115px);
	grid-gap: 20px;
	grid-auto-rows: minmax(75px, auto);
	place-content: center;
	min-height: 83vh;
}

.buttons .btn-primary {
	background-color: #c5c3ca;
	font-size: 1.0rem;
	font-weight: bold;
	border-radius: 8px;
}

.buttons .btn-secondary {
	background-color: #f1f0f7;
	font-size: 1.0rem;
	font-weight: bold;
	border-radius: 8px;
}

.buttons .btn-secondary:hover {
	background-color: #cecefc;
	transform: translateY(-2px);
}

.buttons .btn-secondary:active {
	transform: translateY(0);
}

/* LOGO */

h1 {
	color: #000000;
	text-align: center;
}

/* CHAT */

.chat button {
	position: absolute;
	bottom: 15px;
	right: 15px;
	background-color: #c5c3ca;
	font-size: 1.0rem;
	font-weight: bold;
	border-radius: 8px;
}

</style>
