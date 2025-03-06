/**
 * API per la ricerca e il recupero di dati sugli alimenti.
 * Orchestra le chiamate a OpenFoodFacts e USDA.
 *
 * Struttura standardizzata dei dati alimentari:
 * {
 *   id: string,
 *   name: string,
 *   brand: string,
 *   isGeneric: boolean,
 *   calories: number,         // sempre a livello root
 *   nutrition: {              // solo i macronutrienti
 *     protein: number,
 *     carbs: number,
 *     fats: number,
 *   },
 *   ...
 * }
 */
import { searchPackagedFoods } from '@/services/offApi'
// Importazione di searchGenericFoods commentata temporaneamente
// import { searchGenericFoods } from '@/services/usdaApi'

export const searchFood = async (query, locale = 'it') => {
  if (!query?.trim()) return []
  try {
    // Esecuzione in parallelo delle ricerche
    const packagedResult = await Promise.resolve(searchPackagedFoods(query, locale))

    // Ricerca di cibi generici USDA commentata temporaneamente
    // const genericResult = await Promise.resolve(searchGenericFoods(query))

    const packagedFoods = packagedResult || []

    // Risultati cibi generici commentati temporaneamente
    // const genericFoods = genericResult || []

    // Combinazione dei risultati (solo packagedFoods attivi)
    // return [...genericFoods, ...packagedFoods]
    return [...packagedFoods]
  } catch (error) {
    console.error('Errore durante la ricerca del cibo:', error)
    return []
  }
}
