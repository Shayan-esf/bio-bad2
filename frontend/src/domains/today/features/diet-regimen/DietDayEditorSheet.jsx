import { useState, useMemo, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods, fetchFoodCategories } from '../../../nutrition/lib/calorie/calorie-api.js'
import { DietQualityRadarCard } from '../../../coaching/index.js'
import { FoodSubstitutesModal } from '../../../coaching/index.js'
import { AutoBalanceMealModal } from '../../../coaching/index.js'
import DietDayEditorHeader from './DietDayEditorHeader.jsx'
import DietTargetsCard from './DietTargetsCard.jsx'
import DietProteinAnalyzerCard from './DietProteinAnalyzerCard.jsx'
import DietSlotTabs from './DietSlotTabs.jsx'
import DietActiveSlotCard from './DietActiveSlotCard.jsx'
import DietFoodAdder from './DietFoodAdder.jsx'

export default function DietDayEditorSheet({
  isOpen,
  onClose,
  dayIndex,
  dayData,
  onSaveDay,
  onDuplicateToDay,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen || !dayData) return null

  const [formData, setFormData] = useState(() => JSON.parse(JSON.stringify(dayData)))
  const [selectedSlot, setSelectedSlot] = useState('breakfast')
  const [addMode, setAddMode] = useState('catalog') // 'catalog' | 'manual'

  // Food Catalog Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Athletic High-Protein Filters
  const [athleteOnly, setAthleteOnly] = useState(false)
  const [minProtein, setMinProtein] = useState(0)
  const [proteinSource, setProteinSource] = useState('all')

  // Manual entry state
  const [manualItem, setManualItem] = useState({
    name: '',
    amount: '۱ وعده',
    kcal: 250,
    protein: 25,
    carbs: 30,
    fat: 5,
  })

  // Selected catalog food portion modal/state
  const [selectedFoodItem, setSelectedFoodItem] = useState(null)
  const [portionGrams, setPortionGrams] = useState(150)

  // Copy day state
  const [targetCopyDay, setTargetCopyDay] = useState(dayIndex === 6 ? 0 : dayIndex + 1)

  // Smart Macro Substitutes & Auto-Balancer Modals
  const [isSubstitutesModalOpen, setIsSubstitutesModalOpen] = useState(false)
  const [substituteTargetItem, setSubstituteTargetItem] = useState(null)
  const [isAutoBalanceModalOpen, setIsAutoBalanceModalOpen] = useState(false)

  // 1-Click Combos & Fast-Add states
  const [showCombosSection, setShowCombosSection] = useState(false)
  const [editingItemId, setEditingItemId] = useState(null)
  const [tempItemGrams, setTempItemGrams] = useState('')
  const [isCopySlotOpen, setIsCopySlotOpen] = useState(false)

  // Categories list
  const [categories, setCategories] = useState([
    { id: 'all', label: 'همه غذاها' },
    { id: 'stews_rice', label: 'خورش و پلو' },
    { id: 'traditional', label: 'سنتی و آش' },
    { id: 'bread_grains', label: 'نان و غلات' },
    { id: 'dairy_breakfast', label: 'لبنیات و صبحانه' },
    { id: 'fruits_salads', label: 'میوه و سالاد' },
    { id: 'fitness_protein', label: 'پروتئین فیتنس' },
    { id: 'fast_food', label: 'فست‌فود' },
  ])
  const [apiFoods, setApiFoods] = useState(FOOD_DATABASE)
  const [totalDatabaseCount, setTotalDatabaseCount] = useState(0)
  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false)
  const [isLoadingFoods, setIsLoadingFoods] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)

  // Load backend categories
  useEffect(() => {
    let mounted = true
    fetchFoodCategories().then(res => {
      if (mounted && res?.categories?.length) {
        setCategories(res.categories.map(c => ({ id: c.id, label: c.labelFa || c.label })))
      }
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  // Query complete backend foods on search, category or athletic filters
  useEffect(() => {
    let mounted = true
    setIsLoadingFoods(true)
    const timer = setTimeout(() => {
      fetchFoods({
        q: searchQuery,
        category: selectedCategory,
        onlyHighProtein: athleteOnly || selectedCategory === 'fitness_protein',
        minProtein: athleteOnly ? minProtein : (selectedCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: athleteOnly ? proteinSource : 'all',
        sortBy: athleteOnly ? 'protein_desc' : '',
        limit: 80,
        offset: 0
      })
        .then(res => {
          if (mounted && res?.foods) {
            setApiFoods(res.foods)
            if (res.total) {
              setTotalDatabaseCount(res.total)
              setHasMore(res.foods.length < res.total)
            } else {
              setHasMore(res.foods.length >= 80)
            }
            setIsDatabaseConnected(res.fromApi !== false)
          }
        })
        .finally(() => {
          if (mounted) setIsLoadingFoods(false)
        })
    }, 150)
    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [searchQuery, selectedCategory, athleteOnly, minProtein, proteinSource])

  // Load more foods for infinite pagination
  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)
    try {
      const res = await fetchFoods({
        q: searchQuery,
        category: selectedCategory,
        onlyHighProtein: athleteOnly || selectedCategory === 'fitness_protein',
        minProtein: athleteOnly ? minProtein : (selectedCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: athleteOnly ? proteinSource : 'all',
        sortBy: athleteOnly ? 'protein_desc' : '',
        limit: 80,
        offset: apiFoods.length
      })
      if (res?.foods?.length) {
        setApiFoods(prev => {
          const existingIds = new Set(prev.map(f => f.id))
          const newItems = res.foods.filter(f => !existingIds.has(f.id))
          const combined = [...prev, ...newItems]
          if (res.total) {
            setHasMore(combined.length < res.total)
          } else {
            setHasMore(newItems.length >= 80)
          }
          return combined
        })
      } else {
        setHasMore(false)
      }
    } catch (err) {
      console.warn('loadMore failed', err)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // Filtered Food Database (already searched and categorized by backend)
  const filteredFoods = apiFoods

  const handleUpdateField = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }))
  }

  // Add food from catalog
  const handleAddCatalogFood = (food, grams = portionGrams) => {
    const factor = grams / 100
    const calculated = {
      id: 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      name: food.nameFa,
      grams: Number(grams),
      amount: `${toPersianDigits(grams)} گرم`,
      kcal: Math.round((food.kcalPer100g || 0) * factor),
      protein: Math.round((food.proteinPer100g || 0) * factor),
      carbs: Math.round((food.carbsPer100g || 0) * factor),
      fat: Math.round((food.fatPer100g || 0) * factor),
      icon: food.icon,
    }

    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, calculated],
        },
      }
    })
    setSelectedFoodItem(null)
  }

  // Add frequent athletic staple food with 1 tap
  const handleAddFrequentFood = (freqFood, grams = freqFood.defaultGrams) => {
    const g = grams || 100
    const factor = g / 100
    const calculated = {
      id: 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      name: freqFood.nameFa,
      grams: g,
      amount: `${toPersianDigits(g)} گرم`,
      kcal: Math.round((freqFood.kcalPer100g || 0) * factor),
      protein: Math.round((freqFood.proteinPer100g || 0) * factor),
      carbs: Math.round((freqFood.carbsPer100g || 0) * factor),
      fat: Math.round((freqFood.fatPer100g || 0) * factor),
      icon: freqFood.icon,
    }

    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, calculated],
        },
      }
    })
  }

  // Add entire pre-balanced meal combo with 1 tap
  const handleAddMealCombo = (combo) => {
    if (!combo?.items?.length) return
    const newItems = combo.items.map((it, idx) => ({
      id: 'm_' + Date.now().toString(36) + '_' + idx,
      name: it.name,
      grams: it.grams,
      amount: `${toPersianDigits(it.grams)} گرم`,
      kcal: it.kcal,
      protein: it.protein,
      carbs: it.carbs,
      fat: it.fat,
      icon: it.icon,
    }))

    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, ...newItems],
        },
      }
    })
    setShowCombosSection(false)
  }

  // Inline Gram Adjustment (+/- step or direct set)
  const handleAdjustItemGrams = (slotKey, itemId, deltaGrams) => {
    setFormData(prev => {
      const slotMeals = (prev.meals?.[slotKey] || []).map(it => {
        if (it.id !== itemId) return it
        const currentG = it.grams || (parseInt(it.amount, 10) || 100)
        const nextG = Math.max(10, Math.min(2000, currentG + deltaGrams))
        const ratio = nextG / Math.max(1, currentG)
        return {
          ...it,
          grams: nextG,
          amount: `${toPersianDigits(nextG)} گرم`,
          kcal: Math.max(0, Math.round(it.kcal * ratio)),
          protein: Math.max(0, Math.round(it.protein * ratio)),
          carbs: Math.max(0, Math.round(it.carbs * ratio)),
          fat: Math.max(0, Math.round(it.fat * ratio)),
        }
      })
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [slotKey]: slotMeals,
        },
      }
    })
  }

  const handleSetItemGrams = (slotKey, itemId, targetGrams) => {
    const nextG = Math.max(10, Math.min(2000, Number(targetGrams) || 100))
    setFormData(prev => {
      const slotMeals = (prev.meals?.[slotKey] || []).map(it => {
        if (it.id !== itemId) return it
        const currentG = it.grams || (parseInt(it.amount, 10) || 100)
        const ratio = nextG / Math.max(1, currentG)
        return {
          ...it,
          grams: nextG,
          amount: `${toPersianDigits(nextG)} گرم`,
          kcal: Math.max(0, Math.round(it.kcal * ratio)),
          protein: Math.max(0, Math.round(it.protein * ratio)),
          carbs: Math.max(0, Math.round(it.carbs * ratio)),
          fat: Math.max(0, Math.round(it.fat * ratio)),
        }
      })
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [slotKey]: slotMeals,
        },
      }
    })
    setEditingItemId(null)
  }

  // Copy current slot items to another slot
  const handleCopySlotToOtherSlot = (targetSlotKey) => {
    if (!targetSlotKey || targetSlotKey === selectedSlot) return
    const currentItems = formData.meals?.[selectedSlot] || []
    if (!currentItems.length) return
    const cloned = currentItems.map(it => ({
      ...it,
      id: 'm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    }))
    setFormData(prev => ({
      ...prev,
      meals: {
        ...prev.meals,
        [targetSlotKey]: [...(prev.meals?.[targetSlotKey] || []), ...cloned],
      },
    }))
    setIsCopySlotOpen(false)
  }

  // Add manual custom food
  const handleAddManualItem = e => {
    e.preventDefault()
    if (!manualItem.name.trim()) return

    const itemObj = {
      id: 'm_' + Date.now().toString(36),
      name: manualItem.name.trim(),
      amount: manualItem.amount || '۱ وعده',
      kcal: Number(manualItem.kcal) || 0,
      protein: Number(manualItem.protein) || 0,
      carbs: Number(manualItem.carbs) || 0,
      fat: Number(manualItem.fat) || 0,
    }

    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, itemObj],
        },
      }
    })

    setManualItem({ name: '', amount: '۱ وعده', kcal: 250, protein: 25, carbs: 30, fat: 5 })
  }

  const handleRemoveItem = (slotKey, itemId) => {
    setFormData(prev => ({
      ...prev,
      meals: {
        ...prev.meals,
        [slotKey]: (prev.meals?.[slotKey] || []).filter(it => it.id !== itemId),
      },
    }))
  }

  // Smart Macro Substitutor Handlers
  const handleOpenSubstitutes = (item) => {
    setSubstituteTargetItem(item)
    setIsSubstitutesModalOpen(true)
  }

  const handleApplySubstitute = (newFoodItem) => {
    if (!substituteTargetItem) return
    setFormData(prev => {
      const slotMeals = (prev.meals?.[selectedSlot] || []).map(it => {
        if (it.id === substituteTargetItem.id) {
          return {
            ...it,
            ...newFoodItem,
          }
        }
        return it
      })
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: slotMeals,
        },
      }
    })
  }

  const handleAppendNoteToFood = (noteText) => {
    if (!substituteTargetItem) return
    setFormData(prev => {
      const slotMeals = (prev.meals?.[selectedSlot] || []).map(it => {
        if (it.id === substituteTargetItem.id) {
          const curr = it.note || ''
          return {
            ...it,
            note: curr ? `${curr} | ${noteText}` : noteText,
          }
        }
        return it
      })
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: slotMeals,
        },
      }
    })
  }

  const handleAddAutoBalancedItems = (newItems) => {
    setFormData(prev => {
      const slotMeals = prev.meals?.[selectedSlot] || []
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [selectedSlot]: [...slotMeals, ...newItems],
        },
      }
    })
  }

  const handleSave = () => {
    onSaveDay(dayIndex, formData)
    onClose()
  }

  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup' },
    { key: 'lunch', label: 'ناهار', icon: 'utensils' },
    { key: 'dinner', label: 'شام', icon: 'moon' },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple' },
  ]

  const currentSlotItems = formData.meals?.[selectedSlot] || []
  const slotTotals = useMemo(() => {
    return currentSlotItems.reduce(
      (acc, it) => {
        acc.kcal += it.kcal || 0
        acc.protein += it.protein || 0
        acc.carbs += it.carbs || 0
        acc.fat += it.fat || 0
        return acc
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    )
  }, [currentSlotItems])

  const dayTotals = useMemo(() => {
    let kcal = 0, protein = 0, carbs = 0, fat = 0
    const allMeals = formData.meals || {}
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
  }, [formData.meals])

  const targetProtein = Number(formData.proteinGrams) || 150
  const proteinGap = Math.max(0, targetProtein - dayTotals.protein)
  const proteinProgress = targetProtein > 0 ? Math.min(100, Math.round((dayTotals.protein / targetProtein) * 100)) : 0

  return (
    <div
      className="fixed inset-0 z-[100] w-screen h-screen bg-[var(--bg)] flex flex-col overflow-hidden text-[var(--label)] animate-in fade-in"
      dir="rtl"
    >
      <DietDayEditorHeader
        isFa={isFa}
        formData={formData}
        onClose={onClose}
        onUpdateField={handleUpdateField}
        onSave={handleSave}
      />

      <div className="flex-1 overflow-y-auto p-4 max-w-4xl w-full mx-auto space-y-4">
        <DietTargetsCard
          formData={formData}
          dayIndex={dayIndex}
          targetCopyDay={targetCopyDay}
          setTargetCopyDay={setTargetCopyDay}
          onDuplicateToDay={onDuplicateToDay}
          onUpdateField={handleUpdateField}
        />

        <DietProteinAnalyzerCard
          dayTotals={dayTotals}
          targetProtein={targetProtein}
          proteinProgress={proteinProgress}
          proteinGap={proteinGap}
          onFixGap={() => {
            setAddMode('catalog')
            setAthleteOnly(true)
            if (minProtein === 0) setMinProtein(15)
          }}
        />

        <DietQualityRadarCard dayRegimen={formData} compact />

        <DietSlotTabs
          slots={slots}
          meals={formData.meals}
          selectedSlot={selectedSlot}
          onSelect={setSelectedSlot}
        />

        <DietActiveSlotCard
          slots={slots}
          selectedSlot={selectedSlot}
          currentSlotItems={currentSlotItems}
          slotTotals={slotTotals}
          showCombosSection={showCombosSection}
          onToggleCombos={() => setShowCombosSection(prev => !prev)}
          onCloseCombos={() => setShowCombosSection(false)}
          isCopySlotOpen={isCopySlotOpen}
          onToggleCopySlot={() => setIsCopySlotOpen(prev => !prev)}
          onCloseCopySlot={() => setIsCopySlotOpen(false)}
          onCopySlotToOtherSlot={handleCopySlotToOtherSlot}
          onOpenAutoBalance={() => setIsAutoBalanceModalOpen(true)}
          onAddCombo={handleAddMealCombo}
          onAdjustItemGrams={handleAdjustItemGrams}
          onSetItemGrams={handleSetItemGrams}
          editingItemId={editingItemId}
          setEditingItemId={setEditingItemId}
          tempItemGrams={tempItemGrams}
          setTempItemGrams={setTempItemGrams}
          onOpenSubstitutes={handleOpenSubstitutes}
          onRemoveItem={handleRemoveItem}
        />

        <DietFoodAdder
          slotLabel={slots.find(s => s.key === selectedSlot)?.label}
          isDatabaseConnected={isDatabaseConnected}
          totalDatabaseCount={totalDatabaseCount}
          isLoadingFoods={isLoadingFoods}
          addMode={addMode}
          setAddMode={setAddMode}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          athleteOnly={athleteOnly}
          setAthleteOnly={setAthleteOnly}
          minProtein={minProtein}
          setMinProtein={setMinProtein}
          proteinSource={proteinSource}
          setProteinSource={setProteinSource}
          filteredFoods={filteredFoods}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          onLoadMore={handleLoadMore}
          onAddCatalogFood={handleAddCatalogFood}
          onAddFrequentFood={handleAddFrequentFood}
          manualItem={manualItem}
          setManualItem={setManualItem}
          onAddManualItem={handleAddManualItem}
        />

        {/* Smart Food Macro Substitutes Modal */}
        <FoodSubstitutesModal
          isOpen={isSubstitutesModalOpen}
          onClose={() => setIsSubstitutesModalOpen(false)}
          sourceFood={substituteTargetItem}
          onApplySubstitute={handleApplySubstitute}
          onAppendNote={handleAppendNoteToFood}
        />

        {/* Smart Auto-Balance Meal Modal */}
        <AutoBalanceMealModal
          isOpen={isAutoBalanceModalOpen}
          onClose={() => setIsAutoBalanceModalOpen(false)}
          initialTargetProtein={Math.round((formData.proteinGrams || 160) / 4)}
          initialTargetKcal={Math.round((formData.targetKcal || 2200) / 4)}
          mealTitle={slots.find(s => s.key === selectedSlot)?.label || 'وعده'}
          onAddItems={handleAddAutoBalancedItems}
        />
      </div>
    </div>
  )
}
