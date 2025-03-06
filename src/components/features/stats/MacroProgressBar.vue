<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: String,
  current: Number,
  target: Number,
  unit: { type: String, default: 'g' },
  variant: { type: String, default: 'default' },
  customColor: { type: String, default: '' },
  containerClass: { type: String, default: '' },
  barHeight: { type: String, default: '' },
})

// Calcolo della percentuale e dei colori (restano invariati)
const percentage = computed(() => Math.round((props.current / props.target) * 100))

const barColor = computed(() => {
  if (props.current > props.target) return 'bg-red-200'
  if (props.customColor) return props.customColor

  switch (props.label.toLowerCase()) {
    case 'proteine':
      return 'bg-orange-300'
    case 'carboidrati':
      return 'bg-blue-300'
    case 'grassi':
      return 'bg-purple-300'
    default:
      return 'bg-gray-300'
  }
})

const textColor = computed(() => (props.current > props.target ? 'text-red-600' : 'text-gray-700'))

// Mappa delle varianti
const variantStyles = {
  default: {
    container: `space-y-1.5 ${props.containerClass}`, // se vuoi unire containerClass
    label: 'text-base font-medium text-gray-600 truncate',
    percentage: 'text-sm font-medium text-gray-500 ml-auto',
    currentValue: `text-lg font-semibold ${textColor.value}`,
    targetValue: 'text-sm text-gray-500',
    progressBarHeight: 'h-2',
  },
  compact: {
    container: 'bg-gray-50 rounded-lg p-2.5 space-y-1.5',
    label: 'text-sm font-medium text-gray-500 truncate',
    percentage: 'text-xs font-medium text-gray-400 ml-auto',
    currentValue: `text-sm font-medium ${textColor.value}`,
    targetValue: 'text-xs text-gray-400',
    progressBarHeight: 'h-1.5',
  },
}

// Se la variant non è definita, usiamo 'default'
const computedStyles = computed(() => {
  return variantStyles[props.variant] || variantStyles.default
})

// Altezza della barra (se specificata, sovrascrive la dimensione di default/compact)
const progressBarHeight = computed(() => {
  return props.barHeight || computedStyles.value.progressBarHeight
})
</script>

<template>
  <div :class="computedStyles.container">
    <!-- Riga superiore: Label + % -->
    <div class="flex items-baseline gap-1.5">
      <div :class="computedStyles.label">{{ label }}</div>
      <div :class="computedStyles.percentage">{{ percentage }}%</div>
    </div>

    <!-- Riga centrale: current / target -->
    <div class="flex items-baseline gap-1">
      <div :class="computedStyles.currentValue">{{ Math.round(current) }}</div>
      <div :class="computedStyles.targetValue">/{{ Math.round(target) }}{{ unit }}</div>
    </div>

    <!-- Barra di progresso -->
    <div class="w-full bg-gray-200 rounded-full overflow-hidden" :class="progressBarHeight">
      <div
        class="transition-all duration-300 h-full"
        :class="barColor"
        :style="{ width: Math.min(100, (current / target) * 100) + '%' }"
      ></div>
    </div>
  </div>
</template>
