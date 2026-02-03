import type { App } from 'vue'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'

const queryClient = new QueryClient()

export function installVueQuery(app: App) {
  app.use(VueQueryPlugin, { queryClient })
}

export { queryClient }
