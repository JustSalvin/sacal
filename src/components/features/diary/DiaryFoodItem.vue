<script setup>
import IconTrash from '../../icons/IconTrash.vue'
import FoodDetails from '../food-selector/FoodDetails.vue'
import BaseModal from '@/components/base/BaseModal.vue'
import { ref } from 'vue'

/**
 * Props del componente
 * food: l'alimento da visualizzare con nome, quantità e calorie
 * index: l'indice dell'alimento all'interno dell'array del pasto
 * mealId: l'ID del pasto
 */
defineProps({
  food: {
    type: Object,
    required: true,
    validator: (value) => {
      return value.name && value.quantity && value.calories !== undefined
    },
  },
  index: {
    type: Number,
    required: true,
  },
  mealId: {
    type: Number,
    required: true,
  },
})

/**
 * Eventi emessi dal componente
 * remove: rimuove l'alimento dal pasto
 * update: aggiorna l'alimento nel pasto
 */
defineEmits(['remove', 'update'])

const isDetailsVisible = ref(false)
</script>

<template>
  <div class="py-3 group">
    <div
      class="flex items-start justify-between hover:bg-gray-50 rounded-lg p-1 -m-1 cursor-pointer transition-colors"
      @click="isDetailsVisible = true"
    >
      <!-- Nome e quantità -->
      <div class="flex-1 min-w-0 mr-4">
        <h4 class="text-sm font-medium text-gray-800 truncate">{{ food.name }}</h4>
        <div class="flex items-center gap-1 mt-1">
          <span v-if="food.brand" class="text-xs text-gray-500 truncate">{{ food.brand }},</span>
          <span class="text-xs font-medium text-gray-500">{{ food.quantity }} {{ food.unit }}</span>
        </div>
      </div>

      <!-- Calorie e pulsante elimina -->
      <div class="flex items-center">
        <div class="text-sm font-medium text-gray-700 mr-3">{{ food.calories }} kcal</div>
        <button
          @click.stop="$emit('remove', index)"
          class="text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors p-2.5 rounded-lg cursor-pointer"
          title="Rimuovi alimento"
        >
          <IconTrash customClass="h-5 w-5" />
        </button>
      </div>
    </div>

    <!-- Modal dettagli cibo -->
    <BaseModal
      :isVisible="isDetailsVisible"
      title="Dettagli alimento"
      size="lg"
      @close="isDetailsVisible = false"
    >
      <FoodDetails
        :food="{ ...food, mealId }"
        :targetMealId="mealId"
        mode="edit"
        @close="isDetailsVisible = false"
        @update="
          (updatedFood) => {
            $emit('update', index, updatedFood)
            isDetailsVisible = false
          }
        "
      />
    </BaseModal>
  </div>
</template>
