import { useState } from 'react'
import { MEAL_CATEGORIES } from '../constants/prescription-constants.js'
import { buildDietExportText } from '../lib/prescription-ops.js'

export default function usePrescriptionSupplements({
  initialSupplements,
  planTitle,
  traineeName,
  caloriesInput,
  proteinInput,
  carbsInput,
  fatsInput,
  waterInput,
  dietaryRestrictions,
  generalNotes,
  weeklyDays,
  notifyParent,
}) {
  const [supplements, setSupplements] = useState(initialSupplements)
  const [isAddingSupplement, setIsAddingSupplement] = useState(false)
  const [newSupName, setNewSupName] = useState('')
  const [newSupDosage, setNewSupDosage] = useState('')
  const [newSupTiming, setNewSupTiming] = useState('')
  const [isCopiedWhatsApp, setIsCopiedWhatsApp] = useState(false)

  const handleExportWhatsApp = () => {
    const text = buildDietExportText({
      planTitle,
      traineeName,
      caloriesInput,
      proteinInput,
      carbsInput,
      fatsInput,
      waterInput,
      dietaryRestrictions,
      generalNotes,
      weeklyDays,
      supplements,
      mealCategories: MEAL_CATEGORIES,
    })

    navigator?.clipboard?.writeText?.(text).then(() => {
      setIsCopiedWhatsApp(true)
      setTimeout(() => setIsCopiedWhatsApp(false), 2500)
    }).catch(() => {})
  }

  const handleAddSupplement = () => {
    if (!newSupName.trim()) return
    const updatedSups = [
      ...supplements,
      {
        name: newSupName.trim(),
        dosage: newSupDosage.trim() || '۱ وعده',
        timing: newSupTiming.trim() || 'روزانه',
      },
    ]
    setSupplements(updatedSups)
    setNewSupName('')
    setNewSupDosage('')
    setNewSupTiming('')
    setIsAddingSupplement(false)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, updatedSups, weeklyDays)
  }

  const handleRemoveSupplement = idx => {
    const updatedSups = supplements.filter((_, i) => i !== idx)
    setSupplements(updatedSups)
    notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, updatedSups, weeklyDays)
  }

  return {
    supplements,
    setSupplements,
    isAddingSupplement,
    setIsAddingSupplement,
    newSupName,
    setNewSupName,
    newSupDosage,
    setNewSupDosage,
    newSupTiming,
    setNewSupTiming,
    isCopiedWhatsApp,
    handleExportWhatsApp,
    handleAddSupplement,
    handleRemoveSupplement,
  }
}
