<script setup>
import { ref, computed, watch } from 'vue'
import { useNutritionStore } from '@/stores/nutrition'
import BaseModal from '@/components/base/BaseModal.vue'
import FoodSearchTab from './FoodSearchTab.vue'
import FoodDetails from './FoodDetails.vue'

const props = defineProps({
  isVisible: { type: Boolean, default: false },
  targetMealId: { type: [String, Number, null], default: null },
  initialMealTime: { type: [String, null], default: null },
})
const emit = defineEmits(['close', 'food-added'])
const nutritionStore = useNutritionStore()

const isSearchMode = ref(true)
const selectedFood = ref(null)
const searchQuery = ref('')
const searchResults = ref([])
const searchPerformed = ref(false)

const modalTitle = computed(() => (isSearchMode.value ? 'Cerca alimento' : 'Dettagli alimento'))

const handleFoodSelected = (food) => {
  selectedFood.value = food
  isSearchMode.value = false
}
const handleAddFood = (foodData) => {
  const completeFood = { ...foodData, isGeneric: !!foodData.isGeneric }
  nutritionStore.addFoodToDiary(completeFood)
  emit('food-added', completeFood)
  handleClose()
}
const goBackToSearch = () => (isSearchMode.value = true)
const handleClose = () => {
  emit('close')
  resetSelector()
}
const handleSearchUpdate = (data) => {
  searchQuery.value = data.query
  searchResults.value = data.results
  searchPerformed.value = data.performed
}
const resetSelector = () => {
  isSearchMode.value = true
  selectedFood.value = null
  searchQuery.value = ''
  searchResults.value = []
  searchPerformed.value = false
}

watch(
  () => props.isVisible,
  (isVisible) => {
    if (isVisible && !isSearchMode.value) resetSelector()
  },
)
</script>

<template>
  <BaseModal :isVisible="isVisible" :title="modalTitle" size="full" @close="handleClose">
    <div class="flex flex-col h-full">
      <FoodSearchTab
        v-if="isSearchMode"
        @selectFood="handleFoodSelected"
        @search-update="handleSearchUpdate"
        :initial-query="searchQuery"
        :initial-results="searchResults"
        :initial-performed="searchPerformed"
        class="h-full"
      />
      <FoodDetails
        v-else
        :food="selectedFood"
        :targetMealId="targetMealId"
        :initialMealTime="initialMealTime"
        @back="goBackToSearch"
        @addFood="handleAddFood"
        class="h-full"
      />
    </div>
  </BaseModal>
</template>
