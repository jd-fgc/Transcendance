<!-- JS -->

<script setup>
	defineProps({
		isLoggedIn: { type: Boolean, required: true }
	})
	import { ref } from 'vue'
	import AppButton from './Components/AppButton.vue'
	import SignIn from './Components/SignIn.vue'
	import Chat from './Components/Chat.vue'
	import User from './Components/User.vue'
	import { useTokenStore } from './Stores/token.js'
	import { userPlace } from './Stores/UserPlace.js'
	import { UserName } from './Stores/Username.js'
	import { userAvatar } from './Stores/avatar.js'

	const showChat = ref(false)
	const showModalIn = ref(false)
	const showUser = ref(false)
	const TokenStore = useTokenStore()
	const CurrentPlace = userPlace()
	const UserNameStore = UserName()
	const username = UserNameStore.getUsername()
	const avatarStore = userAvatar()

</script>

<!-- HTML -->

<template>

<!-- LOGO -->

	<h1>料理</h1>

<!-- Menu buttons -->

	<div class="buttons">
		<AppButton :variant="isLoggedIn ? 'secondary' : 'primary'" @click="isLoggedIn && CurrentPlace.setPlace('Arcade')">Arcade mode</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Multiplayer')">Multiplayer</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Training')">Training</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Options')">Settings</AppButton>
		<AppButton v-if="isLoggedIn" variant="secondary" @click="TokenStore.logout()">Logout</AppButton>
		<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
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
			<button id="avatar-btn" @click="showUser = true" aria-label="User Profil">
				<img :src="avatarStore.avatar">
			</button>
			<User v-if="showUser" @close="showUser = false"></User>
		</div>
		<div v-else>
			<AppButton variant="secondary" @click="showModalIn = true">sign in</AppButton>
			<SignIn title="SIGN IN" v-if="showModalIn" @close="showModalIn = false"></SignIn>
		</div>
	</div>

</template>

<style scoped>

/* LOGO */

	h1 {
		color: #ece9e9;
		text-align: center;
		font-size: 60px;
	}

/* Menu buttons */

	.buttons {
		display: grid;
		grid-template-columns: repeat(1, 115px);
		grid-gap: 20px;
		grid-auto-rows: minmax(75px, auto);
		place-content: center;
		min-height: 72vh;
	}

/* <!-- Sign in and sign up buttons --> */

	#avatar-btn {
		background: transparent;
		border: none;
		padding: 0;
		cursor: pointer;
		outline: none;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		overflow: hidden;
		transition: transform 0.2s ease;
	}

	#avatar-btn:hover {
		transform: scale(1.08);
	}

	#avatar-btn img {
		width: 50px;
		height: 50px;
		object-fit: cover;
		display: block;
	}

	.sign {
		position: absolute;
		top: 15px;
		right: 15px;
		display: flex;
		align-items: center;
		gap: 10px;
	}

/* <!-- CHAT --> */

	.chat {
		position: absolute;
		bottom: 15px;
		right: 15px;
	}

</style>
