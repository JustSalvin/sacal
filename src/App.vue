<script setup>
import MainNavbar from './components/layout/MainNavbar.vue'
</script>

<template>
  <div class="flex flex-col lg:flex-row min-h-screen">
    <MainNavbar class="w-full lg:w-64" />
    <main class="flex-1 pt-[72px] lg:pt-0 lg:pl-64">
      <router-view></router-view>
    </main>
  </div>
</template>
