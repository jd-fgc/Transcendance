<script setup>
	import { ref } from 'vue'
	import AppButton from './AppButton.vue'
	import { useTokenStore } from '../Stores/token.js'
	import { UserName } from '../Stores/Username.js'
	import { useI18n } from 'vue-i18n'
	import { apiFetch } from '../api.js'

	const { t, locale } = useI18n({useScope: 'global'})

	const email = ref('')
	const password = ref('')
	const confirmpassword = ref('')
	const username = ref('')
	const errorMsg = ref('')
	const TokenStore = useTokenStore()
	const NewUserName = UserName()

	const emit = defineEmits(['close'])

	async function fetchSubmit() {
		errorMsg.value = ''

		const trimmedEmail = email.value.trim()
		const trimmedUsername = username.value.trim()
		const trimmedPassword = password.value.trim()

		if (!trimmedEmail || !trimmedUsername || !trimmedPassword) {
			errorMsg.value = "All fields are required."
			return
		}

		if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
			errorMsg.value = "Invalid email format."
			return
		}

		if (trimmedUsername.length < 1) {
			errorMsg.value = "Username must mor than 1."
			return
		}
		if (trimmedUsername.includes(' ')) {
			errorMsg.value = "Username cannot contain spaces."
			return
		}

		if (password.value !== confirmpassword.value) {
			errorMsg.value = "Passwords do not match."
			return
		}

		try {
			const data = await apiFetch('/api/auth/register', {
				method: 'POST',
				body: JSON.stringify({
					email: trimmedEmail,
					password: password.value, 
					username: trimmedUsername
				})
			})

			TokenStore.connect(data)
			NewUserName.setName(trimmedUsername)
			emit('close')
			
		} catch (err) {
			errorMsg.value = err.message
		}
	}
</script>

<template>
	<div class="modal-overlay" @click.self="emit('close')">
		<div class="modal-content">
			<div class="modal-header">
				<h1 class="modal-title">{{t('signup.signup')}}</h1>
			</div>
			<div class="modal-body">
				<form class="sign-up-form" @submit.prevent="fetchSubmit">
					<div class="field">
						<label for="email">Email</label>
						<input id="email" v-model="email" type="text" required>
					</div>
					<div class="field">
						<label for="password">{{t('signup.password')}}</label>
						<input id="password" v-model="password" type="password" required>
					</div>
					<div class="field">
						<label for="confirmpassword">{{t('signup.conf_password')}}</label>
						<input id="confirmpassword" v-model="confirmpassword" type="password" required>
					</div>
					<div class="field">
						<label for="username">{{t('signup.username')}}</label>
						<input id="username" v-model="username" type="text" required>
					</div>
					<div class="field-policy">
						<input type="checkbox" id="confidentiality" name="confidentiality" required>
						<label for="confidentiality">
							{{t('signup.read')}}
							<a href="#" @click.prevent="openPolicy()">{{t('signup.privacy')}}</a>
						</label>
						<br>
						<input type="checkbox" id="terms" name="terms" required>
						<label for="terms">
							{{t('signup.read')}}
							<a href="#" @click.prevent="openTerms()">{{t('signup.terms')}}</a>
						</label>
					</div>
					<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
					<div class="submit">
						<AppButton type="submit" variant="secondary">{{t('signup.submit')}}</AppButton>
					</div>
				</form>
			</div>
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
		color: black;
		font-size: 35px;
	}

	.modal-body {
		padding: 35px;
	}

	.field {
		width: 100%;
		margin-bottom: 10px;
	}

	.field label {
		display: block;
		font-size: 22px;
		margin-bottom: 5px;
	}

	.field input {
		width: 100%;
		height: 40px;
		font-size: 16px;
		border: 1px solid rgb(91, 91, 91);
		border-radius: 10px;
	}

	.field input:focus {
		outline: none;
	}

	.field-policy {
		margin-bottom: 15px;
	}

	.submit {
		width: 100%;
	}

	.submit button {
		text-transform: uppercase;
		cursor: pointer;
	}

</style>
