import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { ensureTrainerState } from '@domains/coaching/lib/trainer/trainer.js'
import {
  addBankItem,
  makeBankItem,
  patchBankItem,
  selectByKind,
} from '@domains/coaching/lib/coach-bank/coach-bank.js'
import { WEEK_DAYS_FA } from '../../../../nutrition/lib/diet/diet-service.js'

/**
 * Synced coach library adapters (custom foods, recipes, diet templates, supplement stacks).
 */
export default function useCoachPrescriptionBank({
  selectedTrainee,
  planTitle,
  setPlanTitle,
  generalNotes,
  setGeneralNotes,
  caloriesInput,
  setCaloriesInput,
  proteinInput,
  setProteinInput,
  carbsInput,
  setCarbsInput,
  fatsInput,
  setFatsInput,
  waterInput,
  setWaterInput,
  dietaryRestrictions,
  setDietaryRestrictions,
  weeklyDays,
  setWeeklyDays,
  activeDayIdx,
  supplements,
  notifyParent,
  toast = () => {},
}) {
  const coachBank = useStore(s => s.S?.trainer?.bank)

  const coachCustomFoods = useMemo(
    () => selectByKind(coachBank, 'food').map(record => record.payload),
    [coachBank]
  )

  const coachCustomRecipes = useMemo(
    () => selectByKind(coachBank, 'recipe'),
    [coachBank]
  )

  const dietBankRecords = useMemo(() => selectByKind(coachBank, 'diet'), [coachBank])
  const supplementBankRecords = useMemo(() => selectByKind(coachBank, 'supplement'), [coachBank])

  const writeCoachBank = mutator => {
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      draft.trainer.bank = mutator(draft.trainer.bank)
    })
  }

  const persistCustomFood = foodItem => {
    const name = foodItem.nameFa || foodItem.name
    writeCoachBank(bank => {
      const twin = bank.find(
        record => record.kind === 'food' && (record.payload?.nameFa || record.payload?.name) === name
      )
      return twin
        ? patchBankItem(bank, twin.id, { title: name, payload: foodItem })
        : addBankItem(
            bank,
            makeBankItem({
              kind: 'food',
              title: name,
              subtitle: foodItem.categoryFa || '',
              source: 'custom',
              payload: foodItem,
            })
          )
    })
  }

  const persistCustomRecipe = (recipe, saveToBank = true) => {
    if (!saveToBank) return
    writeCoachBank(bank => {
      const twin = bank.find(
        record => record.kind === 'recipe' && (record.payload?.title || record.title) === recipe.title
      )
      return twin
        ? patchBankItem(bank, twin.id, { title: recipe.title, payload: recipe })
        : addBankItem(
            bank,
            makeBankItem({
              kind: 'recipe',
              title: recipe.title,
              subtitle: `${recipe.kcal || 0} kcal | ${recipe.protein || 0}g پروتئین`,
              source: 'custom',
              payload: recipe,
            })
          )
    })
  }

  const handleSavePlanToDietBank = () => {
    const title = planTitle.trim() || `رژیم غذایی ${selectedTrainee?.name || 'شاگرد'}`
    const sampleDay = weeklyDays[activeDayIdx] || weeklyDays[0] || null
    writeCoachBank(bank =>
      addBankItem(
        bank,
        makeBankItem({
          kind: 'diet',
          title,
          subtitle: selectedTrainee ? `نسخهٔ ${selectedTrainee.name}` : 'الگوی رژیم مربی',
          source: selectedTrainee ? 'trainee_plan' : 'custom',
          payload: {
            title,
            notes: generalNotes.trim(),
            targetCalories: Number(caloriesInput) || 0,
            proteinGrams: Number(proteinInput) || 0,
            carbsGrams: Number(carbsInput) || 0,
            fatsGrams: Number(fatsInput) || 0,
            waterTargetLiters: Number(waterInput) || 0,
            dietaryRestrictions,
            weeklyDays: sampleDay ? { 0: sampleDay } : null,
          },
        })
      )
    )
    toast(`الگوی «${title}» در بانک رژیم شما ذخیره شد.`)
  }

  const handleApplyDietBankRecord = record => {
    const payload = record?.payload
    if (!payload) return
    setPlanTitle(payload.title || record.title)
    setGeneralNotes(payload.notes || '')
    if (payload.targetCalories) setCaloriesInput(String(payload.targetCalories))
    if (payload.proteinGrams) setProteinInput(String(payload.proteinGrams))
    if (payload.carbsGrams) setCarbsInput(String(payload.carbsGrams))
    if (payload.fatsGrams) setFatsInput(String(payload.fatsGrams))
    if (payload.waterTargetLiters) setWaterInput(String(payload.waterTargetLiters))
    if (Array.isArray(payload.dietaryRestrictions)) setDietaryRestrictions(payload.dietaryRestrictions)

    const sampleDay = payload.weeklyDays?.[0]
    const nextDays = sampleDay
      ? {
          ...weeklyDays,
          [activeDayIdx]: {
            ...sampleDay,
            dayName: WEEK_DAYS_FA[activeDayIdx]?.name || sampleDay.dayName,
          },
        }
      : weeklyDays
    if (sampleDay) setWeeklyDays(nextDays)

    notifyParent(
      payload.targetCalories || caloriesInput,
      payload.proteinGrams || proteinInput,
      payload.carbsGrams || carbsInput,
      payload.fatsGrams || fatsInput,
      payload.waterTargetLiters || waterInput,
      supplements,
      nextDays
    )
    toast(`الگوی «${record.title}» از بانک رژیم شما بارگذاری شد.`)
  }

  const handleSaveStackToBank = () => {
    const list = supplements.map(sup => ({ ...sup }))
    const title = `استک مکمل ${selectedTrainee?.name || 'مربی'}`
    writeCoachBank(bank =>
      addBankItem(
        bank,
        makeBankItem({
          kind: 'supplement',
          title,
          subtitle: `پروتکل ${list.length} مکملی`,
          source: selectedTrainee ? 'trainee_plan' : 'custom',
          payload: { supplements: list, stackKey: null },
        })
      )
    )
    toast(`«${title}» در بانک مکمل شما ذخیره شد.`)
  }

  return {
    coachCustomFoods,
    coachCustomRecipes,
    persistCustomFood,
    persistCustomRecipe,
    dietBankRecords,
    supplementBankRecords,
    handleSavePlanToDietBank,
    handleApplyDietBankRecord,
    handleSaveStackToBank,
  }
}
