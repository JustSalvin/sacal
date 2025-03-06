/**
 * Servizio per interagire con OpenFoodFacts API.
 * Gestisce la ricerca e il recupero di prodotti alimentari confezionati.
 */
const BASE_URL = 'https://world.openfoodfacts.org'

/**
 * Estrae i dati nutrizionali dal prodotto.
 * Versione ottimizzata per utilizzare direttamente i dati già calcolati dall'API quando disponibili.
 */
export const extractNutritionData = (product, useServingSize = false) => {
  if (!product?.nutriments) {
    return { calories: 0, nutrition: { protein: 0, carbs: 0, fats: 0 } }
  }

  const nutriments = product.nutriments
  const suffix = useServingSize ? '_serving' : '_100g'

  // Usa direttamente le calorie già calcolate, con fallback appropriato
  const calories = Math.round(
    nutriments[`energy-kcal${suffix}`] ||
      nutriments[`energy${suffix}`] / 4.184 || // Conversione kJ -> kcal se necessario
      0,
  )

  // Usa direttamente i macronutrienti già calcolati
  const nutrition = {
    protein: parseFloat((nutriments[`proteins${suffix}`] || 0).toFixed(1)),
    carbs: parseFloat((nutriments[`carbohydrates${suffix}`] || 0).toFixed(1)),
    fats: parseFloat((nutriments[`fat${suffix}`] || 0).toFixed(1)),
  }

  return { calories, nutrition }
}

const calculateRelevance = (product, searchQuery) => {
  const searchTerms = searchQuery.toLowerCase().split(' ')
  const productName = (product.product_name || '').toLowerCase()
  let score = 0
  if (productName === searchQuery.toLowerCase()) score += 100
  if (productName.startsWith(searchQuery.toLowerCase())) score += 50
  searchTerms.forEach((term) => {
    if (productName.includes(term)) score += 25
  })
  return score
}

export const searchPackagedFoods = async (query, locale = 'it') => {
  try {
    const url = `${BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(
      query,
    )}&search_simple=1&action=process&json=true&page_size=25&lc=${locale}&sort_by=popularity_key&tagtype_0=languages&tag_contains_0=contains&tag_0=${locale}`
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Errore API: ${response.status} ${response.statusText}`)
    const data = await response.json()
    if (!Array.isArray(data.products)) {
      console.warn('Formato risposta API non valido: mancano i prodotti')
      return []
    }

    return data.products
      .filter((product) => product.product_name && product.nutriments)
      .map((product) => {
        console.log(product)
        const unit = product.product_quantity_unit || product.serving_quantity_unit || 'g'

        // Estrai dati nutrizionali
        const { calories, nutrition } = extractNutritionData(product)
        console.log(product.nutriments)

        return {
          id: product.code || product._id,
          name: product.product_name,
          brand: product.brands,
          quantity: 100, // TODO: Modularla se si usa serving size
          unit,
          calories,
          nutrition,
          isGeneric: false,
          relevance: calculateRelevance(product, query),
        }
      })
      .filter(
        (product) =>
          product.calories > 0 &&
          (product.nutrition.protein > 0 ||
            product.nutrition.carbs > 0 ||
            product.nutrition.fats > 0),
      )
      .sort((a, b) => b.relevance - a.relevance)
      .map((product) => {
        delete product.relevance
        return product
      })
  } catch (error) {
    console.error('Errore durante la ricerca di cibi confezionati:', error)
    return []
  }
}
