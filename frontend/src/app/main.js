import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from '@/core/router'
import '@/assets/styles/global.css'
import { useAuthStore } from '@/features/auth/stores/auth.js'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

useAuthStore().init()

app.mount('#app')
