import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { createI18n } from 'vue-i18n';
import english from './langs/english.js';
import french from './langs/french.js';

const i18n = createI18n({
	legacy: false,
	locale: 'en-US',
	fallbackLocale: 'en-US',
	messages: {
		'en-US': english.messages,
		'fr-FR': french.messages
	}
});

const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');

if (code) {
    sessionStorage.setItem('code_42', code);
    window.history.replaceState({}, document.title, window.location.pathname);
}

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(i18n);
app.mount('#app');
