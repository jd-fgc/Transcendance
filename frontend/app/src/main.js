import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { createI18n } from 'vue-i18n';
import english from './langs/english.js';
import french from './langs/french.js';
import spanish from './langs/spanish.js';

const i18n = createI18n({
	legacy: false,
	locale: 'en-US',
	fallbackLocale: 'en-US',
	messages: {
		'en-US': english.messages,
		'fr-FR': french.messages,
		'sp-SP': spanish.messages
	}
});
const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(i18n);
app.mount('#app');
