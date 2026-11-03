import { useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import {
  filterSupplements,
  groupSupplementsByTimingWindow,
} from '../../../../nutrition/lib/supplements/supplement-catalog.js'

export function useSupplementPicker({
  activeMedicalSupplements = [],
  unifiedCatalog = [],
  onToggleFromCatalog,
  onSaveCustom,
}) {
  // The sheet outlives the render that opened it: read the active list from the store so a
  // toggle inside the sheet repaints its own highlight, and fall back to the prop before the
  // store has that field.
  const storedActive = useStore(s => s.S?.nutrition?.targets?.activeMedicalSupplements)
  const activeIds = storedActive || activeMedicalSupplements
  // Custom intake timing the user picked per supplement in the add-flow
  const customTimings = useStore(s => s.S?.nutrition?.targets?.supplementTimings) || {}

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Add-flow: pick the intake timing (workout window / clock time / range) before joining the routine
  const [pendingId, setPendingId] = useState(null)
  const [chosenTiming, setChosenTiming] = useState('')
  const [customTime, setCustomTime] = useState('')

  // Sub-form for adding a custom supplement
  const [isAddingCustom, setIsAddingCustom] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customTiming, setCustomTiming] = useState('')
  const [customDosage, setCustomDosage] = useState('')
  const [customMethod, setCustomMethod] = useState('')

  const filteredCatalog = useMemo(
    () => filterSupplements(unifiedCatalog, searchQuery, selectedCategory),
    [unifiedCatalog, searchQuery, selectedCategory]
  )

  // Group the filtered catalog by chronobiological timing window (صبح/قبل/حین/بعد تمرین و...)
  const groupedCatalog = useMemo(
    () => groupSupplementsByTimingWindow(filteredCatalog),
    [filteredCatalog]
  )

  const submitCustom = e => {
    e.preventDefault()
    if (!customName.trim()) return
    onSaveCustom({ name: customName, timing: customTiming, dosage: customDosage, method: customMethod })
    setCustomName('')
    setCustomTiming('')
    setCustomDosage('')
    setCustomMethod('')
    setIsAddingCustom(false)
  }

  // Opens the timing chooser on the card instead of adding immediately
  const startAddFlow = item => {
    setPendingId(item.id)
    setChosenTiming(customTimings[item.id] || item.defaultTiming || '')
    setCustomTime('')
  }

  // Confirms with the merged timing: preset/window chip + optional clock time or range
  const confirmAdd = item => {
    const time = customTime.trim()
    const base = chosenTiming || item.defaultTiming || 'روزانه'
    const finalTiming = time ? `${base} — ساعت ${time}` : base
    onToggleFromCatalog(item, finalTiming)
    setPendingId(null)
    setChosenTiming('')
    setCustomTime('')
  }

  return {
    activeIds,
    customTimings,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    pendingId,
    setPendingId,
    chosenTiming,
    setChosenTiming,
    customTime,
    setCustomTime,
    isAddingCustom,
    setIsAddingCustom,
    customName,
    setCustomName,
    customTiming,
    setCustomTiming,
    customDosage,
    setCustomDosage,
    customMethod,
    setCustomMethod,
    groupedCatalog,
    submitCustom,
    startAddFlow,
    confirmAdd,
  }
}