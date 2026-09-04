<script setup>
	import { ref } from 'vue'
	import AppButton from './AppButton.vue'
	import { useTokenStore } from '../Stores/token.js'
	import { userPlace } from '../Stores/UserPlace.js'
	import { useI18n } from 'vue-i18n'

	const { t, locale } = useI18n({useScope: 'global'})

	defineProps({
		title: { type: String, required: true }
		})
	const emit = defineEmits(['close'])
	const TokenStore = useTokenStore()
	const errorMsg = ref('')
	const CurrentPlace = userPlace()

	async function handleAction() {
		errorMsg.value = ''
		try {
			await TokenStore.deleteAccount()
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
				<p>{{t('validation.sure')}}</p>
				<div class="modal-body">
					<div class="field">
						<AppButton variant="secondary" @click="handleAction()">{{t('validation.yes')}}</AppButton>
						<AppButton variant="secondary" @click="emit('close')">{{t('validation.no')}}</AppButton>
					</div>
					<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
				</div>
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

	.modal-content p {
		font-size: 15px;
	}

	.field {
		display: grid;
		gap: 15px;
	}

</style>
