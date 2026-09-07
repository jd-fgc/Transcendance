<script setup>
	import { ref } from 'vue'
	import AppButton from './AppButton.vue'
	import { useTokenStore } from '../Stores/token.js'
	import Validation from './Validation.vue'
	import Change from './Change.vue'
	import { userAction } from '../Stores/UserAction.js'
	import { useI18n } from 'vue-i18n'

	const { t, locale } = useI18n({useScope: 'global'})

	const emit = defineEmits(['close'])
	const TokenStore = useTokenStore()
	const errorMsg = ref('')
	const showValidation = ref(false)
	const showChange = ref(false)
	const UserActionStore = userAction()

	function openChangeModal(actionType) {
        UserActionStore.setAction(actionType)
        showChange.value = true
    }
</script>

<template>
	<Teleport to="body">
		<div class="modal-overlay" @click.self="emit('close')">
			<div class="modal-content">
				<div class="modal-body">
					<div class="field">
						<AppButton variant="secondary" @click="openChangeModal('change_mail')">{{t('parameters.changemail')}}</AppButton>
						<AppButton variant="secondary" @click="openChangeModal('change_username')">{{t('parameters.changeusername')}}</AppButton>
						<AppButton variant="secondary" @click="openChangeModal('change_password')">{{t('parameters.changepassword')}}</AppButton>
						<Change title="Change" v-if="showChange" @close="showChange = false"></Change>
						<AppButton variant="secondary" @click="showValidation = true">{{t('parameters.delete')}}</AppButton>
						<Validation title="Validation" v-if="showValidation" @close="showValidation = false"></Validation>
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
		min-width: 10%;
		max-width: 20%;
		min-height: 10vh;
		padding: 50px;
		border-radius: 7px;
		overflow: hidden;
	}

	.field {
		align-items: center;
		justify-content: center;
		display: grid;
		gap: 15px;
	}
</style>
