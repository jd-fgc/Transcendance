<script setup>
	import { ref } from 'vue'
	import AppButton from './AppButton.vue'
	import { useTokenStore } from '../Stores/token.js'
	import { userPlace } from '../Stores/UserPlace.js'
	import { userAction } from '../Stores/UserAction.js'
	import { useI18n } from 'vue-i18n'

	const { t, locale } = useI18n({useScope: 'global'})

	const emit = defineEmits(['close'])
	const TokenStore = useTokenStore()
	const CurrentPlace = userPlace()
	const UserActionStore = userAction()

	const errorMsg = ref('')
    const email = ref('')
    const username = ref('')
    const password = ref('')
	const confirmpassword = ref('')

	async function handleDeleteAccount() {
		errorMsg.value = ''
		try {
			await TokenStore.deleteAccount()
			emit('close')
			window.location.reload()
		} catch (err) {
			errorMsg.value = err.message
		}
	}

	async function handleSubmit() {
		errorMsg.value = ''
		try {
			if (UserActionStore.action === 'change_mail') {
				await UserActionStore.fetchChangeMail(email.value)
			} else if (UserActionStore.action === 'change_password') {
				await UserActionStore.fetchChangePassword(password.value, confirmpassword.value)
			} else if (UserActionStore.action === 'change_username') {
				await UserActionStore.fetchChangeName(username.value)
			}
			emit('close')
			window.location.reload()
		} catch (err) {
			errorMsg.value = err.message
		}
	}

</script>

<template>
	<Teleport to="body">
		<div class="modal-overlay" @click.self="emit('close')">
			<div class="modal-content">
				<form class="modal-body" @submit.prevent="handleSubmit()">
					<div class="field" v-if="UserActionStore.action === 'change_mail'">
						<label for="email">{{t('change.entermail')}}</label>
						<input id="email" v-model="email" type="text" required>
					</div>
					<div class="field" v-if="UserActionStore.action === 'change_password'">
						<label for="password">{{t('change.enterpassword')}}</label>
						<input id="password" v-model="password" type="password" required>
						<label for="confirmpassword">{{t('signup.conf_password')}}</label>
						<input id="confirmpassword" v-model="confirmpassword" type="password" required>
					</div>
					<div class="field" v-if="UserActionStore.action === 'change_username'">
						<label for="username">{{t('change.enterusername')}}</label>
						<input id="username" v-model="username" type="text" required>
					</div>
					<div class="submit">
						<AppButton type="submit" variant="secondary">{{t('change.submit')}}</AppButton>
					</div>
				</form>
				<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
			</div>
		</div>
	</Teleport>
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
		width: calc(100vw - 850px);
		max-width: 15vw;
		text-align: center;
		padding: calc(100vh - 850px);
		border-radius: 7px;
	}

	.field {
		justify-content: center;
		display: grid;
		gap: 15px;
	}

	.submit {
		margin-top: 20px;
	}

</style>
