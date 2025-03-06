# Linee Guida per il Codice - CalAI

Questo documento definisce le linee guida di stile e organizzazione del codice da seguire durante lo sviluppo e la manutenzione dell'applicazione CalAI.

## Principi Generali

1. **Leggibilità**: Il codice deve essere facile da leggere e comprendere, con nomi significativi e strutture logiche chiare.
2. **Modularità**: Preferire componenti piccoli e riutilizzabili con responsabilità ben definite.
3. **Manutenibilità**: Scrivere codice pensando alla manutenzione futura, documentando le parti complesse.
4. **Consistenza**: Mantenere uno stile di codice coerente in tutto il progetto.

## Struttura dei Componenti Vue

### Organizzazione dei File

```
src/
├── assets/           # Risorse statiche (immagini, font, ecc.)
├── components/       # Componenti riutilizzabili
│   ├── base/         # Componenti UI di base (button, input, ecc.)
│   ├── features/     # Componenti specifici per le feature
│   │   ├── diary/    # Componenti per il diario alimentare
│   │   ├── food-selector/ # Componenti per la selezione degli alimenti
│   │   └── stats/    # Componenti per le statistiche
│   ├── icons/        # Componenti icone
│   └── layout/       # Componenti di layout (header, footer, ecc.)
├── composables/      # Composable functions
├── config/           # Configurazioni dell'applicazione
├── router/           # Configurazione del router
├── services/         # Servizi e chiamate API
├── stores/           # Store Pinia
└── views/            # Pagine/viste dell'applicazione
```

### Struttura dei Componenti

Utilizzare la sintassi `<script setup>` di Vue 3 per i componenti:

```vue
<script setup>
// 1. Imports (Vue API, composables, componenti)
import { ref, computed, watch } from 'vue'
import { useStore } from '@/stores/store'
import ChildComponent from './ChildComponent.vue'

// 2. Props e definizione eventi
const props = defineProps({...})
const emit = defineEmits([...])

// 3. Stato e composables
const store = useStore()
const localState = ref(...)

// 4. Computed properties
const computed1 = computed(() => {...})

// 5. Metodi
const handleEvent = () => {...}

// 6. Watchers
watch(() => {...}, () => {...})

// 7. Lifecycle hooks
onMounted(() => {...})
</script>

<template>
  <!-- Template strutturato con commenti per sezioni principali -->
</template>

<style scoped>
/* Stili CSS specifici del componente */
</style>
```

## Convenzioni di Naming

1. **Componenti**: PascalCase (es. `FoodSelector.vue`)
2. **Props e metodi**: camelCase (es. `initialValue`, `handleSubmit`)
3. **Nomi file componenti**: PascalCase (es. `CaloriesStats.vue`)
4. **Eventi emessi**: kebab-case (es. `@food-added`, `@update-quantity`)

## Documentazione del Codice

Documentare il codice con commenti JSDoc per funzioni e componenti:

```js
/**
 * Calcola le calorie per una data quantità di alimento
 * @param {Object} food - L'oggetto alimento
 * @param {number} quantity - La quantità in grammi
 * @returns {number} Il valore calorico calcolato
 */
const calculateCalories = (food, quantity) => {
  // ...
}
```

Includere commenti per sezioni importanti del template:

```vue
<template>
  <!-- Header sezione -->
  <div>...</div>

  <!-- Contenuto principale -->
  <div>...</div>
</template>
```

## Best Practices

### Performance

1. Usare `v-memo` per le liste che non cambiano frequentemente
2. Evitare computed properties e watchers eccessivi
3. Usare `shallowRef` per oggetti complessi che non necessitano di reattività profonda

### Gestione dello Stato

1. Usare Pinia per lo stato globale
2. Mantenere lo stato locale nei componenti quando possibile
3. Usare props per passare dati top-down
4. Usare eventi per comunicare bottom-up

### Rifattorizzazione

Quando un componente supera le ~200 righe di codice o gestisce troppe responsabilità, considerare la scomposizione in componenti più piccoli.

## Linting e Formattazione

Utilizzare ESLint e Prettier con le configurazioni definite nel progetto per garantire che tutto il codice segua queste linee guida.

## Risorse Aggiuntive

- [Vue.js Style Guide](https://vuejs.org/style-guide/)
- [Vue Composition API Documentation](https://vuejs.org/guide/extras/composition-api-faq.html)
- [Pinia Documentation](https://pinia.vuejs.org/)
