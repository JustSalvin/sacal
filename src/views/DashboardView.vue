<script setup>
import { useNutritionStore } from '../stores/nutrition'
import WeightChart from '../components/features/stats/WeightChart.vue'
import DailyCaloriesCard from '../components/features/stats/DailyCaloriesCard.vue'
import MacrosCard from '../components/features/stats/MacrosCard.vue'

const nutritionStore = useNutritionStore()

const handleAddMeal = () => {
  // TODO: Implementare la logica per aggiungere un nuovo pasto
}
</script>

<template>
  <div class="max-w-7xl mx-auto w-full h-full space-y-6 p-4 lg:p-8">
    <DailyCaloriesCard
      :current="nutritionStore.dailyStats.calories"
      :target="nutritionStore.dailyGoal.calories"
    />

    <div class="grid grid-cols-1 gap-4 sm:gap-6">
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <!-- Weight Chart -->
        <section class="xl:col-span-2 bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8">
          <h2 class="text-xl font-semibold text-gray-800 mb-4 sm:mb-6">Andamento Peso</h2>
          <WeightChart />
        </section>

        <MacrosCard
          :stats="nutritionStore.dailyStats"
          :goals="nutritionStore.dailyGoal"
          @add-meal="handleAddMeal"
        />
      </div>
    </div>
  </div>
</template>
