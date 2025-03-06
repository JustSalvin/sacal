import { defineStore } from 'pinia'
import { useFoodQuantity } from '@/composables/useFoodQuantity'

const { parseQuantity, calculateNutrition } = useFoodQuantity()

export const MEALS = [
  { id: 1, name: 'Colazione', calories: 0, foods: [] },
  { id: 2, name: 'Pranzo', calories: 0, foods: [] },
  { id: 3, name: 'Cena', calories: 0, foods: [] },
  { id: 4, name: 'Snack', calories: 0, foods: [] },
]

const createEmptyStats = () => ({
  calories: 0,
  protein: 0,
  carbs: 0,
  fats: 0,
})

export const useNutritionStore = defineStore('nutrition', {
  state: () => ({
    dailyStats: createEmptyStats(),
    dailyGoal: { calories: 2000, protein: 150, carbs: 250, fats: 65 },
    // Cloniamo l’array dei pasti per non modificare l’originale
    meals: MEALS.map((meal) => ({ ...meal })),
  }),
  getters: {
    totalCalories: (state) => state.dailyStats.calories,
    remainingCalories: (state) => state.dailyGoal.calories - state.dailyStats.calories,
    caloriesPercentage: (state) =>
      Math.round((state.dailyStats.calories / state.dailyGoal.calories) * 100),
    macrosPercentages: (state) => ({
      protein: Math.round((state.dailyStats.protein / state.dailyGoal.protein) * 100),
      carbs: Math.round((state.dailyStats.carbs / state.dailyGoal.carbs) * 100),
      fats: Math.round((state.dailyStats.fats / state.dailyGoal.fats) * 100),
    }),
  },
  actions: {
    _updateDailyStats(nutrition, calories, isAdding = true) {
      const multiplier = isAdding ? 1 : -1
      this.dailyStats.calories += calories * multiplier
      this.dailyStats.protein += (nutrition.protein || 0) * multiplier
      this.dailyStats.carbs += (nutrition.carbs || 0) * multiplier
      this.dailyStats.fats += (nutrition.fats || 0) * multiplier
    },
    addFoodToDiary(food) {
      // Se l'ID del pasto è 'new', lo interpreta come Snack (id: 4)
      this.addFood({ mealId: food.mealId === 'new' ? 4 : food.mealId, food: { ...food } })
    },
    addFood({ mealId, food }) {
      const meal = this.meals.find((m) => m.id === mealId)
      if (!meal) return
      meal.foods.push(food)
      meal.calories += food.calories
      this._updateDailyStats(food.nutrition, food.calories)
    },
    removeFood({ mealId, foodIndex }) {
      const meal = this.meals.find((m) => m.id === mealId)
      if (!meal) return
      const food = meal.foods[foodIndex]
      meal.calories -= food.calories
      this._updateDailyStats(food.nutrition, food.calories, false)
      meal.foods.splice(foodIndex, 1)
    },
    updateFoodQuantity({ mealId, foodIndex, newQuantity }) {
      const meal = this.meals.find((m) => m.id === mealId)
      if (!meal) return
      const food = meal.foods[foodIndex]
      const oldQty = parseQuantity(food.quantity)
      const newQty = { value: parseFloat(newQuantity), unit: oldQty.unit }
      const ratio = newQty.value / oldQty.value

      // Rimuove i vecchi valori
      meal.calories -= food.calories
      this._updateDailyStats(food.nutrition, food.calories, false)

      // Aggiorna i valori in base al nuovo rapporto
      food.calories = Math.round(food.calories * ratio)
      food.nutrition = calculateNutrition(food.nutrition, ratio)
      food.quantity = `${newQty.value}${newQty.unit}`

      // Aggiunge i nuovi valori
      meal.calories += food.calories
      this._updateDailyStats(food.nutrition, food.calories)
    },
    updateFood({ mealId, foodIndex, updatedFood }) {
      const meal = this.meals.find((m) => m.id === mealId)
      if (!meal) return
      const oldFood = meal.foods[foodIndex]
      if (updatedFood.mealId !== mealId) {
        this.removeFood({ mealId, foodIndex })
        this.addFood({ mealId: updatedFood.mealId, food: updatedFood })
        return
      }
      meal.calories -= oldFood.calories
      this._updateDailyStats(oldFood.nutrition, oldFood.calories, false)
      meal.foods[foodIndex] = updatedFood
      meal.calories += updatedFood.calories
      this._updateDailyStats(updatedFood.nutrition, updatedFood.calories)
    },
    setDailyGoal(goal) {
      this.dailyGoal = { ...this.dailyGoal, ...goal }
    },
    resetDailyStats() {
      this.dailyStats = createEmptyStats()
      this.meals.forEach((meal) => {
        meal.calories = 0
        meal.foods = []
      })
    },
  },
})
