import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_DIET_PLAN,
  syncRegimenToGoals,
  duplicateDayRegimen,
} from '@domains/nutrition/lib/diet/diet-service.js'
import { ensureActiveDietPlan } from '@domains/nutrition/lib/diet/diet-plan-model.js'
import { logSingleMealSlotToCalories } from '@domains/nutrition/lib/diet/diet-tools-model.js'

export function useDietToolsActions({
  update,
  toast,
  isFa,
  selectedDayIdx,
  currentDayIdx,
  activeDayRegimen,
  syncToBackend,
}) {
  const handleLogSingleMeal = (slotKey, slotItems, slotLabel) => {
    if (selectedDayIdx !== currentDayIdx) return
    const iso = todayISO()
    let count = 0
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      const dayLogs = draft.calories.days[iso] || { breakfast: [], lunch: [], dinner: [], snack: [] }
      const { updatedLogs, loggedCount } = logSingleMealSlotToCalories(dayLogs, slotKey, slotItems)
      draft.calories.days[iso] = updatedLogs
      count = loggedCount
      if (activeDayRegimen) {
        draft.calories.goals = syncRegimenToGoals(draft, activeDayRegimen)
      }
    })
    toast(
      count > 0
        ? (isFa ? `وعدهٔ ${slotLabel} در مصرف امروز ثبت شد` : `${slotLabel} logged to today`)
        : (isFa ? `وعدهٔ ${slotLabel} قبلاً ثبت شده است` : `${slotLabel} already logged`)
    )
  }

  const handleReplaceMealItem = (slotKey, itemIndex, nextItem) => {
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (!targetPlan.weeklyDays) targetPlan.weeklyDays = {}
      const curDay = targetPlan.weeklyDays[selectedDayIdx] || DEFAULT_DIET_PLAN.weeklyDays[selectedDayIdx]
      const nextMeals = { ...(curDay.meals || {}) }
      const nextList = [...(nextMeals[slotKey] || [])]
      nextList[itemIndex] = nextItem
      nextMeals[slotKey] = nextList
      targetPlan.weeklyDays[selectedDayIdx] = { ...curDay, meals: nextMeals }
      targetPlan.updatedAt = new Date().toISOString().split('T')[0]
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? `«${nextItem.name}» جایگزین شد` : `Replaced with ${nextItem.name}`)
  }

  const handleCopyToMultipleDays = (fromIdx, targetIndices) => {
    if (!Array.isArray(targetIndices) || targetIndices.length === 0) return
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      let current = targetPlan
      for (const toIdx of targetIndices) {
        current = duplicateDayRegimen(current, fromIdx, toIdx)
      }
      targetPlan.weeklyDays = current.weeklyDays
      targetPlan.updatedAt = current.updatedAt
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? `برنامه در ${toPersianDigits(targetIndices.length)} روز کپی شد` : `Copied to ${targetIndices.length} days`)
  }

  const handleApplyTdeeTargets = (result, scope = 'week') => {
    let savedTarget = null
    const targetDayIndices = scope === 'week' ? [0, 1, 2, 3, 4, 5, 6] : [currentDayIdx]
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (!targetPlan.weeklyDays) targetPlan.weeklyDays = {}
      for (const idx of targetDayIndices) {
        const cur = targetPlan.weeklyDays[idx] || DEFAULT_DIET_PLAN.weeklyDays[idx]
        targetPlan.weeklyDays[idx] = {
          ...cur,
          targetKcal: result.targetKcal,
          proteinGrams: result.proteinGrams,
          carbsGrams: result.carbsGrams,
          fatGrams: result.fatGrams,
        }
      }
      targetPlan.updatedAt = new Date().toISOString().split('T')[0]
      savedTarget = JSON.parse(JSON.stringify(targetPlan))

      if (!draft.calories) draft.calories = {}
      draft.calories.goals = syncRegimenToGoals(draft, targetPlan.weeklyDays[currentDayIdx])
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(
      scope === 'week'
        ? (isFa ? `هدف ${toPersianDigits(result.targetKcal)} کالری روی کل هفته اعمال شد` : `${result.targetKcal} kcal applied to full week`)
        : (isFa ? `هدف ${toPersianDigits(result.targetKcal)} کالری روی امروز اعمال شد` : `${result.targetKcal} kcal applied to today`)
    )
  }

  const handleApplyCalorieBanking = preview => {
    if (!preview?.days?.length) return
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (!targetPlan.weeklyDays) targetPlan.weeklyDays = {}
      for (const d of preview.days) {
        const cur = targetPlan.weeklyDays[d.idx] || DEFAULT_DIET_PLAN.weeklyDays[d.idx]
        targetPlan.weeklyDays[d.idx] = { ...cur, targetKcal: d.nextKcal }
      }
      targetPlan.updatedAt = new Date().toISOString().split('T')[0]
      savedTarget = JSON.parse(JSON.stringify(targetPlan))

      if (!draft.calories) draft.calories = {}
      draft.calories.goals = syncRegimenToGoals(draft, targetPlan.weeklyDays[currentDayIdx])
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? 'تراز بانک کالری روی کل هفته اعمال شد' : 'Calorie banking applied to week')
  }

  const handleUpdateMealTiming = nextTiming => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.mealTiming = nextTiming
    })
  }

  const handleUpdatePrepChecklist = nextChecklist => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.prepChecklist = nextChecklist
    })
  }

  const handleToggleGroceryChecked = itemId => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      const prev = Array.isArray(draft.dietPlan.groceryChecked) ? draft.dietPlan.groceryChecked : []
      draft.dietPlan.groceryChecked = prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    })
  }

  const handleClearGroceryChecked = () => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.groceryChecked = []
    })
  }

  const handleAddSatietyLog = entry => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      const prev = Array.isArray(draft.dietPlan.satietyLogs) ? draft.dietPlan.satietyLogs : []
      draft.dietPlan.satietyLogs = [entry, ...prev].slice(0, 60)
    })
    toast(isFa ? 'وضعیت سیری و هضم ثبت شد' : 'Satiety & digestion logged')
  }

  const handleDeleteSatietyLog = logId => {
    update(draft => {
      if (!draft.dietPlan?.satietyLogs) return
      draft.dietPlan.satietyLogs = draft.dietPlan.satietyLogs.filter(item => item.id !== logId)
    })
    toast(isFa ? 'مورد حذف شد' : 'Entry removed')
  }

  return {
    handleLogSingleMeal,
    handleReplaceMealItem,
    handleCopyToMultipleDays,
    handleApplyTdeeTargets,
    handleApplyCalorieBanking,
    handleUpdateMealTiming,
    handleUpdatePrepChecklist,
    handleToggleGroceryChecked,
    handleClearGroceryChecked,
    handleAddSatietyLog,
    handleDeleteSatietyLog,
  }
}
