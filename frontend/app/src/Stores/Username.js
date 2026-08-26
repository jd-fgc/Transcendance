import { defineStore } from 'pinia';
import { useTokenStore } from '../Stores/token.js'

export const UserName = defineStore('username', {
	state: () => ({
		name: localStorage.getItem('username') || 'Guest00',
	}),
	actions: {
		getUsername() {
			const TokenStore = useTokenStore()
			const token = TokenStore.token
			if (!token) return this.name
			try {
				const base64Url = token.split('.')[1]
				const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
				const jsonPayload = decodeURIComponent(
					atob(base64)
					.split('')
					.map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
					.join(''))
				const payloadData = JSON.parse(jsonPayload)
				return payloadData.username || state.name
			} catch (error) {
				console.error("Token decod error", error)
				return this.name
			}
		},
		setName(new_name) {
			this.name = new_name
			localStorage.setItem('username', new_name)
		},
		changeName(new_name) {
			localStorage.removeItem('username')
			this.setName(new_name)
		}
	}
})
