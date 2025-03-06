<script setup>
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps({
  nutrition: {
    type: Object,
    required: true,
    validator: (v) => v && 'protein' in v && 'carbs' in v && 'fats' in v,
  },
  calories: { type: Number, required: true },
})

const macrosChartData = computed(() => {
  const { protein, carbs, fats } = props.nutrition
  return {
    labels: ['Proteine', 'Carboidrati', 'Grassi'],
    datasets: [
      {
        data: [protein, carbs, fats],
        backgroundColor: ['#FBD38D', '#93C5FD', '#D8B4FE'],
        borderWidth: 0,
      },
    ],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { enabled: false } },
  cutout: '70%',
}

const macroPercentages = computed(() => {
  const { protein, carbs, fats } = props.nutrition
  const total = protein + carbs + fats
  return total === 0
    ? { protein: 0, carbs: 0, fats: 0 }
    : {
        protein: Math.round((protein / total) * 100),
        carbs: Math.round((carbs / total) * 100),
        fats: Math.round((fats / total) * 100),
      }
})
</script>

<template>
  <div class="bg-emerald-50 rounded-lg p-2.5">
    <div class="flex items-center">
      <div class="relative w-24 h-24">
        <Doughnut :data="macrosChartData" :options="chartOptions" />
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <div class="text-2xl font-semibold text-emerald-600">{{ calories }}</div>
          <div class="text-xs text-gray-500">kcal</div>
        </div>
      </div>
      <div class="flex-1 grid grid-cols-3 gap-2 text-center ml-3">
        <div>
          <div class="text-lg font-medium text-gray-700">{{ nutrition.protein }}g</div>
          <div class="text-xs text-gray-500">Proteine</div>
          <div class="text-xs text-amber-500 font-medium">{{ macroPercentages.protein }}%</div>
        </div>
        <div>
          <div class="text-lg font-medium text-gray-700">{{ nutrition.carbs }}g</div>
          <div class="text-xs text-gray-500">Carboidrati</div>
          <div class="text-xs text-blue-500 font-medium">{{ macroPercentages.carbs }}%</div>
        </div>
        <div>
          <div class="text-lg font-medium text-gray-700">{{ nutrition.fats }}g</div>
          <div class="text-xs text-gray-500">Grassi</div>
          <div class="text-xs text-purple-500 font-medium">{{ macroPercentages.fats }}%</div>
        </div>
      </div>
    </div>
  </div>
</template>
