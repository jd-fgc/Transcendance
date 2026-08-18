<script setup>
	import AppButton from './AppButton.vue'
	defineProps({
	title: { type: String, required: true }
	})
	const emit = defineEmits(['close'])
</script>

<template>
	<div class="modal-overlay" @click.self="emit('close')">
		<div class="modal-content">
		<div class="header">
			<h1>{{ title }}</h1>
		</div>
		<div class="body">
			<slot />
		</div>
		<div class="footer">
			<AppButton variant="secondary" @click="emit('close')">Close</AppButton>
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
		width: calc(100vw - 750px);
		text-align: center;
		min-height: 35vh;
		padding: calc(100vh - 750px);
		border-radius: 7px;
	}

	.header {
		background-color: rgb(185, 185, 197);
		border-radius: 15px;
		text-align: center;
	}

	.footer {
		position: absolute;
		bottom: 130px;
	}

</style>
