import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './assets/main.css' // 引入全局样式
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
