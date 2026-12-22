import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@shared/api/api.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import { localIntake, localReminders, scheduledOn } from '@domains/nutrition/index.js'
import NutritionGoalTile from './NutritionGoalTile.jsx'

export default function NutritionMedicationRow({ isFa, iso }) {
  const nav = useNavigate()
  const account = useStore(s => s.user?.id)
  const isGhost = useStore(s => s.isGhost)
  const [counts, setCounts] = useState(null)

  useEffect(() => {
    if (isGhost || !iso) return

    function update(items, taken) {
      const ids = new Set(items.filter(r => r.kind !== 'supplement' && scheduledOn(r, iso)).map(r => r.id))
      const done = taken.filter(r => ids.has(r.id)).length
      setCounts({ account, iso, done, total: ids.size })
    }

    if (!account) {
      update(localReminders(), localIntake(iso))
      return
    }

    let active = true
    api('/api/medications/reminders?date=' + encodeURIComponent(iso), { timeout: 6000 })
      .then(result => {
        if (!active || !Array.isArray(result?.items)) return
        update(result.items, Array.isArray(result.taken) ? result.taken : [])
      })
      .catch(() => { if (active) setCounts(null) })
    return () => { active = false }
  }, [account, isGhost, iso])

  if (isGhost || !counts?.total || counts.account !== account || counts.iso !== iso) return null

  return (
    <NutritionGoalTile
      isFa={isFa}
      label={isFa ? 'داروها' : t('Medications')}
      amount={counts.done}
      target={counts.total}
      unit={isFa ? 'نوبت' : 'doses'}
      tone="text-sky-600 dark:text-sky-400"
      inline
      onClick={() => nav('/nutrition?section=medications')}
    >
      <span aria-hidden="true" className="relative block size-[74%]">
        <img src="/img/settings-3d/pill.webp" alt="" className="absolute start-0 top-0 size-[70%] -rotate-12 object-contain drop-shadow-sm" />
        <img src="/img/settings-3d/pill.webp" alt="" className="absolute bottom-0 end-0 size-[70%] rotate-45 object-contain drop-shadow-sm" />
      </span>
    </NutritionGoalTile>
  )
}
