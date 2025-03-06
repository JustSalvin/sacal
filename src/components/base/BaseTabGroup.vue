<script setup>
defineProps({
  tabs: {
    type: Array,
    required: true,
  },
  modelValue: {
    type: String,
    required: true,
  },
})

defineEmits(['update:modelValue'])
</script>

<template>
  <div class="px-6 py-4 flex gap-2 border-b border-gray-200">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      @click="$emit('update:modelValue', tab.id)"
      class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      :class="
        modelValue === tab.id
          ? 'bg-emerald-100 text-emerald-700'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      "
    >
      {{ tab.name }}
    </button>
  </div>
  <div class="p-6 overflow-y-auto flex-1">
    <slot></slot>
  </div>
</template>
