import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  hydrationOf,
  withWaterLogged,
  intraWorkoutWaterTotal,
} from '../../../nutrition/lib/hydration/hydration-model.js'

export function useWaterTracker({ S, today }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const hyd = useMemo(() => hydrationOf(S, today), [S, today])
  const intraTotal = useMemo(() => intraWorkoutWaterTotal(S, today), [S, today])

  // Quick Add Preset
  const handleQuickAdd = (e, amount, type, label) => {
    e.stopPropagation()
    update(draft => {
      const next = withWaterLogged(draft, today, amount, type)
      draft.hydration = next.hydration
      if (next.calories) draft.calories = next.calories
    }, false)

    toast(
      isFa
        ? `${label} ثبت شد (+${toPersianDigits(amount)} میلی‌لیتر)`
        : `Added ${label} (+${amount}ml)`
    )
  }

  return {
    nav,
    isFa,
    hyd,
    intraTotal,
    handleQuickAdd,
  }
}