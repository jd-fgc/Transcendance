import { defineStore } from 'pinia';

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
		}
	}
})
