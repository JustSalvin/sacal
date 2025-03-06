<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['update:modelValue'])

const updateField = (field, value) => {
  emit('update:modelValue', {
    ...props.modelValue,
    [field]: value,
  })
}
</script>

<template>
  <div class="space-y-6">
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Nome</label>
        <input
          :value="modelValue.name"
          @input="updateField('name', $event.target.value)"
          type="text"
          class="input-field"
          placeholder="es. Pane integrale"
        />
      </div>
      <div class="flex gap-2">
        <div class="flex-1">
          <label class="block text-sm font-medium text-gray-700 mb-1">Quantità</label>
          <input
            :value="modelValue.quantity"
            @input="updateField('quantity', $event.target.value)"
            type="number"
            class="input-field"
            placeholder="es. 100"
          />
        </div>
        <div class="w-20">
          <label class="block text-sm font-medium text-gray-700 mb-1">Unità</label>
          <select
            :value="modelValue.unit"
            @change="updateField('unit', $event.target.value)"
            class="input-field"
          >
            <option value="g">g</option>
            <option value="ml">ml</option>
          </select>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Calorie</label>
        <input
          :value="modelValue.calories"
          @input="updateField('calories', $event.target.value)"
          type="number"
          class="input-field"
          placeholder="es. 250"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Proteine</label>
        <input
          :value="modelValue.protein"
          @input="updateField('protein', $event.target.value)"
          type="number"
          class="input-field"
          placeholder="es. 8"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Carboidrati</label>
        <input
          :value="modelValue.carbs"
          @input="updateField('carbs', $event.target.value)"
          type="number"
          class="input-field"
          placeholder="es. 30"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Grassi</label>
        <input
          :value="modelValue.fats"
          @input="updateField('fats', $event.target.value)"
          type="number"
          class="input-field"
          placeholder="es. 12"
        />
      </div>
    </div>
  </div>
</template>
