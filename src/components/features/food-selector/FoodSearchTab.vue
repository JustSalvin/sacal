<script setup>
import { ref, watch, onMounted } from 'vue'
import { searchFood } from '@/services/foodApi'
import IconSearch from '@/components/icons/IconSearch.vue'
import IconSpinner from '@/components/icons/IconSpinner.vue'

const props = defineProps({
  initialQuery: { type: String, default: '' },
  initialResults: { type: Array, default: () => [] },
  initialPerformed: { type: Boolean, default: false },
})
const emit = defineEmits(['selectFood', 'search-update'])

const searchQuery = ref(props.initialQuery)
const isLoading = ref(false)
const searchResults = ref(props.initialResults)
const searchPerformed = ref(props.initialPerformed)
let debounceTimeout = null

const emitSearchUpdate = () => {
  emit('search-update', {
    query: searchQuery.value,
    results: searchResults.value,
    performed: searchPerformed.value,
  })
}

const handleSearch = async () => {
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    searchPerformed.value = false
    emitSearchUpdate()
    return
  }
  if (debounceTimeout) clearTimeout(debounceTimeout)
  debounceTimeout = setTimeout(async () => {
    isLoading.value = true
    searchPerformed.value = false
    try {
      searchResults.value = await searchFood(searchQuery.value)
    } catch (error) {
      console.error('Errore durante la ricerca:', error)
    } finally {
      isLoading.value = false
      searchPerformed.value = true
      emitSearchUpdate()
    }
  }, 300)
}

const selectFood = (food) => emit('selectFood', food)
const resetForm = () => {
  searchQuery.value = ''
  searchResults.value = []
  searchPerformed.value = false
  emitSearchUpdate()
}
defineExpose({ resetForm })

watch(searchQuery, handleSearch)
onMounted(() => {
  if (props.initialResults.length) emitSearchUpdate()
})
</script>

<template>
  <div class="flex flex-col gap-4 h-full">
    <div class="flex items-stretch gap-2 py-1">
      <div class="relative flex-1">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <IconSearch class="h-4 w-4 text-gray-400" />
        </div>
        <input
          v-model="searchQuery"
          type="text"
          class="pl-10 w-full p-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow"
          placeholder="Es. mela, pizza, pasta..."
          @keydown.enter="handleSearch"
          :disabled="isLoading"
        />
      </div>
      <button
        @click="handleSearch"
        class="bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
        :disabled="!searchQuery || isLoading"
      >
        <IconSpinner v-if="isLoading" customClass="animate-spin h-5 w-5 text-white" />
        <span>Cerca</span>
      </button>
    </div>
    <div class="border border-gray-200 rounded-lg flex flex-col overflow-y-auto">
      <div
        class="text-xs uppercase tracking-wider bg-gray-50 text-gray-500 px-4 py-2 border-b border-gray-200 sticky top-0 z-10"
      >
        Risultati della ricerca
      </div>
      <div class="divide-y divide-gray-100 flex-auto">
        <template v-if="searchResults.length">
          <button
            v-for="(result, index) in searchResults"
            :key="`${result.name}-${index}`"
            @click="selectFood(result)"
            class="w-full text-left p-2.5 hover:bg-gray-50 transition-colors flex justify-between items-center cursor-pointer"
          >
            <div class="flex-1 min-w-0 mr-4">
              <div class="flex flex-col">
                <span class="font-medium text-gray-800 truncate">{{ result.name }}</span>
                <span
                  v-if="result.isGeneric"
                  class="text-sm text-emerald-600 bg-emerald-50 rounded-full px-2 inline-block mt-1 mb-0.5 w-fit"
                >
                  {{ result.brand }}
                </span>
                <span v-else-if="result.brand" class="text-sm text-gray-500 truncate">
                  {{ result.brand }}
                </span>
              </div>
            </div>
            <span class="text-gray-500 whitespace-nowrap">
              {{ Math.round(result.calories) }} kcal
            </span>
          </button>
        </template>
        <template v-else>
          <div class="p-4 text-center text-gray-500">
            <span v-if="isLoading">Ricerca in corso...</span>
            <span v-else-if="searchQuery && !isLoading && searchPerformed"
              >Nessun risultato trovato</span
            >
            <span v-else>Inserisci un termine di ricerca</span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
