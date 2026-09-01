import { defineStore } from 'pinia';
import bisonAvatar from '../../../game/data/Assets/M-Bison/M-Bison_select_screen.png?inline'
import { useTokenStore } from './token';

function getUserIdFromStorage() {
	const token = localStorage.getItem('user_token') || sessionStorage.getItem('user_token')
	if (!token) return null
	try {
		const base64Url = token.split('.')[1]
		const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
		const jsonPayload = decodeURIComponent(
			atob(base64)
				.split('')
				.map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
				.join('')
		)
		const payloadData = JSON.parse(jsonPayload)
		return payloadData.id || payloadData.sub || payloadData.userId || null
	} catch {
		return null
	}
}

function getInitialAvatar() {
	const userId = getUserIdFromStorage()
	if (userId) {
		const saved = localStorage.getItem(`user_avatar_${userId}`)
		if (saved) return saved
	}
	return bisonAvatar
}

export const userAvatar = defineStore('useravatar', {
	state: () => ({
		avatar: getInitialAvatar()
	}),
	actions: {
		async setAvatar(new_avatar) {
			this.avatar = new_avatar || bisonAvatar

			const TokenStore = useTokenStore()
			const userID = await TokenStore.extractID() || getUserIdFromStorage()

			if (userID && new_avatar && new_avatar !== bisonAvatar) {
				localStorage.setItem(`user_avatar_${userID}`, new_avatar)
			}
		},
		resetAvatar() {
			this.avatar = bisonAvatar
		},
		async getAvatar() {
			const TokenStore = useTokenStore()
			const token = TokenStore.token

			if (!token) {
				this.resetAvatar()
				return bisonAvatar
			}

			const userID = (await TokenStore.extractID()) || getUserIdFromStorage()
			if (userID) {
				const saveAvatar = localStorage.getItem(`user_avatar_${userID}`)
				if (saveAvatar) {
					this.avatar = saveAvatar
					return saveAvatar
				}
			}

			try {
				const base64Url = token.split('.')[1]
				const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
				const jsonPayload = decodeURIComponent(
					atob(base64)
						.split('')
						.map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
						.join('')
				)
				const payloadData = JSON.parse(jsonPayload)

				if (payloadData.avatar) {
					await this.setAvatar(payloadData.avatar)
					return payloadData.avatar
				}
			} catch (error) {
				console.error("Token decode error", error)
			}

			return this.avatar
		},
		async fetchAvatarImage(file) {
			const TokenStore = useTokenStore()
			if (!TokenStore.token) {
				TokenStore.logout()
				throw new Error("You have to be connected.")
			}

			const userID = await TokenStore.extractID()
			if (!userID) {
				throw new Error("Can't find user's ID")
			}

			const formData = new FormData()
			formData.append('avatar', file)

			try {
				const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
				const url = `${baseURL}api/users/${userID}/avatar`
				const options = {
					method: 'POST',
					headers: { 'Authorization': `Bearer ${TokenStore.token}` },
					body: formData
				}

				let r = await fetch(url, options)
				if (r.status === 401) {
					console.log("Error 401 : Invalid token")
					const newToken = await TokenStore.fetchRefreshToken()
					if (newToken) {
						options.headers['Authorization'] = `Bearer ${newToken}`
						r = await fetch(url, options)
					} else {
						TokenStore.logout()
					}
				}

				if (!r.ok) {
					const errorData = await r.json().catch(() => ({}))
					throw new Error(errorData.message || "Error file transmission")
				}

				const data = await r.json()

				console.log('Avatar updated !', data.avatar)
				await this.setAvatar(data.avatar)
				return data.avatar
			} catch (error) {
				console.error('Error', error.message)
				throw error
			}
		}
	}
})
