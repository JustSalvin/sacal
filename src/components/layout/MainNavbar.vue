<script setup>
import { useNavigation } from '@/composables/useNavigation'
import { menuItems } from '@/config/navigation'

const { isMobileMenuOpen, toggleMobileMenu, isActive } = useNavigation()
</script>

<template>
  <nav
    class="bg-white shadow-md lg:min-h-screen flex flex-col fixed top-0 left-0 z-50 w-full lg:w-64"
  >
    <div class="flex justify-between items-center px-6 py-4 lg:py-6">
      <div class="flex items-center gap-3">
        <img src="@/assets/logo.png" alt="CalAI" class="w-10 h-10" />
        <h1 class="text-2xl font-semibold text-gray-800">CalAI</h1>
      </div>
      <button
        class="lg:hidden text-gray-600 hover:text-gray-800 focus:outline-none cursor-pointer"
        @click="toggleMobileMenu"
      >
        <span class="text-2xl">☰</span>
      </button>
    </div>

    <div class="lg:block lg:flex-1" :class="{ hidden: !isMobileMenuOpen }">
      <div class="px-4 py-2 lg:px-6 space-y-1">
        <router-link
          v-for="item in menuItems"
          :key="item.name"
          :to="item.path"
          class="block px-4 py-2 rounded-lg transition-colors"
          :class="{
            'bg-emerald-50 text-emerald-600 font-medium': isActive(item.path),
            'text-gray-700 hover:bg-gray-100 hover:text-emerald-600': !isActive(item.path),
          }"
          @click="isMobileMenuOpen = false"
        >
          {{ item.name }}
        </router-link>
      </div>
    </div>
  </nav>
</template>
