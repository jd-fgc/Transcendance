import { defineStore } from 'pinia';
import { useTokenStore } from './token';

export const userFriends = defineStore( 'userFriends', {
	state: () => ({
		all_users: [],
		all_infos: [],
		my_requests: [],
		all_friends: []
	}),
	actions: {
		async getAllUsers() {
			try {
				const TokenStore = useTokenStore()
				const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
				const url = `${baseURL}/api/users`
				const options = {
					method: 'GET',
					headers: { 'Authorization': `Bearer ${TokenStore.token}` },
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
				}}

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

			if (userID === undefined || userID === null || isNaN(Number(userID))) {
                throw new Error("Invalid user ID provided.")
            }

			try {
				const TokenStore = useTokenStore()
				const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
				const url = `${baseURL}/api/users/${userID}`
				const options = {
					method: 'GET',
					headers: { 'Authorization': `Bearer ${TokenStore.token}` },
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
				}}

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
			if (receiverId === undefined || receiverId === null || isNaN(Number(receiverId))) {
                throw new Error("Invalid receiver ID to add as friend.")
            }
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
		},
		async checkRequests() {
			const TokenStore = useTokenStore()
			const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
			const url = `${baseURL}/api/friends/requests`
			const options = {
				method: 'GET',
				headers: { 'Authorization': `Bearer ${TokenStore.token}` },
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
					return []
				}
			}
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				console.error("Server Error :", errorData)
				throw new Error(errorData.message || `Server Error (${r.status}) : can't check requests`)
			}
			const data = await r.json()
			this.my_requests = data
			return data
		},
		async AcceptRequest(friendshipId) {
			if (friendshipId === undefined || friendshipId === null || isNaN(Number(friendshipId))) {
                throw new Error("Invalid friendship ID to accept.")
            }
			const TokenStore = useTokenStore()
			const userId = await TokenStore.extractID()
			const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
			const url = `${baseURL}/api/friends/accept/${friendshipId}`
			const options = {
				method: 'POST',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}`
				},
				body: JSON.stringify({userId: Number(userId), friendshipId: Number(friendshipId)})
			}
			let r = await fetch(url, options)

			if (r.status === 401)
			{
				console.log("Error 401 : Invalid token")
				const newToken = await TokenStore.fetchRefreshToken()
				if (newToken) {
					options.headers['Authorization'] = `Bearer ${newToken}`
					r = await fetch(url, options)
				} else {
					await TokenStore.logout()
					return []
				}
			}
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				console.error("Server Error :", errorData)
				throw new Error(errorData.message || `Server Error (${r.status}) : can't accept this request`)
			}
		},
		async DeleteFriend(friendshipId) {
			if (friendshipId === undefined || friendshipId === null || isNaN(Number(friendshipId))) {
                throw new Error("Invalid friendship ID to delete.")
            }
			const TokenStore = useTokenStore()
			const userId = await TokenStore.extractID()
			const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
			const url = `${baseURL}/api/friends/${friendshipId}`
			const options = {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}`
				},
				body: JSON.stringify({userId: Number(userId), friendshipId: Number(friendshipId)})
			}
			let r = await fetch(url, options)

			if (r.status === 401)
			{
				console.log("Error 401 : Invalid token")
				const newToken = await TokenStore.fetchRefreshToken()
				if (newToken) {
					options.headers['Authorization'] = `Bearer ${newToken}`
					r = await fetch(url, options)
				} else {
					await TokenStore.logout()
					return []
				}
			}
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				console.error("Server Error :", errorData)
				throw new Error(errorData.message || `Server Error (${r.status}) : can't accept this request`)
			}
		},
		async getAllFriends() {
			const TokenStore = useTokenStore()
			const baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
			const url = `${baseURL}/api/friends/`
			const options = {
				method: 'GET',
				headers: { 'Authorization': `Bearer ${TokenStore.token}` }
			}

			let r = await fetch(url, options)
			if (r.status === 401)
			{
				console.log("Error 401 : Invalid token")
				const newToken = await TokenStore.fetchRefreshToken()
				if (newToken) {
					options.headers['Authorization'] = `Bearer ${newToken}`
					r = await fetch(url, options)
				} else {
					await TokenStore.logout()
					return []
				}
			}
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				console.error("Server Error :", errorData)
				throw new Error(errorData.message || `Server Error (${r.status}) : can't get all friends`)
			}
			const data = await r.json()
			this.all_friends = data
			return data
		}
	}
})
