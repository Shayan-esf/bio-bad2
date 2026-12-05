import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { uid } from '@shared/lib/i18n/format.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { lastBW } from '../../../../workout/lib/history/history.js'
import { useUI } from '@store/ui/useUI.js'
import {
  DEFAULT_NUTRITION_TARGETS,
  DEFAULT_NUTRITION_PRESETS,
} from '../../../../nutrition/lib/nutrition/nutrition.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods } from '../../../../nutrition/lib/calorie/calorie-api.js'
import NutritionLauncherBanner from './NutritionLauncherBanner.jsx'
import NutritionTargetConfigCard from './NutritionTargetConfigCard.jsx'
import NutritionFoodPresetBuilder from './NutritionFoodPresetBuilder.jsx'
import {
  NutritionFoodIntakePortionSheet,
  NutritionFoodQuickPresetPortionSheet,
  NutritionManualIntakeSheet,
  NutritionManualPresetSheet,
} from './NutritionFoodPresetSheets.jsx'

export default function NutritionSettingsSection({
  S, onUpdateTargets, onUpdatePresets, onAddFoodToIntake,
  todayEntries = [], onUpdateFoodEntry, onDeleteFoodEntry,
}) {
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
  const [isLoadingFoods, setIsLoadingFoods] = useState(true)

  // Search foods with 15,854 items backend + local fallback
  useEffect(() => {
    let active = true
    setIsLoadingFoods(true)
    const timer = setTimeout(async () => {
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
    }, foodQuery.trim() ? 200 : 0)
    return () => { active = false; clearTimeout(timer) }
  }, [foodQuery, foodCategory])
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
  const openFoodIntakePortion = food => {
    const foodName = food.nameFa || food.nameEn || food.name || 'غذای انتخابی'
    useUI.getState().openSheet(close => (
      <NutritionFoodIntakePortionSheet food={food} onClose={close}
        onSave={({ quantity, unit, grams, nutrients }) => {
          onAddFoodToIntake?.({
            foodId: food.id,
            foodSnapshot: food,
            nameFa: foodName,
            title: foodName,
            amount: quantity,
            unit: unit.labelFa,
            grams,
            kcal: nutrients.kcal,
            proteinGrams: nutrients.protein,
            creatineGrams: food.creatineGrams || 0,
            carbsGrams: nutrients.carbs,
            fatGrams: nutrients.fat,
            icon: food.icon || 'apple',
          })
          close()
        }} />
    ))
  }

  const openFoodPresetPortion = food => {
    const foodName = food.nameFa || food.nameEn || food.name || 'غذای انتخابی'
    useUI.getState().openSheet(close => (
      <NutritionFoodQuickPresetPortionSheet food={food} onClose={close}
        onSave={({ quantity, unit, grams, nutrients }) => {
          const preset = {
            id: `preset_ds_${uid()}`, foodId: food.id, foodSnapshot: food,
            title: `${foodName} (${toPersianDigits(quantity)} ${unit.labelFa})`,
            type: nutrients.protein >= 15 ? 'protein' : 'food',
            amount: quantity, unit: unit.labelFa, unitId: unit.id, grams,
            proteinGrams: nutrients.protein, creatineGrams: food.creatineGrams || 0,
            kcal: nutrients.kcal, carbsGrams: nutrients.carbs, fatGrams: nutrients.fat,
            icon: food.icon || 'apple', tone: 'blue',
          }
          onUpdatePresets(current => [preset, ...current])
          close()
          toast?.(isFa ? `«${preset.title}» به ثبت سریع اضافه شد.` : `Added ${preset.title} to quick add`)
        }} />
    ))
  }

  const openManualIntake = () => {
    useUI.getState().openSheet(close => (
      <NutritionManualIntakeSheet onClose={close} onSave={fields => {
        const creatineOnly = fields.creatineGrams > 0 && fields.proteinGrams === 0
        onAddFoodToIntake?.({
          nameFa: fields.title,
          title: fields.title,
          type: creatineOnly ? 'creatine' : 'protein',
          amount: 1,
          unit: isFa ? 'سروینگ' : 'serving',
          proteinGrams: fields.proteinGrams,
          creatineGrams: fields.creatineGrams,
          icon: creatineOnly ? 'bolt' : 'cup',
        })
        close()
      }} />
    ))
  }

  const openManualPreset = () => {
    useUI.getState().openSheet(close => (
      <NutritionManualPresetSheet onClose={close} onSave={fields => {
        const creatineOnly = fields.creatineGrams > 0 && fields.proteinGrams === 0
        const preset = {
          ...fields,
          id: `p-${uid()}`,
          type: creatineOnly ? 'creatine' : 'protein',
          amount: 1,
          unit: isFa ? 'سروینگ' : 'serving',
          icon: creatineOnly ? 'bolt' : 'cup',
          tone: 'blue',
        }
        onUpdatePresets(current => [preset, ...current])
        close()
        toast?.(isFa ? `«${fields.title}» به ثبت سریع اضافه شد.` : 'New preset saved')
      }} />
    ))
  }

  const openEditFood = entry => {
    const food = entry.foodSnapshot || foodsList.find(item => item.id === entry.foodId)
      || FOOD_DATABASE.find(item => item.id === entry.foodId)
    if (!food) return
    useUI.getState().openSheet(close => (
      <NutritionFoodIntakePortionSheet food={food} initialEntry={entry} onClose={close}
        onSave={({ quantity, unit, grams, nutrients }) => {
          onUpdateFoodEntry(entry.id, {
            foodId: food.id,
            foodSnapshot: food,
            nameFa: food.nameFa || food.nameEn || food.name,
            title: food.nameFa || food.nameEn || food.name,
            amount: quantity,
            unit: unit.labelFa,
            grams,
            kcal: nutrients.kcal,
            proteinGrams: nutrients.protein,
            carbsGrams: nutrients.carbs,
            fatGrams: nutrients.fat,
          })
          close()
        }} />
    ))
  }

  const handleDeletePreset = id => {
    onUpdatePresets(current => current.filter(p => p.id !== id))
    toast?.(isFa ? 'منبع حذف شد.' : 'Preset removed')
  }

  const handleResetPresets = () => {
    onUpdatePresets(() => [...DEFAULT_NUTRITION_PRESETS])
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
        foodsList={foodsList}
        isLoadingFoods={isLoadingFoods}
        foodQuery={foodQuery}
        setFoodQuery={setFoodQuery}
        onChooseIntakeFood={openFoodIntakePortion}
        onChoosePresetFood={openFoodPresetPortion}
        onOpenManualIntake={openManualIntake}
        onOpenManualPreset={openManualPreset}
        onDeletePreset={handleDeletePreset}
        onResetPresets={handleResetPresets}
        todayEntries={todayEntries}
        onEditFood={openEditFood}
        onDeleteFood={onDeleteFoodEntry}
      />

    </div>
  )
}
