import { promises as fs } from 'fs'
import path from 'path'
import fetch from 'node-fetch'
import process from 'process'

async function translateToItalian(text) {
  console.log(`\t👉 Traduzione: "${text}"`)
  // Usando l'API non ufficiale di Google Translate (più generosa con i limiti)
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=it&dt=t&q=${encodeURIComponent(text)}`

  try {
    // Aggiungo un ritardo casuale tra 200ms e 1000ms per evitare di sovraccaricare l'API
    const delay = 200 + Math.floor(Math.random() * 800)
    await new Promise((resolve) => setTimeout(resolve, delay))

    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`)
    }

    const data = await response.json()
    if (data && data[0] && data[0][0] && data[0][0][0]) {
      const translated = data[0][0][0]
      console.log(`\t✅ Tradotto: "${text}" → "${translated}"`)
      return translated
    } else {
      throw new Error('Formato risposta non valido')
    }
  } catch (error) {
    console.error(`\t❌ Errore nella traduzione: ${error.message}`)
    console.log(`\t⚠️ Fallback al testo originale: "${text}"`)
    return text
  }
}

function determineUnit(food) {
  const description = (food.description || '').toLowerCase()

  // Lista di alimenti che sono sempre solidi anche se contengono parole chiave di liquidi
  const alwaysSolidFoods = [
    'yogurt',
    'cheese',
    'formaggio',
    'ricotta',
    'tuna',
    'tonno',
    'prosciutto',
    'ham',
    'salami',
    'salumi',
    'gelato',
    'ice cream',
    'canned',
    'in scatola',
    'drained',
    'sgocciolat',
    'sliced',
    'affettato',
    'preconfezionato',
    'cottage cheese',
    'cream cheese',
    'solid',
    'solido',
    'butter',
    'burro',
    'preserved',
    'conserva',
  ]

  // Verifica se il cibo è esplicitamente solido indipendentemente dalle parole chiave di liquidi
  for (const solidFood of alwaysSolidFoods) {
    if (description.includes(solidFood)) {
      console.log(`\t📏 Unità: g (identificato come solido: contiene "${solidFood}")`)
      return 'g'
    }
  }

  // Liste più precise di cibi liquidi
  const definitelyLiquid = [
    'milk, fluid',
    'latte, fluido',
    'beverage',
    'bevanda',
    'drink',
    'juice, raw',
    'succo, crudo',
    'water',
    'acqua',
    'broth',
    'brodo',
    'soup, liquid',
    'zuppa liquida',
    'oil',
    'olio',
    'vinegar',
    'aceto',
    'wine',
    'vino',
    'beer',
    'birra',
    'liquor',
    'liquore',
    'coffee, brewed',
    'caffè, preparato',
    'tea, brewed',
    'tè, preparato',
  ]

  // Verifica prima se è sicuramente un liquido
  for (const liquid of definitelyLiquid) {
    if (description.includes(liquid)) {
      console.log(`\t📏 Unità: ml (identificato come liquido: contiene "${liquid}")`)
      return 'ml'
    }
  }

  // Parole chiave che da sole non sono sufficienti per determinare se è liquido
  const liquidKeywords = ['milk', 'soup', 'juice', 'broth', 'water', 'beverage', 'drink']

  // Conteggio quante parole chiave di liquidi sono presenti
  let liquidKeywordCount = 0
  for (const keyword of liquidKeywords) {
    if (description.includes(keyword)) {
      liquidKeywordCount++
    }
  }

  // Se ci sono due o più parole chiave di liquidi, probabilmente è un liquido
  if (liquidKeywordCount >= 2) {
    console.log(
      `\t📏 Unità: ml (probabilmente liquido: contiene ${liquidKeywordCount} parole chiave di liquidi)`,
    )
    return 'ml'
  }

  // Nel dubbio, usa grammi come default
  console.log(`\t📏 Unità: g (default)`)
  return 'g'
}

function getNutrientValue(nutrients, nutrientName, unitName, isLiquid = false) {
  // Prima cerchiamo esattamente con l'unità richiesta
  for (const nutrient of nutrients) {
    const n = nutrient.nutrient
    if (n.name === nutrientName) {
      if (unitName && n.unitName !== unitName) continue
      return nutrient.amount || 0
    }
  }

  // Per i cibi liquidi, possiamo cercare anche i valori per 100ml
  if (isLiquid) {
    for (const nutrient of nutrients) {
      const n = nutrient.nutrient
      if (
        n.name === nutrientName &&
        n.unitName &&
        (n.unitName.toLowerCase().includes('ml') ||
          nutrient.foodNutrientDerivation?.description?.toLowerCase().includes('per 100 ml'))
      ) {
        console.log(
          `\t🧪 Trovato valore per liquido in ml: ${nutrientName} = ${nutrient.amount} ${n.unitName}`,
        )
        return nutrient.amount || 0
      }
    }
  }

  return 0
}

