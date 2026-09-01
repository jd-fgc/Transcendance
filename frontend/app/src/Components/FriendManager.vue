<script setup>
	import { ref, onMounted, computed, watch } from 'vue';
	import { userFriends } from '../Stores/friends';
	import AppButton from './AppButton.vue';
	import bisonAvatar from '../../../game/data/Assets/M-Bison/M-Bison_select_screen.png?inline'
	import { UserName } from '../Stores/Username.js';

	const emit = defineEmits(['close'])
	const userFriendsStore = userFriends()
	const _friend = ref('')
	const errorMsg = ref('')
	const infolist = ref([])
	const UserNameStore = UserName()
	const sentRequests = ref([])

	const filteredUsers = computed(() => {
		const list = Array.isArray(userFriendsStore.all_users) ? userFriendsStore.all_users : []
		const query = _friend.value.toLowerCase().trim()
		if (!query) return list
		return list.filter(u => u.username.toLowerCase().includes(query))
	})

	async function loadUsersInfo(users) {
		if (!Array.isArray(users) || users.length === 0) {
			infolist.value = []
			return
		}
		try {
			const r = await Promise.all(
				users.map(user => userFriendsStore.getInfoUser(user.id))
			)
			infolist.value = r.filter(Boolean)
		} catch (error) {
			errorMsg.value = error.message
		}
	}

	onMounted(async () => {
		try {
			await userFriendsStore.getAllUsers()
		} catch (error) {
			errorMsg.value = error.message
		}
	})

	watch(filteredUsers, (newUsers) => {
		loadUsersInfo(newUsers)
	}, {immediate: true})

	function handleAddFriend(receivedId) {
		try {
			userFriendsStore.addFriend(receivedId)
		} catch (error) {
			errorMsg.value = error.message
			return
		}
		sentRequests.value.push(receivedId)
	}
</script>

<template>
	<Teleport to="body">
		<div class="modal-overlay" @click.self="emit('close')">
			<div class="modal-content">
				<div class="modal-body">
					<div class="field">
						<input id="search_friend" v-model="_friend" type="text" placeholder="Search for a friend">
						<AppButton variant="secondary">Request</AppButton>
					</div>
					<div class="users-list" v-if="filteredUsers.length">
						<p v-for="info in infolist" :key="info.id || info.username">
						<div class="user" v-if="info.username != UserNameStore.name">
							<img :src="info.avatarBase64 || bisonAvatar" alt="avatar" class="avatar" />
							<span>{{ info.username }}</span>
							<AppButton :variant="sentRequests.includes(info.id) ? 'primary' : 'secondary'" :disabled="sentRequests.includes(info.id)" @click="handleAddFriend(info.id)">Add</AppButton>
						</div>
						</p>
					</div>
					<p v-else>No user found.</p>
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
		z-index: 1000;
	}

	.modal-content {
		background-color: hsl(0, 0%, 91%);
		width: 300px;
		text-align: left;
		padding: 20px;
		border-radius: 7px;
	}

	.field {
		display: flex;
		justify-content: center;
		margin-bottom: 15px;
		gap: 30px;
	}

	.users-list {
		max-height: 200px;
		overflow-y: auto;
	}

	.user {
		background-color: hsl(0, 0%, 80%);
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 6px;
		margin-bottom: 5px;
		border-radius: 4px;
	}

	.avatar {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		object-fit: cover;
	}

</style>
