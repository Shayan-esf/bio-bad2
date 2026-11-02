export function sumMacros(items) {
  return items.reduce(
    (acc, it) => {
      acc.kcal += it.kcal || 0
      acc.protein += it.protein || 0
      acc.carbs += it.carbs || 0
      acc.fat += it.fat || 0
      return acc
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )
}

export function sumDayMeals(meals) {
  let kcal = 0, protein = 0, carbs = 0, fat = 0
  const allMeals = meals || {}
  Object.values(allMeals).forEach(mealList => {
    if (Array.isArray(mealList)) {
      mealList.forEach(it => {
        kcal += it.kcal || 0
        protein += it.protein || 0
        carbs += it.carbs || 0
        fat += it.fat || 0
      })
    }
  })
  return { kcal, protein, carbs, fat }
}
