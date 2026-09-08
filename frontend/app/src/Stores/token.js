import { defineStore } from 'pinia';
import { userAvatar } from './avatar';

export const useTokenStore = defineStore( 'tokenstore', {
	state: () => ({
		token: localStorage.getItem('token'),
		refreshtoken: localStorage.getItem('refreshtoken')
	}),
	actions: {
		connect(data) {
			if (!data || !data.token || !data.refreshtoken) {
                console.error("Invalid connection data: missing tokens.")
                return
            }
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
			if (!this.token) {
                this.disconnect()
                return
            }
			try {
				const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
				const url = `${baseURL}api/auth/logout`
				const options = {
					method: 'POST',
					headers: { 'Authorization': `Bearer ${this.token}` }
				}
				let r = await fetch(url, options)
				if (r.status === 401) {
					console.log("Error 401 : Invalid Token")
					const newToken = await this.fetchRefreshToken()
					if (newToken) {
						options.headers['Authorization'] = `Bearer ${newToken}`
						r = await fetch(url, options)
					} else {
						this.disconnect()
					}
				}
				if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				throw new Error(errorData.message || "Error during logout")
				}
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
			if (userID === undefined || userID === null || isNaN(Number(userID))) {
                throw new Error("Can't find valid user's ID to delete account.")
            }
			const userID = await this.extractID()
			if (!userID) {
				throw new Error("Can't find users' ID")
				return
			}

			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const url = `${baseURL}api/users/${userID}`
			const options = {
				method: 'DELETE',
				headers: { 'Authorization': `Bearer ${this.token}` }
			}
			let r = await fetch(url, options)
			if (r.status === 401) {
				console.log("Error 401 : Invalid Token")
				const newToken = await this.fetchRefreshToken()
				if (newToken) {
					options.headers['Authorization'] = `Bearer ${newToken}`
					r = await fetch(url, options)
				} else {
					await this.logout()
				}
			}
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				throw new Error(errorData.message || "Error during delete")
			}
			this.disconnect()
		},
		async fetchRefreshToken() {
			if (!this.refreshtoken) {
				this.disconnect()
				return
			}
			try {
				const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
				const r = await fetch(`${baseURL}api/auth/refresh`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ refreshtoken: this.refreshtoken })
				})
				if (!r.ok) {
					this.disconnect()
					throw new Error("Session expired, please log in again.")
				}
				const data = await r.json()
				const receivedToken = data.token || data.new_token
				this.token = receivedToken
				localStorage.setItem('token', receivedToken)
				console.log("New token !")
				return receivedToken
			} catch (err) {
				console.error("Error during token refreshing :", err)
				this.disconnect()
			}
		}
	}
})
