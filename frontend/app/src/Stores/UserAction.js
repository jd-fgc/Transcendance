import { defineStore } from 'pinia';
import { UserName } from './Username';
import { useTokenStore } from './token';

export const userAction = defineStore( 'useraction', {
	state: () => ({
		action: 'nothing',
	}),
	actions: {
		setAction(new_action) {
			this.action = new_action
		},
		async fetchChangeMail(email) {
			const safeEmail = email ? email.trim() : ''
            if (!safeEmail || !safeEmail.includes('@') || !safeEmail.includes('.')) {
                throw new Error("Invalid email format.")
            }
			const TokenStore = useTokenStore()
			if (!TokenStore.token) {
				TokenStore.logout()
				throw new Error("You have to be connected.")
			}

			const userID = await TokenStore.extractID()
			if (!userID) {
				throw new Error("Can't find user's ID")
			}

			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const url = `${baseURL}api/users/${userID}`
			const options = {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}` },
				body: JSON.stringify({ email: safeEmail })
			}

			let r = await fetch(url, options)

			if (r.status === 401) {``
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
				throw new Error(errorData.message || "Error during mail modification")
			}
		},
		async fetchChangePassword(password, confirmpassword) {
			if (!password || !confirmpassword) {
                throw new Error("Passwords cannot be empty.")
            }
			if (password.length < 8) {
                throw new Error("Password must be at least 8 characters long.")
            }
			if (password !== confirmpassword) {
				throw new Error("Invalid passwords")
			}
			const TokenStore = useTokenStore()
			const userID = await TokenStore.extractID()
			if (!TokenStore.token) {
				TokenStore.logout()
				throw new Error("You have to be connected.")
			}
			if (!userID) {
				throw new Error("Can't find user's ID")
			}
			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const url = `${baseURL}api/users/${userID}`
			const options = {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}` },
				body: JSON.stringify({ password })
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
				throw new Error(errorData.message || "Error during password modification")
			}
		},
		async fetchChangeName(username) {
			const safeUsername = username ? username.trim() : ''
            if (!safeUsername) {
                throw new Error("Username cannot be empty.")
            }
            if (safeUsername.includes(' ')) {
                throw new Error("Username cannot contain spaces.")
            }
            if (safeUsername.length < 1 || safeUsername.length > 20) {
				throw new Error("Username must be between 1 and 20 characters.")
			}
			const UsernameStore = UserName()
			const TokenStore = useTokenStore()
			const userID = await TokenStore.extractID()
			if (!TokenStore.token) {
				await TokenStore.logout()
				throw new Error("You have to be connected.")
			}
			if (!userID) {
				throw new Error("Can't find user's ID")
			}
			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const url = `${baseURL}api/users/${userID}`
			const options = {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}` },
				body: JSON.stringify({ username: safeUsername })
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
				throw new Error(errorData.message || "Error during username modification")
			} else {
				UsernameStore.setName(safeUsername)
			}
		}
	}
})
