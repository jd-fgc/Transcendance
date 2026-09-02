import { defineStore } from 'pinia';

export const userPlace = defineStore( 'userplace', {
	state: () => ({
		place: 'MainMenu',
	}),
	actions: {
		setPlace(new_place) {
			this.place = new_place
		},
	}
})
