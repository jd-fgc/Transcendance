import { defineStore } from 'pinia';
import bisonAvatar from '../../../game/data/Assets/M-Bison/M-Bison_select_screen.png'
import { useTokenStore } from './token';

export const userAvatar = defineStore( 'useravatar', {
	state: () => ({
		avatar: localStorage.getItem('user_avatar') || bisonAvatar
	}),
	actions: {
		setAvatar(new_avatar) {
			this.avatar = new_avatar
		},
		async fetchAvatarImage(file) {
			const TokenStore = useTokenStore()
			const userID = await TokenStore.extractID()
			const formData = new FormData()
			formData.append('avatar', file)
			if (!TokenStore.token) {
				throw new Error("You have to be connected.")
				TokenStore.logout()
			}
			if (!userID) {
				throw new Error("Can't find user's ID")
			}
			try {
				const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
				const r = await fetch(`${baseURL}api/users/${userID}/avatar`, {
					method: 'POST',
					headers: { 'Authorization': `Bearer ${TokenStore.token}` },
					body: formData
				})

				if (!r.ok) {
					const errorData = await r.json().catch(() => ({}))
					throw new Error(errorData.message || "Error file transmission")
				}

				const data = await r.json()

				console.log('Avatar updated !', data.avatar)
				this.setAvatar(data.avatar)
				localStorage.setItem('user_avatar', data.avatar)
				return data.avatar
			} catch (error) {
				console.error('Error', error.message)
			}
		}
	}
})
