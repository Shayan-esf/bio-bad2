import { useMemo, useState } from 'react'
import {
  clampGrams,
  catalogItemToMeal,
  cloneItemsWithNewIds,
  comboItemsToMeals,
  currentGrams,
  EMPTY_MANUAL_ITEM,
  frequentItemToMeal,
  gramsFromInput,
  manualItemToMeal,
  rescaleItem,
  withSlot,
} from '../lib/diet-meal-items.js'
import { sumDayMeals, sumMacros } from '../lib/diet-meal-totals.js'

export function useDietDayEditor({ dayData }) {
  const [formData, setFormData] = useState(() => JSON.parse(JSON.stringify(dayData)))
  const [selectedSlot, setSelectedSlot] = useState('breakfast')

  // Selected catalog food portion modal/state
  const [selectedFoodItem, setSelectedFoodItem] = useState(null)
  const [portionGrams, setPortionGrams] = useState(150)

  // Manual entry state
  const [manualItem, setManualItem] = useState({ ...EMPTY_MANUAL_ITEM })

  // 1-Click Combos & Fast-Add states
  const [showCombosSection, setShowCombosSection] = useState(false)
  const [editingItemId, setEditingItemId] = useState(null)
  const [tempItemGrams, setTempItemGrams] = useState('')
  const [isCopySlotOpen, setIsCopySlotOpen] = useState(false)

  // Smart Macro Substitutes & Auto-Balancer Modals
  const [isSubstitutesModalOpen, setIsSubstitutesModalOpen] = useState(false)
  const [substituteTargetItem, setSubstituteTargetItem] = useState(null)
  const [isAutoBalanceModalOpen, setIsAutoBalanceModalOpen] = useState(false)

  const handleUpdateField = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }))
  }

  // Add food from catalog
  const handleAddCatalogFood = (food, grams = portionGrams) => {
    const calculated = catalogItemToMeal(food, grams)

    setFormData(prev => withSlot(prev, selectedSlot, [...(prev.meals?.[selectedSlot] || []), calculated]))
    setSelectedFoodItem(null)
  }

  // Add frequent athletic staple food with 1 tap
  const handleAddFrequentFood = (freqFood, grams = freqFood.defaultGrams) => {
    const calculated = frequentItemToMeal(freqFood, grams)

    setFormData(prev => withSlot(prev, selectedSlot, [...(prev.meals?.[selectedSlot] || []), calculated]))
  }

  // Add entire pre-balanced meal combo with 1 tap
  const handleAddMealCombo = (combo) => {
    const newItems = comboItemsToMeals(combo)
    if (!newItems.length) return

    setFormData(prev => withSlot(prev, selectedSlot, [...(prev.meals?.[selectedSlot] || []), ...newItems]))
    setShowCombosSection(false)
  }

  // Inline Gram Adjustment (+/- step or direct set)
  const handleAdjustItemGrams = (slotKey, itemId, deltaGrams) => {
    setFormData(prev => withSlot(prev, slotKey, (prev.meals?.[slotKey] || []).map(it => {
      if (it.id !== itemId) return it
      return rescaleItem(it, clampGrams(currentGrams(it) + deltaGrams))
    })))
  }

  const handleSetItemGrams = (slotKey, itemId, targetGrams) => {
    const nextG = gramsFromInput(targetGrams)
    setFormData(prev => withSlot(prev, slotKey, (prev.meals?.[slotKey] || []).map(it => {
      if (it.id !== itemId) return it
      return rescaleItem(it, nextG)
    })))
    setEditingItemId(null)
  }

  // Copy current slot items to another slot
  const handleCopySlotToOtherSlot = (targetSlotKey) => {
    if (!targetSlotKey || targetSlotKey === selectedSlot) return
    const currentItems = formData.meals?.[selectedSlot] || []
    if (!currentItems.length) return
    const cloned = cloneItemsWithNewIds(currentItems)
    setFormData(prev => withSlot(prev, targetSlotKey, [...(prev.meals?.[targetSlotKey] || []), ...cloned]))
    setIsCopySlotOpen(false)
  }

  // Add manual custom food
  const handleAddManualItem = e => {
    e.preventDefault()
    if (!manualItem.name.trim()) return

    const itemObj = manualItemToMeal(manualItem)

    setFormData(prev => withSlot(prev, selectedSlot, [...(prev.meals?.[selectedSlot] || []), itemObj]))

    setManualItem({ ...EMPTY_MANUAL_ITEM })
  }

  const handleRemoveItem = (slotKey, itemId) => {
    setFormData(prev => withSlot(prev, slotKey, (prev.meals?.[slotKey] || []).filter(it => it.id !== itemId)))
  }

  // Smart Macro Substitutor Handlers
  const handleOpenSubstitutes = (item) => {
    setSubstituteTargetItem(item)
    setIsSubstitutesModalOpen(true)
  }

  const handleApplySubstitute = (newFoodItem) => {
    if (!substituteTargetItem) return
    setFormData(prev => withSlot(prev, selectedSlot, (prev.meals?.[selectedSlot] || []).map(it =>
      it.id === substituteTargetItem.id ? { ...it, ...newFoodItem } : it
    )))
  }

  const handleAppendNoteToFood = (noteText) => {
    if (!substituteTargetItem) return
    setFormData(prev => withSlot(prev, selectedSlot, (prev.meals?.[selectedSlot] || []).map(it => {
      if (it.id === substituteTargetItem.id) {
        const curr = it.note || ''
        return {
          ...it,
          note: curr ? `${curr} | ${noteText}` : noteText,
        }
      }
      return it
    })))
  }

  const handleAddAutoBalancedItems = (newItems) => {
    setFormData(prev => withSlot(prev, selectedSlot, [...(prev.meals?.[selectedSlot] || []), ...newItems]))
  }

  const currentSlotItems = formData.meals?.[selectedSlot] || []
  const slotTotals = useMemo(() => sumMacros(currentSlotItems), [currentSlotItems])
  const dayTotals = useMemo(() => sumDayMeals(formData.meals), [formData.meals])

  const targetProtein = Number(formData.proteinGrams) || 150
  const proteinGap = Math.max(0, targetProtein - dayTotals.protein)
  const proteinProgress = targetProtein > 0 ? Math.min(100, Math.round((dayTotals.protein / targetProtein) * 100)) : 0

  return {
    formData,
    selectedSlot,
    setSelectedSlot,
    manualItem,
    setManualItem,
    showCombosSection,
    setShowCombosSection,
    editingItemId,
    setEditingItemId,
    tempItemGrams,
    setTempItemGrams,
    isCopySlotOpen,
    setIsCopySlotOpen,
    isSubstitutesModalOpen,
    setIsSubstitutesModalOpen,
    substituteTargetItem,
    isAutoBalanceModalOpen,
    setIsAutoBalanceModalOpen,
    handleUpdateField,
    handleAddCatalogFood,
    handleAddFrequentFood,
    handleAddMealCombo,
    handleAdjustItemGrams,
    handleSetItemGrams,
    handleCopySlotToOtherSlot,
    handleAddManualItem,
    handleRemoveItem,
    handleOpenSubstitutes,
    handleApplySubstitute,
    handleAppendNoteToFood,
    handleAddAutoBalancedItems,
    currentSlotItems,
    slotTotals,
    dayTotals,
    targetProtein,
    proteinGap,
    proteinProgress,
  }
}
