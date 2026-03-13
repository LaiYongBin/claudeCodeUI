import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { setupI18n } from '@claude-code-ui/shared'
import { webPlatform } from './platform/web'
import { setPlatform } from '@claude-code-ui/shared'

import '@claude-code-ui/shared/styles'
import './styles/main.css'

const app = createApp(App)
const pinia = createPinia()

// Register platform adapter (Web)
setPlatform(webPlatform)

app.use(pinia)
app.use(router)
app.use(setupI18n())

app.mount('#app')
