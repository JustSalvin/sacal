<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useNutritionStore } from '../stores/nutrition'
import DiaryDateNavigation from '../components/features/diary/DiaryDateNavigation.vue'
import DiaryCaloriesStats from '../components/features/diary/DiaryCaloriesStats.vue'
import DiaryMealCard from '../components/features/diary/DiaryMealCard.vue'
import MacroProgressBar from '../components/features/stats/MacroProgressBar.vue'
import FoodSelector from '../components/features/food-selector/FoodSelector.vue'
import IconPlus from '../components/icons/IconPlus.vue'

const route = useRoute()
const nutritionStore = useNutritionStore()

const selectedDate = ref(new Date())
const quickAddVisible = ref(false)
const selectedMealId = ref(null)

const handleFoodAdded = () => {
  quickAddVisible.value = false
  selectedMealId.value = null
}

const removeFood = (mealId, foodIndex) => {
  nutritionStore.removeFood({ mealId, foodIndex })
}

const updateFoodQuantity = (mealId, foodIndex, updatedFood) => {
  if (typeof updatedFood === 'object') {
    nutritionStore.updateFood({ mealId, foodIndex, updatedFood })
  } else {
    nutritionStore.updateFoodQuantity({ mealId, foodIndex, newQuantity: updatedFood })
  }
}

const addFood = (mealId) => {
  selectedMealId.value = mealId
  quickAddVisible.value = true
}

const handleChangeDate = (direction) => {
  const newDate = new Date(selectedDate.value)
  newDate.setDate(newDate.getDate() + direction)
  selectedDate.value = newDate
}

onMounted(() => {
  if (route.query.addFood === 'true') {
    selectedMealId.value = 'new'
    quickAddVisible.value = true
  }
})
</script>

<template>
  <div class="max-w-7xl mx-auto w-full h-full p-4 lg:p-8 space-y-4 relative mb-20 lg:mb-0">
    <!-- Header: Navigazione date e statistiche -->
    <div class="bg-white rounded-xl shadow-sm mb-12 p-4">
      <DiaryDateNavigation v-model:selectedDate="selectedDate" @changeDate="handleChangeDate" />
      <DiaryCaloriesStats
        :target-calories="nutritionStore.dailyGoal.calories"
        :total-calories="nutritionStore.totalCalories"
      />
      <div class="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100">
        <MacroProgressBar
          label="Proteine"
          :current="nutritionStore.dailyStats.protein"
          :target="nutritionStore.dailyGoal.protein"
          customColor="bg-orange-300"
          variant="compact"
        />
        <MacroProgressBar
          label="Carboidrati"
          :current="nutritionStore.dailyStats.carbs"
          :target="nutritionStore.dailyGoal.carbs"
          customColor="bg-blue-300"
          variant="compact"
        />
        <MacroProgressBar
          label="Grassi"
          :current="nutritionStore.dailyStats.fats"
          :target="nutritionStore.dailyGoal.fats"
          customColor="bg-purple-300"
          variant="compact"
        />
      </div>
    </div>

    <!-- Pulsante "Aggiungi Alimento" (desktop) -->
    <div class="hidden lg:block">
      <button
        @click="addFood('new')"
        class="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-4 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 text-lg cursor-pointer"
      >
        <IconPlus customClass="h-6 w-6" />
        Aggiungi Alimento
      </button>
    </div>

    <!-- Lista dei pasti -->
    <div class="space-y-4 mb-0">
      <DiaryMealCard
        v-for="meal in nutritionStore.meals"
        :key="meal.id"
        :meal="meal"
        @removeFood="removeFood"
        @updateFoodQuantity="updateFoodQuantity"
        @addFood="addFood"
      />
    </div>

    <!-- FAB "Aggiungi Alimento" (mobile) -->
    <div class="lg:hidden fixed left-0 right-0 bottom-6 px-4 z-10">
      <div class="max-w-7xl mx-auto">
        <button
          @click="addFood('new')"
          class="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-4 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 text-lg cursor-pointer"
        >
          <IconPlus customClass="h-6 w-6" />
          Aggiungi Alimento
        </button>
      </div>
    </div>

    <!-- Modal per aggiungere cibo -->
    <FoodSelector
      :isVisible="quickAddVisible"
      :targetMealId="selectedMealId"
      @close="quickAddVisible = false"
      @food-added="handleFoodAdded"
    />
  </div>
</template>
