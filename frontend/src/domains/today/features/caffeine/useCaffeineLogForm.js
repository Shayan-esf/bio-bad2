import { useState, useMemo } from 'react'
import {
  DEFAULT_CAFFEINE_DRINKS,
  calcDrinkBedtimeImpact,
} from '../../../nutrition/lib/caffeine/caffeine.js'

export function useCaffeineLogForm({
  onClose,
  onSave,
  initialEntry = null,
  dayDate = new Date(),
  settings,
  existingEntries = [],
}) {
  const [selectedDrinkId, setSelectedDrinkId] = useState(
    initialEntry?.drinkId || 'espresso'
  )
  const [customName, setCustomName] = useState(initialEntry?.name || '')
  const [mgPerServing, setMgPerServing] = useState(
    initialEntry?.mgPerServing ||
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'espresso')?.mg ||
      60
  )
  const [servings, setServings] = useState(initialEntry?.servings || 1)
  const [note, setNote] = useState(initialEntry?.note || '')
  const [timeStr, setTimeStr] = useState(() => {
    const d = initialEntry?.at ? new Date(initialEntry.at) : new Date()
    const h = String(d.getHours()).padStart(2, '0')
    const m = String(d.getMinutes()).padStart(2, '0')
    return `${h}:${m}`
  })

  const currentDrink = useMemo(() => {
    return (
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === selectedDrinkId) ||
      DEFAULT_CAFFEINE_DRINKS[0]
    )
  }, [selectedDrinkId])

  const totalDose = Math.round(Number(mgPerServing || 0) * Number(servings || 1))

  // Live bedtime impact calculation for this dose
  const entryDate = useMemo(() => {
    const [h, m] = timeStr.split(':').map(Number)
    const d = new Date(dayDate)
    d.setHours(h || 12, m || 0, 0, 0)
    return d
  }, [dayDate, timeStr])

  const impact = useMemo(() => {
    return calcDrinkBedtimeImpact(
      totalDose,
      entryDate,
      dayDate,
      settings,
      existingEntries
    )
  }, [totalDose, entryDate, dayDate, settings, existingEntries])

  const handleSelectDrink = drink => {
    setSelectedDrinkId(drink.id)
    setMgPerServing(drink.mg)
    if (drink.id === 'custom') {
      setCustomName('')
    } else {
      setCustomName(drink.name)
    }
  }

  const handleFormSubmit = e => {
    e.preventDefault()
    if (totalDose <= 0) return

    onSave({
      id: initialEntry?.id,
      drinkId: selectedDrinkId,
      name:
        selectedDrinkId === 'custom' && customName.trim()
          ? customName.trim()
          : currentDrink.name,
      kind: currentDrink.kind,
      serving: currentDrink.serving,
      mgPerServing: Number(mgPerServing),
      servings: Number(servings),
      mg: totalDose,
      at: entryDate.toISOString(),
      note: note.trim(),
    })
    onClose()
  }

  return {
    selectedDrinkId,
    customName,
    setCustomName,
    mgPerServing,
    setMgPerServing,
    servings,
    setServings,
    note,
    setNote,
    timeStr,
    setTimeStr,
    totalDose,
    impact,
    handleSelectDrink,
    handleFormSubmit,
  }
}