<script setup>
import { ref, onMounted, computed } from 'vue'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import IconArrowLeft from '../../icons/IconArrowLeft.vue'
import IconArrowRight from '../../icons/IconArrowRight.vue'
import BaseModal from '../../base/BaseModal.vue'

const props = defineProps({
  selectedDate: {
    type: Date,
    required: true,
  },
})

const emit = defineEmits(['close', 'select'])

// Imposta la visibilità del modal
const isVisible = ref(true)

const currentMonth = ref(new Date(props.selectedDate))
const weeks = ref([])

/**
 * Computed property per ottenere tutti i giorni del calendario
 */
const calendarDays = computed(() => {
  return weeks.value.flat().filter((day) => day !== null)
})

/**
 * Genera il calendario per il mese corrente
 */
const generateCalendar = () => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()

  // Primo giorno del mese
  const firstDay = new Date(year, month, 1)
  // Ultimo giorno del mese
  const lastDay = new Date(year, month + 1, 0)

  // Giorno della settimana del primo giorno (0 = domenica, 1 = lunedì, ...)
  let dayOfWeek = firstDay.getDay()
  // Adatta per iniziare da lunedì (0 = lunedì, 6 = domenica)
  dayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1

  const daysInMonth = lastDay.getDate()
  const weeksArray = []
  let week = Array(7).fill(null)

  // Giorni del mese precedente
  for (let i = dayOfWeek - 1; i >= 0; i--) {
    const prevMonthDay = new Date(year, month, -i)
    week[dayOfWeek - 1 - i] = {
      date: prevMonthDay,
      isCurrentMonth: false,
      isToday: isSameDay(prevMonthDay, new Date()),
      isSelected: isSameDay(prevMonthDay, props.selectedDate),
    }
  }

  // Giorni del mese corrente
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i)
    const dayIndex = (dayOfWeek + i - 1) % 7

    week[dayIndex] = {
      date,
      isCurrentMonth: true,
      isToday: isSameDay(date, new Date()),
      isSelected: isSameDay(date, props.selectedDate),
    }

    // Se è l'ultimo giorno della settimana o l'ultimo giorno del mese
    if (dayIndex === 6 || i === daysInMonth) {
      weeksArray.push([...week])
      week = Array(7).fill(null)
    }
  }

  // Giorni del mese successivo
  const lastWeek = weeksArray[weeksArray.length - 1]
  for (let i = 0; i < 7; i++) {
    if (lastWeek[i] === null) {
      const nextMonthDay = new Date(year, month + 1, i - lastWeek.lastIndexOf(null))
      lastWeek[i] = {
        date: nextMonthDay,
        isCurrentMonth: false,
        isToday: isSameDay(nextMonthDay, new Date()),
        isSelected: isSameDay(nextMonthDay, props.selectedDate),
      }
    }
  }

  weeks.value = weeksArray
}

/**
 * Verifica se due date sono lo stesso giorno
 */
const isSameDay = (date1, date2) => {
  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  )
}

/**
 * Cambia il mese visualizzato
 */
const changeMonth = (direction) => {
  const newMonth = new Date(currentMonth.value)
  newMonth.setMonth(newMonth.getMonth() + direction)
  currentMonth.value = newMonth
  generateCalendar()
}

/**
 * Seleziona una data
 */
const selectDate = (day) => {
  emit('select', day.date)
}

/**
 * Gestisce la chiusura del modal
 */
const handleClose = () => {
  emit('close')
}

// Genera il calendario all'avvio
onMounted(() => {
  generateCalendar()
})
</script>

<template>
  <BaseModal :isVisible="isVisible" title="Calendario" size="sm" @close="handleClose">
    <!-- Header con navigazione mesi -->
    <div class="flex items-center justify-between mb-4">
      <button
        @click="changeMonth(-1)"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <IconArrowLeft customClass="h-5 w-5 text-gray-600" />
      </button>
      <div class="text-lg font-medium text-gray-800 capitalize">
        {{ format(currentMonth, 'MMMM yyyy', { locale: it }) }}
      </div>
      <button
        @click="changeMonth(1)"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <IconArrowRight customClass="h-5 w-5 text-gray-600" />
      </button>
    </div>

    <!-- Giorni della settimana -->
    <div class="grid grid-cols-7 mb-2">
      <div
        v-for="day in ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']"
        :key="day"
        class="text-center text-xs font-medium text-gray-500 py-1"
      >
        {{ day }}
      </div>
    </div>

    <!-- Calendario -->
    <div class="grid grid-cols-7 gap-1">
      <button
        v-for="(day, index) in calendarDays"
        :key="index"
        @click="selectDate(day)"
        class="aspect-square flex items-center justify-center text-sm rounded-lg transition-colors cursor-pointer"
        :class="[
          day.isSelected
            ? 'bg-emerald-500 text-white'
            : day.isToday
              ? 'bg-emerald-100 text-emerald-700'
              : day.isCurrentMonth
                ? 'hover:bg-gray-100 text-gray-800'
                : 'text-gray-400 hover:bg-gray-50',
        ]"
      >
        {{ day.date.getDate() }}
      </button>
    </div>
  </BaseModal>
</template>
