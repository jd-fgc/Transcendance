<script>
import Game from './Game.vue'
import MainMenu from './MainMenu.vue'
import Multiplayer from './Multiplayer.vue'
import Arcade from './Arcade.vue'
import Training from './Training.vue'
import { useTokenStore } from './Stores/token.js'
import { userPlace } from './Stores/UserPlace.js'
import { apiFetch } from './api.js'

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
                const data = await apiFetch('/api/auth/login/42', {
                    method: 'POST',
                    body: JSON.stringify({ code: code })
                })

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
	<Arcade v-else-if="currentPlace === 'Arcade'"/>
	<Training v-else-if="currentPlace === 'Training'"/>
	<Game v-else-if="currentPlace === 'GameTraining'"/>
	<Game v-else-if="currentPlace === 'GameLocal'"/>
	<Game v-else-if="currentPlace === 'GameArcade'"/>
	<Game v-else-if="currentPlace === 'GameOnline'"/>
  </div>
</template>
