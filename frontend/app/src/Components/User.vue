<script setup>
	import AppButton from './AppButton.vue'
	import { UserName } from '../Stores/Username.js'
	import Parameters from './Parameters.vue'
	import { ref, onMounted, computed, watch } from 'vue'
	import { userAvatar } from '../Stores/avatar.js'
	import PutImage from './PutImage.vue'
	import FriendManager from './FriendManager.vue'
	import { userFriends } from '../Stores/friends.js'
	import bisonAvatar from '../../../game/data/Assets/M-Bison/M-Bison_select_screen.png?inline'
	import Validation from './Validation.vue'
	import Chat from './Chat.vue'
	import { useI18n } from 'vue-i18n'

	const { t, locale } = useI18n({useScope: 'global'})

	defineProps({
	title: { type: String, required: true }
	})
	const emit = defineEmits(['close'])
	const UserNameStore = UserName()
	const name = UserNameStore.name
	const showParameters = ref(false)
	const avatarStore = userAvatar()
	const showPutImage = ref(false)
	const showFriendManager = ref(false)
	const userFriendsStore = userFriends()
	const errorMsg = ref('')
	const _friend = ref('')
	const infolist = ref([])
	const showValidation = ref(false)
	const showChatFriend = ref(null)

	function openChatWith(friend) {
		showChatFriend.value = friend
	}

	function closeChat() {
		showChatFriend.value = null
	}

	onMounted(async() => {
		avatarStore.getAvatar()
		try {
			await UserNameStore.getUsername()
			await userFriendsStore.getAllFriends()
			await userFriendsStore.checkRequests()
		} catch (error) {
			errorMsg.value = error.message
		}
	})

	const RequestIDandNames = computed (() => {
		const requester = Array.isArray(userFriendsStore.my_requests) ? userFriendsStore.my_requests : []
		const idsAndnames = new Set()

		requester.forEach(f => {
			if (f.id) idsAndnames.add(f.id)
			if (f.username) idsAndnames.add(f.username)
			if (f.sender?.id) idsAndnames.add(f.sender.id)
			if (f.sender?.username) idsAndnames.add(f.sender.username)
			if (f.receiver?.id) idsAndnames.add(f.receiver.id)
			if (f.receiver?.username) idsAndnames.add(f.receiver.username)
		})
		return idsAndnames
	})

	function getFriendUser(req) {
		if (!req) return null
		if (req.sender && req.sender.username !== UserNameStore.name) {
			return req.sender
		}
		if (req.receiver && req.receiver.username !== UserNameStore.name) {
			return req.receiver
		}
		return req.username !== UserNameStore.name ? req : null
	}

	const filteredFriends = computed(() => {
		const list = Array.isArray(userFriendsStore.all_friends) ? userFriendsStore.all_friends : []
		const query = _friend.value.toLowerCase().trim()
		const knowRequest = RequestIDandNames.value

		return list.filter(req => {
			const friend = getFriendUser(req)
			if (!friend) return false
			if (req.status && req.status !== 'ACCEPTED') return false
			if (query && !friend.username.toLowerCase().includes(query)) return false
			return true
		})
	})

	watch(filteredFriends, (newUsers) => {
		loadUsersInfo(newUsers)
		}, {immediate: true})

	async function loadUsersInfo(friends) {
		if (!Array.isArray(friends) || friends.length === 0) {
			infolist.value = []
			return
		}
		try {
			const r = await Promise.all(
				friends.map(item => {
					const friendObj = getFriendUser(item)
					return friendObj?.id ? userFriendsStore.getInfoUser(friendObj.id) : null
				})
			)
			infolist.value = r.filter(Boolean)
		} catch (error) {
			errorMsg.value = error.message
		}
	}

	function getAvatarForUser(userId) {
		const found = infolist.value.find(u => u.id === userId)
		return found?.avatarBase64 || bisonAvatar
	}

	async function handleDeleteFriend(friendshipId) {
		try {
			await userFriendsStore.DeleteFriend(friendshipId)
			await userFriendsStore.getAllFriends()
		} catch (error) {
			errorMsg.value = error.message
			}
	}

	function getStatusForUser(userId) {
		const found = infolist.value.find(u => u.id === userId)
		return found ? found.status : false
	}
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
						<h2>{{t('user.friends')}}</h2>
					</div>
					<input id="search_friend" v-model="_friend" type="text" :placeholder="t('user.search')">
					<div class="field-body">
						<div class="friends-list" v-if="filteredFriends.length">
							<template v-for="req in filteredFriends" :key="req.id">
								<div class="friend" v-if="getFriendUser(req)">
									<div v-if="getStatusForUser(getFriendUser(req).id)">
										<img :src="getAvatarForUser(getFriendUser(req).id)" alt="avatar" class="connected_avatar" />
									</div>
									<div v-else>
										<img :src="getAvatarForUser(getFriendUser(req).id)" alt="avatar" class="disconnected_avatar" />
									</div>
									<span>{{ getFriendUser(req).username }}</span>
									<div class="chat-button">
										<AppButton variant="secondary" @click="openChatWith(getFriendUser(req))">
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6" style="width: 1.25rem; height: 1.25rem;">
												<path stroke-linecap="round" stroke-linejoin="round" d="M8.625 9.75a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 0 1 .778-.332 48.294 48.294 0 0 0 5.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
											</svg>
										</AppButton>
										<AppButton variant="secondary" @click="handleDeleteFriend(getFriendUser(req).id)">
											<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6" style="width: 1.25rem; height: 1.25rem;">
												<path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m6 4.125 2.25 2.25m0 0 2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
											</svg>
										</AppButton>
										<Validation title="Validation" v-if="showValidation" @close="showValidation = false"></Validation>
									</div>
								</div>
							</template>
						</div>
						<p v-else>{{t('user.no_friends')}}</p>
						<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
					</div>
				</div>
			</div>
			<Chat
				v-if="showChatFriend"
				:title="showChatFriend.username"
				:id="showChatFriend.id"
				:avatar="getAvatarForUser(showChatFriend.id)"
				@close="closeChat()"/>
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
		z-index: 900;
	}

	.modal-content {
		background-color: #e7e7e7;
		min-width: 10vw;
		max-width: 70vw;
		text-align: center;
		min-height: 10vh;
		border-radius: 7px;
		overflow: hidden;
		padding: 10px;
	}

	.modal-title {
		display: flex;
		flex-direction: column;
		font-size: 33px;
		align-items: center;
		margin-top: 10px;
		word-break: break-word;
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
		margin-top: 10px;
		grid-gap: 10px;
	}

	.field-buttons{
		gap: 15px;
	}

	.field-body {
		display: flex;
		justify-content: center;
	}

	.friends-list {
		max-height: 645px;
		overflow-y: auto;
	}

	.friend {
		word-break: break-word;
		background-color: hsl(0, 0%, 80%);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 65px;
		padding: 6px;
		margin-bottom: 5px;
		border-radius: 4px;
	}

	.connected_avatar {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		object-fit: cover;
		border-style: groove;
		border-color: green;
	}

	.disconnected_avatar {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		object-fit: cover;
		border-style: groove;
		border-color: red;
	}
</style>
