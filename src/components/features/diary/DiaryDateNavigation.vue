<script setup>
import { ref, computed } from 'vue'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import IconArrowLeft from '../../icons/IconArrowLeft.vue'
import IconArrowRight from '../../icons/IconArrowRight.vue'
import IconCalendar from '../../icons/IconCalendar.vue'
import DiaryDatePickerModal from './DiaryDatePickerModal.vue'

const props = defineProps({
  selectedDate: {
    type: Date,
    required: true,
  },
})

const emit = defineEmits(['update:selectedDate', 'changeDate'])

const formattedDate = computed(() => {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  // Formatta la data in italiano
  if (
    props.selectedDate.getDate() === today.getDate() &&
    props.selectedDate.getMonth() === today.getMonth() &&
    props.selectedDate.getFullYear() === today.getFullYear()
  ) {
    return 'Oggi'
  } else if (
    props.selectedDate.getDate() === yesterday.getDate() &&
    props.selectedDate.getMonth() === yesterday.getMonth() &&
    props.selectedDate.getFullYear() === yesterday.getFullYear()
  ) {
    return 'Ieri'
  } else if (
    props.selectedDate.getDate() === tomorrow.getDate() &&
    props.selectedDate.getMonth() === tomorrow.getMonth() &&
    props.selectedDate.getFullYear() === tomorrow.getFullYear()
  ) {
    return 'Domani'
  } else {
    return format(props.selectedDate, 'EEEE d MMMM', { locale: it })
  }
})

/**
 * Verifica se la data selezionata è oggi
 */
const isToday = computed(() => {
  const today = new Date()
  return (
    props.selectedDate.getDate() === today.getDate() &&
    props.selectedDate.getMonth() === today.getMonth() &&
    props.selectedDate.getFullYear() === today.getFullYear()
  )
})

// Stato per il modal del date picker
const isDatePickerVisible = ref(false)

/**
 * Gestisce il cambio di data
 * @param {number} direction - Direzione del cambio (avanti/indietro)
 */
const handleChangeDate = (direction) => {
  emit('changeDate', direction)
}

/**
 * Gestisce la selezione di una data dal date picker
 * @param {Date} date - La data selezionata
 */
const handleDateSelected = (date) => {
  emit('update:selectedDate', date)
  isDatePickerVisible.value = false
}

/**
 * Apre il modal del date picker
 */
const openDatePicker = () => {
  isDatePickerVisible.value = true
}

/**
 * Torna alla data odierna
 */
const goToToday = () => {
  emit('update:selectedDate', new Date())
}
</script>

<template>
  <div class="flex flex-col mb-4">
    <div class="flex items-center justify-between">
      <!-- Pulsante per andare al giorno precedente -->
      <button
        @click="handleChangeDate(-1)"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
        title="Giorno precedente"
      >
        <IconArrowLeft customClass="h-5 w-5 text-gray-600" />
      </button>

      <!-- Data corrente (cliccabile per aprire il date picker) -->
      <button
        @click="openDatePicker"
        class="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <IconCalendar customClass="h-5 w-5 text-gray-600" />
        <span class="text-gray-800 font-medium capitalize">{{ formattedDate }}</span>
      </button>

      <!-- Pulsante per andare al giorno successivo -->
      <button
        @click="handleChangeDate(1)"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
        title="Giorno successivo"
      >
        <IconArrowRight customClass="h-5 w-5 text-gray-600" />
      </button>
    </div>

    <!-- Pulsante "Torna ad oggi" (visibile solo se non siamo su oggi) -->
    <div v-if="!isToday" class="flex justify-center">
      <button
        @click="goToToday"
        class="text-sm text-emerald-600 hover:text-emerald-800 cursor-pointer font-medium"
      >
        Torna ad oggi
      </button>
    </div>

    <!-- Modal del date picker -->
    <DiaryDatePickerModal
      v-if="isDatePickerVisible"
      :selectedDate="selectedDate"
      @close="isDatePickerVisible = false"
      @select="handleDateSelected"
    />
  </div>
</template>
