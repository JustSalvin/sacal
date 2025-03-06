<script setup>
import { computed } from 'vue'

const props = defineProps({
  current: {
    type: Number,
    required: true,
  },
  target: {
    type: Number,
    required: true,
  },
})

const percentage = computed(() => Math.round((props.current / props.target) * 100))
</script>

<template>
  <section class="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8">
    <div class="flex flex-col items-center text-center">
      <h2 class="text-xl font-semibold text-gray-800 mb-2">Calorie Giornaliere</h2>
      <div class="text-4xl sm:text-5xl font-bold text-gray-900 mb-2">
        {{ Math.round(current) }}
        <span class="text-xl sm:text-2xl text-gray-500">/ {{ Math.round(target) }}</span>
      </div>
      <div class="text-lg text-gray-600 mb-6">{{ percentage }}% dell'obiettivo</div>
      <div class="w-full max-w-3xl h-4 bg-gray-200 rounded-full overflow-hidden">
        <div
          class="h-full bg-emerald-500 transition-all duration-300"
          :style="{ width: percentage + '%' }"
        ></div>
      </div>
    </div>
  </section>
</template>
