<script setup>
import { ref, computed } from 'vue'
import { MEALS } from '@/stores/nutrition'
import MacrosChart from './MacrosChart.vue'
import IconArrowLeft from '@/components/icons/IconArrowLeft.vue'
import { onMounted } from 'vue'

const props = defineProps({
  food: {
    type: Object,
    required: true,
    validator: (value) => value && value.name && value.nutrition && value.calories !== undefined,
  },
  targetMealId: { type: [Number, String], required: true },
  initialMealTime: { type: [String, null], default: null },
  mode: {
    type: String,
    default: 'add',
    validator: (value) => ['add', 'edit'].includes(value),
  },
})
const emit = defineEmits(['back', 'addFood', 'update'])

onMounted(() => {
  console.log(props.food)
})
// Utilizziamo direttamente i valori di props.food come base per le nostre ref reattive
const quantity = ref(props.food.quantity)
const quantityUnit = ref(props.food.unit)
const selectedMealId = ref(
  props.mode === 'edit'
    ? Number(props.food.mealId || props.targetMealId)
    : props.targetMealId === 'new'
      ? 4
      : Number(props.targetMealId),
)

// Recuperiamo i valori di base dell'alimento (per 100g)
const baseNutritionValues = computed(() => {
  // Se il cibo ha i valori baseValues già memorizzati, li usiamo
  if (props.food.baseValues) {
    return {
      calories: Number(props.food.baseValues.calories || 0),
      nutrition: {
        protein: Number(props.food.baseValues.protein || 0),
        carbs: Number(props.food.baseValues.carbs || 0),
        fats: Number(props.food.baseValues.fats || 0),
      },
    }
  }

  // Altrimenti assumiamo che stiamo in modalità add e i valori sono già per 100g
  return {
    calories: props.food.calories,
    nutrition: props.food.nutrition,
  }
})

// I valori nutrizionali calcolati in base alla quantità
const calculatedValues = computed(() => {
  const ratio = Number(quantity.value) / 100
  return {
    calories: Math.round(baseNutritionValues.value.calories * ratio),
    nutrition: {
      protein: parseFloat((baseNutritionValues.value.nutrition.protein * ratio).toFixed(1)),
      carbs: parseFloat((baseNutritionValues.value.nutrition.carbs * ratio).toFixed(1)),
      fats: parseFloat((baseNutritionValues.value.nutrition.fats * ratio).toFixed(1)),
    },
  }
})

function handleAction() {
  if (!props.food || !quantity.value) return

  const updatedFood = {
    ...props.food,
    quantity: quantity.value,
    unit: quantityUnit.value,
    calories: calculatedValues.value.calories,
    nutrition: { ...calculatedValues.value.nutrition },
    mealId: selectedMealId.value,
    // Manteniamo sempre i valori di base per future modifiche
    baseValues: {
      calories: baseNutritionValues.value.calories,
      protein: baseNutritionValues.value.nutrition.protein,
      carbs: baseNutritionValues.value.nutrition.carbs,
      fats: baseNutritionValues.value.nutrition.fats,
    },
  }

  emit(props.mode === 'edit' ? 'update' : 'addFood', updatedFood)
}
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center mb-4 relative">
      <button
        v-if="mode === 'add'"
        @click="$emit('back')"
        class="text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer absolute left-0"
      >
        <IconArrowLeft customClass="h-5 w-5" />
      </button>
      <div class="text-lg font-medium text-gray-900 flex-1 text-center">
        <div class="flex items-center justify-center">
          <span>{{ food.name }}</span>
          <span
            v-if="food.isGeneric"
            class="text-sm text-emerald-600 bg-emerald-50 rounded-full px-2 inline-block ml-1.5"
          >
            {{ food.brand }}
          </span>
          <span v-else-if="food.brand" class="text-sm text-gray-500 ml-1">
            ({{ food.brand }})
          </span>
        </div>
      </div>
    </div>
    <div class="flex-1 overflow-y-auto">
      <MacrosChart :nutrition="calculatedValues.nutrition" :calories="calculatedValues.calories" />
      <div class="flex p-2.5 gap-2">
        <div class="flex-1/3">
          <label class="block text-sm font-medium text-gray-700 mb-1">Quantità</label>
          <div class="flex items-center">
            <input
              v-model.number="quantity"
              type="number"
              class="w-full p-2.5 border border-gray-200 rounded-lg h-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              min="1"
            />
            <span class="ml-2 text-sm text-gray-500">{{ quantityUnit }}</span>
          </div>
        </div>
        <div class="flex-2/3">
          <label class="block text-sm font-medium text-gray-700 mb-1">Pasto</label>
          <select
            v-model="selectedMealId"
            class="w-full p-2 border border-gray-200 rounded-lg"
            style="height: 40px"
          >
            <option v-for="meal in MEALS" :key="meal.id" :value="meal.id">
              {{ meal.name }}
            </option>
          </select>
        </div>
      </div>
    </div>
    <div class="flex justify-end p-2.5 flex-shrink-0">
      <button
        @click="handleAction"
        class="bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2.5 px-6 rounded-lg transition-colors w-full sm:w-auto"
        :disabled="!quantity || quantity <= 0"
      >
        {{ mode === 'edit' ? 'Conferma' : 'Aggiungi' }}
      </button>
    </div>
  </div>
</template>
