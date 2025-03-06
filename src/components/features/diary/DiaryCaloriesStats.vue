<script setup>
import { computed } from 'vue'
import IconChart from '../../icons/IconChart.vue'
import IconClock from '../../icons/IconClock.vue'
import IconFire from '../../icons/IconFire.vue'

/**
 * Props del componente
 * targetCalories: il numero di calorie obiettivo giornaliero
 * totalCalories: il totale delle calorie consumate finora
 */
const props = defineProps({
  targetCalories: {
    type: Number,
    required: true,
  },
  totalCalories: {
    type: Number,
    required: true,
  },
})

/**
 * Calcola le calorie rimanenti rispetto all'obiettivo
 * Può essere negativo se si è superato l'obiettivo
 */
const remainingCalories = computed(() => props.targetCalories - props.totalCalories)

/**
 * Determina se l'utente è entro il limite calorico
 * Utilizzato per scegliere il colore dell'indicatore delle calorie rimanenti
 */
const isWithinCalorieLimit = computed(() => remainingCalories.value >= 0)
</script>

<template>
  <div class="grid grid-cols-3 gap-1 sm:gap-4 pt-4 border-t border-gray-100">
    <!-- Calorie obiettivo -->
    <div class="flex items-center justify-center">
      <div class="rounded-full bg-gray-100 p-2.5 sm:p-3 mr-3">
        <IconChart customClass="h-6 w-6 text-gray-600" />
      </div>
      <div>
        <p class="text-sm text-gray-500">Obiettivo</p>
        <p class="text-xl sm:text-2xl font-bold text-gray-800">{{ Math.round(targetCalories) }}</p>
      </div>
    </div>

    <!-- Calorie consumate -->
    <div class="flex items-center justify-center">
      <div class="rounded-full bg-emerald-100 p-2.5 sm:p-3 mr-3">
        <IconClock customClass="h-6 w-6 text-emerald-600" />
      </div>
      <div>
        <p class="text-sm text-gray-500">Consumate</p>
        <p class="text-xl sm:text-2xl font-bold text-emerald-600">
          {{ Math.round(totalCalories) }}
        </p>
      </div>
    </div>

    <!-- Calorie rimanenti -->
    <div class="flex items-center justify-center">
      <div
        class="rounded-full p-2.5 sm:p-3 mr-3"
        :class="isWithinCalorieLimit ? 'bg-blue-100' : 'bg-red-100'"
      >
        <IconFire
          customClass="h-6 w-6"
          :class="isWithinCalorieLimit ? 'text-blue-600' : 'text-red-600'"
        />
      </div>
      <div>
        <p class="text-sm text-gray-500">Rimanenti</p>
        <p
          class="text-xl sm:text-2xl font-bold"
          :class="isWithinCalorieLimit ? 'text-blue-600' : 'text-red-600'"
        >
          {{ Math.round(remainingCalories) }}
        </p>
      </div>
    </div>
  </div>
</template>
