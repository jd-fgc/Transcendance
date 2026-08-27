import { defineStore } from 'pinia';

export const userAction = defineStore( 'useraction', {
	state: () => ({
		action: 'nothing',
	}),
	actions: {
		setAction(new_action) {
			this.action = new_action
		},
		async changeMail() {

		},
		async changePassword() {
			if (password.value !== confirmpassword.value) {
				return "Invalid passwords"
			}
		},
		async changeName() {

		}
	}
})

	// async function fetchSubmit() {

	// 	try {
	// 		const r = await fetch(import.meta.env.VITE_API_URL + "api/auth/register", {
	// 			method: 'POST',
	// 			headers: { 'Content-Type': 'application/json' },
	// 			body: JSON.stringify({email: email.value,
	// 								  password: password.value,
	// 								  username: username.value})
	// 		})

	// 		let data
	// 		try {
	// 			data = await r.json()
	// 		} catch {
	// 			throw new Error(`Invalid server response (status ${r.status})`)
	// 		}

	// 		if (!r.ok) {
	// 			throw new Error(data.error || "Unknown error")
	// 		}
	// 		TokenStore.connect(data)
	// 		NewUserName.setName(username.value)
	// 		emit('close')
	// 		} catch (err) {
	// 			errorMsg.value = err.message
	// 		}
	// }
