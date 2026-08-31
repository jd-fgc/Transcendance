import { defineStore } from 'pinia';

export const userPlace = defineStore( 'userplace', {
	state: () => ({
		previous_place: 'MainMenu',
		place: 'MainMenu',
	}),
	actions: {
		setPlace(previous, new_place) {
			this.previous_place = previous
			this.place = new_place
		},
	}
})
