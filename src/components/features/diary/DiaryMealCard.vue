<script setup>
import IconPlus from '@/components/icons/IconPlus.vue'
import DiaryFoodItem from './DiaryFoodItem.vue'

/**
 * Props del componente
 * meal: il pasto da visualizzare con id, nome, calorie e alimenti
 */
const props = defineProps({
  meal: {
    type: Object,
    required: true,
    validator: (value) => {
      return value.id && value.name && value.calories !== undefined && Array.isArray(value.foods)
    },
  },
})

/**
 * Eventi emessi dal componente
 * removeFood: rimuove un alimento dal pasto
 * updateFoodQuantity: aggiorna la quantità di un alimento
 * addFood: apre il selettore per aggiungere un nuovo alimento
 */
const emit = defineEmits(['removeFood', 'updateFoodQuantity', 'addFood'])

/**
 * Gestisce la rimozione di un alimento dal pasto
 * @param {number} index - L'indice dell'alimento da rimuovere
 */
const handleRemoveFood = (index) => {
  emit('removeFood', props.meal.id, index)
}

/**
 * Gestisce l'aggiornamento di un alimento
 * @param {number} index - L'indice dell'alimento da aggiornare
 * @param {Object} updatedFood - Il nuovo alimento aggiornato
 */
const handleUpdateFood = (index, updatedFood) => {
  emit('updateFoodQuantity', props.meal.id, index, updatedFood)
}

/**
 * Gestisce l'aggiunta di un nuovo alimento al pasto
 * Emette l'evento per aprire il selettore di alimenti
 */
const handleAddFood = () => {
  emit('addFood', props.meal.id)
}
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm p-4 space-y-4">
    <!-- Intestazione del pasto -->
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-lg font-medium text-gray-800">{{ meal.name }}</h3>
      </div>
      <div class="text-lg font-medium text-emerald-600">{{ meal.calories }} kcal</div>
    </div>

    <!-- Lista degli alimenti nel pasto -->
    <div class="divide-y divide-gray-100">
      <DiaryFoodItem
        v-for="(food, index) in meal.foods"
        :key="index"
        :food="food"
        :index="index"
        :mealId="meal.id"
        @remove="handleRemoveFood"
        @update="handleUpdateFood"
        v-memo="[food.name, food.quantity, food.calories]"
      />

      <!-- Messaggio se non ci sono alimenti -->
      <div v-if="meal.foods.length === 0" class="text-gray-400 text-sm">
        Nessun alimento aggiunto
      </div>
    </div>

    <!-- Pulsante per aggiungere un nuovo alimento -->
    <button
      @click="handleAddFood"
      class="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors text-sm font-medium flex items-center gap-1.5 cursor-pointer p-1.5 rounded-lg"
      title="Aggiungi un nuovo alimento a questo pasto"
    >
      <IconPlus customClass="h-4 w-4" />
      Aggiungi alimento
    </button>
  </div>
</template>
