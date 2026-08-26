<script setup>
	import AppButton from './AppButton.vue'
	import { UserName } from '../Stores/Username.js'

	defineProps({
	title: { type: String, required: true }
	})
	const emit = defineEmits(['close'])
	const UserNameStore = UserName()
	const name = UserNameStore.getUsername()
</script>

<template>
	<div class="modal-overlay" @click.self="emit('close')">
		<div class="modal-content">
			<div class="modal-header">
				<h1 class="modal-title">{{name}}</h1>
			</div>
			<div class="modal-body">
				<div class=field>
					<AppButton variant="secondary">Change username</AppButton>
					<AppButton variant="secondary">Change email</AppButton>
					<AppButton variant="secondary">Change password</AppButton>
					<AppButton variant="secondary">Delete account</AppButton>
				</div>
				<div class=field>
					<div class="field-header">
						<h2>Friends</h2>
					</div>
					<div class="field-body">

					</div>
					<div class="field-footer">
						<input id="message" type="text" name="message" placeholder="Search for a friend">
					</div>
				</div>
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
		justify-content: right;
		align-items: top;
	}

	.modal-content {
		background-color: #e7e7e7;
		min-width: 10%;
		max-width: 20%;
		width: calc(100vw - 850px);
		text-align: center;
		min-height: 35vh;
		padding: calc(100vh - 850px);
		border-radius: 7px;
		overflow: hidden;
	}

	.modal-header {
		text-align: center;
	}

	.modal-title {
		color: black;
		font-size: 30px;
	}

	.field {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-top: 50px;
		grid-gap: 25px;
	}

	.field-footer {
		margin-top: 280px;
	}

</style>
