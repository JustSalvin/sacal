/**
 * Servizio per interagire con USDA Food Data Central API.
 * Si concentra sui cibi generici (non brandizzati).
 */
const BASE_URL = 'https://api.nal.usda.gov/fdc/v1'
const API_KEY = import.meta.env.VITE_USDA_API_KEY

/**
 * Crea un URL con parametri di query.
 * @param {string} endpoint - L'endpoint API
 * @param {Object} params - Parametri da aggiungere all'URL
 * @returns {URL} URL completo con parametri
 */
const createURL = (endpoint, params = {}) => {
  const url = new URL(`${BASE_URL}/${endpoint}`)
  Object.keys(params).forEach((key) => {
    const value = params[key]
    if (Array.isArray(value)) {
      value.forEach((val) => url.searchParams.append(key, val))
    } else {
      url.searchParams.append(key, value)
    }
  })
  return url
}

/**
 * Estrae i dati nutrizionali dal cibo USDA.
 * @param {Object} food - Oggetto cibo USDA
 * @returns {Object} Dati nutrizionali estratti
 */
const extractNutritionData = (food) => {
  // Oggetto risultato con la stessa struttura di offApi
  const result = {
    calories: 0,
    nutrition: {
      protein: 0,
      carbs: 0,
      fats: 0,
    },
  }

  if (!food.foodNutrients || !Array.isArray(food.foodNutrients)) return result

  const prioritizedNutrients = [
    { type: 'calories', id: 2047, name: 'Energy (Atwater General Factors)' },
    { type: 'calories', id: 1008, name: 'Energy' },
    { type: 'calories', id: 2048, name: 'Energy (Atwater Specific Factors)' },
    { type: 'calories', id: 1062, name: 'Energy (kcal)' },
    { type: 'protein', id: 1003, name: 'Protein' },
    { type: 'carbs', id: 1005, name: 'Carbohydrate, by difference' },
    { type: 'carbs', id: 1050, name: 'Carbohydrate, by summation' },
    { type: 'fats', id: 1004, name: 'Total lipid (fat)' },
    { type: 'fats', id: 2003, name: 'Fat' },
  ]

  for (const nutrient of prioritizedNutrients) {
    if (
      (nutrient.type === 'calories' && result.calories > 0) ||
      (nutrient.type !== 'calories' && result.nutrition[nutrient.type] > 0)
    )
      continue

    const found =
      food.foodNutrients.find((n) => n.nutrientId === nutrient.id && n.value != null) ||
      food.foodNutrients.find((n) => n.nutrientName?.includes(nutrient.name) && n.value != null)

    if (found) {
      if (nutrient.type === 'calories') {
        // Arrotonda le calorie a intero come in offApi
        result.calories = Math.round(parseFloat(found.value))
      } else {
        // Arrotonda a 1 decimale come in offApi
        result.nutrition[nutrient.type] = parseFloat(found.value.toFixed(1))
      }
    }
  }

  return result
}

/**
 * Calcola la rilevanza di un cibo rispetto alla query di ricerca.
 * @param {Object} food - Oggetto cibo USDA
 * @param {string} searchQuery - Query di ricerca
 * @returns {number} Punteggio di rilevanza
 */
const calculateRelevance = (food, searchQuery) => {
  const searchTerms = searchQuery.toLowerCase().split(' ')
  const foodName = (food.description || '').toLowerCase()
  let score = 0

  if (foodName === searchQuery.toLowerCase()) score += 100
  if (foodName.startsWith(searchQuery.toLowerCase())) score += 50
  searchTerms.forEach((term) => {
    if (foodName.includes(term)) score += 25
  })

  return score
}

/**
 * Processa i risultati della ricerca USDA.
 * @param {Array} foods - Array di cibi USDA
 * @param {string} query - Query di ricerca originale
 * @returns {Array} Cibi processati
 */
const processUsdaResults = (foods, query) => {
  return foods
    .map((food) => {
      const { calories, nutrition } = extractNutritionData(food)

      return {
        id: food.fdcId,
        name: food.description,
        brand: 'Alimento generico',
        quantity: 100, // Standardiziamo questo valore come in offApi
        unit: 'g',
        calories,
        nutrition,
        isGeneric: true,
        relevance: calculateRelevance(food, query),
      }
    })
    .filter(
      (food) =>
        food.calories > 0 &&
        (food.nutrition.protein > 0 || food.nutrition.carbs > 0 || food.nutrition.fats > 0),
    )
    .sort((a, b) => b.relevance - a.relevance)
    .map((food) => {
      delete food.relevance
      return food
    })
}

/**
 * Cerca cibi generici nel database USDA.
 * @param {string} query - Query di ricerca
 * @param {number} pageSize - Numero di risultati da restituire
 * @returns {Promise<Array>} Cibi trovati
 */
export const searchGenericFoods = async (query, pageSize = 25) => {
  try {
    const params = {
      query,
      pageSize,
      dataType: ['Foundation', 'SR Legacy'],
      api_key: API_KEY,
    }

    const url = createURL('foods/search', params)
    const response = await fetch(url)

    if (!response.ok) throw new Error(`Errore API USDA: ${response.status} ${response.statusText}`)

    const data = await response.json()
    if (!Array.isArray(data.foods)) {
      console.warn('Formato risposta API non valido: mancano i cibi')
      return []
    }

    return processUsdaResults(data.foods || [], query)
  } catch (error) {
    console.error('Errore durante la ricerca di cibi generici:', error)
    return []
  }
}
