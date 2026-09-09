<script setup>
	import { ref, onMounted, computed, nextTick, onUnmounted } from 'vue'
	import AppButton from './AppButton.vue'
	import { userChat } from '../Stores/chat.js'
	import { useTokenStore } from '../Stores/token.js'
	import { useI18n } from 'vue-i18n'

	const { t, locale } = useI18n({useScope: 'global'})

	const props = defineProps({
		title: { type: String, required: true },
		id: { type: Number},
		avatar: { type: String }
	})
	const emit = defineEmits(['close'])
	const storeChat = userChat()
	const errorMsg = ref('')
	const newMessage = ref('')
	const chatBody = ref(null)
	const storeToken = useTokenStore()
	const isWsConnected = ref(false)
	const ip = import.meta.env.VITE_IP
	let ws = null
	const protocol = window.location.protocol === 'https:' ? 'wss://' : 'ws://'

	onMounted(async() => {
		try {
			if (props.id) {
				await storeChat.getFullChat(props.id)
				scrollToBottom()
			}
			const token = storeToken.token
			ws = new WebSocket(
				`${protocol}${ip}:3000/api/messages/ws/chat?token=${encodeURIComponent(token)}`
			)
			ws.onopen = () => {
				isWsConnected.value = true
				errorMsg.value = ''
			}
			ws.onmessage = async (event) => {
				try {
					const response = JSON.parse(event.data)

					if (response.type === 'NEW_MSG') {
						const msg = response.data

						if (Number(msg.senderId) === Number(props.id) || Number(msg.receiverId) === Number(props.id)) {
							if (Array.isArray(storeChat.chat)) {
								storeChat.chat.push(msg)
							} else {
								await storeChat.getFullChat(props.id)
							}
							scrollToBottom()
						}
					} else if (response.type === 'ERROR') {
						errorMsg.value = response.message
					}
				} catch (error) {
					console.error("Error reading WS message:", error)
				}
			}
			ws.onerror = (err) => {
				console.error("WebSocket Error:", err)
				errorMsg.value = "WebSocket connection failed"
				isWsConnected.value = false
			}
			ws.onclose = () => {
				isWsConnected.value = false
			}
		} catch (error) {
			errorMsg.value = error.message
		}
	})

	onUnmounted(() => {
		if (ws) {
			ws.close()
		}
	})

	const getConversation = computed (() => {
		return Array.isArray(storeChat.chat) ? storeChat.chat : []
	})

	async function scrollToBottom() {
		await nextTick()
		requestAnimationFrame(() => {
			if (chatBody.value) {
				chatBody.value.scrollTop = chatBody.value.scrollHeight
			}
		})
	}

	async function handleSend() {
		errorMsg.value = ''
		const text = newMessage.value.trim()
		if (!text || !props.id) return

		if (!ws || ws.readyState !== WebSocket.OPEN) {
			errorMsg.value = "Chat connection is not active."
			return
		}

		try {
			const payload = {
				type: "SEND_MSG",
				receiver: props.id,
				message: text
			}

			ws.send(JSON.stringify(payload))

			if (Array.isArray(storeChat.chat)) {
				storeChat.chat.push({
					senderId: 'me',
					receiverId: props.id,
					content: text
				})
			}

			newMessage.value = ''
			scrollToBottom()
		} catch (error) {
			errorMsg.value = error.message
		}
	}
</script>

<template>
	<div class="modal-overlay" @click.self="emit('close')">
		<div class="modal-content">
			<div class="header">
				<img :src="avatar" alt="avatar" class="avatar"/>
				<h3 class="username">{{ title }}</h3>
			</div>
			<div class="body">
				<div class="chat-list" ref="chatBody" v-if="getConversation.length">
					<template v-for="(c, index) in getConversation" :key="c.id || index">
						<div class="not_my_msg" v-if="c.senderId == props.id || c.sender_id == props.id">
							<span>{{ c.content }}</span><br>
						</div>
						<div class="my_msg" v-else>
							<span>{{ c.content }}</span><br>
						</div>
					</template>
				</div>
				<div v-else>{{ t('chat.sendmsg') }}</div>
			</div>
			<div class="footer">
				<input id="message" v-model="newMessage" type="text" name="message" :placeholder="t('chat.msg')" @keyup.enter="handleSend">
				<div class="close_chat">
					<AppButton variant="secondary" @click="emit('close')">{{t('chat.close')}}</AppButton>
				</div>
			</div>
			<p v-if="errorMsg" style="color: red;">{{ errorMsg }}</p>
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
		z-index: 1000;
	}

	.modal-content {
		pointer-events: auto;
		position: absolute;
		bottom: 0px;
		max-width: 75vw;
		min-width: 40vw;
		min-height: 50vh;
		background-color: #e7e7e7;
		border-radius: 8px 8px 0 0;
		box-shadow: 0px 0px 50px rgba(0, 0, 0, 0.15);
		display: flex;
		flex-direction: column;
	}

	.body {
		flex: 1;
		overflow-y: auto;
		padding: 5px;
		display: flex;
		flex-direction: column;
	}

	.chat-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
		max-height: 343px;
		overflow-y: auto;
	}

	.header {
		background-color: rgb(196, 196, 205);
		border-radius: 10px 10px 10px 10px;
		display: flex;
		gap: 25px;
		align-items: center;
	}

	.avatar {
		margin-left: 5px;
		width: 40px;
		height: 40px;
		border-radius: 50%;
	}

	.username {
		display: flex;
	}

	.footer {
		padding: 10px;
		display: flex;
		align-items: center;
		gap: 10px;
		background-color: #dcdcdc;
	}

	.not_my_msg {
		align-self: flex-end;
		background-color: #ffffff;
		padding: 8px 12px;
		border-radius: 12px 12px 0 12px;
		max-width: 70%;
		word-break: break-word;
		font-family: inherit;
	}

	.my_msg {
		align-self: start;
		background-color: #1c1c1c;
		color: white;
		padding: 8px 12px;
		border-radius: 12px 12px 12px 0;
		max-width: 70%;
		word-break: break-word;
		font-family: inherit;
	}
</style>
