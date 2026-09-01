<script setup>
	import AppButton from './AppButton.vue'
	import { UserName } from '../Stores/Username.js'
	import Parameters from './Parameters.vue'
	import { ref, onMounted } from 'vue'
	import { userAvatar } from '../Stores/avatar.js'
	import PutImage from './PutImage.vue'
	import FriendManager from './FriendManager.vue'

	defineProps({
	title: { type: String, required: true }
	})
	const emit = defineEmits(['close'])
	const UserNameStore = UserName()
	const name = UserNameStore.getUsername()
	const showParameters = ref(false)
	const avatarStore = userAvatar()
	const showPutImage = ref(false)
	const showFriendManager = ref(false)

	onMounted(() => {
		avatarStore.getAvatar()
	})
</script>

<template>
	<div class="modal-overlay" @click.self="emit('close')">
		<div class="modal-content">
			<div class="modal-header">
				<h1 class="modal-title">{{name}}</h1>
			</div>
			<div class="modal-body">
				<div class=field-buttons>
					<AppButton variant="secondary" aria-label="Parameters" @click="showParameters = true">
						<svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.25rem; height: 1.25rem;">
							<path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.43l-1.003.767c-.292.223-.443.59-.402.956.011.098.017.198.017.299s-.006.2-.017.299c-.04.365.111.732.402.956l1.004.767a1.125 1.125 0 0 1 .26 1.43l-1.297 2.247a1.125 1.125 0 0 1-1.37.491l-1.216-.456c-.356-.133-.751-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.43l1.004-.767c.292-.223.443-.59.403-.956a6.4 6.4 0 0 1-.017-.299c0-.1.006-.2.017-.299.04-.365-.111-.732-.403-.956l-1.004-.767a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
						</svg>
					</AppButton>
					<Parameters title="Parameters" v-if="showParameters" @close="showParameters = false"></Parameters>
					<button id="avatar-btn" @click="showPutImage = true" aria-label="User Avatar">
						<img :src="avatarStore.avatar">
					</button>
					<PutImage title="PutImage" v-if="showPutImage" @close="showPutImage = false"></PutImage>
					<AppButton id="add-friend-btn" variant="secondary" aria-label="Add friend" @click="showFriendManager = true">
						<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"style="width: 1.25rem; height: 1.25rem;">
							<path stroke-linecap="round" stroke-linejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
						</svg>
					</AppButton>
					<FriendManager title="FriendManager" v-if="showFriendManager" @close="showFriendManager = false"></FriendManager>
				</div>
				<div class=field>
					<div class="field-header">
						<h2>Friends</h2>
					</div>
					<div class="field-body">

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
		min-height: 35vh;
		padding: 100px;
		border-radius: 7px;
		overflow: hidden;
	}

	.modal-title {
		display: flex;
		flex-direction: column;
		font-size: 33px;
		align-items: center;
		margin-top: -40px;
	}

	.field-buttons {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: 20px;
	}

	#avatar-btn {
		background: transparent;
		border-color: none;
		padding: 0;
		cursor: pointer;
		outline: none;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		overflow: hidden;
		transition: transform 0.15s ease;
		flex-shrink: 0;
	}

	#avatar-btn:hover {
		transform: scale(1.08);
	}

	#avatar-btn img {
		width: 40px;
		height: 40px;
		object-fit: cover;
		display: block;
	}

	.field {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-top: 20px;
		grid-gap: 25px;
	}

	.field-buttons{
		gap: 15px;
	}
</style>
