import { defineStore } from 'pinia';
import { UserName } from './Username';
import { useTokenStore } from './token';

export const userChat = defineStore( 'userChat', {
    state: () => ({
        chat: [],
    }),
    actions: {
        async getFullChat(receiverId) {
            const UsernameStore = UserName()
            const TokenStore = useTokenStore()
            const myuserID = await TokenStore.extractID()
            if (!TokenStore.token) {
                await TokenStore.logout()
                throw new Error("You have to be connected.")
            }
            if (!myuserID) {
                throw new Error("Can't find user's ID")
            }

            const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
            const url = `${baseURL}api/messages/${receiverId}`
            const options = {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${TokenStore.token}` },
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
                    return []
                }
            }
            if (!r.ok) {
                const errorData = await r.json().catch(() => ({}))
                console.error("Server Error :", errorData)
                throw new Error(errorData.message || `Server Error (${r.status}) : can't check full chat`)
            }
            const data = await r.json()
            this.chat = data
            return data
        },
        async sendMessage(content, receiverId) {
            const safeContent = content ? content.trim() : ''
            
            if (!safeContent) {
                throw new Error("Cannot send an empty message.")
            }
            if (safeContent.length > 500) {
                throw new Error(`Message too long (${safeContent.length}/500).`)
            }

            const UsernameStore = UserName()
            const TokenStore = useTokenStore()
            if (!TokenStore.token) {
                await TokenStore.logout()
                throw new Error("You have to be connected.")
            }
            const baseURL = import.meta.env.VITE_API_URL.endsWith('/') ? import.meta.env.VITE_API_URL : `${import.meta.env.VITE_API_URL}/`
            const url = `${baseURL}api/messages`
            const options = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json',
                    'Authorization': `Bearer ${TokenStore.token}` },
                body: JSON.stringify({receiverId: Number(receiverId), content: safeContent}) // On envoie la version "propre"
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
                    return []
                }
            }
            if (!r.ok) {
                const errorData = await r.json().catch(() => ({}))
                console.error("Server Error :", errorData)
                throw new Error(errorData.message || `Server Error (${r.status}) : can't send message`)
            }
        }
    }
})
