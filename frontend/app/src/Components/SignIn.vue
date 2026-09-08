<script setup>
	import { ref, onMounted} from 'vue'
	import AppButton from './AppButton.vue'
	import { useTokenStore } from '../Stores/token.js'
	import SignUp from './SignUp.vue'
	import { UserName } from '../Stores/Username.js'
	import User from './User.vue'
	import { useI18n } from 'vue-i18n'
	import { apiFetch } from '../api.js'

	const { t, locale } = useI18n({useScope: 'global'})

	const emit = defineEmits(['close'])
	const showModalUp = ref(false)
	const email = ref('')
	const password = ref('')
	const errorMsg = ref('')
	const TokenStore = useTokenStore()
	const UserNameStore = UserName()
	const loginWith42 = () => {
		const clientId = import.meta.env.VITE_FORTYTWO_CLIENT_ID
		const redirectUri = import.meta.env.VITE_FORTYTWO_REDIRECT_URI || window.location.origin + '/'
		if (!clientId) {
			errorMsg.value = '42 client id is missing.'
			return
		}
		const oauthUrl = new URL('https://api.intra.42.fr/oauth/authorize')
		oauthUrl.searchParams.set('client_id', clientId)
		oauthUrl.searchParams.set('redirect_uri', redirectUri)
		oauthUrl.searchParams.set('response_type', 'code')
		window.location.assign(oauthUrl.toString())
	}

	async function fetchLogin() {
		errorMsg.value = ''

		if (!email.value.trim() || !password.value.trim()) {
			errorMsg.value = "Email and password cannot be empty."
			return
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
		if (!emailRegex.test(email.value)) {
			errorMsg.value = "Invalid email format."
			return
		}

		try {
			const data = await apiFetch('/api/auth/login', {
				method: 'POST',
				body: JSON.stringify({
					email: email.value,
					password: password.value
				})
			})

			TokenStore.connect(data)
			emit('close')
			await UserNameStore.getUsername()

		} catch (err) {
			errorMsg.value = err.message
		}
	}
</script>

<template>
	<div class="modal-overlay" @click.self="emit('close')">
		<div class="modal-content">
			<template v-if="!showModalUp">
			<div class="modal-header">
				<h1 class="modal-title">{{t('signin.signin')}}</h1>
			</div>
			<div class="modal-body">
				<form class="login-form" @submit.prevent="fetchLogin">
					<div class="field">
						<label for="email">Email</label>
						<input id="email" v-model="email" type="text" required>
					</div>
					<div class="field">
						<label for="password">{{t('signin.password')}}</label>
						<input id="password" v-model="password" type="password" required>
					</div>
					<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
					<div class="submit">
						<AppButton type="submit" variant="secondary">Submit</AppButton>
					</div>
					<div class="submit-42" style="margin-top: 75px; display: flex; justify-content: center;">
                        <AppButton type="button" variant="secondary" @click="loginWith42">
                            Login with 42
                        </AppButton>
                    </div>
					<div class="signup-link">
						<p>{{t('signin.no_account')}} <AppButton type="button" variant="secondary" @click="showModalUp = true">{{t('signin.signup')}}</AppButton></p>
						<SignUp v-if="showModalUp" @close="showModalUp = false"></SignUp>
					</div>
				</form>
			</div>
			</template>
			<SignUp v-else @close="emit('close')" />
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
		background-color: #e7e7e7;
		min-width: 35vw;
		text-align: center;
		min-height: 35vh;
		border-radius: 7px;
		overflow: hidden;
	}

	.modal-header {
		text-align: center;
	}

	.modal-title {
		color: rgb(1, 1, 1);
		font-size: 35px;
	}

	.modal-body {
		padding: 15px;
	}

	.field {
		width: 100%;
		margin-bottom: 30px;
	}

	.field label {
		display: flex;
		justify-content: center;
		font-size: 22px;
		margin-bottom: 5px;
	}

	.field input {
		display: flex;
		justify-content: center;
		width: 100%;
		height: 40px;
		font-size: 16px;
		border: 1px solid rgb(91, 91, 91);
		border-radius: 10px;
	}

	.field input:focus {
		display: flex;
		justify-content: center;
		outline: none;
	}

	.submit {
		display: flex;
		justify-content: center;
		height: 2px;
		width: 100%;
		margin-bottom: 1px;
	}

	.submit button {
		height: 35px;
		font-size: 18px;
		text-transform: uppercase;
		cursor: pointer;
	}

	.signup-link p {
		margin-top: 60px;
		font-size: 14px;
	}

	.signup-link button {
		font-size: 14px;
		margin-top: 10px;
	}

</style>
