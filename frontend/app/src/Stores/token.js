import { defineStore } from 'pinia';
import { userAvatar } from './avatar';

export const useTokenStore = defineStore( 'tokenstore', {
	state: () => ({
		token: localStorage.getItem('token'),
		refreshtoken: localStorage.getItem('refreshtoken')
	}),
	actions: {
		connect(data) {
			const avatarStore = userAvatar()
			localStorage.setItem('token', data.token)
			this.token = data.token
			localStorage.setItem('refreshtoken', data.refreshtoken)
			this.refreshtoken = data.refreshtoken
			avatarStore.getAvatar()
		},
		disconnect() {
			const avatarStore = userAvatar()
			localStorage.removeItem('token')
			localStorage.removeItem('refreshtoken')
			localStorage.removeItem('username')
			avatarStore.resetAvatar()
			this.token = null
            this.refreshtoken = null
		},
		async logout() {
            try {
                await fetch(import.meta.env.VITE_API_URL + "api/auth/logout", {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${this.token}` }
                })
            } catch (err) {
                console.error(err)
            } finally {
                this.disconnect()
            }
		},
		async extractID() {
			if (!this.token) return
			try {
				const base64Url = this.token.split('.')[1]
				const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
				const jsonPayload = decodeURIComponent(
					atob(base64)
					.split('')
					.map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
					.join(''))
				const payloadData = JSON.parse(jsonPayload)
				return payloadData.id
			} catch (error) {
				console.error("Token decod error", error)
				return}
		},
		async deleteAccount() {
			const userID = await this.extractID()
			if (!userID) {
				throw new Error("Can't find users' ID")
				return
			}

			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const r = await fetch(`${baseURL}api/users/${userID}`, {
				method: 'DELETE',
				headers: { 'Authorization': `Bearer ${this.token}` }
			})
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				throw new Error(errorData.message || "Error during delete")
			}
			this.disconnect()
		}
	}
})
