import { defineStore } from 'pinia';
import { useTokenStore } from './token';

export const userFriends = defineStore( 'userFriends', {
	state: () => ({
		all_users: [],
		all_infos: []
	}),
	actions: {
		async getAllUsers() {
			try {
				const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
				const url = `${baseURL}/api/users`

				let r = await fetch(url)

				if (!r.ok) {
					const errorData = await r.json().catch(() => ({}))
					throw new Error(errorData.message || "Error getting all users")
				}
				const data = await r.json()
				this.all_users = data
				return data
			} catch (error) {
				console.error("Error during fetch", error.message)
			}
		},
		async getInfoUser(userID) {
			try {
				const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
				const url = `${baseURL}/api/users/${userID}`

				let r = await fetch(url)

				if (!r.ok) {
					const errorData = await r.json().catch(() => ({}))
					throw new Error(errorData.message || "Error getting all users")
				}
				const data = await r.json()
				return data
			} catch (error) {
				console.error("Error during fetch", error.message)
			}
		},
		async addFriend(receiverId) {
			const TokenStore = useTokenStore()
			const userId = await TokenStore.extractID()
			const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
			const url = `${baseURL}/api/friends/${receiverId}`
			const options = {
				method: 'POST',
				headers: { 'Content-Type': 'application/json',
							'Authorization': `Bearer ${TokenStore.token}` },
				body: JSON.stringify({ userId: Number(userId), receiverId: Number(receiverId) })
			}

			let r = await fetch(url, options)

			if (r.status === 401) {
				console.log("Error 401 : Invalid token")
				const newToken = await TokenStore.fetchRefreshToken()
				if (newToken) {
					options.headers['Authorization'] = `Bearer ${newToken}`
					r = await fetch(url, options)
				} else {
					await TokenStore.logout()
				}
			}
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				console.error("Server Error :", errorData)
				throw new Error(errorData.message || `Server Error (${r.status}) : can't add friend`)
			}
		}
	}
})
