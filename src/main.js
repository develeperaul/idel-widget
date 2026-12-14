import './widgetProfile.js';
import { createApp } from 'vue';
import App from './App.vue';
import { installActivityReporter } from './activity.js';
installActivityReporter();
createApp(App).mount('#app');
