import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { lastBW } from '../../../../workout/lib/history/history.js'
import { useUI } from '@store/ui/useUI.js'
import {
  DEFAULT_NUTRITION_TARGETS,
  DEFAULT_NUTRITION_PRESETS,
} from '../../../../nutrition/lib/nutrition/nutrition.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods } from '../../../../nutrition/lib/calorie/calorie-api.js'
import {
  SUPPLEMENT_CATALOG,
  filterSupplements,
  groupSupplementsByTimingWindow,
} from '../../../../nutrition/lib/supplements/supplement-catalog.js'
import NutritionLauncherBanner from './NutritionLauncherBanner.jsx'
import NutritionTargetConfigCard from './NutritionTargetConfigCard.jsx'
import NutritionFoodPresetBuilder from './NutritionFoodPresetBuilder.jsx'
import NutritionSupplementBank from './NutritionSupplementBank.jsx'

export default function NutritionSettingsSection({ S, onUpdateTargets, onUpdatePresets }) {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const toast = useUI(s => s.toast)

  const bw = lastBW(S)
  const currentWeight = bw && bw.w ? bw.w : null

  const targets = S?.nutrition?.targets || DEFAULT_NUTRITION_TARGETS
  const presets = S?.nutrition?.presets || DEFAULT_NUTRITION_PRESETS

  const [mode, setMode] = useState(targets.mode || 'smart')
  const [ratio, setRatio] = useState(targets.proteinPerKg || 2.0)
  const [manualProtein, setManualProtein] = useState(targets.manualProtein || 160)
  const [creatineTarget, setCreatineTarget] = useState(targets.creatineTarget || 5)
  const [activeVitamins, setActiveVitamins] = useState(targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin'])
  const [activeMedicalSupplements, setActiveMedicalSupplements] = useState(targets.activeMedicalSupplements || [])
  const [showVitaminsInTodayCard, setShowVitaminsInTodayCard] = useState(Boolean(targets.showVitaminsInTodayCard))
  const [showMedicalInTodayCard, setShowMedicalInTodayCard] = useState(Boolean(targets.showMedicalInTodayCard))

  // Food Database search & category state
  const [foodQuery, setFoodQuery] = useState('')
  const [foodCategory, setFoodCategory] = useState('all')
  const [foodsList, setFoodsList] = useState([])
  const [isLoadingFoods, setIsLoadingFoods] = useState(false)
  const [selectedPortionGrams, setSelectedPortionGrams] = useState(100)

  // Supplement Catalog search & category state
  const [supplementQuery, setSupplementQuery] = useState('')
  const [supplementCategory, setSupplementCategory] = useState('all')

  // Manual preset form state
  const [showAddManualPreset, setShowAddManualPreset] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newProtein, setNewProtein] = useState('')
  const [newCreatine, setNewCreatine] = useState('')
  const [newType, setNewType] = useState('protein')

  // Search foods with 15,854 items backend + local fallback
  useEffect(() => {
    let active = true
    const load = async () => {
      setIsLoadingFoods(true)
      try {
        const res = await fetchFoods({
          q: foodQuery,
          category: foodCategory,
          limit: 30,
        })
        if (active && res && Array.isArray(res.foods)) {
          setFoodsList(res.foods)
        }
      } catch {
        if (active) {
          const filtered = FOOD_DATABASE.filter(f => {
            const matchesCat = foodCategory === 'all' || f.category === foodCategory
            const q = foodQuery.toLowerCase().trim()
            const matchesQ = !q || (f.nameFa && f.nameFa.toLowerCase().includes(q))
            return matchesCat && matchesQ
          }).slice(0, 30)
          setFoodsList(filtered)
        }
      } finally {
        if (active) setIsLoadingFoods(false)
      }
    }
    load()
    return () => { active = false }
  }, [foodQuery, foodCategory])

  // Filtered 69 supplements
  const filteredSupplements = useMemo(() => {
    return filterSupplements(SUPPLEMENT_CATALOG, supplementQuery, supplementCategory)
  }, [supplementQuery, supplementCategory])

  // Group filtered supplements by biological timing window (صبح/قبل/حین/بعد تمرین و...)
  const groupedSupplements = useMemo(() => {
    return groupSupplementsByTimingWindow(filteredSupplements)
  }, [filteredSupplements])

  const handleSaveTargets = () => {
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard,
      showMedicalInTodayCard,
      configured: true,
    })
  }

  const toggleShowVitaminsInCard = () => {
    const nextVal = !showVitaminsInTodayCard
    setShowVitaminsInTodayCard(nextVal)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard: nextVal,
      showMedicalInTodayCard,
      configured: true,
    })
  }

  const toggleShowMedicalInCard = () => {
    const nextVal = !showMedicalInTodayCard
    setShowMedicalInTodayCard(nextVal)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements,
      showVitaminsInTodayCard,
      showMedicalInTodayCard: nextVal,
      configured: true,
    })
  }

  const toggleSupplement = supId => {
    const next = activeMedicalSupplements.includes(supId)
      ? activeMedicalSupplements.filter(id => id !== supId)
      : [...activeMedicalSupplements, supId]
    setActiveMedicalSupplements(next)
    onUpdateTargets({
      mode,
      proteinPerKg: parseFloat(ratio) || 2.0,
      manualProtein: parseInt(manualProtein, 10) || 160,
      creatineTarget: parseFloat(creatineTarget) || 5,
      activeVitamins,
      activeMedicalSupplements: next,
      showVitaminsInTodayCard,
      showMedicalInTodayCard,
    })
  }

  // 1-Click add food item from dataset directly to Quick Presets
  const handleAddFoodToPresets = (food, grams = selectedPortionGrams) => {
    const r = grams / 100
    const pGrams = Math.round((food.proteinPer100g || 0) * r * 10) / 10
    const kcal = Math.round((food.kcalPer100g || 0) * r)
    const cGrams = Math.round((food.carbsPer100g || 0) * r * 10) / 10
    const fGrams = Math.round((food.fatPer100g || 0) * r * 10) / 10
    const foodName = food.nameFa || food.nameEn || food.name || 'غذای انتخابی'

    const newPresetObj = {
      id: `preset_ds_${food.id || Date.now()}_${Date.now()}`,
      title: `${foodName} (${toPersianDigits(grams)} گرم)`,
      type: pGrams >= 15 ? 'protein' : 'food',
      amount: grams,
      unit: isFa ? 'گرم' : 'grams',
      proteinGrams: pGrams,
      creatineGrams: food.creatineGrams || 0,
      kcal,
      carbsGrams: cGrams,
      fatGrams: fGrams,
      icon: food.icon || 'flame',
      tone: pGrams >= 20 ? 'amber' : 'blue',
    }

    onUpdatePresets([...presets, newPresetObj])
    toast?.(isFa ? `«${foodName}» به پریست‌های ثبت سریع افزوده شد.` : `Added ${foodName} to presets`)
  }

  const handleAddManualPreset = e => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const p = parseFloat(newProtein) || 0
    const c = parseFloat(newCreatine) || 0

    const newPresetObj = {
      id: `p-${Date.now()}`,
      title: newTitle.trim(),
      type: newType,
      amount: 1,
      unit: isFa ? 'سروینگ' : 'serving',
      proteinGrams: p,
      creatineGrams: c,
      icon: newType === 'creatine' ? 'bolt' : 'cup',
      tone: newType === 'creatine' ? 'blue' : 'amber',
    }

    onUpdatePresets([...presets, newPresetObj])
    setNewTitle('')
    setNewProtein('')
    setNewCreatine('')
    setShowAddManualPreset(false)
    toast?.(isFa ? 'منبع جدید به لیست اضافه شد.' : 'New preset saved')
  }

  const handleDeletePreset = id => {
    const next = presets.filter(p => p.id !== id)
    onUpdatePresets(next)
    toast?.(isFa ? 'منبع حذف شد.' : 'Preset removed')
  }

  const handleResetPresets = () => {
    onUpdatePresets([...DEFAULT_NUTRITION_PRESETS])
    toast?.(isFa ? 'پریست‌ها به حالت پیش‌فرض بازگشت.' : 'Presets reset to default')
  }

  const calculatedSmartProtein = currentWeight ? Math.round(currentWeight * ratio) : Math.round(160)

  return (
    <div className="flex flex-col gap-5 text-start select-text">
      <NutritionLauncherBanner onOpenDiet={() => nav('/diet')} />

      <NutritionTargetConfigCard
        isFa={isFa}
        mode={mode}
        setMode={setMode}
        onSaveTargets={handleSaveTargets}
        currentWeight={currentWeight}
        ratio={ratio}
        setRatio={setRatio}
        calculatedSmartProtein={calculatedSmartProtein}
        manualProtein={manualProtein}
        setManualProtein={setManualProtein}
        creatineTarget={creatineTarget}
        setCreatineTarget={setCreatineTarget}
      />

      <NutritionFoodPresetBuilder
        presets={presets}
        selectedPortionGrams={selectedPortionGrams}
        setSelectedPortionGrams={setSelectedPortionGrams}
        showAddManualPreset={showAddManualPreset}
        setShowAddManualPreset={setShowAddManualPreset}
        foodsList={foodsList}
        isLoadingFoods={isLoadingFoods}
        foodQuery={foodQuery}
        setFoodQuery={setFoodQuery}
        foodCategory={foodCategory}
        setFoodCategory={setFoodCategory}
        onAddFoodToPresets={handleAddFoodToPresets}
        newTitle={newTitle}
        setNewTitle={setNewTitle}
        newProtein={newProtein}
        setNewProtein={setNewProtein}
        newCreatine={newCreatine}
        setNewCreatine={setNewCreatine}
        onAddManualPreset={handleAddManualPreset}
        onDeletePreset={handleDeletePreset}
        onResetPresets={handleResetPresets}
      />

      <NutritionSupplementBank
        activeMedicalSupplements={activeMedicalSupplements}
        showMedicalInTodayCard={showMedicalInTodayCard}
        onToggleShowMedicalInCard={toggleShowMedicalInCard}
        supplementQuery={supplementQuery}
        setSupplementQuery={setSupplementQuery}
        supplementCategory={supplementCategory}
        setSupplementCategory={setSupplementCategory}
        groupedSupplements={groupedSupplements}
        onToggleSupplement={toggleSupplement}
      />
    </div>
  )
}
