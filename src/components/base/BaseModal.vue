<script setup>
import IconClose from '../icons/IconClose.vue'
import { ref, watch, computed, onBeforeUnmount } from 'vue'

const props = defineProps({
  isVisible: Boolean,
  title: String,
  size: {
    type: String,
    default: 'full',
    validator: (value) => ['sm', 'md', 'lg', 'full'].includes(value),
  },
})

defineEmits(['close'])

// Aggiunge un ritardo per l'animazione di opacità
const isOpaque = ref(false)

const modalSizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'max-w-sm'
    case 'md':
      return 'max-w-md'
    case 'lg':
      return 'max-w-lg'
    default:
      return 'max-w-3xl'
  }
})

// Memorizza lo stato originale dello scroll
let originalOverflow

const lockScroll = () => {
  // Memorizza lo stato originale
  originalOverflow = document.documentElement.style.overflow
  // Applica il blocco direttamente all'elemento HTML
  document.documentElement.style.overflow = 'hidden'
}

const unlockScroll = () => {
  // Ripristina lo stato originale
  document.documentElement.style.overflow = originalOverflow || ''
}

watch(
  () => props.isVisible,
  (newVal) => {
    if (newVal) {
      // Blocca lo scroll immediatamente
      lockScroll()
      // Piccolo ritardo per permettere al DOM di essere aggiornato
      setTimeout(() => {
        isOpaque.value = true
      }, 1)
    } else {
      // Sblocca lo scroll
      unlockScroll()
      isOpaque.value = false
    }
  },
  { immediate: true },
)

// Cleanup
onBeforeUnmount(() => {
  unlockScroll()
})
</script>

<template>
  <Teleport to="body">
    <div v-if="isVisible" class="fixed inset-0 z-50">
      <!-- Overlay di sfondo con transizione (click per chiudere) -->
      <div
        class="absolute inset-0 bg-black/20 transition-opacity"
        :class="isOpaque ? 'opacity-100' : 'opacity-0'"
        @click="$emit('close')"
      ></div>

      <!-- Contenuto del modale -->
      <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          class="bg-white rounded-xl shadow-lg w-full mx-4 flex flex-col transition-opacity pointer-events-auto"
          :class="[
            modalSizeClass,
            isOpaque ? 'opacity-100' : 'opacity-0',
            size === 'full' ? 'h-[calc(100vh-2rem)]' : 'max-h-[calc(100vh-2rem)]',
          ]"
        >
          <!-- Header -->
          <div class="p-6 flex justify-between items-center border-b border-gray-200">
            <h3 class="text-lg font-semibold text-gray-800">{{ title }}</h3>
            <button
              @click="$emit('close')"
              class="text-gray-600 p-2.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <IconClose customClass="h-5 w-5" />
            </button>
          </div>

          <!-- Content -->
          <div class="p-6 overflow-y-auto flex-1">
            <slot></slot>
          </div>

          <!-- Footer -->
          <div v-if="$slots.footer" class="p-6 border-t border-gray-200">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
