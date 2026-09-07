<!-- JS -->

<script setup>
	defineProps({
		isLoggedIn: { type: Boolean, required: true }
	})
	import { ref, onMounted } from 'vue'
	import AppButton from './Components/AppButton.vue'
	import SignIn from './Components/SignIn.vue'
	import Chat from './Components/Chat.vue'
	import User from './Components/User.vue'
	import { useTokenStore } from './Stores/token.js'
	import { userPlace } from './Stores/UserPlace.js'
	import { userAvatar } from './Stores/avatar.js'
	import Settings from './Settings.vue'
	import { useI18n } from 'vue-i18n'

	const { t, locale, availableLocales } = useI18n({useScope: 'global'})
	const showChat = ref(false)
	const showModalIn = ref(false)
	const showUser = ref(false)
	const TokenStore = useTokenStore()
	const CurrentPlace = userPlace()
	const avatarStore = userAvatar()
	const showSettings = ref(false)

	onMounted(() => {
		avatarStore.getAvatar()
	})

	function openTerms() {
		window.open('/terms.html', '_blank', 'noopener,noreferrer')
	}

	function openPolicy() {
		window.open('/policy.html', '_blank', 'noopener,noreferrer')
	}

</script>

<!-- HTML -->

<template>

<!-- LOGO -->
	<h1>料理</h1>

<!-- Menu buttons -->
	<Settings v-if="showSettings" @close="showSettings = false" />
	<div class="buttons">
		<AppButton :variant="isLoggedIn ? 'secondary' : 'primary'" @click="isLoggedIn && CurrentPlace.setPlace('Arcade')">{{t('main.arcade')}}</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Multiplayer')">{{t('main.multiplayer')}}</AppButton>
		<AppButton variant="secondary" @click="CurrentPlace.setPlace('Training')">{{ t('main.training') }}</AppButton>
		<AppButton variant="secondary" @click="showSettings=true">{{ t('main.settings') }}</AppButton>
		<AppButton v-if="isLoggedIn" variant="secondary" @click="TokenStore.logout()">{{ t('main.logout') }}</AppButton>
	</div>

<!-- Policy and terms of service -->
	<div class="terms">
		<AppButton variant="secondary" @click="openTerms()">{{ t('main.terms') }}</AppButton>
	</div>
	<div class="policy">
		<AppButton variant="secondary" @click="openPolicy()">{{ t('main.policy') }}</AppButton>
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
			<AppButton variant="secondary" @click="showModalIn = true">{{ t('main.signin') }}</AppButton>
			<SignIn v-if="showModalIn" @close="showModalIn = false"></SignIn>
		</div>
	</div>

	<div class="translate">
		<select v-model="locale">
			<option v-for="locale in availableLocales" :key="`locale-${locale}`" :value="locale">
				{{ locale }}
			</option>
		</select>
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

/* Sign in and sign up buttons */
	#avatar-btn {
		background: transparent;
		border-color: white;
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
		position: fixed;
		top: 15px;
		right: 15px;
		display: flex;
		align-items: center;
		gap: 10px;
	}

/* Policy and terms of service */
	.policy {
		position: fixed;
		bottom: 15px;
		right: 15px;
	}

	.terms {
		position: fixed;
		bottom: 15px;
		left: 15px;
	}

	.translate {
		position: fixed;
		top: 15px;
		left: 15px;
	}

</style>
