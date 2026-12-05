import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { syncRegimenToGoals, populateDayWithRegimen } from '@domains/nutrition/index.js'
import { hydrationOf, withWaterLogged } from '@domains/nutrition/lib/hydration/hydration-model.js'

export function createCalorieHandlers({
  update,
  toast,
  selectedDate,
  syncWithRegimen,
  todayRegimenData,
  setTargetSlot,
  setSelectedFoodForPortion,
  setEditingItemInfo,
  setActiveFlow,
  setShowScanComingSoon,
}) {
  // --- Handlers ---
  const handleToggleSyncRegimen = () => {
    const nextVal = !syncWithRegimen
    update(draft => {
      if (!draft.calories) draft.calories = {}
      draft.calories.syncWithRegimen = nextVal
      if (nextVal && todayRegimenData?.regimen) {
        const curLogs = draft.calories.days?.[selectedDate] || {
          breakfast: [],
          lunch: [],
          dinner: [],
          snack: [],
        }
        draft.calories.days = draft.calories.days || {}
        draft.calories.days[selectedDate] = populateDayWithRegimen(curLogs, todayRegimenData.regimen)
        draft.calories.goals = syncRegimenToGoals(draft, todayRegimenData.regimen)
      }
    })
    if (nextVal) {
      toast?.('کالری‌شمار بر اساس رژیم غذایی همگام شد')
    } else {
      toast?.('همگام‌سازی با رژیم غیرفعال شد')
    }
  }

  const handleToggleConsumed = (slotKey, itemId) => {
    let toggledItem = null
    let nextState = false
    update(draft => {
      if (!draft.calories?.days?.[selectedDate]?.[slotKey]) return
      const list = draft.calories.days[selectedDate][slotKey]
      const item = list.find(i => i.id === itemId)
      if (item) {
        nextState = item.consumed === false ? true : false
        item.consumed = nextState
        toggledItem = item
      }
    })
    if (toggledItem) {
      toast?.(
        nextState
          ? `«${toggledItem.nameFa || toggledItem.name}» میل شد و در کالری مصرفی محاسبه گشت`
          : `«${toggledItem.nameFa || toggledItem.name}» به حالت در انتظار مصرف تغییر کرد`
      )
    }
  }

  const handleOpenScan = (slot = 'lunch') => {
    setTargetSlot(slot)
    // The camera flow is wired but not finished, so every scan entry (the quick-action
    // card and the per-slot scan buttons) opens the release notice instead of 'scan'.
    setShowScanComingSoon(true)
  }

  const handleOpenManual = (slot = 'lunch') => {
    setTargetSlot(slot)
    setActiveFlow('manual')
  }

  const handleOpenSuggest = (slot = 'lunch') => {
    setTargetSlot(slot)
    setActiveFlow('suggest')
  }

  const handleSelectItemForPortion = (food, slot) => {
    setTargetSlot(slot)
    setSelectedFoodForPortion(food)
    setEditingItemInfo(null)
    setActiveFlow('portion')
  }

  const handleEditItem = (slotKey, item) => {
    setTargetSlot(slotKey)
    setSelectedFoodForPortion({
      id: item.foodId,
      nameFa: item.nameFa,
      icon: item.icon,
      kcalPer100g: item.grams > 0 ? Math.round((item.kcal / item.grams) * 100) : 150,
      proteinPer100g: item.grams > 0 ? Number(((item.protein / item.grams) * 100).toFixed(1)) : 10,
      carbsPer100g: item.grams > 0 ? Number(((item.carbs / item.grams) * 100).toFixed(1)) : 20,
      fatPer100g: item.grams > 0 ? Number(((item.fat / item.grams) * 100).toFixed(1)) : 5,
    })
    setEditingItemInfo({
      existingLogId: item.id,
      initialAmount: item.amount,
      initialUnit: item.unit,
    })
    setActiveFlow('portion')
  }

  const handleDeleteItem = (slotKey, itemId) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) draft.calories.days[selectedDate] = {}
      const list = draft.calories.days[selectedDate][slotKey] || []
      draft.calories.days[selectedDate][slotKey] = list.filter(i => i.id !== itemId)
    })
    toast?.('غذا از وعده حذف شد')
  }

  const handleSavePortion = (slotKey, logItem) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) {
        draft.calories.days[selectedDate] = { breakfast: [], lunch: [], dinner: [], snack: [] }
      }
      const list = draft.calories.days[selectedDate][slotKey] || []
      const existingIdx = list.findIndex(i => i.id === logItem.id)
      if (existingIdx >= 0) {
        list[existingIdx] = logItem
      } else {
        list.push(logItem)
      }
      draft.calories.days[selectedDate][slotKey] = list
    })
    toast?.('غذا با موفقیت در وعده ثبت شد')
  }

  const handleConfirmScanItems = (slotKey, items) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) {
        draft.calories.days[selectedDate] = { breakfast: [], lunch: [], dinner: [], snack: [] }
      }
      const list = draft.calories.days[selectedDate][slotKey] || []
      draft.calories.days[selectedDate][slotKey] = [...list, ...items]
    })
    toast?.(`${toFaNum(items.length)} قلم غذا توسط هوش مصنوعی ثبت شد`)
  }

  const handleApplySuggestion = (slotKey, suggestion) => {
    const items = suggestion.items.map((it, idx) => ({
      id: `sug_${Date.now()}_${idx}`,
      foodId: `custom_${idx}`,
      nameFa: it.nameFa,
      amount: 1,
      unit: 'piece',
      grams: 100,
      kcal: it.kcal,
      protein: Math.round(suggestion.protein / suggestion.items.length),
      carbs: Math.round(suggestion.carbs / suggestion.items.length),
      fat: Math.round(suggestion.fat / suggestion.items.length),
      icon: '🍲',
    }))

    handleConfirmScanItems(slotKey, items)
  }

  const handleUpdateWater = (glasses) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.waterGlassesByDate) draft.calories.waterGlassesByDate = {}
      draft.calories.waterGlassesByDate[selectedDate] = glasses

      if (!draft.hydration) draft.hydration = {}
      if (!draft.hydration[selectedDate]) draft.hydration[selectedDate] = {}
      draft.hydration[selectedDate].total = glasses * 250
      draft.hydration[selectedDate]._ts = Date.now()
    })
  }

  const handleLogWaterMl = (deltaMl, type = 'glass') => {
    const amount = Math.round(Number(deltaMl) || 0)
    if (!amount) return
    update(draft => {
      if (amount > 0) {
        const next = withWaterLogged(draft, selectedDate, amount, type)
        draft.hydration = next.hydration
      } else {
        const cur = hydrationOf(draft, selectedDate)
        const nextTotal = Math.max(0, cur.total + amount)
        if (!draft.hydration) draft.hydration = {}
        const dayEntry = draft.hydration[selectedDate] || {}
        draft.hydration[selectedDate] = {
          ...dayEntry,
          total: nextTotal,
          target: dayEntry.target || cur.target,
          logs: Array.isArray(dayEntry.logs) ? dayEntry.logs.slice(0, -1) : [],
          _ts: Date.now(),
        }
      }
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.waterGlassesByDate) draft.calories.waterGlassesByDate = {}
      const updatedTotal = draft.hydration?.[selectedDate]?.total || 0
      draft.calories.waterGlassesByDate[selectedDate] = Math.round(updatedTotal / 250)
    })
    toast?.(
      amount > 0
        ? `+${toFaNum(amount)} میلی‌لیتر آب ثبت شد`
        : `${toFaNum(Math.abs(amount))} میلی‌لیتر از آب امروز کم شد`
    )
  }

  const handleSaveGoals = ({ goals: newGoals, profile: newProfile }) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (newGoals) draft.calories.goals = { ...(draft.calories.goals || {}), ...newGoals }
      if (newProfile) draft.calories.profile = { ...(draft.calories.profile || {}), ...newProfile }
      if (newGoals?.fiberGrams && draft.glp1?.protocol) {
        draft.glp1.protocol.dailyFiberGoalG = Number(newGoals.fiberGrams)
      }
    })
    toast?.('اهداف کالری و درشت‌مغذی‌ها به‌روزرسانی شد')
  }

  const handleRepeatYesterday = (yesterdayLogs) => {
    if (!yesterdayLogs) return
    const slots = ['breakfast', 'lunch', 'dinner', 'snack']
    let addedCount = 0
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) {
        draft.calories.days[selectedDate] = { breakfast: [], lunch: [], dinner: [], snack: [] }
      }
      for (const slot of slots) {
        const prevItems = Array.isArray(yesterdayLogs[slot]) ? yesterdayLogs[slot] : []
        const curItems = Array.isArray(draft.calories.days[selectedDate][slot]) ? draft.calories.days[selectedDate][slot] : []
        const existingNames = new Set(curItems.map(i => i.nameFa || i.name))
        for (const item of prevItems) {
          const name = item.nameFa || item.name
          if (!name || existingNames.has(name)) continue
          curItems.push({
            ...item,
            id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            consumed: true,
          })
          existingNames.add(name)
          addedCount += 1
        }
        draft.calories.days[selectedDate][slot] = curItems
      }
    })
    toast?.(addedCount > 0 ? `${toFaNum(addedCount)} مورد از وعده‌های دیروز اضافه شد` : 'وعده‌های دیروز قبلاً ثبت شده‌اند')
  }

  const handleQuickAddFrequentFood = (foodItem, slotKey = 'snack') => {
    if (!foodItem) return
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) {
        draft.calories.days[selectedDate] = { breakfast: [], lunch: [], dinner: [], snack: [] }
      }
      const list = Array.isArray(draft.calories.days[selectedDate][slotKey])
        ? draft.calories.days[selectedDate][slotKey]
        : []
      list.push({
        ...foodItem,
        id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        consumed: true,
      })
      draft.calories.days[selectedDate][slotKey] = list
    })
    toast?.(`«${foodItem.nameFa || foodItem.name}» به امروز اضافه شد`)
  }

  const handleQuickAddMacros = ({ slotKey = 'snack', nameFa, kcal, protein = 0, carbs = 0, fat = 0, contextTag = null }) => {
    const safeKcal = Math.max(1, Math.round(Number(kcal) || 0))
    const label = (nameFa || '').trim() || 'ثبت سریع کالری'
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) {
        draft.calories.days[selectedDate] = { breakfast: [], lunch: [], dinner: [], snack: [] }
      }
      const list = Array.isArray(draft.calories.days[selectedDate][slotKey])
        ? draft.calories.days[selectedDate][slotKey]
        : []
      list.push({
        id: `qmacro_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        foodId: 'quick_macro',
        nameFa: label,
        amount: 1,
        unit: 'serving',
        grams: 100,
        kcal: safeKcal,
        protein: Math.max(0, Number(protein) || 0),
        carbs: Math.max(0, Number(carbs) || 0),
        fat: Math.max(0, Number(fat) || 0),
        fiber: 0,
        sugar: 0,
        sodium: 0,
        icon: '⚡',
        consumed: true,
        ...(contextTag ? { contextTag } : {}),
      })
      draft.calories.days[selectedDate][slotKey] = list
    })
    toast?.(`«${label}» (${toFaNum(safeKcal)} کالری) ثبت شد`)
  }

  const handleToggleSyncPref = (prefKey) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.syncPrefs) draft.calories.syncPrefs = {}
      const current = draft.calories.syncPrefs[prefKey] ?? true
      draft.calories.syncPrefs[prefKey] = !current
    })
  }

  const handleToggleExcludeSyncedItem = (syncId) => {
    if (!syncId) return
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.excludedSyncedByDate) draft.calories.excludedSyncedByDate = {}
      const list = Array.isArray(draft.calories.excludedSyncedByDate[selectedDate])
        ? draft.calories.excludedSyncedByDate[selectedDate]
        : []
      const exists = list.includes(syncId)
      draft.calories.excludedSyncedByDate[selectedDate] = exists
        ? list.filter(id => id !== syncId)
        : [...list, syncId]
    })
  }

  return {
    handleToggleSyncRegimen,
    handleToggleConsumed,
    handleOpenScan,
    handleOpenManual,
    handleOpenSuggest,
    handleSelectItemForPortion,
    handleEditItem,
    handleDeleteItem,
    handleSavePortion,
    handleConfirmScanItems,
    handleApplySuggestion,
    handleUpdateWater,
    handleLogWaterMl,
    handleSaveGoals,
    handleRepeatYesterday,
    handleQuickAddFrequentFood,
    handleQuickAddMacros,
    handleToggleSyncPref,
    handleToggleExcludeSyncedItem,
  }
}