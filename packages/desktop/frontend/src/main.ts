import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from '@claude-code-ui/shared'
import { setupI18n } from '@claude-code-ui/shared'
import { desktopPlatform } from './platform/desktop'
import { setPlatform } from '@claude-code-ui/shared'

import '@claude-code-ui/shared/styles'
import './styles/main.css'

const app = createApp(App)
const pinia = createPinia()

// Register platform adapter (Desktop/Wails)
setPlatform(desktopPlatform)

app.use(pinia)
app.use(router)
app.use(setupI18n())

app.mount('#app')
