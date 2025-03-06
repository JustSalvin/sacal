export function useFoodQuantity() {
  const calculateNutrition = (nutrition, ratio) => {
    if (!nutrition) return { protein: 0, carbs: 0, fats: 0 }
    return {
      protein: parseFloat((nutrition.protein * ratio || 0).toFixed(1)),
      carbs: parseFloat((nutrition.carbs * ratio || 0).toFixed(1)),
      fats: parseFloat((nutrition.fats * ratio || 0).toFixed(1)),
    }
  }
  return {
    calculateNutrition,
  }
}
