import { ref } from 'vue'
import { useRoute } from 'vue-router'

export function useNavigation() {
  const route = useRoute()
  const isMobileMenuOpen = ref(false)

  const toggleMobileMenu = () => {
    isMobileMenuOpen.value = !isMobileMenuOpen.value
  }

  const isActive = (path) => {
    if (path === '/') {
      return route.path === '/'
    }
    return route.path.startsWith(path)
  }

  return {
    isMobileMenuOpen,
    toggleMobileMenu,
    isActive,
  }
}
