import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  hydrationOf,
  withWaterLogged,
  withWaterUndo,
  intraWorkoutWaterTotal,
  calculateHydrationPacing,
} from '../../../nutrition/lib/hydration/hydration-model.js'

export function useWaterTracker({ S, today }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const hyd = useMemo(() => hydrationOf(S, today), [S, today])
  const intraTotal = useMemo(() => intraWorkoutWaterTotal(S, today), [S, today])
  const pacing = useMemo(() => calculateHydrationPacing(hyd), [hyd])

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

  const handleQuickUndo = e => {
    e.stopPropagation()
    if (!hyd.logs.length) return
    update(draft => {
      const next = withWaterUndo(draft, today)
      draft.hydration = next.hydration
      if (next.calories) draft.calories = next.calories
    }, false)
    toast(isFa ? 'آخرین ثبت آب لغو شد' : 'Last water entry undone')
  }

  return {
    nav,
    isFa,
    hyd,
    intraTotal,
    pacing,
    handleQuickAdd,
    handleQuickUndo,
  }
}
