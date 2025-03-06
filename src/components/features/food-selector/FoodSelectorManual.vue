<script setup>
import { ref } from 'vue'
import NutritionForm from './NutritionForm.vue'

const emit = defineEmits(['food-selected'])

const food = ref({
  name: '',
  quantity: '',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  unit: 'g',
})

const handleSave = () => {
  if (!food.value.name || !food.value.calories) return

  emit('food-selected', {
    name: food.value.name,
    quantity: `${food.value.quantity}${food.value.unit}`,
    calories: parseInt(food.value.calories),
    nutrition: {
      protein: parseFloat(food.value.protein),
      carbs: parseFloat(food.value.carbs),
      fats: parseFloat(food.value.fats),
    },
  })
}
</script>

<template>
  <div class="space-y-6">
    <NutritionForm v-model="food" />

    <div class="flex justify-end">
      <button
        @click="handleSave"
        class="bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        :disabled="!food.name || !food.calories"
      >
        Aggiungi
      </button>
    </div>
  </div>
</template>
