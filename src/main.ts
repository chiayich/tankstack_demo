import { createApp } from 'vue'
import App from './app/App.vue'
import { installVueQuery } from './app/plugins/vue-query'

const app = createApp(App)
installVueQuery(app)
app.mount('#app')
