<script setup>
import { useRouter } from 'vue-router'
import MacroProgressBar from './MacroProgressBar.vue'
import IconPlus from '@/components/icons/IconPlus.vue'

const router = useRouter()

defineProps({
  stats: {
    type: Object,
    required: true,
    validator: (value) => {
      return ['protein', 'carbs', 'fats'].every(
        (key) => typeof value[key] === 'number' && value[key] >= 0,
      )
    },
  },
  goals: {
    type: Object,
    required: true,
    validator: (value) => {
      return ['protein', 'carbs', 'fats'].every(
        (key) => typeof value[key] === 'number' && value[key] > 0,
      )
    },
  },
})

const navigateToDiary = () => {
  router.push({
    path: '/diary',
    query: { addFood: 'true' },
  })
}
</script>

<template>
  <section class="xl:col-span-1 bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8">
    <h2 class="text-xl font-semibold text-gray-800 mb-4 sm:mb-6">Macronutrienti</h2>
    <div class="space-y-4 sm:space-y-6">
      <MacroProgressBar
        label="Proteine"
        :current="Math.round(stats.protein)"
        :target="Math.round(goals.protein)"
      />
      <MacroProgressBar
        label="Carboidrati"
        :current="Math.round(stats.carbs)"
        :target="Math.round(goals.carbs)"
      />
      <MacroProgressBar
        label="Grassi"
        :current="Math.round(stats.fats)"
        :target="Math.round(goals.fats)"
      />
    </div>

    <button
      @click="navigateToDiary"
      class="w-full mt-6 sm:mt-8 bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
    >
      <IconPlus customClass="h-5 w-5" />
      Aggiungi Alimento
    </button>
  </section>
</template>
