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
			const TokenStore = useTokenStore()
			const userID = await TokenStore.extractID()
			if (!TokenStore.token) {
				throw new Error("You have to be connected.")
				TokenStore.logout()
			}
			if (!userID) {
				throw new Error("Can't find user's ID")
			}
			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const r = await fetch(`${baseURL}api/users/${userID}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}` },
				body: JSON.stringify({ email })
			})
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				throw new Error(errorData.message || "Error during mail modification")
			}
		},
		async fetchChangePassword(password, confirmpassword) {
			if (password !== confirmpassword) {
				throw new Error("Invalid passwords")
			}
			const TokenStore = useTokenStore()
			const userID = await TokenStore.extractID()
			if (!TokenStore.token) {
				throw new Error("You have to be connected.")
				TokenStore.logout()
			}
			if (!userID) {
				throw new Error("Can't find user's ID")
			}
			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const r = await fetch(`${baseURL}api/users/${userID}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}` },
				body: JSON.stringify({ password })
			})
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				throw new Error(errorData.message || "Error during password modification")
			}
		},
		async fetchChangeName(username) {
			const UsernameStore = UserName()
			const TokenStore = useTokenStore()
			const userID = await TokenStore.extractID()
			if (!TokenStore.token) {
				throw new Error("You have to be connected.")
				TokenStore.logout()
			}
			if (!userID) {
				throw new Error("Can't find user's ID")
			}
			const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
			const r = await fetch(`${baseURL}api/users/${userID}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json',
						   'Authorization': `Bearer ${TokenStore.token}` },
				body: JSON.stringify({ username })
			})
			if (!r.ok) {
				const errorData = await r.json().catch(() => ({}))
				throw new Error(errorData.message || "Error during username modification")
			} else {
				UsernameStore.setName(username)
			}
		}
	}
})