async function convertFoodItem(food, translationCache) {
  const foodId = food.fdcId
    ? food.fdcId.toString()
    : food.ndbNumber
      ? food.ndbNumber.toString()
      : ''

  console.log(`\n🔍 Elaborazione alimento ID ${foodId}: ${food.description || ''}`)

  const unit = determineUnit(food)
  const isLiquid = unit === 'ml'
  const densityFactor = isLiquid ? 1.0 : 1.0 // Approssimazione: 1ml ≈ 1g (per la maggior parte dei liquidi comuni)

  // Esaminiamo la struttura di alcuni nutrienti per debug
  if (food.foodNutrients && food.foodNutrients.length > 0) {
    const sampleNutrient = food.foodNutrients[0]
    console.log(
      `\t📊 Esempio struttura nutriente:`,
      JSON.stringify(
        {
          id: sampleNutrient.id,
          nutrientId: sampleNutrient.nutrient?.id,
          name: sampleNutrient.nutrient?.name,
          unitName: sampleNutrient.nutrient?.unitName,
          derivation: sampleNutrient.foodNutrientDerivation?.description || 'N/A',
        },
        null,
        2,
      ),
    )
  }

  const nutrients = food.foodNutrients || []

  // Estrai i valori nutrizionali considerando se è un liquido
  const calories = getNutrientValue(nutrients, 'Energy', 'kcal', isLiquid)
  const protein = getNutrientValue(nutrients, 'Protein', null, isLiquid)
  const carbs = getNutrientValue(nutrients, 'Carbohydrate, by difference', null, isLiquid)
  const fats = getNutrientValue(nutrients, 'Total lipid (fat)', null, isLiquid)
  const sugars = getNutrientValue(nutrients, 'Sugars, Total', null, isLiquid)
  const saturated_fats = getNutrientValue(nutrients, 'Fatty acids, total saturated', null, isLiquid)
  const salt = getNutrientValue(nutrients, 'Sodium, Na', null, isLiquid)

  // Mostra se sono stati trovati valori specifici per liquidi
  if (isLiquid) {
    console.log(`\t🧪 Valori nutrizionali per ${unit} (densità: ${densityFactor}):`)
    console.log(
      `\t   Calorie: ${calories} kcal, Proteine: ${protein}g, Carboidrati: ${carbs}g, Grassi: ${fats}g`,
    )
  }

  const nameEn = food.description || ''
  let translatedName
  if (translationCache[nameEn]) {
    translatedName = translationCache[nameEn]
    console.log(`\t📂 Nome trovato in cache: "${nameEn}" → "${translatedName}"`)
  } else {
    translatedName = await translateToItalian(nameEn)
    translationCache[nameEn] = translatedName
  }

  return {
    id: foodId,
    name: translatedName,
    brand: 'Alimento generico',
    quantity: 100,
    unit: unit,
    calories: calories,
    nutrition: {
      protein: protein,
      carbs: carbs,
      fats: fats,
      sugars: sugars,
      saturated_fats: saturated_fats,
      salt: salt,
    },
  }
}

async function convertDatabase(inputFile, outputFile) {
  try {
    console.log(`📊 Lettura file database da ${inputFile}...`)
    const data = await fs.readFile(inputFile, 'utf8')
    const jsonData = JSON.parse(data)
    const foods = jsonData.FoundationFoods || []

    console.log(`📈 Trovati ${foods.length} alimenti da elaborare`)
    console.log(
      `⏱️  Tempo stimato: ${Math.round((foods.length * 1.5) / 60)} - ${Math.round((foods.length * 3) / 60)} minuti (1.5-3 secondi per alimento)`,
    )

    const translationCache = {}
    const convertedFoods = []

    let processed = 0
    const startTime = Date.now()

    for (const food of foods) {
      const converted = await convertFoodItem(food, translationCache)
      convertedFoods.push(converted)

      processed++
      if (processed % 10 === 0 || processed === foods.length) {
        const percentComplete = ((processed / foods.length) * 100).toFixed(1)
        const elapsedMinutes = ((Date.now() - startTime) / 60000).toFixed(1)
        const estimatedTotalMinutes = ((elapsedMinutes / percentComplete) * 100).toFixed(1)
        const remainingMinutes = (estimatedTotalMinutes - elapsedMinutes).toFixed(1)

        console.log(`🔄 Progresso: ${processed}/${foods.length} (${percentComplete}%)`)
        console.log(
          `⏱️  Tempo: ${elapsedMinutes} min trascorsi, circa ${remainingMinutes} min rimanenti`,
        )
      }
    }

    console.log(`\n💾 Scrittura risultati su ${outputFile}...`)
    await fs.writeFile(outputFile, JSON.stringify(convertedFoods, null, 2), 'utf8')

    const totalMinutes = ((Date.now() - startTime) / 60000).toFixed(1)
    console.log(
      `✅ Conversione completata in ${totalMinutes} minuti! File salvato come: ${outputFile}`,
    )
    console.log(
      `📊 Statistiche: ${processed} alimenti elaborati, ${Object.keys(translationCache).length} traduzioni uniche`,
    )
  } catch (error) {
    console.error('❌ Errore durante la conversione:', error)
  }
}

const inputFilePath = path.join(process.cwd(), 'foundationDownload.json')
const outputFilePath = path.join(process.cwd(), 'convertedFoods.json')

convertDatabase(inputFilePath, outputFilePath)
