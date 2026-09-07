<script>
import Game from './Game.vue'
import MainMenu from './MainMenu.vue'
import Multiplayer from './Multiplayer.vue'
import Arcade from './Arcade.vue'
import Training from './Training.vue'
import { useTokenStore } from './Stores/token.js'
import { userPlace } from './Stores/UserPlace.js'

export default {
    components: { MainMenu, Game, Multiplayer, Arcade, Training },
    data() {
        return {
            TokenStore: useTokenStore(),
            userPlaceStore: userPlace(),
        }
    },
    computed: {
        isLoggedIn() {
            return !!this.TokenStore.token
        },
        currentPlace() {
            return this.userPlaceStore.place
        }
    },
    methods: {
        async fetchLogin42(code) {
            try {
                const r = await fetch(import.meta.env.VITE_API_URL + "api/auth/login/42", {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code: code })
                })
                let data
                try {
                    data = await r.json()
                } catch {
                    throw new Error(`Invalid server response (status ${r.status})`)
                }
                if (!r.ok) {
                    throw new Error(data.error || "Unknown error")
                }
                this.TokenStore.connect(data)
                
            } catch (err) {
                console.error("Error with 42 :", err.message)
            }
        }
    },
    mounted() {
        const code = sessionStorage.getItem('code_42');
        
        if (code) {
			sessionStorage.removeItem('code_42');
            this.fetchLogin42(code)
        }    
    }
}
</script>

<template>
  <div>
	<Multiplayer v-if="currentPlace === 'Multiplayer'" :isLoggedIn="isLoggedIn"/>
	<MainMenu v-else-if="currentPlace === 'MainMenu'" :isLoggedIn="isLoggedIn"/>
	<Arcade v-else-if="currentPlace === 'Arcade'" :isLoggedIn="isLoggedIn"/>
	<Training v-else-if="currentPlace === 'Training'" :isLoggedIn="isLoggedIn"/>
	<Game v-else-if="currentPlace === 'GameTraining'" :isLoggedIn="isLoggedIn"/>
	<Game v-else-if="currentPlace === 'GameLocal'" :isLoggedIn="isLoggedIn"/>
	<Game v-else-if="currentPlace === 'GameArcade'" :isLoggedIn="isLoggedIn"/>
	<Game v-else-if="currentPlace === 'GameOnline'" :isLoggedIn="isLoggedIn"/>
    <MainMenu v-else :isLoggedIn="isLoggedIn"/>
  </div>
</template>
