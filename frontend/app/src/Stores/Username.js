import { defineStore } from 'pinia';
import { useTokenStore } from '../Stores/token.js'
import { userFriends } from './friends.js';

export const UserName = defineStore('username', {
	state: () => ({
		name: localStorage.getItem('username') || 'Guest00',
	}),
	actions: {
		async getUsername() {
			const TokenStore = useTokenStore()
			try {
				const userID = await TokenStore.extractID()
				if (userID) {
					const userFriendsStore = userFriends()
					const userinfo = await userFriendsStore.getInfoUser(userID)
					if (userinfo && userinfo.username) {
						this.name = userinfo.username
						this.setName(userinfo.username)
						return userinfo.username}
			}} catch (error) {
				console.error("name error")
			}
			return this.name
		},
		setName(new_name) {
			this.name = new_name
			localStorage.setItem('username', new_name)
		}
	}
})
