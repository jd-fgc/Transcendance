import { defineStore } from 'pinia';

export const UserName = defineStore('username', {
	state: () => ({
		name: localStorage.getItem('username') || 'Guest00',
	}),
	actions: {
		setName(new_name) {
			this.name = new_name
			localStorage.setItem('username', new_name)
		},
	}
})
