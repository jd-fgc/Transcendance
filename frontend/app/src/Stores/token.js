import { defineStore } from 'pinia';

export const useTokenStore = defineStore( 'tokenstore', {
	state: () => ({
		token: localStorage.getItem('token'),
		refreshtoken: localStorage.getItem('refreshtoken')
	}),
	actions: {
		connect(data) {
			localStorage.setItem('token', data.token)
			this.token = data.token
			localStorage.setItem('refreshtoken', data.refreshtoken)
			this.refreshtoken = data.refreshtoken
		},
		disconnect() {
			localStorage.removeItem('token')
			localStorage.removeItem('refreshtoken')
			localStorage.removeItem('username')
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
		}
	}
})
