import type { Router } from 'vue-router'
import { useAuthStore } from '../stores/auth'

export function setupAuthGuard(router: Router): void {
  router.beforeEach(async (to) => {
    const authStore = useAuthStore()
    if (!authStore.isAuthenticated && to.meta.requiresAuth !== false) {
      return { name: 'Login' }
    }
  })
}
