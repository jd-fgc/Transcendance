<script setup>
	import { ref, onMounted, computed, watch } from 'vue';
	import { userFriends } from '../Stores/friends';
	import AppButton from './AppButton.vue';
	import bisonAvatar from '../../../game/data/Assets/M-Bison/M-Bison_select_screen.png?inline'
	import { UserName } from '../Stores/Username.js';
	import { useI18n } from 'vue-i18n'

	const { t, locale } = useI18n({useScope: 'global'})

	const emit = defineEmits(['close'])
	const userFriendsStore = userFriends()
	const _friend = ref('')
	const errorMsg = ref('')
	const infolist = ref([])
	const UserNameStore = UserName()
	const currentTab = ref('main')

	const FriendsIDandNames = computed (() => {
		const friends = Array.isArray(userFriendsStore.all_friends) ? userFriendsStore.all_friends : []
		const idsAndnames = new Set()

		friends.forEach(f => {
			if (f.sender?.id) idsAndnames.add(f.sender.id)
			if (f.sender?.username) idsAndnames.add(f.sender.username)
			if (f.receiver?.id) idsAndnames.add(f.receiver.id)
			if (f.receiver?.username) idsAndnames.add(f.receiver.username)
			if (f.id) idsAndnames.add(f.id)
			if (f.username) idsAndnames.add(f.username)
		})
		return idsAndnames
	})

	const filteredUsers = computed(() => {
		const list = Array.isArray(userFriendsStore.all_users) ? userFriendsStore.all_users : []
		const query = _friend.value.toLowerCase().trim()
		const knowFriends = FriendsIDandNames.value

		return list.filter(u => {
			if (u.username === UserNameStore.name || (UserNameStore.id && u.id ===UserNameStore.id)) {
				return false };
			if (knowFriends.has(u.id) || knowFriends.has(u.username)) {
				return false };
			if (query && !u.username.toLowerCase().includes(query)) {
				return false };
			return true
		})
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
			await userFriendsStore.getAllFriends()
			await userFriendsStore.checkRequests()
		} catch (error) {
			errorMsg.value = error.message
		}
	})

	const activeList = computed(() => {
		if (currentTab.value === 'main') {
			return filteredUsers.value
		}
		return filteredRequests.value.map(req => req.sender).filter(Boolean)
	})

	watch(activeList, (newUsers) => {
		loadUsersInfo(newUsers)
		}, {immediate: true})


	async function handleAddFriend(receivedId) {
		try {
			await userFriendsStore.addFriend(receivedId)
			infolist.value = infolist.value.filter(u => u.id !== receivedId)
		} catch (error) {
			errorMsg.value = error.message
			return
		}
	}

	const filteredRequests = computed(() => {
		const listrequests = Array.isArray(userFriendsStore.my_requests) ? userFriendsStore.my_requests : []
		const query = _friend.value.toLowerCase().trim()
		if (!query) return listrequests
		return listrequests.filter(req => req.sender && req.sender.username.toLowerCase().includes(query))
	})

	async function handleAcceptFriend(friendshipId) {
		try {
			await userFriendsStore.AcceptRequest(friendshipId)
			userFriendsStore.my_requests = userFriendsStore.my_requests.filter(req => req.id !== friendshipId)
			await userFriendsStore.getAllFriends()
		} catch (error) {
			errorMsg.value = error.message
			}
	}

	async function handleRefuseUser(friendshipId) {
		try {
			await userFriendsStore.DeleteFriend(friendshipId)
			userFriendsStore.my_requests = userFriendsStore.my_requests.filter(req => req.id !== friendshipId)
			await userFriendsStore.getAllFriends()
		} catch (error) {
			errorMsg.value = error.message
			}
	}

	function getAvatarForUser(userId) {
		const found = infolist.value.find(u => u.id === userId)
		return found?.avatarBase64 || bisonAvatar
	}
</script>

<template>
	<Teleport to="body">
		<div class="modal-overlay" @click.self="emit('close')">
			<div class="modal-content">
				<div class="modal-body">
					<div v-if="currentTab === 'main'">
						<div class="field">
							<input id="search_user" v-model="_friend" type="text" :placeholder="t('friendmanager.search')">
							<AppButton variant="secondary" @click="currentTab='request'">{{t('friendmanager.request')}}</AppButton>
						</div>
						<div class="users-list" v-if="filteredUsers.length">
							<template v-for="info in infolist" :key="info.id || info.username">
							<div class="user" v-if="info.username != UserNameStore.name">
								<img :src="info.avatarBase64 || bisonAvatar" alt="avatar" class="avatar" />
								<span>{{ info.username }}</span>
								<AppButton variant='secondary' @click="handleAddFriend(info.id)">{{t('friendmanager.add')}}</AppButton>
							</div>
						</template>
						</div>
						<p v-else>{{t('friendmanager.no_user')}}</p>
						<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
					</div>
					<div v-else-if="currentTab === 'request'">
						<div class="users-list" v-if="filteredRequests.length">
							<template v-for="req in filteredRequests" :key="req.id">
							<div class="user" v-if="req.sender && req.sender.username !== UserNameStore.name">
								<img :src="getAvatarForUser(req.sender.id)" alt="avatar" class="avatar" />
								<span>{{ req.sender.username }}</span>
								<div class="acceptbuttons">
									<AppButton variant="secondary" @click="handleAcceptFriend(req.sender.id)">
										<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6" style="width: 1.25rem; height: 1.25rem;">
											<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
										</svg>
									</AppButton>
									<AppButton variant="secondary" @click="handleRefuseUser(req.id)">
										<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6" style="width: 1.25rem; height: 1.25rem;">
											<path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
										</svg>
									</AppButton>
								</div>
							</div>
						</template>
						</div>
						<p v-else>{{t('friendmanager.no_request')}}</p>
						<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
					</div>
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
